import Cocoa
import ApplicationServices
// Reads the usage label that the Claude desktop app shows on its own screen.
// Needs the macOS Accessibility permission. Looks at button labels only and keeps nothing but two percentages.
class AppUsage {
 static let ids=["com.anthropic.claudefordesktop","com.anthropic.Claude"]
 var reading:([String:String])->Void={_ in}
 var lastRead=Date.distantPast
 var busy=false
 var chosen:Bool {UserDefaults.standard.bool(forKey:"claudeFromApp")}
 var app:NSRunningApplication? {NSWorkspace.shared.runningApplications.first{AppUsage.ids.contains($0.bundleIdentifier ?? "")}}
 func start(){UserDefaults.standard.removeObject(forKey:"claudeAppHints");Timer.scheduledTimer(withTimeInterval:5,repeats:true){[weak self] _ in self?.look()};look()}
 func ask(){
 UserDefaults.standard.set(true,forKey:"claudeFromApp")
 _=AXIsProcessTrustedWithOptions([kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String:true] as CFDictionary)
 look()
 }
 func status(_ s:String){UserDefaults.standard.set(s,forKey:"claudeAppStatus")}
 func look(){
 guard chosen,!busy else{return}
 guard AXIsProcessTrusted() else{status("no permission");return}
 guard let pid=app?.processIdentifier else{status("Claude app not open");return}
 busy=true
 DispatchQueue.global(qos:.utility).async{
 let r=AppUsage.scan(pid)
 DispatchQueue.main.async{
 self.busy=false
 if let r=r.found {self.lastRead=Date();self.status("ok");self.reading(AppUsage.withWeekly(r))}else{self.status("label not found in \(r.nodes) items")}
 }
 }
 }
 static func get(_ e:AXUIElement,_ k:String)->AnyObject? {var v:AnyObject?;return AXUIElementCopyAttributeValue(e,k as CFString,&v) == .success ? v:nil}
static func scan(_ pid:pid_t)->(found:[String:String]?,nodes:Int){
 let root=AXUIElementCreateApplication(pid);AXUIElementSetMessagingTimeout(root,1)
 AXUIElementSetAttributeValue(root,"AXManualAccessibility" as CFString,kCFBooleanTrue)
 var stack=Array((get(root,"AXWindows") as? [AXUIElement] ?? []).reversed()),i=0,cards=[[String:String]](),found=[String:String](),after=[String]()
 let end=Date().addingTimeInterval(10)
 while let e=stack.popLast(),i<20000,Date()<end {
 i+=1
 let role=get(e,"AXRole") as? String ?? ""
 var words=[String]()
 for k in role=="AXStaticText" ? ["AXValue"]:["AXTitle","AXDescription","AXValue","AXValueDescription"] {
 guard let v=get(e,k) else{continue}
 if let t=v as? String {let t=t.trimmingCharacters(in:.whitespacesAndNewlines);if !t.isEmpty,t.count<90,!words.contains(t) {words.append(t)}}
 else if role=="AXProgressIndicator" || role=="AXLevelIndicator",let n=v as? NSNumber {words.append("\(Int(n.doubleValue.rounded()))%")}
 }
 for t in words {
 after=next(after,t)
 if let r=card(after) {cards.append(r)}
 }
 if role=="AXStaticText" {continue}
 if role=="AXPopUpButton" || role=="AXButton" {
 for k in ["AXDescription","AXTitle"] {if let t=get(e,k) as? String,let r=parse(t) {found.merge(r){a,_ in a}}}
 }
 stack+=(get(e,"AXChildren") as? [AXUIElement] ?? []).reversed()
 }
 if found["weekly"]==nil,let c=trusted(cards,found["session"]) {found["weekly"]=c}
 return (found.isEmpty ? nil:found,i)
 }
 // Only the words of the usage card are followed. Any other text, such as a chat, ends the match and is dropped.
 static func next(_ a:[String],_ t:String)->[String] {
 if t.hasPrefix("5-hour limit") {return [t]}
 if a.isEmpty || a.count>9 {return []}
 return t.range(of:"^(Resets\\b|in \\d|\\d{1,3}%( used)?$|Weekly \u{B7} all models)",options:.regularExpression) != nil ? a+[t]:[]
 }
 // The card must agree with the usage button, so numbers written in a chat are not taken for real ones.
 static func trusted(_ cards:[[String:String]],_ button:String?)->String? {
 guard let b=button.flatMap({Int($0)}) else{return nil}
 return cards.last{abs((Int($0["session"] ?? "") ?? 999)-b)<=5}?["weekly"]
 }
 // The open usage card. Rows may be separate texts, a bar with a number, or one label holding everything.
 static func card(_ t:[String])->[String:String]? {
 func pct(_ s:ArraySlice<String>)->String? {
 for x in s {if let m=x.range(of:"\\b\\d{1,3}%",options:.regularExpression),let n=Int(x[m].dropLast()),n<=100 {return String(100-n)}}
 return nil
 }
 guard let f=t.first,f.hasPrefix("5-hour limit"),let w=t.firstIndex(where:{$0.hasPrefix("Weekly \u{B7} all models")}),let a=pct(t[0..<w]),let b=pct(t[w..<min(w+5,t.count)]) else{return nil}
 return ["session":a,"weekly":b]
 }
 // The usage button: "Usage: 63% of 5-hour limit, Resets at 7:50 PM" gives 37 left.
 static func parse(_ t:String)->[String:String]? {
 guard t.count<200,t.hasPrefix("Usage: ") else{return nil}
 func part(_ p:String)->String? {
 guard let x=try? NSRegularExpression(pattern:p),let m=x.firstMatch(in:t,range:NSRange(t.startIndex...,in:t)),let r=Range(m.range(at:1),in:t) else{return nil}
 return String(t[r])
 }
 var k="session",n=part("^Usage: (\\d{1,3})% of 5-hour limit")
 if n==nil {k="weekly";n=part("^Usage: Weekly \u{B7} all models: (\\d{1,3})%")}
 guard let n=n.flatMap({Int($0)}),n<=100 else{return nil}
 var r=[k:String(100-n)]
 if let c=part("Resets (?:at )?((?:[A-Z][a-z]{2,8} ?\\d{0,2},? )?\\d{1,2}:\\d{2}\\s?[AP]M)") {r[k+"Reset"]=c}
 return r
 }
 // The button shows one limit. The weekly one seen in the open card is kept for six hours.
 static func withWeekly(_ r:[String:String])->[String:String] {
 let d=UserDefaults.standard,now=Date().timeIntervalSince1970
 var r=r
 if let w=r["weekly"] {d.set(["weekly":w,"at":String(now)],forKey:"claudeAppWeekly")}
 else if let k=d.dictionary(forKey:"claudeAppWeekly") as? [String:String],let at=Double(k["at"] ?? ""),now-at<21600 {r["weekly"]=k["weekly"]}
 return r
 }
}
