import Foundation
enum Meter {
 static func read()->[String:String]{
 let fm=FileManager.default
 let root=fm.homeDirectoryForCurrentUser.appendingPathComponent(".codex/sessions")
 let fmt=DateFormatter();fmt.locale=Locale(identifier:"en_US_POSIX");fmt.timeZone=TimeZone(secondsFromGMT:0);fmt.dateFormat="yyyy/MM/dd"
 let now=Date()
 let iso=ISO8601DateFormatter();iso.formatOptions=[.withInternetDateTime,.withFractionalSeconds]
 let clock=DateFormatter();clock.dateFormat="dd MMM, h:mm a"
 var best=Date.distantPast, output=[String:String]()
 for i in -1...1 {
 let dir=root.appendingPathComponent(fmt.string(from:now.addingTimeInterval(Double(-86400*i))))
 let files=(try? fm.contentsOfDirectory(at:dir,includingPropertiesForKeys:[.contentModificationDateKey,.isSymbolicLinkKey])) ?? []
 let items=files.compactMap{u->(URL,Date)? in
 guard u.pathExtension=="jsonl",u.lastPathComponent.hasPrefix("rollout-"),let r=try? u.resourceValues(forKeys:[.contentModificationDateKey,.isSymbolicLinkKey]),r.isSymbolicLink==false,let t=r.contentModificationDate else{return nil};return (u,t)
 }.sorted{$0.1>$1.1}
 for (url,modified) in items.prefix(6) where modified>best {
 guard let f=try? FileHandle(forReadingFrom:url) else{continue};defer{try? f.close()}
 guard let end=try? f.seekToEnd() else{continue}
 try? f.seek(toOffset:end>2097152 ? end-2097152:0)
 guard let data=try? f.read(upToCount:2097152) else{continue}
 for line in data.split(separator:10).reversed(){
 guard line.count<65536,line.range(of:Data("\"rate_limits\"".utf8)) != nil,
 let a=try? JSONSerialization.jsonObject(with:line) as? [String:Any],let t=a["timestamp"] as? String,let date=iso.date(from:t),date>best,date<=now.addingTimeInterval(60),
 let p=a["payload"] as? [String:Any],p["type"] as? String=="token_count",let r=p["rate_limits"] as? [String:Any],r["limit_id"] as? String=="codex" else{continue}
 best=date
 output=["stamp":clock.string(from:date),"plan":r["plan_type"] as? String ?? "Codex"]
 for (key,duration) in [("primary",300),("secondary",10080)]{
 guard let w=r[key] as? [String:Any],w["window_minutes"] as? Int==duration,let used=w["used_percent"] as? Double,let reset=w["resets_at"] as? Double,reset>now.timeIntervalSince1970 else{continue}
 output[key]=String(Int(max(0,min(100,100-used)).rounded()))
 output[key+"Reset"]=clock.string(from:Date(timeIntervalSince1970:reset))
 }
 if let c=r["credits"] as? [String:Any],let b=c["balance"] as? String,Double(b) != nil{output["credits"]=b}
 break
 }
 }
 }
 return output
 }
}
