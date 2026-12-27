// oxlint-disable-next-line no-unused-vars
async function sync(folder, init=false) {
  const run=async cmd=>{
    const result=await tools.exec_command({cmd,yield_time_ms:30000})
    let r=result, output=result.output
    while(r.session_id){r=await tools.write_stdin({session_id:r.session_id,chars:''});output+=r.output}
    if(r.exit_code) throw Error('Local Drive sync failed')
    return output.trim()
  }
  const queue=[folder],files=[],seen=new Set()
  for(const id of queue){
    if(!/^[\w-]+$/.test(id))throw Error('Invalid folder')
    let page_token
    do{
      const r=await tools.mcp__codex_apps__google_drive_search({special_filter_query_str:"'"+id+"' in parents and trashed=false",topn:100,page_token})
      const page=r.structuredContent
      for(const f of page.results){
        if(seen.has(f.id))continue
        seen.add(f.id)
        if(f.mime_type.endsWith('.folder'))queue.push(f.id)
        else if(f.mime_type.endsWith('.document')||/\.(pdf|md|txt|csv)$/i.test(f.title))
          files.push({id:f.id,title:f.title,size:f.size,updated_at:f.updated_at,mime_type:f.mime_type,url:f.url})
      }
      page_token=page.next_page_token
    }while(page_token)
  }
  if(!files.length)throw Error('Empty source')
  const dir=await run('mktemp -d /tmp/drive-sync.XXXXXXXX')
  if(!/^\/tmp\/drive-sync\.[a-zA-Z0-9]+$/.test(dir))throw Error('Invalid temp path')
  const execute=async mode=>JSON.parse(await run('node ~/.config/astrophysics/drive-sync.mjs '+dir+' '+mode))
  try{
    const json=JSON.stringify(files)
    for(let j=0;j<json.length;j+=20000)
      await run("printf %s '"+json.slice(j,j+20000).replaceAll("'","'\\''")+"' >> "+dir+"/files")
    const plan=await execute(init?'init':'plan')
    if(!plan.pending.length)return plan
    for(const i of plan.pending){
      const f=files[i]
      const r=await tools.mcp__codex_apps__google_drive_fetch({url:f.url,download_raw_file:true,include_base64:true,
        ...f.mime_type.endsWith('.document')?{raw_export_mime_type:'application/pdf'}:{}})
      const data=r.structuredContent?.b64_string
      if(!data||!/^[a-zA-Z0-9+/=]+$/.test(data))throw Error('Missing Drive export')
      for(let j=0;j<data.length;j+=100000)
        await run("printf %s '"+data.slice(j,j+100000)+"' | base64 -D >> "+dir+'/'+i)
    }
    return await execute('apply')
  }finally{await run("python3 -c 'from pathlib import Path; p=Path(\""+dir+"\"); [x.unlink() for x in p.iterdir() if x.name.isdigit() or x.name==\"files\"]; p.rmdir()'")}
}
