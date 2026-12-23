const button=document.getElementById('toggle'),statusLine=document.getElementById('status'),show=t=>statusLine.textContent=t
let rec,busy=false
speechSynthesis.getVoices()
button.onclick=async()=>{
 if(rec){rec.abort();return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 try{
 if(!R?.available)return show('This Chrome version has no local speech recognition. Update Chrome or use the Save chat button.')
 const pack={langs:['en-US'],processLocally:true}
 let state=await R.available(pack)
 if(state!=='available'&&state!=='unavailable'&&R.install){
 button.disabled=true
 show('Downloading the US English speech pack. Keep this tab open.')
 try{await R.install(pack);state=await R.available(pack)}finally{button.disabled=false}
 }
 if(state!=='available')return show('US English speech pack not ready ('+state+'). Update Chrome and try again, or use the Save chat button.')
 const r=new R();rec=r;r.processLocally=true;r.lang='en-US';r.continuous=true
 r.onstart=()=>{show('Listening locally. Switch to your AI tab.');button.textContent='Stop listening'}
 r.onend=()=>{rec=null;button.textContent='Enable microphone';show('Microphone off. '+(statusLine.textContent.startsWith('Listening')?'':statusLine.textContent))}
 r.onerror=e=>show('Recognition stopped. '+e.error)
 r.onresult=async e=>{
 const q=e.results[e.resultIndex][0].transcript.toLowerCase().replace(/[^a-z ]/g,' ').trim().replace(/ +/g,' ')
 if(busy||speechSynthesis.speaking)return
 const save=/^(?:(?:hi |hey )?(?:halo|hello) |yes )?save (?:this|my|the) chat$/.test(q)
 if(!save&&!/^(hi |hey )?(halo|hello) .*?(tokens|usage|credits|time)/.test(q))return
 busy=true
 try{const result=await chrome.runtime.sendMessage({type:save?'listenSave':'listenUsage'})
 const msg=result.ok?(save?'Saved to '+result.name:result.message):result.error
 show(msg)
 const v=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.replace('_','-')==='en-US'&&/Samantha/i.test(v.name))
 if(v){const u=new SpeechSynthesisUtterance(result.ok&&save?'Your chat was saved.':msg);u.voice=v;u.lang='en-US';speechSynthesis.speak(u)}else show(msg+' · Samantha US unavailable.')
 }catch{show('Refresh the supported AI tab and try again.')}finally{busy=false}
 }
 r.start()
 }catch{rec=null;show('Local recognition unavailable.')}
}
