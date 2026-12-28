// Keep every wave station in the simulation and every original sample at
// the board. Reduce the number of shape evaluations toward the horizon.
// Rows share their exact vertices even where the lateral pitch changes.
export function swellGrid(columns,rows,tail,range,tier){
  const triangles=[]
  const last=rows-2
  let forward=0,previous
  // Endpoints of the trough, curled face, back skin and open sea.
  const cuts=[0,52,131,157,columns-1]
  function strip(row,step){
    const a=[]
    for(let k=0;k<4;k++){
      const stride=k===1?step:Math.min(10,step===1?1:step+1)
      for(let i=cuts[k];i<cuts[k+1];i+=stride)a.push(i)
    }
    a.push(columns-1)
    if(previous){
      const {base,b}=previous,next=(row-1)*columns
      // Walk the leading edge of both rows in increasing column order.
      // Splitting a coarse edge here keeps intermediate rows watertight.
      let i=0,j=0
      while(i<b.length-1||j<a.length-1){
        const top=base+b[i],bottom=next+a[j]
        if(j===a.length-1||b[i+1]<=a[j+1])triangles.push(top,base+b[++i],bottom)
        else triangles.push(bottom,top,next+a[++j])
      }
    }
    if(row===tail+1)forward=triangles.length
    previous={base:(row-1)*columns,b:a}
  }
  for(let row=1;;row++){
    const d=Math.abs(range(row-tail))
    const rate=d<12?1:d<30?2:d<59?3:d<117?5:8
    const pitch=tier===1?rate:tier===2?Math.min(11,rate+1):Math.min(16,2*rate+1)
    const along=d<17?1:d<40?2:d<83?3:4
    const step=tier===1?along:tier===2?along+1:along*2+1
    if(row===1||row===last||row===tail+1||row%step===0)strip(row,pitch)
    if(row===last)break
  }
  return {indices:Uint32Array.from(triangles),forward}
}
