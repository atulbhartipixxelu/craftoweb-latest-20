import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9481
const proc = spawn(chrome, ['--headless=new','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${port}`,'--user-data-dir=d:\\React\\craftoweb-latest-20\\tmp-chrome-services2','about:blank'], {stdio:'ignore'})
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let targets
for (let i = 0; i < 25; i++) {
  try { const res = await fetch(`http://127.0.0.1:${port}/json/list`); if (res.ok) { targets = await res.json(); break } } catch {}
  await sleep(200)
}
const page = targets.find((t) => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject) })
let id = 0
const pending = new Map()
const send = (method, params={}) => { const msgId = ++id; ws.send(JSON.stringify({id:msgId,method,params})); return new Promise((resolve,reject)=>pending.set(msgId,{resolve,reject})) }
ws.addEventListener('message', (event) => { const data = JSON.parse(event.data); if (!data.id || !pending.has(data.id)) return; const {resolve,reject}=pending.get(data.id); pending.delete(data.id); data.error ? reject(new Error(JSON.stringify(data.error))) : resolve(data.result) })
await sleep(400)
try {
for(const [i,path] of ['',''].entries()){
const width=i===1?390:1440
await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false})
await send('Page.navigate',{url:'http://localhost:5173/'+path})
for(let n=0;n<30;n++){await sleep(300);if((await send('Runtime.evaluate',{expression:'!!document.querySelector("h1")'})).result.value)break} await sleep(900)
for(const n of [0,1,2,3,4,5,6,1]){
await send('Runtime.evaluate',{expression:"{const s=document.getElementById('manifesto'); window.scrollTo({top:s.getBoundingClientRect().top+scrollY+(s.offsetHeight-innerHeight)*"+((n+.3)/6.6)+",behavior:'instant'})}"})
await sleep(230)
console.log(i,n,(await send('Runtime.evaluate',{expression:"[document.querySelector('.mf-pin')?.getBoundingClientRect().top,...Array.from(document.querySelectorAll('.mf-scene')).filter(s=>!s.hidden).map(s=>s.dataset.service+' '+getComputedStyle(s).getPropertyValue('--wave-bg')+' '+s.querySelector('h2').offsetWidth)]",returnByValue:true})).result.value)
let shot=await send('Page.captureScreenshot',{format:'jpeg',clip:{x:0,y:(await send("Runtime.evaluate",{expression:"scrollY"})).result.value,width,height:900,scale:width>500?.22:.4}})
writeFileSync('tmp-mf'+i+n+'.jpg',Buffer.from(shot.data,'base64'))
}}
}finally{ws.close();proc.kill()}
