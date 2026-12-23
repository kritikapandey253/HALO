(async()=>{if(document.getElementById('halo-one4'))return
const host=document.createElement('div');host.id='halo-one4';document.documentElement.append(host)
const root=host.attachShadow({mode:'closed'}),ext=true;
root.innerHTML="<style>\n:host{all:initial;position:fixed;right:18px;bottom:12%;z-index:2147483647;color-scheme:light}*{box-sizing:border-box}main{width:min(345px,94vw);margin:auto;color:#132c47;font:14px/1.45 system-ui;text-align:left;padding:9px}section{background:white;border:1px solid #dbe8f2;box-shadow:0 9px 28px #13376522;border-radius:21px 21px 5px 21px;padding:14px;max-height:72vh;overflow:auto}header,footer{display:flex;align-items:center;justify-content:space-between;gap:6px}header{font-size:13px;font-weight:700;color:#19577e}button,select,input,textarea{font:inherit;color:#163d63;border:0;border-radius:11px;background:#eef5fc;padding:7px;margin:3px 0;max-width:100%}button,summary{cursor:pointer;font-weight:600}button:hover{background:#bbf6e9}button.primary{background:#143a62;color:white}textarea,input{width:100%;border:1px solid #d3e1ee}small{display:block;color:#49647c}#balance{font-weight:650;white-space:pre-line;margin:6px 0}#face{display:block;position:relative;margin:0 auto;width:196px;height:175px;background:none}#face:after{content:'';position:absolute;bottom:4px;left:24%;width:52%;height:10px;border-radius:100%;background:#3474a580;filter:blur(6px)}\n#head{position:absolute;width:148px;height:131px;top:17px;left:22px;border-radius:48% 39% 40% 44%;background:radial-gradient(ellipse at 18% 8%,#9effe8,transparent 36%),linear-gradient(155deg,#d2e7fa,#fff 42%,#c2d5ee 80%,#659fff);box-shadow:inset 1px 2px 4px white,inset 8px -9px 12px #63ecd983,inset -7px -12px 14px #4584ff7a;animation:float 4s ease-in-out infinite;transform:rotate(-13deg)}\n@keyframes float{50%{translate:0 -6px;transform:rotate(-8deg)}}\ni{position:absolute;width:24px;height:41px;border-radius:50%;background:radial-gradient(ellipse at 20% 40%,#a2f7ff,#348aff 55%,#12448d);border:1px solid #95fdff;box-shadow:3px 1px 4px #285b9f80;left:-6px;top:51px}i+i{left:auto;right:-6px;top:48px;transform:scaleX(-1)}\n#glass{position:absolute;inset:19px 9px 19px 27px;border-radius:40% 30% 32% 38%;background:linear-gradient(49deg,transparent 67%,#7090d32e 68%,#c1daff99 100%),radial-gradient(ellipse at 45% 56%,#031019 30%,#0c192c 70%,#284970);border:2px solid #0d2032;box-shadow:0 0 0 2px #fff,0 0 7px 3px #7796b9,inset 0 -4px 9px #4880a655}\nem{position:absolute;top:32%;left:28%;width:9%;height:29%;background:#a1ffe7;border-radius:20px;box-shadow:0 0 10px #30ffd4;animation:blink 4.5s infinite}em+em{left:72%}@keyframes blink{0%,92%,97%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}strong{position:absolute;left:46%;top:61%;width:17%;height:10%;border-bottom:3px solid #9fffe4;border-radius:50%;filter:drop-shadow(0 0 4px #2affe1)}.talk strong{animation:say .32s infinite alternate}@keyframes say{60%,100%{height:17%;background:#9fffe4;transform:scaleX(.72)}}\n#status{white-space:pre-line;overflow-wrap:anywhere;color:#086659}details{margin:9px 0}[hidden]{display:none!important}main:has(section[hidden]){width:103px}select{min-width:0}#list{width:100%}\n\n#face{zoom:.51;margin:0 7px 0 auto;padding:0;border:0;display:block}\nmain{padding:14px;display:flex;flex-direction:column;align-items:flex-end}\nfooter{width:100%}section{position:relative;border-radius:23px;box-shadow:0 5px 19px #28486d17;max-height:calc(100vh - 130px);width:100%}\nmain:has(#panel[hidden]) section{width:min(224px,100%);padding:12px 14px;overflow:visible;margin-bottom:8px;text-align:center;border-radius:19px;font-size:13px}\nmain:has(#panel[hidden]) section:after{content:\"\";position:absolute;right:44px;bottom:-11px;border:6px solid transparent;border-top:8px solid white;border-bottom:0;bottom:-8px}\nmain:has(#panel[hidden]) :is(header,#source,#short,#status){display:none}\nmain:has(#panel[hidden]) #balance{color:#102848;font-weight:600;margin:0 0 4px}\n#warn{background:#fff1d6;color:#7a3d00;border:1px solid #f2bd62;border-radius:11px;padding:7px 9px;margin:6px 0;font-weight:600;font-size:12.5px;white-space:pre-line;cursor:pointer}#warn.low{background:#ffe3e0;color:#8f1409;border-color:#f08a80}#ask{color:#44668a;font-size:13px}#float{font-size:12px}\nmain:has(section[hidden]){width:135px}\n@media(prefers-reduced-motion:reduce){#head,em{animation:none}}\n</style>\n<main><section><header><span>HALO</span><select id=provider aria-label=\"Service\"><option>ChatGPT</option><option>Claude</option><option>Gemini</option><option>Codex</option></select><button id=hide aria-label=\"Hide bubble\">\u00d7</button></header>\n<div id=balance></div><div id=warn role=alert title='Click to dismiss' hidden></div><small id=source></small>\n<div id=ask>Save this chat or shorten a prompt?</div>\n<button id=capture class=primary>Save chat</button> <button id=short>Shorten prompt</button> <button id=check hidden>Check usage</button>\n<div id=status role=status></div>\n<div id=panel hidden>\n<details id=usage><summary>Update usage</summary><small>Use a single account per service. Entries are snapshots, not live balances.</small>\n<div id=manual><input type=number min=0 step=1 placeholder=\"Remaining tokens\" id=tokens><input type=number min=0 step=any placeholder=\"Available credits\" id=credits><label>Reset time (local)<input type=datetime-local id=reset></label></div>\n<textarea hidden id=quota placeholder=\"Codex rate_limits JSON only\"></textarea><button id=apply>Update snapshot</button> <button id=clear>Clear snapshot</button></details>\n<select id=list aria-label=\"Saved chats\"></select>\n<textarea id=pad rows=4 placeholder=\"Paste chat text or your prompt here\"></textarea>\n<button id=save>Save text</button> <button id=review>Review</button> <button id=read>Speak</button> <button id=auto>Voice alerts off</button> <button id=mic>Enable voice</button> <button id=backup>Export JSON</button> <button id=txt>TXT</button>\n<small id=size></small><small>Local notes only. Review flags possible issues. Check edits before use. Speech requires Samantha US.</small>\n</div></section>\n<footer><button id=float>Float on desktop</button><button id=face aria-label=\"Open or close HALO\"><span id=head><i></i><i></i><span id=glass><em></em><em></em><strong></strong></span></span></button></footer></main>\n";
function usage(s,now=Date.now()){
 let r
 try{r=JSON.parse(s);r=r.rate_limits||r.payload?.rate_limits||r}catch{return null}
 if(r?.limit_id!=='codex')return null
 const windows=[r.primary,r.secondary].filter(w=>w&&[300,10080].includes(w.window_minutes)&&Number.isFinite(w.used_percent)&&w.used_percent>=0&&w.used_percent<=100&&Number.isFinite(w.resets_at)&&w.resets_at*1000>now).map(w=>({label:w.window_minutes===300?'5-hour':'Weekly',left:+(100-w.used_percent).toFixed(4),reset:w.resets_at*1000}))
 return windows.length?{windows}:null
}
// Remaining Claude credits: the balance if shown, otherwise what is left of the monthly limit.
function claudeCredits(text){
 const money='((?:US\\$|[$€£₹])\\s?\\d[\\d,]*(?:\\.\\d+)?)',find=re=>text.match(new RegExp(re,'i'))?.[1]||''
 const bal='(?:current balance|remaining balance|credit balance|credits? remaining|balance remaining)',lim='(?:monthly (?:spend(?:ing)? )?limit)'
 const before=find(money+'\\s*'+bal),after=find(bal+'\\s*:?\\s*'+money),limBefore=find(money+'\\s*'+lim),limAfter=find(lim+'\\s*:?\\s*'+money)
 const balance=before&&after?(limAfter&&!limBefore?after:before):before||after
 if(balance)return balance
 const spent=find(money+'\\s*spent'),limit=limBefore||limAfter,n=s=>Number(s.replace(/[^\d.]/g,''))
 return spent&&limit?limit.match(/^\D*/)[0]+Math.max(0,n(limit)-n(spent)).toFixed(2)+' of '+limit+' monthly limit':''
}
// Reads both Claude layouts: "Current session … 38% used" and "5-hour limit 13% … Resets 7:50 PM".
function claudeUsage(text,now=Date.now()){
 const five=/current session|5[- ]?(?:hours?|hrs?|h)\b[^\n]{0,8}limit/i
 const read=(from,stop)=>{
 if(from<0)return null
 let part=text.slice(from);const cut=part.slice(1).search(stop);if(cut>=0)part=part.slice(0,cut+1)
 const m=part.match(/(\d{1,3}(?:\.\d+)?)\s*%\s*(left|remaining)?/i)
 if(!m||+m[1]>100)return null
 return {left:+(m[2]?+m[1]:100-m[1]).toFixed(2),...when(part)}
 }
 const when=part=>{
 const line=part.match(/\bresets?\s+[^\n·|]{1,40}/i)?.[0].trim()||''
 const t=line.match(/^resets? in (?:(\d+)\s*d(?:ays?)?)?\s*(?:(\d+)\s*h(?:rs?|ours?)?)?\s*(?:(\d+)\s*m(?:ins?|inutes?)?)?\.?$/i)
 const ms=t?((+t[1]||0)*1440+(+t[2]||0)*60+(+t[3]||0))*60000:0
 return {label:line,reset:ms?now+ms:0}
 }
 const session=read(text.search(five),/weekly|this week|usage credits|extra usage/i)
 const lead=text.match(/(\d{1,3}(?:\.\d+)?)\s*% of your weekly limit used/i)
 const weekly=lead&&+lead[1]<=100?{left:+(100-lead[1]).toFixed(2),...when(text.slice(Math.max(0,text.search(/this week/i))))}:read(text.search(/^[ \t]*this week\b/im)>=0?text.search(/^[ \t]*this week\b/im):text.search(/weekly/i),/current session|5[- ]?hour|usage credits|extra usage|usage we.re covering|limit resets/i)
 const credits=claudeCredits(text)
 return session||weekly||credits?{claude:true,session,weekly,credits,at:now}:null
}
// One line for every limit, token or credit value that differs from the last reading.
function changes(a,b){
 if(!a||!b||!!a.claude!==!!b.claude||(!b.claude&&(a.scope||'')!==(b.scope||'')))return ''
 const row=(name,x,y,unit)=>x==null||y==null||x===''||y===''||String(x)===String(y)?'':name+': '+x+unit+' → '+y+unit
 return (b.claude?[row('Session',a.session?.left,b.session?.left,'%'),row('Weekly',a.weekly?.left,b.weekly?.left,'%'),row('Credits',a.credits,b.credits,'')]:[row(b.scope||'Limit',a.percent,b.percent,'%'),row('Tokens',a.tokens,b.tokens,''),row('Credits',a.credits,b.credits,'')]).filter(Boolean).join('\n')
}
async function autoSave(r){
 const k='haloAuto'+nativeService,left=lowest(r)
 if(left>10)return void put(k,false)
 if(left>5||document.hidden||!nodes().length||await get(k))return
 await put(k,true)
 const done=await saveLoaded()
 if(!done.ok)await put(k,false);else el.ask.textContent='Limit almost over: '+left+'% left. Chat saved · '+done.name
}
function lowest(r){const v=(r?.claude?[r.session?.left,r.weekly?.left]:[r?.percent]).filter(x=>x!=null&&x!=='').map(Number);return v.length?Math.min(...v):100}
function claudeMeter(r,now=Date.now()){
 const row=(name,w,max)=>!w||(w.reset?w.reset<=now:now-r.at>max)?'':name+' · '+w.left+'% left'+(w.reset?' · resets in '+remaining(w.reset-now):w.label?' · '+w.label:'')
 const rows=[row('Session',r.session,18000000),row('Weekly',r.weekly,86400000)].filter(Boolean)
 if(r.credits)rows.push('Credits · '+r.credits+' left');else if(rows.length)rows.push('Credits · not shown by Claude')
 return rows.length?rows.join('\n')+'\nChecked '+new Date(r.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Old reading expired. Click Check usage.'
}
function meter(r,now=Date.now()){
 if(r?.claude)return claudeMeter(r,now)
 if(!r)return service==='Claude'?'Click Check usage to read your limits':'Tokens and credits unavailable'
 if(r.windows)return r.windows.filter(w=>w.reset>now).map(w=>w.label+' · '+w.left+'% left · resets in '+remaining(w.reset-now)).join('\n')||'Snapshot expired'
 if(r.reset&&r.reset<=now)return 'Snapshot expired'
 if(r.visible)return [r.scope,r.percent!==''?r.percent+'% left':'',r.tokens!==''?r.tokens+' tokens left':'',r.credits!==''?r.credits+' credits':'',r.reset?'Resets in '+remaining(r.reset-now)+' · '+new Date(r.reset).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):r.label].filter(Boolean).join(' · ')
 return [r.tokens!==''?r.tokens+' tokens left':'Tokens unavailable',r.credits!==''?r.credits+' credits':'Credits unavailable',r.reset?'Resets in '+remaining(r.reset-now):'Reset unknown'].join(' · ')
}
function remaining(ms){const n=Math.ceil(ms/60000);return Math.floor(n/60)+'h '+n%60+'m'}
function compact(s){
 if(/^[ \t]{2,}\S|^\t|[`{};]/m.test(s))return s.trim() // leave code alone
 const negative=/\b(?:not|never|no|cannot|without)\b|n['’]t\b/i.test(s)
 const t=s.trim().replace(/^(?:hello|hi|hey)[,! ]+|^(?:could you please|please|can you please|i would like you to|would you kindly)\s+/gim,'').replace(/\b(?:basically|actually|really)\s+/gi,m=>negative?m:'').replace(/[ \t]+/g,' ').trim()
 return t&&t.length<s.trim().length?t:s.trim()
}
function visibleUsage(text){
 const read=re=>text.match(re)?.[1]?.replaceAll(',','')||''
 const tokens=read(/^(?:tokens remaining|remaining tokens|tokens left)\s*:?\s*([0-9,]+)$/im)||read(/^([0-9,]+) tokens (?:left|remaining)$/im)
 const credits=read(/^(?:available credits|credits remaining|credit balance)\s*:?\s*([0-9,]+(?:\.\d+)?)$/im)
 const time=text.match(/^resets in (\d{1,3})\s*(?:h|hours?)(?:\s+(\d{1,2})\s*(?:m|minutes?))?$/im)

 const percent=read(/^(100|[0-9]{1,2}(?:\.\d+)?)% (?:left|remaining)$/im)
 const scope=read(/^(5-hour limit|weekly limit|current session|daily limit)$/im)
 const label=read(/^(resets? (?:at|on) [^\n]{1,56})$/im)
 if(!tokens&&!credits&&!percent&&!time&&!label)return null
 if((text.match(/% (?:left|remaining)/ig)||[]).length>1)return null
 return {tokens,credits,percent,scope,label,relative:time?.[0],reset:time?Date.now()+(+time[1]*60+Number(time[2]||0))*60000:0,at:Date.now(),visible:true}
}
function drop(a,b,now=Date.now()){
 if(!a||!b||a.windows||b.windows||a.tokens===''||b.tokens===''||a.reset!==b.reset||(a.reset&&a.reset<=now))return 0
 return Math.max(0,Number(a.tokens)-Number(b.tokens))
}
function saveCommand(q){return /^(?:(?:hi |hey )?(?:halo|hello)[, ]+)?(?:yes[, ]+)?save (?:my|this|the) chat[.!]?$/i.test(q.trim())}
function assess(t){if(!t.trim())return 'Add text first.';const m=t.trim().match(/^(-?\d{1,7})\s*([+*-])\s*(-?\d{1,7})\s*=\s*(-?\d{1,15})$/);if(m){const a=+m[1],b=+m[3],v=m[2]==='+'?a+b:m[2]==='-'?a-b:a*b;return v===+m[4]?'Calculation correct.':'Incorrect calculation. The answer is '+v+'.'}const f=t.split(/[.!?\n]+/).filter(x=>/\d|always|never/i.test(x));return f.length?'Verify this passage: '+f[0].slice(0,140)+' · Facts not verified.':'No simple flags. Facts not verified.'}
const el=Object.fromEntries([...root.querySelectorAll('[id]')].map(e=>[e.id,e])),main=root.querySelector('main'),box=root.querySelector('section'),say=t=>el.status.textContent=t
let alerts=false,lastAlert=0;let pip,notes=[],snap={},service=({ 'chatgpt.com':'ChatGPT','claude.ai':'Claude','gemini.google.com':'Gemini'})[location.hostname]||'ChatGPT'
el.provider.value=service;el.provider.disabled=ext
const get=async k=>ext?(await chrome.storage.local.get(k))[k]:JSON.parse(localStorage.getItem(k)||'null')
const put=async(k,v)=>ext?chrome.storage.local.set({[k]:v}):localStorage.setItem(k,JSON.stringify(v))
const key='tokeniq.one.notes.v1'
window.speechSynthesis?.getVoices();
function paint(){
 const r=snap[service],m=(r&&!r.visible&&!r.claude?'Snapshot · ':'')+meter(r)
 if(m.includes('Snapshot expired')||el.balance.textContent!==service+' · '+m)el.ask.textContent='Save this chat or shorten a prompt?'
 el.balance.textContent=service+' · '+m
 el.source.textContent=r?(r.claude?'Claude usage page':r.visible?'Visible usage label':service==='Codex'?'Imported':'Manual')+' · '+new Date(r.at).toLocaleString('en-US'):'No verified account reading'
 el.manual.hidden=service==='Codex';el.quota.hidden=!el.manual.hidden
}
function resize(){if(pip&&!pip.closed)pip.resizeTo(el.panel.hidden?290:365,el.panel.hidden?370:690)}
function openPanel(){box.hidden=false;el.panel.hidden=false;resize()}
el.face.onclick=()=>{if(box.hidden||el.panel.hidden)openPanel();else{el.panel.hidden=true;resize()}}
el.hide.onclick=()=>{box.hidden=true;el.panel.hidden=true;if(pip&&!pip.closed)pip.resizeTo(240,150)}
el.provider.onchange=()=>{service=el.provider.value;el.ask.textContent="Save this chat or shorten a prompt?";for(const k of ['credits','tokens','reset','quota'])el[k].value='';say('');paint()}
el.apply.onclick=async()=>{
 let r
 if(service==='Codex')r=usage(el.quota.value)
 else{
 const tokens=el.tokens.value,credits=el.credits.value,reset=el.reset.value?new Date(el.reset.value).getTime():0
 if(!el.tokens.checkValidity()||!el.credits.checkValidity()||(reset&&reset<=Date.now())||(!reset&&!tokens&&!credits))return say('Enter valid balances or a future reset time.')
 r={tokens,credits,reset}
 }
 if(!r)return say('Missing or expired Codex limits.')
 const diff=drop(snap[service],r);snap[service]={...r,at:Date.now()};el.quota.value='';paint();say('Snapshot updated.');remind(diff);await put('halo4usage',Object.fromEntries(Object.entries(snap).filter(([,r])=>!r.visible)))
}
el.clear.onclick=async()=>{delete snap[service];el.provider.onchange();await put('halo4usage',Object.fromEntries(Object.entries(snap).filter(([,r])=>!r.visible)))}
function render(){
 el.list.replaceChildren(new Option('Open saved chat…',''));notes.forEach((t,i)=>el.list.add(new Option('Chat '+(notes.length-i)+' · '+t.length+' characters',String(i))))
 el.size.textContent=notes.length+' saved · '+new Blob([JSON.stringify(notes)]).size+' bytes'
}
el.list.onchange=()=>{if(el.list.value!=='')el.pad.value=notes[+el.list.value]}
async function save(t){
 if(!t.trim())return say('Paste a chat first.')
 try{const old=await get(key)||[];await put(key,[t,...old.filter(v=>v!==t)]);notes=await get(key);if(notes[0]!==t)throw Error();render();say('Saved and verified on this device.')}catch{say('Save failed. Export TXT to keep a copy.')}
}
el.save.onclick=()=>save(el.pad.value)
const selectors={'ChatGPT':'[data-message-author-role="user"],[data-message-author-role="assistant"]','Claude':'[data-testid="user-message"],.font-claude-response,[data-is-streaming]','Gemini':'user-query,model-response'}
function chat(){if(!ext||!selectors[service]||service!==nativeService)return '';return [...document.querySelectorAll(selectors[service])].filter((n,i,all)=>!all.some(o=>o!==n&&o.contains(n))).map(n=>n.innerText?.trim()).filter(Boolean).join('\n\n')}
const nativeService=service
el.capture.onclick=()=>{if(ext)return saveLoaded();openPanel();const t=chat();if(t&&!el.pad.value){el.pad.value=t;say('Loaded visible messages only. Check them, then click Save text.')}else say('Paste or check the text, then click Save text.')}
el.short.onclick=()=>{openPanel();const input=ext?document.querySelector('main [contenteditable=true],#prompt-textarea,rich-textarea [contenteditable=true]')?.innerText:'';const t=el.pad.value||input||'';if(!t.trim())return say('Paste your prompt, then click Shorten prompt.');const v=compact(t);say(v.length<t.trim().length?'Suggested edit · '+(t.trim().length-v.length)+' fewer characters\n'+v:'No filler found. Try this template instead.\nTask: …\nConstraints: …\nOutput: …');}
el.review.onclick=()=>say(assess(el.pad.value))
function download(name,t){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
el.backup.onclick=()=>download('HALO-notes.json',JSON.stringify(notes));el.txt.onclick=()=>download('HALO-chat.txt',el.pad.value)
function warn(r,opening=false){
 const low=lowest(r)<=25,text=[r.change?(opening?'Last change\n':'Usage changed\n')+r.change:'',lowest(r)<=10?'Your limit is almost over: '+lowest(r)+'% left.':low?'Low limit: '+lowest(r)+'% left. Save your chat.':''].filter(Boolean).join('\n')
 if(!text)return
 box.hidden=false;el.warn.textContent='⚠ '+text;el.warn.className=low?'low':'';el.warn.hidden=false
 if(lowest(r)<=10&&!saving)el.ask.textContent='Would you like to save this chat?'
 if(alerts&&!opening&&Date.now()-lastAlert>30000){lastAlert=Date.now();speak()}
}
el.warn.onclick=()=>{el.warn.hidden=true}
function remind(diff=0){
 if(saving)return
 box.hidden=false
 el.ask.textContent=(diff?diff+' fewer tokens since the last reading. ':'')+'Would you like to save this chat?'
 if(alerts&&Date.now()-lastAlert>30000){lastAlert=Date.now();speak(diff)}
}
el.auto.onclick=()=>{alerts=!alerts;el.auto.textContent=alerts?'Voice alerts on':'Voice alerts off';if(alerts)speak();else window.speechSynthesis?.cancel()}
setInterval(()=>{if((!document.hidden||pip)&&el.panel.hidden&&(snap[service]||el.pad.value.trim()||ext&&document.querySelector(selectors[nativeService])))remind()},600000)
function speak(diff=0){const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.replace('_','-')==='en-US'&&/Samantha/i.test(v.name));if(!voice)return say('Samantha US is unavailable on this device.');const u=new SpeechSynthesisUtterance(service+'. '+(Number.isFinite(diff)&&diff>0?diff+' fewer tokens since the previous reading. ':'')+meter(snap[service])+'. Would you like to save your chat?');u.voice=voice;u.lang='en-US';u.onstart=()=>say('Speaking · Samantha US');u.onend=()=>say('Samantha US · Playback completed');u.onerror=()=>say('Speech playback failed.');speechSynthesis.speak(u)}
el.read.onclick=()=>speak()
let listening=false,rec
el.mic.onclick=async()=>{
 if(listening){listening=false;rec.stop();el.mic.textContent='Enable voice';return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R||!('processLocally' in R.prototype)||!R.available)return say('On-device voice recognition is unavailable.')
 try{if(await R.available({langs:['en-US'],processLocally:true})!=='available')return say('Local US English speech pack unavailable.')
 rec=new R();rec.processLocally=true;rec.lang='en-US';rec.continuous=true
 rec.onresult=e=>{const q=e.results[e.resultIndex][0].transcript.toLowerCase();if(saveCommand(q)){openPanel();if(el.pad.value.trim())save(el.pad.value);else say('No chat loaded. Paste your chat first.');return}if(!/\b(halo|hello)\b/.test(q))return;box.hidden=false;if(q.includes('save'))el.capture.click();else if(q.includes('prompt'))el.short.click();else{for(const p of ['Claude','Gemini','ChatGPT','Codex'])if(q.replaceAll(' ','').includes(p.toLowerCase())){el.provider.value=p;el.provider.onchange()}speak()}}
 rec.onend=()=>{listening=false;el.mic.textContent='Enable voice'};rec.onerror=()=>say('Voice stopped. Check microphone access.');rec.start();listening=true;el.mic.textContent='Stop listening'
 }catch{say('Local speech could not start.')}
}
el.face.title='Open HALO for desktop floating, chat and usage';el.check.hidden=service!=='Claude';el.check.onclick=()=>window.open('https://claude.ai/settings/usage','_blank');el.mic.hidden=ext
el.float.onclick=async()=>{
 if(pip&&!pip.closed)return pip.close()
 if(!window.documentPictureInPicture){el.ask.textContent='Floating needs a supported desktop Chrome version.';return}
 try{
 pip=await window.documentPictureInPicture.requestWindow({width:290,height:370})
 const d=pip.document,style=root.querySelector('style')
 el.panel.hidden=true;box.hidden=false
 d.title='HALO';d.documentElement.lang='en-US'
 d.body.style.cssText='margin:0;background:linear-gradient(145deg,#f8fcff,#e8f4ff)'
 try{const sheet=new pip.CSSStyleSheet();sheet.replaceSync(style.textContent);d.adoptedStyleSheets=[sheet]}catch{d.head.append(d.importNode(style,true))}
 d.body.append(main);el.float.textContent='Return to tab'
 pip.addEventListener('pagehide',()=>{root.append(main);el.float.textContent='Float on desktop';pip=null},{once:true})
 }catch(e){if(pip&&!pip.closed)pip.close();pip=null;if(!root.contains(main))root.append(main);el.ask.textContent='Floating failed: '+e.message}
}
try{notes=await get(key)||[];snap=ext?{}:await get('halo4usage')||{};render();if(service==='Claude'){const saved=await get('haloClaudeUsage');if(saved?.claude){snap.Claude=saved;if(!claudeMeter(saved).startsWith('Old'))warn(saved,true)}}else{const last=await get('haloLast'+service);if(last&&Date.now()-last.at<18000000)warn(last,true)}}catch{say('Browser storage unavailable.')}
paint();setInterval(paint,15000)
if(ext){let last=0;setInterval(()=>{if(document.hidden)return;const n=document.querySelectorAll(selectors[nativeService]).length;if(n>=last+6){last=n;remind()}if(n<last)last=n},4000)}
if(service==='Claude'){
 chrome.storage.onChanged.addListener((c,area)=>{if(area==='local'&&c.haloClaudeUsage?.newValue){const old=snap.Claude,now=c.haloClaudeUsage.newValue;snap.Claude=now;paint();if(now.changeAt&&now.changeAt!==old?.changeAt)warn(now);autoSave(now).catch(()=>{})}})
 // A usage page left open in the background is refreshed every 5 minutes.
 const usagePage=()=>/\/settings\/usage|\n#settings\/usage/.test(location.pathname+'\n'+location.hash)
 setInterval(()=>{if(document.hidden&&!pip&&usagePage()&&!document.querySelector('[data-testid="user-message"]')&&![...document.querySelectorAll('[contenteditable=true],textarea')].some(n=>(n.value??n.innerText).trim()))location.reload()},300000)
 setInterval(async()=>{
 if(document.hidden&&!usagePage())return
 const chatNode='[data-testid="user-message"],.font-claude-response,[data-is-streaming]'
 const areas=[...document.querySelectorAll('[role=dialog]')].filter(n=>n.getClientRects().length&&!n.querySelector(chatNode))
 if(usagePage()&&!document.querySelector(chatNode))areas.push(document.body)
 const found=areas.map(n=>claudeUsage(n.innerText)).find(Boolean);if(!found)return
 const old=snap.Claude,same=k=>old?.[k]?.left===found[k]?.left&&old?.[k]?.label===found[k]?.label
 if(old?.claude&&same('session')&&same('weekly')&&(old.credits||'')===found.credits&&Date.now()-old.at<60000)return
 const diff=changes(old,found);found.change=diff||old?.change||'';found.changeAt=diff?found.at:old?.changeAt||0
 snap.Claude=found;paint();if(diff)warn(found);try{await put('haloClaudeUsage',found)}catch{}
 },2000)
}
if(ext&&service!=='Claude')setInterval(()=>{
 if(document.hidden&&!pip)return
 const areas=[...document.querySelectorAll('[role=dialog],[role=menu],[role=status],aside')].filter(n=>n.getClientRects().length&&!n.closest('article,[data-message-author-role],model-response,user-query')&&!n.querySelector('article,textarea,[contenteditable=true]'))
 const found=areas.map(n=>n.innerText).filter(t=>t&&t.length<1500&&/usage|plan limits|account balance/i.test(t)).map(visibleUsage).find(Boolean)
 if(found){const old=snap[nativeService];if(old?.visible&&found.relative&&old.relative===found.relative)found.reset=old.reset;const diff=drop(snap[nativeService],found);snap[nativeService]=found;paint();const lastKey='haloLast'+nativeService;get(lastKey).then(async last=>{const d=changes(last,found);if(last&&!d&&(last.scope||'')===found.scope)return;found.change=d;await put(lastKey,found);autoSave(found).catch(()=>{});if(d||lowest(found)<=25)warn(found)}).catch(()=>{});if(diff||(!old&&found.percent!==''&&+found.percent<=25)||(old?.percent!==undefined&&found.percent!==''&&+found.percent<+old.percent))remind(diff)}else if(snap[nativeService]?.visible){delete snap[nativeService];paint()}
},3000)

// Scrolls through the chat from the top and joins what each screen shows, so older messages are included.
function nodes(){
 const found=[...document.querySelectorAll(selectors[nativeService])]
 return found.length||nativeService!=='ChatGPT'?found:[...document.querySelectorAll('[data-testid^="conversation-turn"]')]
}
function messages(){
 return nodes().filter((n,i,all)=>!all.some(o=>o!==n&&o.contains(n))).map(n=>{
 const t=n.innerText?.trim();if(!t)return ''
 return '=== '+(n.matches('[data-message-author-role="user"],[data-testid="user-message"],user-query,[data-turn="user"]')||/^you said:/i.test(t)?'You':nativeService)+' ===\n'+t
 }).filter(Boolean)
}
function join(all,seen){
 const same=(at,n)=>{for(let i=0;i<n;i++)if(all[at+i]!==seen[i])return false;return true}
 for(let at=0;at<=all.length-seen.length;at++)if(same(at,seen.length))return all
 for(let n=Math.min(all.length,seen.length);n>0;n--)if(same(all.length-n,n))return all.concat(seen.slice(n))
 return all.concat(seen)
}
async function wholeChat(){
 const first=nodes()[0];if(!first)return {all:[]}
 if(document.hidden)return {all:messages(),part:true}
 let box=first.parentElement
 while(box&&!(box.scrollHeight>box.clientHeight+40&&/auto|scroll|overlay/.test(getComputedStyle(box).overflowY)))box=box.parentElement
 box=box||document.scrollingElement
 const pause=t=>new Promise(r=>setTimeout(r,t)),fromEnd=box.scrollHeight-box.scrollTop,limit=Date.now()+120000,path=location.pathname
 const jump=y=>box.scrollTo({top:y,behavior:'instant'})
 let all=[],part=false
 for(let still=0,height=0;still<3;){
 jump(0);await pause(350)
 still=box.scrollHeight===height&&box.scrollTop<2?still+1:0;height=box.scrollHeight
 if(Date.now()>limit){part=true;break}
 }
 for(;;){
 if(location.pathname!==path)throw Object.assign(Error('The chat changed while saving. Try again.'),{moved:true})
 all=join(all,messages())
 if(box.scrollTop+box.clientHeight>=box.scrollHeight-4)break
 if(Date.now()>limit){part=true;break}
 const was=box.scrollTop;jump(was+box.clientHeight*.7);await pause(200)
 if(box.scrollTop===was)break
 }
 jump(box.scrollHeight-fromEnd)
 return {all,part}
}
let saving=null
function saveLoaded(){return saving=saving||saveWhole().finally(()=>{saving=null})}
async function saveWhole(){
 box.hidden=false;el.ask.textContent='Saving the whole chat. Keep this tab open.'
 let result,got={all:[]}
 try{
 try{got=await wholeChat()}catch(e){if(e.moved)throw e;got={all:messages(),part:true}}
 if(!got.all.length)result={ok:false,error:'No messages found. Open a conversation first.'}
 else{
 const text=document.title+'\n'+location.origin+location.pathname+'\n\n'+got.all.join('\n\n')
 try{result=await chrome.runtime.sendMessage({type:'save',text})}catch{}
 // After HALO is reloaded, an open page can no longer reach it, so the page saves the file itself.
 if(!result?.ok){const name='HALO-'+nativeService+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'.txt';download(name,text);result={ok:true,name:name+' in Downloads'}}
 }
 }catch(e){result={ok:false,error:'Not saved. '+e.message}}
 el.ask.textContent=result.ok?'Saved '+got.all.length+' messages · '+result.name+(got.part?' · Older messages may be missing. Open the chat tab and save again.':''):result.error
 return result
}
if(ext){
 el.usage.hidden=true
 chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(s.id!==chrome.runtime.id)return
 if(m.type==='listenSave'){saveLoaded().then(reply);return true}
 if(m.type==='listenUsage')reply({ok:true,message:service+'. '+meter(snap[service])})
 })
}

})()