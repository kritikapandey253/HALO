import Cocoa
import WebKit
// Claude's own usage page in a HALO window. The person signs in on claude.ai once;
// HALO reads only the text of the usage page and never the sign-in form.
class ClaudePage:NSObject,WKNavigationDelegate,NSWindowDelegate {
 static let usage=URL(string:"https://claude.ai/settings/usage")!
 var win:NSWindow?
 var web:WKWebView!
 var text:(String)->Void={_ in}
 var lastRead=Date.distantPast,loaded=Date.distantPast
 var linked:Bool {UserDefaults.standard.bool(forKey:"claudeLinked")}
 var fresh:Bool {Date().timeIntervalSince(lastRead)<600}
 func start(){if linked {open(show:false)}}
 func open(show:Bool){
 if win==nil {
 let w=NSWindow(contentRect:NSRect(x:0,y:0,width:900,height:700),styleMask:[.titled,.closable,.resizable],backing:.buffered,defer:false)
 w.isReleasedWhenClosed=false;w.delegate=self;w.center()
 web=WKWebView(frame:w.contentView!.bounds);web.autoresizingMask=[.width,.height];web.navigationDelegate=self
 w.contentView!.addSubview(web);win=w
 go()
 Timer.scheduledTimer(withTimeInterval:4,repeats:true){[weak self] _ in self?.look()}
 }
 if show {win!.makeKeyAndOrderFront(nil);NSApp.activate(ignoringOtherApps:true)}
 }
 func go(){loaded=Date();web.load(URLRequest(url:ClaudePage.usage))}
 func onUsage(_ u:URL)->Bool {u.path.hasPrefix("/settings/usage") || u.fragment?.hasPrefix("settings/usage")==true}
 func look(){
 guard let u=web.url else{return}
 // Always show which site is open, so the person can see where they are signing in.
 win?.title="HALO · "+(u.host ?? "")+" · Sign in to show your Claude usage"
 guard u.host==ClaudePage.usage.host,!web.isLoading else{return}
 let waited=Date().timeIntervalSince(loaded)
 if onUsage(u) {
 web.evaluateJavaScript("(document.querySelector('[role=dialog]')||document.body).innerText"){[weak self] v,_ in if let t=v as? String {self?.text(String(t.prefix(20000)))}}
 if waited>300,win?.isVisible != true {go()}
 }else if u.path=="/new" || u.path=="/",waited>20 {go()}
 }
 // Called when the text held real usage numbers.
 func gotReading(){
 lastRead=Date()
 if !linked {UserDefaults.standard.set(true,forKey:"claudeLinked");win?.orderOut(nil)}
 }
}
