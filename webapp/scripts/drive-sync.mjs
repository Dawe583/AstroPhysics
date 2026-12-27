// Local adapter. Only the Codex Google Drive connector reads Drive.
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
const home = homedir() + '/.config/astrophysics/'
const key = readFileSync(home+'archive-access.txt','utf8').trim()
const state = home+'drive-index.json'
const hash = data => createHash('sha256').update(data).digest('hex')
const [dir,mode] = process.argv.slice(2)
const files = JSON.parse(readFileSync(dir+'/files'))
const chunk = 3145728
async function api(method, id='', part=0, body) {
  const r = await fetch('https://astrophysics-beta.vercel.app/api/archive',{
    method, redirect:'error', body, headers:{Authorization:'Bearer '+key,
      'Content-Type':'application/octet-stream','X-File':id,'X-Part':String(part)}
  })
  if(!r.ok) throw Error('Archive HTTP '+r.status)
  return r
}
let index={}
try { index=JSON.parse(readFileSync(state)) } catch(e){ if(e.code!=='ENOENT') throw e }
const archive=await (await api('GET')).json()
const pending=[]
let uploaded=0
for(const [i,f] of files.entries()){
  const source=hash(f.id)
  const time=Date.parse(f.updated_at)
  if(!Number.isFinite(time)) throw Error('Missing timestamp')
  const native=f.mime_type.endsWith('.document')
  const name=f.title+(native&&!/\.pdf$/i.test(f.title)?'.pdf':'')
  const revision=hash(JSON.stringify([name,time,f.size]))
  if(index[source]===revision) continue
  const match=archive.filter(a=>a.name===name&&a.lastModified===time&&(native||a.size===Number(f.size)))
  if(mode==='init' && match.length===1){index[source]=revision; continue}
  if(mode!=='apply'){pending.push(i);continue}
  const data=readFileSync(dir+'/'+i)
  if(!data.length || (!native&&data.length!==Number(f.size)) ||
    (/\.pdf$/i.test(name)&&!data.subarray(0,1024).includes('%PDF-'))) throw Error('Invalid export')
  const id=hash(data)+'.'+Buffer.from(JSON.stringify([name,data.length,time,source])).toString('base64url')
  if(!match.some(a=>a.id===id)){
    for(let n=Math.ceil(data.length/chunk)-1;n>=0;n--)
      await api('PUT',id,n,data.subarray(n*chunk,(n+1)*chunk))
    uploaded++
  }
  for(let n=0;n*chunk<data.length;n++){
    const copy=Buffer.from(await (await api('GET',id,n)).arrayBuffer())
    if(!copy.equals(data.subarray(n*chunk,(n+1)*chunk)))throw Error('Verification failed')
  }
  index[source]=revision
}
if(mode!=='plan'){
  writeFileSync(state+'.tmp',JSON.stringify(index),{mode:0o600})
  renameSync(state+'.tmp',state)
}
console.log(JSON.stringify({scanned:files.length,pending,uploaded}))
