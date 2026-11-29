import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9466
const proc = spawn(chrome, ['--headless=new','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${port}`,'--user-data-dir=d:\\React\\craftoweb-latest-20\\tmp-chrome-h5','about:blank'], {stdio:'ignore'})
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
await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 280, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: 'http://localhost:5174/' })
await sleep(2000)
const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x:0, y:0, width:1440, height:280, scale:1 } })
writeFileSync('d:\\React\\craftoweb-latest-20\\tmp-header.png', Buffer.from(shot.data, 'base64'))
ws.close(); proc.kill(); console.log('ok')
