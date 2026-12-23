import Foundation
// Exports complete conversations that Codex and Claude Code already keep on this Mac. Messages only, no tool output.
enum Chats {
 struct Item {let service:String,url:URL,date:Date}
 static let home=FileManager.default.homeDirectoryForCurrentUser
 static var folder=home.appendingPathComponent("Downloads/HALO")
 static func files(_ service:String)->[Item]{
 let root=home.appendingPathComponent(service=="Claude" ? ".claude/projects":".codex/sessions")
 let keys:[URLResourceKey]=[.contentModificationDateKey,.isRegularFileKey]
 guard let walk=FileManager.default.enumerator(at:root,includingPropertiesForKeys:keys) else{return []}
 var out=[Item]()
 for case let u as URL in walk where u.pathExtension=="jsonl" {
 // Claude keeps helper agents in deeper folders.
 if service=="Claude" ? walk.level != 2:!u.lastPathComponent.hasPrefix("rollout-"){continue}
 guard let v=try? u.resourceValues(forKeys:Set(keys)),v.isRegularFile==true,let d=v.contentModificationDate else{continue}
 out.append(Item(service:service,url:u,date:d))
 }
 return out.sorted{$0.date>$1.date}
 }
 static func lines(_ url:URL,_ body:([String:Any])->Bool,_ want:(Data)->Bool){
 guard let data=try? Data(contentsOf:url,options:.mappedIfSafe) else{return}
 data.withUnsafeBytes{(raw:UnsafeRawBufferPointer) in
 guard let base=raw.baseAddress else{return}
 var at=0
 while at<raw.count {
 let next=memchr(base+at,10,raw.count-at).map{$0-UnsafeMutableRawPointer(mutating:base)} ?? raw.count
 if next>at {
 let more:Bool=autoreleasepool{
 let line=Data(bytesNoCopy:UnsafeMutableRawPointer(mutating:base+at),count:next-at,deallocator:.none)
 guard want(line),let o=(try? JSONSerialization.jsonObject(with:line)) as? [String:Any] else{return true}
 return body(o)
 }
 if !more{return}
 }
 at=next+1
 }
 }
 }
 static func has(_ d:Data,_ s:String,_ limit:Int=Int.max)->Bool{d.prefix(limit).range(of:Data(s.utf8)) != nil}
 static func clean(_ s:String)->String{
 s.replacingOccurrences(of:"(?s)<system-reminder>.*?</system-reminder>",with:"",options:.regularExpression).trimmingCharacters(in:.whitespacesAndNewlines)
 }
 static func text(_ content:Any?)->String{
 if let s=content as? String{return clean(s)}
 return ((content as? [[String:Any]]) ?? []).compactMap{b in
 switch b["type"] as? String {
 case "text","input_text","output_text":
 let t=clean(b["text"] as? String ?? "")
 return ["<environment_context","<user_instructions","<turn_aborted","<permissions","# AGENTS.md","<image name","</image"].contains{t.hasPrefix($0)} || t.isEmpty ? nil:t
 case "image","input_image":return "[Image]"
 default:return nil
 }
 }.joined(separator:"\n\n")
 }
 // Returns nil for helper sessions and empty chats.
 static func read(_ item:Item)->(title:String,text:String,count:Int)?{
 var out=[String](),title="",helper=false,last=""
 func add(_ who:String,_ t:String){
 guard !t.isEmpty else{return}
 if title.isEmpty,who=="You"{title=String(t.prefix(50))}
 if who==last{out[out.count-1]+="\n\n"+t}else{out.append("=== \(who) ===\n"+t);last=who}
 }
 if item.service=="Codex" {
 lines(item.url,{o in
 guard let p=o["payload"] as? [String:Any] else{return true}
 if o["type"] as? String=="session_meta"{helper=p["source"] is [String:Any];return !helper}
 guard p["type"] as? String=="message",let role=p["role"] as? String,role=="user" || role=="assistant" else{return true}
 add(role=="user" ? "You":"Codex",text(p["content"]));return true
 },{has($0,"\"session_meta\"",300) || (has($0,"\"response_item\"",300) && has($0,"\"message\"",400))})
 } else {
 var named=""
 lines(item.url,{o in
 let kind=o["type"] as? String
 if kind=="custom-title"{named=o["customTitle"] as? String ?? named;return true}
 if o["isMeta"] as? Bool==true || o["isSidechain"] as? Bool==true || o["isCompactSummary"] as? Bool==true{return true}
 if kind=="attachment",let a=o["attachment"] as? [String:Any],a["type"] as? String=="queued_command"{
 if a["commandMode"] as? String=="prompt"{add("You",text(a["prompt"]))}
 }
 if (kind=="user" || kind=="assistant"),let m=o["message"] as? [String:Any]{add(kind=="user" ? "You":"Claude",text(m["content"]))}
 return true
 },{l in ["\"user\"","\"assistant\"","\"custom-title\"","\"queued_command\""].contains{has(l,$0)}})
 if !named.isEmpty{title=named}
 }
 return helper || out.isEmpty ? nil:(title.isEmpty ? "Chat":title,out.joined(separator:"\n\n"),out.count)
 }
 static func write(_ item:Item)throws->(name:String,count:Int)?{
 guard let chat=read(item) else{return nil}
 try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
 let day=DateFormatter();day.locale=Locale(identifier:"en_US_POSIX");day.dateFormat="yyyy-MM-dd"
 let safe=chat.title.components(separatedBy:CharacterSet(charactersIn:"/\\:*?\"<>|").union(.controlCharacters)).joined(separator:" ").split(separator:" ").joined(separator:" ").prefix(50)
 // The id keeps one file per chat, so saving again updates it.
 let id=item.url.deletingPathExtension().lastPathComponent.suffix(8)
 if let all=try? FileManager.default.contentsOfDirectory(at:folder,includingPropertiesForKeys:nil){
 for old in all where old.lastPathComponent.hasPrefix(item.service+"-") && old.lastPathComponent.hasSuffix("-\(id).txt"){try? FileManager.default.removeItem(at:old)}
 }
 let url=folder.appendingPathComponent("\(item.service)-\(day.string(from:item.date))-\(safe)-\(id).txt")
 try "\(chat.title)\n\(item.service) · \(chat.count) messages\n\n\(chat.text)\n".write(to:url,atomically:true,encoding:.utf8)
 try? FileManager.default.setAttributes([.posixPermissions:0o600],ofItemAtPath:url.path)
 return (url.lastPathComponent,chat.count)
 }
 static func save(_ service:String,all:Bool)->[String:String]{
 var done=0,messages=0,name=""
 do {
 for s in all ? ["Claude","Codex"]:[service] {
 for item in files(s){
 guard let r=try write(item) else{continue}
 done+=1;messages+=r.count;name=r.name
 if !all{break}
 }
 }
 } catch {return ["error":"Could not write to Downloads. Allow HALO in Privacy & Security."]}
 return done==0 ? ["error":"No \(all ? "":service+" ")chat found on this Mac."]:["chats":String(done),"messages":String(messages),"name":name]
 }
}
