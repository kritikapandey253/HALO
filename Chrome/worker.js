const hosts={'chatgpt.com':'ChatGPT','claude.ai':'Claude','gemini.google.com':'Gemini'}
// Chrome limits data URLs to about 2 MB, so long chats are saved in numbered parts.
async function download(service,text){
 if(!text?.trim()||!Object.values(hosts).includes(service))throw Error('No loaded conversation.')
 const bytes=new TextEncoder().encode(text),size=1200000,parts=[],stamp=new Date().toISOString().replace(/[:.]/g,'-')
 for(let at=0;at<bytes.length;){
 let end=Math.min(bytes.length,at+size)
 while(end<bytes.length&&(bytes[end]&192)===128)end--
 parts.push(bytes.subarray(at,end));at=end
 }
 let result
 for(let i=0;i<parts.length;i++)result=await saveFile('HALO/'+service+'-'+stamp+(parts.length>1?'-part'+(i+1):'')+'.txt',parts[i])
 return parts.length>1?{ok:true,name:result.name+' ('+parts.length+' parts)'}:result
}
async function saveFile(name,bytes){
 let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
 const id=await chrome.downloads.download({url:'data:text/plain;charset=utf-8;base64,'+btoa(raw),filename:name,conflictAction:'uniquify',saveAs:false})
 for(let i=0;i<80;i++){
 const [item]=await chrome.downloads.search({id})
 if(item?.state==='complete')return {ok:true,name:item.filename.split(/[\\/]/).slice(-2).join('/')}
 if(!item||item.state==='interrupted')throw Error('Download interrupted.')
 await new Promise(r=>setTimeout(r,200))
 }
 throw Error('Check Chrome downloads for completion.')
}
chrome.action.onClicked.addListener(async()=>{const url=chrome.runtime.getURL('voice.html');const [t]=await chrome.tabs.query({url});if(t)await chrome.tabs.update(t.id,{active:true});else await chrome.tabs.create({url})})
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(s.id!==chrome.runtime.id)return
 ;(async()=>{
 if(s.url===chrome.runtime.getURL('voice.html')&&['listenSave','listenUsage'].includes(m.type)){
 const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true})
 if(!tab?.url||!hosts[new URL(tab.url).hostname])throw Error('Select a supported AI chat tab first.')
 return chrome.tabs.sendMessage(tab.id,{type:m.type})
 }
 const service=hosts[new URL(s.url).hostname]
 if(m.type==='save'&&service&&s.frameId===0)return download(service,m.text)
 throw Error('Open a supported chat.')
 })().then(reply,e=>reply({ok:false,error:e.message}))
 return true
})

// Plain strings for the desktop bubble.
function claudeFlat(r){
 const time=w=>!w?'':(w.reset?new Date(w.reset).toLocaleString('en-US',{...(w.reset-r.at>86400000?{weekday:'short'}:{}),hour:'numeric',minute:'2-digit'}):w.label.replace(/^resets?\s+(?:at |on )?/i,'')).replace(/\s+/g,' ')
 return {session:r.session?String(r.session.left):'',sessionReset:time(r.session),weekly:r.weekly?String(r.weekly.left):'',weeklyReset:time(r.weekly),credits:r.credits||''}
}
// Pass each new Claude reading to HALO Desktop on this computer. Nothing happens if it is not running.
chrome.storage.onChanged.addListener((c,area)=>{
 const r=c.haloClaudeUsage?.newValue
 if(area!=='local'||!r?.claude)return
 fetch('http://127.0.0.1:47615/claude',{method:'POST',headers:{'Content-Type':'application/json','X-HALO':'1'},body:JSON.stringify(claudeFlat(r))}).catch(()=>{})
})
