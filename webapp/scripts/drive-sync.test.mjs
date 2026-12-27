import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
test('new, unchanged, renamed and modified Drive records', t=>{
  const dir=mkdtempSync(tmpdir()+'/astro-test-')
  t.after(()=>rmSync(dir,{recursive:true}))
  mkdirSync(dir+'/.config/astrophysics',{recursive:true})
  writeFileSync(dir+'/.config/astrophysics/archive-access.txt','test')
  writeFileSync(dir+'/mock.mjs',`
    const parts=new Map()
    global.fetch=async (_,r)=>{
      if(!r.headers['X-File'])return Response.json([])
      const n=r.headers['X-Part']
      if(r.method==='PUT')parts.set(n,r.body)
      return new Response(parts.get(n))
    }`)
  function run(title,time,value){
    writeFileSync(dir+'/0',value)
    writeFileSync(dir+'/files',JSON.stringify([{id:'one',title,updated_at:time,mime_type:'text/plain',size:value.length}]))
    const r=spawnSync(process.execPath,['--import',dir+'/mock.mjs','scripts/drive-sync.mjs',dir,'apply'],{env:{...process.env,HOME:dir},encoding:'utf8'})
    assert.equal(r.status,0,r.stderr)
    return JSON.parse(r.stdout).uploaded
  }
  assert.equal(run('a.txt','2026-01-01','a'),1)
  assert.equal(run('a.txt','2026-01-01','a'),0)
  assert.equal(run('b.txt','2026-01-01','a'),1)
  assert.equal(run('b.txt','2026-01-02','b'),1)
})
