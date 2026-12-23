using System;
using System.Windows.Forms;
using System.Drawing;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

using System.Runtime.InteropServices;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Web.Script.Serialization;
using System.Globalization;
// Small helpers for the JSON files that Codex and Claude Code keep.
static class Json {
 static JavaScriptSerializer Maker(){return new JavaScriptSerializer{MaxJsonLength=int.MaxValue,RecursionLimit=1000};}
 public static object Read(string line){try{return Maker().DeserializeObject(line);}catch(Exception){return null;}}
 public static object Get(object o,string k){var d=o as Dictionary<string,object>;object v;return d!=null&&d.TryGetValue(k,out v)?v:null;}
 public static string Str(object o,string k){return Get(o,k) as string;}
 public static bool Yes(object o,string k){object v=Get(o,k);return v is bool&&(bool)v;}
 public static bool Num(object o,string k,out double n){
  object v=Get(o,k);n=0;
  if(v is int||v is long||v is decimal||v is double){n=Convert.ToDouble(v,CultureInfo.InvariantCulture);return true;}
  return false;
 }
}
// Last recorded Codex limits, as in the Mac app.
static class Meter {
 static string Clock(DateTime t){return t.ToString("dd MMM, h:mm tt",CultureInfo.InvariantCulture);}
 public static Dictionary<string,string> Read(string home){
  var result=new Dictionary<string,string>();var best=DateTime.MinValue;var now=DateTime.UtcNow;
  for(int day=-1;day<=1;day++){
   var dir=Path.Combine(home,".codex","sessions",now.AddDays(-day).ToString("yyyy",CultureInfo.InvariantCulture),now.AddDays(-day).ToString("MM",CultureInfo.InvariantCulture),now.AddDays(-day).ToString("dd",CultureInfo.InvariantCulture));
   if(!Directory.Exists(dir))continue;
   foreach(var f in new DirectoryInfo(dir).GetFiles("rollout-*.jsonl").OrderByDescending(x=>x.LastWriteTimeUtc).Take(6)){
    if(f.LastWriteTimeUtc<=best)continue;
    string tail;
    using(var fs=new FileStream(f.FullName,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)){
     fs.Seek(Math.Max(0,fs.Length-2097152),SeekOrigin.Begin);
     using(var r=new StreamReader(fs,Encoding.UTF8))tail=r.ReadToEnd();
    }
    foreach(var line in tail.Split('\n').Reverse()){
     if(line.Length>65536||line.IndexOf("\"rate_limits\"",StringComparison.Ordinal)<0)continue;
     var a=Json.Read(line);var pay=Json.Get(a,"payload");var lim=Json.Get(pay,"rate_limits");
     DateTime t;
     if(Json.Str(pay,"type")!="token_count"||Json.Str(lim,"limit_id")!="codex")continue;
     if(!DateTime.TryParse(Json.Str(a,"timestamp"),CultureInfo.InvariantCulture,DateTimeStyles.AdjustToUniversal|DateTimeStyles.AssumeUniversal,out t)||t<=best||t>now.AddMinutes(1))continue;
     best=t;result=new Dictionary<string,string>();result["stamp"]=Clock(t.ToLocalTime());
     Window(lim,"primary",300,"session",now,result);Window(lim,"secondary",10080,"weekly",now,result);
     double b;var bal=Json.Str(Json.Get(lim,"credits"),"balance");
     if(bal!=null&&double.TryParse(bal,NumberStyles.Float,CultureInfo.InvariantCulture,out b))result["credits"]=bal;
     break;
    }
   }
  }
  return result;
 }
 static void Window(object lim,string key,int minutes,string name,DateTime now,Dictionary<string,string> to){
  var w=Json.Get(lim,key);double m,used,reset;
  if(!Json.Num(w,"window_minutes",out m)||(int)m!=minutes||!Json.Num(w,"used_percent",out used)||!Json.Num(w,"resets_at",out reset))return;
  var at=new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc).AddSeconds(reset);if(at<=now)return;
  to[name]=Math.Round(Math.Max(0,Math.Min(100,100-used)),MidpointRounding.AwayFromZero).ToString(CultureInfo.InvariantCulture);
  to[name+"Reset"]=Clock(at.ToLocalTime());
 }
}
// Complete Codex and Claude Code chats kept on this PC. Messages only, no tool output.
static class Chats {
 [DllImport("shell32.dll")] static extern int SHGetKnownFolderPath([MarshalAs(UnmanagedType.LPStruct)] Guid id,uint flags,IntPtr token,out IntPtr path);
 public static string Home{get{return Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);}}
 public static string Downloads(){
  IntPtr p;string path=null;
  if(SHGetKnownFolderPath(new Guid("374DE290-123F-4565-9164-39C4925E467B"),0,IntPtr.Zero,out p)==0){path=Marshal.PtrToStringUni(p);Marshal.FreeCoTaskMem(p);}
  return Path.Combine(string.IsNullOrEmpty(path)?Path.Combine(Home,"Downloads"):path,"HALO");
 }
 static List<FileInfo> Files(string home,string service){
  var list=new List<FileInfo>();
  if(service=="Claude"){
   var root=new DirectoryInfo(Path.Combine(home,".claude","projects"));
   // Claude keeps helper agents in deeper folders.
   if(root.Exists)foreach(var d in root.GetDirectories())list.AddRange(d.GetFiles("*.jsonl"));
  }else{
   var root=new DirectoryInfo(Path.Combine(home,".codex","sessions"));
   if(root.Exists)list.AddRange(root.GetFiles("rollout-*.jsonl",SearchOption.AllDirectories));
  }
  return list.OrderByDescending(f=>f.LastWriteTimeUtc).ToList();
 }
 static string Clean(string t){return Regex.Replace(t,"<system-reminder>.*?</system-reminder>","",RegexOptions.Singleline).Trim();}
 static readonly string[] Skip={"<environment_context","<user_instructions","<turn_aborted","<permissions","# AGENTS.md","<image name","</image"};
 static string Text(object content){
  var plain=content as string;if(plain!=null)return Clean(plain);
  var parts=content as object[];if(parts==null)return "";
  var all=new List<string>();
  foreach(var b in parts){
   var kind=Json.Str(b,"type");
   if(kind=="image"||kind=="input_image")all.Add("[Image]");
   if(kind!="text"&&kind!="input_text"&&kind!="output_text")continue;
   var t=Clean(Json.Str(b,"text")??"");
   if(t!=""&&!Skip.Any(x=>t.StartsWith(x,StringComparison.Ordinal)))all.Add(t);
  }
  return string.Join("\n\n",all.ToArray());
 }
 // Returns false for helper sessions and empty chats.
 static bool Export(FileInfo file,string service,out string title,out string text,out int count){
  var chat=new List<string>();var body=new StringBuilder();string last="",first="",named="";title="";text="";count=0;
  Action<string,string> add=(who,t)=>{
   if(t=="")return;
   if(first==""&&who=="You")first=t.Substring(0,Math.Min(50,t.Length));
   if(who==last)body.Append("\n\n"+t);
   else{if(last!="")chat.Add(body.ToString());body.Clear();body.Append("=== "+who+" ===\n"+t);last=who;}
  };
  using(var fs=new FileStream(file.FullName,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete))
  using(var r=new StreamReader(fs,Encoding.UTF8)){
   string line;
   while((line=r.ReadLine())!=null){
    if(service=="Codex"){
     var head=line.Substring(0,Math.Min(400,line.Length));bool meta=head.Contains("\"session_meta\"");
     if(!meta&&!(head.Contains("\"response_item\"")&&head.Contains("\"message\"")))continue;
     var o=Json.Read(line);var p=Json.Get(o,"payload");
     if(Json.Str(o,"type")=="session_meta"){if(Json.Get(p,"source") is Dictionary<string,object>)return false;continue;}
     var role=Json.Str(p,"role");
     if(Json.Str(p,"type")=="message"&&(role=="user"||role=="assistant"))add(role=="user"?"You":"Codex",Text(Json.Get(p,"content")));
    }else{
     if(!line.Contains("\"user\"")&&!line.Contains("\"assistant\"")&&!line.Contains("\"custom-title\"")&&!line.Contains("\"queued_command\""))continue;
     var o=Json.Read(line);var kind=Json.Str(o,"type");
     if(kind=="custom-title"){named=Json.Str(o,"customTitle")??named;continue;}
     if(Json.Yes(o,"isMeta")||Json.Yes(o,"isSidechain")||Json.Yes(o,"isCompactSummary"))continue;
     var extra=Json.Get(o,"attachment");
     if(kind=="attachment"&&Json.Str(extra,"type")=="queued_command"&&Json.Str(extra,"commandMode")=="prompt")add("You",Text(Json.Get(extra,"prompt")));
     if(kind=="user"||kind=="assistant")add(kind=="user"?"You":"Claude",Text(Json.Get(Json.Get(o,"message"),"content")));
    }
   }
  }
  if(last!="")chat.Add(body.ToString());
  if(chat.Count==0)return false;
  title=named!=""?named:first!=""?first:"Chat";text=string.Join("\n\n",chat.ToArray());count=chat.Count;return true;
 }
 static bool Write(FileInfo file,string service,string folder,out int count){
  string title,text;if(!Export(file,service,out title,out text,out count))return false;
  Directory.CreateDirectory(folder);
  var safe=Regex.Replace(Regex.Replace(title,"[\\x00-\\x1f/\\\\:*?\"<>|]"," "),"\\s+"," ").Trim();if(safe.Length>50)safe=safe.Substring(0,50).Trim();
  var id=Path.GetFileNameWithoutExtension(file.Name);id=id.Substring(Math.Max(0,id.Length-8));
  var path=Path.Combine(folder,service+"-"+file.LastWriteTime.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture)+"-"+safe+"-"+id+".txt");
  File.WriteAllText(path,(title+"\n"+service+" · "+count+" messages\n\n"+text+"\n").Replace("\r\n","\n").Replace("\n","\r\n"),new UTF8Encoding(true));
  // The id keeps one file per chat, so saving again updates it.
  foreach(var old in Directory.GetFiles(folder,service+"-*-"+id+".txt"))if(!string.Equals(old,path,StringComparison.OrdinalIgnoreCase))File.Delete(old);
  return true;
 }
 public static bool Save(string home,string folder,string service,bool all,out int chats,out int messages){
  chats=0;messages=0;
  foreach(var s in all?new[]{"Claude","Codex"}:new[]{service})foreach(var f in Files(home,s)){
   int n;if(!Write(f,s,folder,out n))continue;
   chats++;messages+=n;if(!all)break;
  }
  return chats>0;
 }
 // Builds sample files in a temporary folder and checks reading and saving.
 public static bool SelfTest(){
  var root=Path.Combine(Path.GetTempPath(),"halo-test-"+Guid.NewGuid().ToString("N"));
  try{
   var now=DateTime.UtcNow;var day=Path.Combine(root,".codex","sessions",now.ToString("yyyy",CultureInfo.InvariantCulture),now.ToString("MM",CultureInfo.InvariantCulture),now.ToString("dd",CultureInfo.InvariantCulture));
   var claude=Path.Combine(root,".claude","projects","sample");Directory.CreateDirectory(day);Directory.CreateDirectory(claude);
   long reset=(long)(now.AddHours(2)-new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc)).TotalSeconds;
   File.WriteAllText(Path.Combine(day,"rollout-sample-11111111.jsonl"),
    "{\"type\":\"session_meta\",\"payload\":{\"source\":\"vscode\"}}\n{\"type\":\"response_item\",\"payload\":{\"type\":\"message\",\"role\":\"user\",\"content\":[{\"type\":\"input_text\",\"text\":\"Hello नमस्ते\"}]}}\n{\"type\":\"response_item\",\"payload\":{\"type\":\"message\",\"role\":\"assistant\",\"content\":[{\"type\":\"output_text\",\"text\":\"Hi\"}]}}\n"+
    "{\"timestamp\":\""+now.ToString("yyyy-MM-ddTHH:mm:ss.fff",CultureInfo.InvariantCulture)+"Z\",\"type\":\"event_msg\",\"payload\":{\"type\":\"token_count\",\"rate_limits\":{\"limit_id\":\"codex\",\"primary\":{\"used_percent\":13.0,\"window_minutes\":300,\"resets_at\":"+reset+"},\"credits\":{\"balance\":\"7\"}}}}\n");
   File.WriteAllText(Path.Combine(claude,"sample-22222222.jsonl"),"{\"type\":\"user\",\"message\":{\"role\":\"user\",\"content\":\"Question\"}}\n{\"type\":\"assistant\",\"message\":{\"role\":\"assistant\",\"content\":[{\"type\":\"text\",\"text\":\"Answer\"}]}}\n");
   var m=Meter.Read(root);string v;
   if(!m.TryGetValue("session",out v)||v!="87"||!m.TryGetValue("credits",out v)||v!="7")return false;
   int chats,messages;var folder=Path.Combine(root,"out");
   if(!Save(root,folder,"",true,out chats,out messages)||chats!=2||messages!=4)return false;
   return Directory.GetFiles(folder,"Codex-*.txt").Length==1&&File.ReadAllText(Directory.GetFiles(folder,"Codex-*.txt")[0]).Contains("Hello नमस्ते")&&File.ReadAllText(Directory.GetFiles(folder,"Claude-*.txt")[0]).Contains("Answer");
  }catch(Exception){return false;}
  finally{try{Directory.Delete(root,true);}catch(Exception){}}
 }
}
class Halo:Form {
 [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint pid);
 Panel box=new Panel();Label meter=new Label(),hint=new Label();
 TextBox scratch=new TextBox{MaxLength=0};string mode="mini",previous="";bool drag=false;Point down,origin;
 void Btn(string title,int x,int y,int w,Action act){
  var b=new Button{Text=title,Bounds=new Rectangle(x,y,w,31),BackColor=Color.AliceBlue,FlatStyle=FlatStyle.Flat,Cursor=Cursors.Hand};
  b.FlatAppearance.BorderSize=0;b.Click+=(o,e)=>{try{act();}catch(Exception ex){hint.Text=ex.Message;}};
  box.Controls.Add(b);
 }
 void View(string m){
  mode=m;int right=Right,bottom=Bottom;
  box.Visible=m!="mini";
  ClientSize=m=="mini"?new Size(110,106):new Size(320,m=="full"?526:280);
  box.Bounds=new Rectangle(3,3,314,Math.Max(0,Height-110));
  var a=Screen.FromPoint(new Point(right-1,bottom-1)).WorkingArea;
  Location=new Point(Math.Max(a.Left,Math.Min(right-Width,a.Right-Width)),Math.Max(a.Top,Math.Min(bottom-Height,a.Bottom-Height)));Invalidate();
 }
 dynamic speaker;
 void Speak(string words){
  try{
   if(speaker==null){
    dynamic v=Activator.CreateInstance(Type.GetTypeFromProgID("SAPI.SpVoice"));
    dynamic list=v.GetVoices("Language=409","");
    for(int i=0;i<list.Count;i++){dynamic item=list.Item(i);if(i==0||((string)item.GetDescription()).IndexOf("Samantha",StringComparison.OrdinalIgnoreCase)>=0){v.Voice=item;speaker=v;}}
   }
   if(speaker!=null)speaker.Speak(words,3);else hint.Text="No US English voice found. Text alerts only.";
  }catch{hint.Text="No US English voice found. Text alerts only.";}
 }
 // Claude usage from the HALO Chrome extension. Loopback only; web pages are refused.
 TcpListener bridge;
 void Listen(){
  try{bridge=new TcpListener(IPAddress.Loopback,47615);bridge.Start();}catch(SocketException){bridge=null;return;}
  Task.Run(()=>{
   while(true){
    TcpClient c;
    try{c=bridge.AcceptTcpClient();}catch(Exception){return;}
    try{using(c)Serve(c);}catch(Exception){}
   }
  });
 }
 void Serve(TcpClient c){
  c.ReceiveTimeout=2000;c.SendTimeout=2000;
  var s=c.GetStream();var data=new List<byte>();var buf=new byte[2048];
  int end=-1,size=0;string status="403 Forbidden";
  while(data.Count<=8192){
   int n=s.Read(buf,0,buf.Length);if(n==0)return;
   data.AddRange(buf.Take(n));
   if(end<0){
    string head=Encoding.ASCII.GetString(data.ToArray());end=head.IndexOf("\r\n\r\n",StringComparison.Ordinal);
    if(end<0)continue;
    head=head.Substring(0,end);
    var len=Regex.Match(head,@"\r\ncontent-length:\s*(\d{1,4})\s*(\r|$)",RegexOptions.IgnoreCase);
    if(!head.StartsWith("POST /claude ",StringComparison.Ordinal)||!Regex.IsMatch(head,@"\r\nx-halo:\s*1\s*(\r|$)",RegexOptions.IgnoreCase)||!Regex.IsMatch(head,@"\r\norigin:\s*chrome-extension://",RegexOptions.IgnoreCase)||!len.Success)break;
    size=int.Parse(len.Groups[1].Value);end+=4;if(size<1||size>4096)break;
   }
   if(data.Count>=end+size){
    var d=new JavaScriptSerializer().Deserialize<Dictionary<string,string>>(Encoding.UTF8.GetString(data.ToArray(),end,size));
    if(d!=null){BeginInvoke(new Action(()=>Feed("Claude",d)));status="204 No Content";}
    break;
   }
  }
  var reply=Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");s.Write(reply,0,reply.Length);
 }
 static string Get(Dictionary<string,string> d,string k){string v;return d!=null&&d.TryGetValue(k,out v)&&v!=null?(v.Length>60?v.Substring(0,60):v):"";}
 readonly Dictionary<string,Dictionary<string,string>> last=new Dictionary<string,Dictionary<string,string>>();
 readonly Dictionary<string,DateTime> seen=new Dictionary<string,DateTime>();
 readonly Dictionary<string,double> autoSaved=new Dictionary<string,double>();
 readonly HashSet<string> asked=new HashSet<string>();
 string current="",target="";DateTime hold=DateTime.MinValue,spoke=DateTime.MinValue;bool reading,saving;
 static string Title(string service){return service=="Codex"?"ChatGPT Codex":service;}
 bool Asking(){return target!=""&&DateTime.Now<hold;}
 static bool Lowest(Dictionary<string,string> d,out double low){
  low=101;
  foreach(var k in new[]{"session","weekly"}){double n;if(double.TryParse(Get(d,k),NumberStyles.Float,CultureInfo.InvariantCulture,out n)&&n<low)low=n;}
  return low<=100;
 }
 // Same rules as the Mac app: pop up on a change, ask at 10%, save without asking from 5%.
 void Feed(string service,Dictionary<string,string> d){
  if(Get(d,"session")==""&&Get(d,"weekly")==""&&Get(d,"credits")=="")return;
  Dictionary<string,string> old;last.TryGetValue(service,out old);last[service]=d;seen[service]=DateTime.Now;
  if(current=="")current=service;
  double low;
  if(Lowest(d,out low)){
   if(low>10){asked.Remove(service);autoSaved.Remove(service);}
   else if(low<=5&&(!autoSaved.ContainsKey(service)||autoSaved[service]!=low)){
    bool first=!autoSaved.ContainsKey(service);autoSaved[service]=low;asked.Add(service);SaveChats(false,service,true,!first);if(first)return;
   }else if(!asked.Contains(service)&&mode!="full"){
    asked.Add(service);target=service;meter.Text=Title(service)+" limit almost over\n"+Get(low)+"% left";hint.Text="Would you like to save this chat?";View("alert");
    Speak("Your "+Title(service)+" limit is almost over. "+Get(low)+" percent left. Would you like to save this chat?");hold=DateTime.Now.AddSeconds(60);return;
   }
  }
  if(mode=="full"||Asking())return;
  bool changed=old!=null&&new[]{"session","weekly","credits"}.Any(k=>Get(old,k)!=""&&Get(d,k)!=""&&Get(old,k)!=Get(d,k));
  if(changed){
   ShowUsage(service);hold=DateTime.Now.AddSeconds(22);
   if((DateTime.Now-spoke).TotalSeconds>=60){spoke=DateTime.Now;Speak(Title(service)+" usage changed. "+UsageWords(d)+" Would you like to save your chat?");}
  }else if(service==current&&DateTime.Now>=hold)ShowUsage(service);
 }
 static string Get(double n){return n.ToString("0.##",CultureInfo.InvariantCulture);}
 static string UsageWords(Dictionary<string,string> d){
  string t="";
  if(Get(d,"session")!="")t+=Get(d,"session")+" percent left on your five hour limit. ";
  if(Get(d,"sessionReset")!="")t+="It resets "+Get(d,"sessionReset")+". ";
  if(Get(d,"weekly")!="")t+=Get(d,"weekly")+" percent left this week. ";
  if(Get(d,"credits")!="")t+=Get(d,"credits")+" credits left.";
  return t;
 }
 void ShowUsage(string service){
  target="";
  Dictionary<string,string> d;
  bool fresh=last.TryGetValue(service,out d)&&(service!="Claude"||DateTime.Now-seen[service]<TimeSpan.FromHours(1));
  if(!fresh){
   meter.Text=(service==""?"HALO":Title(service))+"\nUsage not connected";
   hint.Text=service=="Claude"?"Open Claude usage in Chrome with HALO.\nSave this chat?":"Usage unavailable. Save this chat?";
  }else{
   Func<string,string> pct=k=>Get(d,k)==""?"—":Get(d,k)+"%";
   meter.Text=Title(service)+" · 5 hours "+pct("session")+" left\nWeekly "+pct("weekly")+" left";
   hint.Text="Credits "+(Get(d,"credits")==""?"—":Get(d,"credits"))+(Get(d,"sessionReset")==""?"":" · Resets "+Get(d,"sessionReset"))+"\nSave this chat?";
  }
  View("alert");
 }
 void ReadCodex(){
  if(reading)return;reading=true;
  Task.Run(()=>{
   Dictionary<string,string> d=null;
   try{d=Meter.Read(Chats.Home);}catch(Exception){}
   try{BeginInvoke(new Action(()=>{reading=false;if(d!=null)Feed("Codex",d);}));}catch(InvalidOperationException){}
  });
 }
 void SaveChats(bool all,string service,bool auto,bool quiet){
  if(!auto){
   target="";
   if(!all&&service=="Gemini"){meter.Text="Not saved";hint.Text="Use Save chat in Chrome for Gemini.";View("alert");return;}
   meter.Text="Saving...";hint.Text=all?"All Claude and Codex chats":"Latest "+(service=="Claude"?"Claude":"Codex")+" chat";
  }
  if(saving)return;saving=true;
  var name=service=="Claude"?"Claude":"Codex";
  Task.Run(()=>{
   int chats=0,messages=0;string error="",folder="";
   try{folder=Chats.Downloads();if(!Chats.Save(Chats.Home,folder,name,all,out chats,out messages))error="No "+(all?"":name+" ")+"chat found on this PC.";}catch(Exception ex){error=ex.Message;}
   try{BeginInvoke(new Action(()=>{
    saving=false;
    if(quiet||(auto&&mode=="full"))return;
    hold=DateTime.Now.AddSeconds(22);
    meter.Text=error!=""?"Not saved":chats==1?"Chat saved":chats+" chats saved";
    hint.Text=error!=""?error:messages+" messages in Downloads\\HALO"+(auto?"\n"+Title(service)+" limit is almost over":"");
    if(mode!="full")View("alert");
    Speak(error!=""?"The chat was not saved.":auto?"Your "+Title(service)+" limit is almost over. Your chat was saved to Downloads.":chats==1?"Your chat was saved.":chats+" chats were saved.");
    if(error==""&&!auto)Process.Start("explorer.exe","\""+folder+"\"");
   }));}catch(InvalidOperationException){}
  });
 }
 void StopVoice(){try{if(speaker!=null)speaker.Speak("",3);}catch(Exception){}ShowUsage(current);}
 void Poll(){
  var h=GetForegroundWindow();if(h==Handle)return;
  try{
   uint pid;GetWindowThreadProcessId(h,out pid);
   string name;using(var proc=Process.GetProcessById((int)pid))name=proc.ProcessName.ToLowerInvariant();
   if(previous!=name){
    previous=name;
    string service=name=="claude"?"Claude":name=="chatgpt"||name=="codex"?"Codex":name=="gemini"?"Gemini":"";
    if(service!=""){current=service;if(mode!="full"&&!Asking())ShowUsage(service);return;}
   }
   if(mode=="alert"&&hold!=DateTime.MinValue&&DateTime.Now>hold){hold=DateTime.MinValue;ShowUsage(current);}
  }catch(Exception){previous="";}
 }
 string Content(){return scratch.Text;}
 void Save(){
  string t=Content();if(t==""){View("full");scratch.Focus();return;}
  using(var d=new SaveFileDialog{FileName="HALO-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+".txt",Filter="Text|*.txt"})if(d.ShowDialog(this)==DialogResult.OK){File.WriteAllText(d.FileName,t,Encoding.UTF8);hint.Text="Saved on this PC.";}
 }
 Halo(){
  Text="HALO • TOKENIQ";FormBorderStyle=FormBorderStyle.None;StartPosition=FormStartPosition.Manual;TopMost=true;DoubleBuffered=true;
  Font=new Font("Segoe UI",10);ForeColor=Color.FromArgb(18,44,76);BackColor=TransparencyKey=Color.Magenta;box.BackColor=Color.White;Controls.Add(box);
  meter.Bounds=new Rectangle(6,7,302,49);meter.Font=new Font("Segoe UI",12,FontStyle.Bold);meter.TextAlign=ContentAlignment.MiddleCenter;meter.Text="HALO · Local notes";
  hint.Bounds=new Rectangle(8,55,298,39);hint.TextAlign=ContentAlignment.MiddleCenter;hint.Text="Click the face for settings.";box.Controls.AddRange(new Control[]{meter,hint});
  meter.UseMnemonic=hint.UseMnemonic=false;
  Btn("Save chat",12,96,92,()=>SaveChats(false,target!=""?target:current,false,false));Btn("Save all",110,96,92,()=>SaveChats(true,"",false,false));Btn("Stop voice",208,96,94,StopVoice);
  Btn("Possible hallucination? Copy review",12,134,290,()=>{var t=Content();if(t.Length==0){View("full");scratch.Focus();return;}Clipboard.SetText("Check for hallucinations, cite primary evidence, mark uncertainty and give a corrected answer.\r\n\r\n"+t);hint.Text="Copied. Paste into your AI chat.";});
  scratch.SetBounds(12,190,290,130);scratch.Multiline=true;scratch.ScrollBars=ScrollBars.Vertical;box.Controls.Add(scratch);
  scratch.TextChanged+=(o,e)=>{meter.Text=Encoding.UTF8.GetByteCount(scratch.Text)+" bytes pasted";hint.Text="Save locally or copy a review prompt.";};
  Btn("Save text",12,335,92,Save);Btn("Bubble",110,335,92,()=>ShowUsage(current));Btn("Quit",208,335,94,()=>Close());
  box.Controls.Add(new Label{Text="Paste chat above to review.\nClaude usage comes from HALO in Chrome.",Bounds=new Rectangle(12,371,296,42)});
  var area=Screen.PrimaryScreen.WorkingArea;Location=new Point(area.Right-345,area.Bottom-555);ClientSize=new Size(320,526);View("mini");
  var menu=new ContextMenuStrip();menu.Items.Add("Open HALO",null,(o,e)=>View("full"));menu.Items.Add("Quit",null,(o,e)=>Close());ContextMenuStrip=menu;
  var timer=new System.Windows.Forms.Timer{Interval=800};timer.Tick+=(o,e)=>Poll();timer.Start();
  var codex=new System.Windows.Forms.Timer{Interval=20000};codex.Tick+=(o,e)=>ReadCodex();codex.Start();Shown+=(o,e)=>ReadCodex();
  HandleCreated+=(o,e)=>{if(bridge==null)Listen();};
  FormClosed+=(o,e)=>{timer.Stop();codex.Stop();if(bridge!=null)bridge.Stop();};
 }
 protected override bool ShowWithoutActivation{get{return true;}}
 protected override void OnMouseDown(MouseEventArgs e){if(e.Button!=MouseButtons.Left)return;down=Cursor.Position;origin=Location;drag=false;Capture=true;}
 protected override void OnMouseMove(MouseEventArgs e){if(!Capture||e.Button!=MouseButtons.Left)return;var d=Point.Subtract(Cursor.Position,new Size(down));if(Math.Abs(d.X)+Math.Abs(d.Y)>4)drag=true;if(drag)Location=Point.Add(origin,new Size(d));}
 protected override void OnMouseUp(MouseEventArgs e){Capture=false;if(!drag&&e.Button==MouseButtons.Left){if(mode=="full")ShowUsage(current);else View("full");}}
 protected override void OnPaint(PaintEventArgs e){
  var g=e.Graphics;g.SmoothingMode=System.Drawing.Drawing2D.SmoothingMode.AntiAlias;g.TranslateTransform(Width-55,Height-54);g.RotateTransform(9);
  using(var b=new System.Drawing.Drawing2D.LinearGradientBrush(new Point(-30,-40),new Point(35,40),Color.LightCyan,Color.CornflowerBlue))g.FillEllipse(b,-46,-40,92,80);
  g.FillEllipse(Brushes.DodgerBlue,-51,-12,13,26);g.FillEllipse(Brushes.DodgerBlue,39,-12,12,26);
  g.FillEllipse(Brushes.MidnightBlue,-36,-29,69,57);
  using(var pen=new Pen(Color.Aquamarine,6)){pen.StartCap=pen.EndCap=System.Drawing.Drawing2D.LineCap.Round;g.DrawLine(pen,-18,-9,-18,1);g.DrawLine(pen,12,-9,12,1);pen.Width=3;g.DrawArc(pen,-10,4,15,10,15,150);}
 }
 [STAThread] static void Main(string[] args){
 if(args.Contains("--test")){if(!Chats.SelfTest())Environment.Exit(1);return;}
 Application.EnableVisualStyles();Application.Run(new Halo());}
}
