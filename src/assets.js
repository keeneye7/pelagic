// The ordinary build streams from the local origin. The optional portable
// build stores the same bytes in inert script elements and decodes each
// asset once, only when a scene first needs it. Blob URLs are document-local.
const cache=new Map()
export function asset(name){
  if(typeof __PELAGIC_PACKED__==='undefined'||!__PELAGIC_PACKED__)
    return (import.meta.env?.BASE_URL??'/')+name
  if(cache.has(name))return cache.get(name)
  const data=document.getElementById('media/'+name)
  if(!data)throw Error('Missing embedded asset '+name)
  const base64=data.textContent
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(base64)
  else{
    const raw=atob(base64)
    bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  }
  const url=URL.createObjectURL(new Blob([bytes],{type:data.dataset.mime}))
  cache.set(name,url);data.remove()
  return url
}
