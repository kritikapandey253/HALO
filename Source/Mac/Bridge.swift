import Foundation
import Network
// Receives Claude usage from the HALO Chrome extension. Loopback only; web pages are refused.
final class Bridge {
 static let port:UInt16=47615
 var listener:NWListener?
 var receive:([String:String])->Void={_ in}
 let queue=DispatchQueue(label:"halo.bridge")
 func start(){
 let options=NWParameters.tcp
 options.requiredLocalEndpoint = .hostPort(host:"127.0.0.1",port:NWEndpoint.Port(rawValue:Bridge.port)!)
 options.allowLocalEndpointReuse=true
 guard let l=try? NWListener(using:options) else{return}
 l.newConnectionHandler={[weak self] c in
 guard let self=self else{c.cancel();return}
 c.start(queue:self.queue)
 self.queue.asyncAfter(deadline:.now()+5){c.cancel()}
 self.read(c,Data())
 }
 l.start(queue:queue);listener=l
 }
 func read(_ c:NWConnection,_ old:Data){
 c.receive(minimumIncompleteLength:1,maximumLength:8192){[weak self] data,_,done,error in
 guard let self=self else{return}
 let all=old+(data ?? Data())
 if all.count>8192{return self.reply(c,"413 Too Large")}
 guard let end=all.range(of:Data("\r\n\r\n".utf8)) else{
 if done || error != nil{c.cancel()}else{self.read(c,all)}
 return
 }
 let lines=String(decoding:all[..<end.lowerBound],as:UTF8.self).components(separatedBy:"\r\n")
 var head=[String:String]()
 for line in lines.dropFirst(){if let i=line.firstIndex(of:":"){head[line[..<i].lowercased()]=line[line.index(after:i)...].trimmingCharacters(in:.whitespaces)}}
 guard lines[0].hasPrefix("POST /claude "),head["x-halo"]=="1",(head["origin"] ?? "").hasPrefix("chrome-extension://"),let size=Int(head["content-length"] ?? ""),size>0,size<=4096 else{return self.reply(c,"403 Forbidden")}
 let body=all[end.upperBound...]
 if body.count<size{
 if done || error != nil{c.cancel()}else{self.read(c,all)}
 return
 }
 guard let json=try? JSONSerialization.jsonObject(with:Data(body.prefix(size))) as? [String:String] else{return self.reply(c,"400 Bad Request")}
 DispatchQueue.main.async{self.receive(json)}
 self.reply(c,"204 No Content")
 }
 }
 func reply(_ c:NWConnection,_ status:String){
 c.send(content:Data("HTTP/1.1 \(status)\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".utf8),completion:.contentProcessed{_ in c.cancel()})
 }
}
