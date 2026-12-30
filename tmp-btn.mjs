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
for(const [i,path] of [''].entries()){
const width=i===5?390:1440
await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false})
await send('Page.navigate',{url:'http://localhost:5173/'+path})
for(let n=0;n<30;n++){await sleep(300);if((await send('Runtime.evaluate',{expression:'!!document.querySelector("h1")'})).result.value)break} await sleep(900)
const {x,y}= (await send('Runtime.evaluate',{expression:"document.querySelector('.header-start').getBoundingClientRect().toJSON()",returnByValue:true})).result.value
for(const j of [0,1,2]){
if(j===1){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:x+30,y:y+20});await sleep(270)}
if(j===2)await sleep(700)
const shot=await send('Page.captureScreenshot',{format:'png',clip:{x:x-5,y:y-5,width:200,height:65,scale:1}})
writeFileSync('tmp-btn'+j+'.png',Buffer.from(shot.data,'base64'))
}
}
}finally{ws.close();proc.kill()}
