import AVFoundation
import Speech
final class Listener {
 let engine=AVAudioEngine()
 let recognizer=SFSpeechRecognizer(locale:Locale(identifier:"en-US"))
 var task:SFSpeechRecognitionTask?
 var request:SFSpeechAudioBufferRecognitionRequest?
 var tapped=false, talking=false, enabled=false, ready=false
 var generation=0
 var status:(String)->Void={_ in}
 var answer:(String)->Void={_ in}
 func enable(){
 enabled=true
 status("Allow microphone and speech recognition")
 AVCaptureDevice.requestAccess(for:.audio){ok in DispatchQueue.main.async{
 guard self.enabled else{return}
 guard ok else{self.status("Microphone access needed in Privacy & Security");return}
 SFSpeechRecognizer.requestAuthorization{auth in DispatchQueue.main.async{
 guard self.enabled else{return}
 guard auth == .authorized else{self.status("Speech Recognition permission needed");return}
 self.ready=true;self.start()
 }}
 }}
 }
 func stop(){
 generation+=1
 if engine.isRunning{engine.stop()}
 if tapped{engine.inputNode.removeTap(onBus:0);tapped=false}
 request?.endAudio();task?.cancel();task=nil;request=nil
 }
 func resume(_ delay:Double){
 let g=generation
 DispatchQueue.main.asyncAfter(deadline:.now()+delay){[weak self] in
 guard let self=self,self.generation==g else{return};self.start()}
 }
 func start(){
 guard ready,enabled,!talking else{return}
 stop()
 guard let rec=recognizer,rec.supportsOnDeviceRecognition else{status("Offline English (US) recognition unavailable");return}
 guard rec.isAvailable else{status("Speech unavailable · retrying");resume(6);return}
 let input=engine.inputNode,format=input.outputFormat(forBus:0)
 guard format.sampleRate>0,format.channelCount>0 else{status("No microphone input");resume(5);return}
 let req=SFSpeechAudioBufferRecognitionRequest()
 req.requiresOnDeviceRecognition=true;req.shouldReportPartialResults=true
 req.contextualStrings=["Hi Halo","Hey Halo","How many tokens are left"]
 request=req
 let g=generation
 var heard=false
 input.installTap(onBus:0,bufferSize:1024,format:format){buffer,_ in req.append(buffer)}
 tapped=true
 do{engine.prepare();try engine.start()}catch{stop();status("Microphone unavailable");resume(5);return}
 task=rec.recognitionTask(with:req){[weak self] result,error in DispatchQueue.main.async{
 guard let self=self,self.generation==g else{return}
 if !heard,let t=result?.bestTranscription.formattedString,!t.isEmpty {heard=true;self.status("Speech detected · English US")}
 if let text=result?.bestTranscription.formattedString,let action=command(text){
 self.stop()
 if action=="mute"{self.enabled=false;self.status("Mic off")}
 self.answer(action);self.resume(2);return
 }
 if result?.isFinal==true || error != nil{self.stop();self.status(heard ? "Try saying: Halo, can you hear me?" : "Restarting listener");self.resume(error == nil ? 0.2:2)}
 }}
 status("Listening · Hi Halo")
 resume(52)
 }
}
