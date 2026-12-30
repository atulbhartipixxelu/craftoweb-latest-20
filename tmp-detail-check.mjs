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
const server=await (await import('vite')).createServer({server:{watch:null,host:'127.0.0.1',port:5297}})
await server.listen()
try {
for(const width of [800,1200,375,1440]){
await send('Emulation.setDeviceMetricsOverride',{width,height:960,deviceScaleFactor:1,mobile:false})
await send('Page.navigate',{url:server.resolvedUrls.local[0]+(width===1200?'our-services':'services/fullstack-development')})
await sleep(3200)
let shot=await send('Page.captureScreenshot',{format:'jpeg',clip:{x:0,y:0,width,height:940,scale:width>500?.45:.7}})
writeFileSync('tmp-detail'+width+'.jpg',Buffer.from(shot.data,'base64'))
}
}finally{ws.close();proc.kill();await server.close()}
