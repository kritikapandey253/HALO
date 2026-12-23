import Cocoa
import WebKit
// A non-activating panel can stay above other apps in full screen.
class Floating:NSPanel {override var canBecomeKey:Bool{return true}}
class Halo: NSObject, NSApplicationDelegate, WKScriptMessageHandler, NSSpeechSynthesizerDelegate, WKNavigationDelegate {
 var archive:URL {FileManager.default.urls(for:.applicationSupportDirectory,in:.userDomainMask)[0].appendingPathComponent("TOKENIQ-HALO/chats.json")}
 let mic=Listener()
 let bridge=Bridge()
 let claude=ClaudePage()
 let appUsage=AppUsage()
 var previous=""
 var win:NSWindow!
 var web:WKWebView!
 let voices = ["Samantha"].compactMap { name -> (String,NSSpeechSynthesizer.VoiceName)? in
 guard let id=NSSpeechSynthesizer.availableVoices.first(where:{ (NSSpeechSynthesizer.attributes(forVoice:$0)[.name] as? String)==name }) else{return nil}
 return (name,id)
 }
 var voice:NSSpeechSynthesizer?
 let test=CommandLine.arguments.contains("--check")
 func applicationDidFinishLaunching(_ n:Notification){
 let menu=NSMenu()
 let appMenu=NSMenu()
 menu.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu=appMenu
 appMenu.addItem(withTitle:"Quit HALO",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
 let edit=NSMenu(title:"Edit")
 menu.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu=edit
 for (name,key) in [("Select All","a"),("Undo","z"),("Cut","x"),("Copy","c"),("Paste","v")] {edit.addItem(withTitle:name,action:NSSelectorFromString(name=="Select All" ? "selectAll:" : name.prefix(1).lowercased()+name.dropFirst()+":"),keyEquivalent:key)}
 NSApp.mainMenu=menu
 let area=NSScreen.main!.visibleFrame
 win=Floating(contentRect:NSRect(x:area.maxX-146,y:area.midY-60,width:124,height:120),styleMask:[.borderless,.nonactivatingPanel],backing:.buffered,defer:false)
 win.isOpaque=false;win.backgroundColor = .clear;win.hasShadow=false
 win.title="HALO  ·  TOKENIQ"
 (win as? NSPanel)?.hidesOnDeactivate=false
 win.level = .floating
 win.collectionBehavior=[.canJoinAllSpaces,.fullScreenAuxiliary]
 win.appearance=NSAppearance(named:.darkAqua)
 let config=WKWebViewConfiguration()
 config.userContentController.add(self,name:"halo")
 web=WKWebView(frame:win.contentView!.bounds,configuration:config)
 web.setValue(false,forKey:"drawsBackground")
 win.contentView=web
 Timer.scheduledTimer(withTimeInterval:0.8,repeats:true){[weak self] _ in self?.watchChat()}
 web.navigationDelegate=self
 let url=Bundle.main.url(forResource:"desk",withExtension:"html")!
 web.loadFileURL(url,allowingReadAccessTo:url)
 if !test {win.orderFrontRegardless()}
 }
 func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!){
 if !test {
 mic.status={ [weak self] line in self?.web.callAsyncJavaScript("micStatus(line,on)",arguments:["line":line,"on":self?.mic.enabled ?? false],in:nil,in:.page,completionHandler:nil)}
 mic.answer={ [weak self] action in self?.web.callAsyncJavaScript("respond(action)",arguments:["action":action],in:nil,in:.page,completionHandler:nil)}
 if !UserDefaults.standard.bool(forKey:"muted"){NSApp.activate(ignoringOtherApps:true);mic.enable()}else{mic.status("Mic off")}
 }
 if !test {
 // Show the last Claude reading after a restart until Chrome sends the next one.
 if let old=UserDefaults.standard.dictionary(forKey:"claudeReading") as? [String:String],let at=Double(old["at"] ?? ""),Date().timeIntervalSince1970*1000-at<3600000 {
 web.callAsyncJavaScript("claudeFeed(data)",arguments:["data":old],in:nil,in:.page,completionHandler:nil)
 }
 bridge.receive={ [weak self] data in
 // The account signed in inside HALO wins over the one in Chrome.
 if self?.claude.fresh==true || self?.appUsage.chosen==true {return}
 var kept=data;kept["at"]=String(Date().timeIntervalSince1970*1000)
 UserDefaults.standard.set(kept,forKey:"claudeReading")
 self?.web.callAsyncJavaScript("claudeFeed(data)",arguments:["data":data],in:nil,in:.page,completionHandler:nil)}
 bridge.start()
 claude.text={ [weak self] t in
 self?.web.callAsyncJavaScript("return claudePage(text)",arguments:["text":t],in:nil,in:.page){r in
 guard case .success(let v)=r,var kept=v as? [String:String] else{return}
 kept["at"]=String(Date().timeIntervalSince1970*1000);UserDefaults.standard.set(kept,forKey:"claudeReading");self?.claude.gotReading()
 }
 }
 appUsage.reading={ [weak self] r in
 var kept=r;kept["at"]=String(Date().timeIntervalSince1970*1000);UserDefaults.standard.set(kept,forKey:"claudeReading")
 self?.web.callAsyncJavaScript("claudeFeed(data)",arguments:["data":r],in:nil,in:.page,completionHandler:nil)
 }
 appUsage.start()
 if !appUsage.chosen {claude.start()}
 if CommandLine.arguments.contains("--claude-app") {appUsage.ask()}
 if CommandLine.arguments.contains("--connect-claude") {claude.open(show:true)}
 }
 if test {web.evaluateJavaScript("checkHalo()"){v,e in print(v ?? e as Any);exit(v as? String == "PASS" ? 0:1)}}
 }
 func refreshMeter(_ speak:Bool=false){
 DispatchQueue.global(qos:.utility).async{
 let data=Meter.read()
 DispatchQueue.main.async{
 self.web.callAsyncJavaScript("setMeter(data,speak)",arguments:["data":data,"speak":speak],in:nil,in:.page,completionHandler:nil)
 }
 }
 }
 func watchChat(){
 guard !web.isLoading,let id=NSWorkspace.shared.frontmostApplication?.bundleIdentifier,id != Bundle.main.bundleIdentifier,id != previous else{return}
 previous=id
 let names=["com.openai.chat":"ChatGPT","com.openai.codex":"ChatGPT","com.google.GeminiMacOS":"Gemini","com.google.Gemini":"Gemini","com.anthropic.claudefordesktop":"Claude","com.anthropic.Claude":"Claude"]
 web.callAsyncJavaScript("activate(name)",arguments:["name":names[id] ?? ""],in:nil,in:.page,completionHandler:nil)
 }
 func userContentController(_ c:WKUserContentController,didReceive m:WKScriptMessage){
 guard let d=m.body as? [String:String],let op=d["op"] else{return}
 switch op {
 case "limits":refreshMeter(true)
 case "load":
 refreshMeter()
 Timer.scheduledTimer(withTimeInterval:20,repeats:true){[weak self] _ in self?.refreshMeter()}
 web.callAsyncJavaScript("setVoices(names,chosen)",arguments:["names":voices.map{$0.0},"chosen":"Samantha"],in:nil,in:.page,completionHandler:nil)
 case "speaker":UserDefaults.standard.set(d["data"],forKey:"speaker")
 case "notes":
 let data=(try? String(contentsOf:archive,encoding:.utf8)) ?? UserDefaults.standard.string(forKey:"notes") ?? "[]"
 web.callAsyncJavaScript("restore(data)",arguments:["data":data],in:nil,in:.page,completionHandler:nil)
 case "save":
 if !test,let data=d["data"] {
 do {
 try FileManager.default.createDirectory(at:archive.deletingLastPathComponent(),withIntermediateDirectories:true,attributes:[.posixPermissions:0o700])
 try data.write(to:archive,atomically:true,encoding:.utf8)
 web.evaluateJavaScript("msg('Saved on this Mac')")
 } catch {web.evaluateJavaScript("msg('Save failed. Check disk space.')")}
 }
 case "savechat","saveall","autosave":
 let service=d["data"]=="Claude" ? "Claude":"Codex",all=op=="saveall"
 DispatchQueue.global(qos:.userInitiated).async{
 var r=Chats.save(service,all:all)
 if op=="autosave"{r["auto"]=service}
 let result=r
 DispatchQueue.main.async{
 self.web.callAsyncJavaScript("chatSaved(r)",arguments:["r":result],in:nil,in:.page,completionHandler:nil)
 if result["error"]==nil && op != "autosave" {NSWorkspace.shared.open(Chats.folder)}
 }
 }
 case "connect":if appUsage.app != nil {appUsage.ask()}else{claude.open(show:true)}
 case "folder":NSWorkspace.shared.activateFileViewerSelecting([archive])
 case "move":
 if let dx=Double(d["data"] ?? ""),let dy=Double(d["dy"] ?? "") {win.setFrameOrigin(NSPoint(x:win.frame.minX+dx,y:win.frame.minY-dy))}
 case "size":
 let right=win.frame.maxX,bottom=win.frame.minY
 let area=(win.screen ?? NSScreen.main!) .visibleFrame
 let small=d["data"]=="small",alert=d["data"]=="alert"
 let width:CGFloat=small ? 124:(alert ? 286:354),height:CGFloat=small ? 120:(alert ? 316:min(670,area.height-20))
 win.setFrame(NSRect(x:max(area.minX,min(area.maxX-width,right-width)),y:max(area.minY,min(area.maxY-height,bottom)),width:width,height:height),display:true)
 case "pin":win.level=d["data"]=="yes" ? .floating:.normal
 case "copy":NSPasteboard.general.clearContents();NSPasteboard.general.setString(d["data"] ?? "",forType:.string)
 case "mic":
 if mic.enabled {mic.enabled=false;mic.stop();mic.status("Mic off")}else{mic.enable()}
 UserDefaults.standard.set(!mic.enabled,forKey:"muted")
 case "muted": UserDefaults.standard.set(true,forKey:"muted")
 case "stop","talk":
 voice?.delegate=nil;voice?.stopSpeaking();voice=nil;mic.talking=false;mic.resume(0.4)
 if op=="talk" {
 let id=voices.first?.1
 guard let id=id,let v=NSSpeechSynthesizer(voice:id) else {web.evaluateJavaScript("finish(true)");return}
 mic.talking=true;mic.stop();mic.status("Samantha speaking");voice=v;v.delegate=self;v.rate=162
 if !v.startSpeaking(d["data"] ?? "") {mic.talking=false;mic.resume(0.4);web.evaluateJavaScript("finish(true)")}
 }
 default:break
 }
 }
 func speechSynthesizer(_ sender:NSSpeechSynthesizer,didFinishSpeaking ok:Bool){if sender===voice {mic.talking=false;if mic.enabled {mic.resume(0.45)}else{mic.status("Mic off")};web.evaluateJavaScript(ok ? "finish(false)" : "finish(true)")}}
 func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool{return false}
}
if CommandLine.arguments.contains("--save-check") {
 Chats.folder=URL(fileURLWithPath:CommandLine.arguments.last!)
 print(Chats.save("Claude",all:false),Chats.save("",all:true));exit(0)
}
let app=NSApplication.shared
let delegate=Halo()
app.delegate=delegate
app.setActivationPolicy(delegate.test ? .prohibited:.regular)
app.run()
