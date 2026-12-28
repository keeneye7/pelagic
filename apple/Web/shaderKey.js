// Stable build-time lookup for the complete, expanded Three shader pair.
export function shaderKey(vertex,fragment){
  let a=0x811c9dc5,b=0x91e10da5
  for(const code of [vertex,fragment]){
    for(let i=0;i<code.length;i++){
      const c=code.charCodeAt(i)
      a=Math.imul(a^c,16777619)
      b=Math.imul(b+c,65599)
    }
  }
  return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
}
