// Keep web downloads and iPad share sheets behind the same explicit Save
// action. No file is sent to an external service by this game.
export function download(data,type,filename){
  const blob=new Blob([data],{type})
  if(import.meta.env?.MODE==='ipad'&&globalThis.pelagicSurface){
    return blob.arrayBuffer().then(body=>fetch('/share/'+encodeURIComponent(filename),{
      method:'POST',body
    })).then(response=>{
      if(!response.ok)throw Error('Share sheet unavailable')
    }).catch(()=>{
      document.dispatchEvent(new CustomEvent('pelagic-export-error'))
    })
  }
  const url=URL.createObjectURL(blob)
  const link=document.createElement('a')
  link.href=url;link.download=filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
