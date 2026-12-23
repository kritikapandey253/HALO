import Foundation
func command(_ text:String)->String? {
 let s=text.lowercased().split{!$0.isLetter && !$0.isNumber}.joined(separator:" ")
 let wake=s.range(of:#"\b(?:(?:hi|hey|hello) )?(?:halo|hello|hallo|haylo|heylo|hailo)\b"#,options:[.regularExpression,.backwards])
 let q=wake.map{String(s[$0.upperBound...]).trimmingCharacters(in:.whitespaces)} ?? s
 if q=="stop listening" || q=="mute microphone"{return "mute"}
 if ["can you hear me","are you listening","are you there","can you listen to me"].contains(q){return "hello"}
 if q=="how many tokens are left" || q=="how many tokens do i have left" || q=="how many credits are left"{return "balance"}
 guard wake != nil else{return nil}
 if q.contains("token") || q.contains("credit") || q.contains("balance") || q.contains("limit") || q.contains("usage") || q.contains("reset"){return "balance"}
 if q.contains("review") || q.contains("hallucin") || q.contains("check"){return "review"}
 if ["save my chat","save this chat","save chat","save this note"].contains(q){return "save"}
 if q.contains("listening") || q.contains("hear me"){return "hello"}
 return nil
}
