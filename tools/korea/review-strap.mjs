// SPDX-License-Identifier: MIT
// Check three matching in-game fits. The same-camera colour changes locate
// the seam on screen. They do not score whether the earlier pose clipped.
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {difference,mismatches} from '../gpu/compare.mjs'

const [previous,current,webgpu,out]=process.argv.slice(2)
assert.ok(out,'Use <previous> <current> <same revision WebGPU> <report.json>')
const dirs=[previous,current,webgpu]
const reports=await Promise.all(dirs.map(async folder=>JSON.parse(await readFile(join(folder,'fits.json'),'utf8'))))
for(const [i,r] of reports.entries()){
  assert.equal(r.browser,i===2?'SwiftShader WebGPU':'SwiftShader WebGL 2')
  assert.equal(r.rows.length,6)
}
// Read the visible lower edge from the dark shorts upwards. The columns
// are fixed in advance using the previous two back views, avoiding the bag,
// hair and HUD. A threshold sweep keeps a single cut level from deciding it.
function hemLine(data,w,h,name,cut){
  assert.deepEqual([w,h],[948,519])
  const [left,right]=name==='city'?[436,567]:[382,545]
  let prev,peak=0,travel=0,overOne=0,at=left
  for(let x=left;x<=right;x++){
    const luma=y=>{
      const k=(y*w+x)*4
      return .2126*data[k]+.7152*data[k+1]+.0722*data[k+2]
    }
    let y=450
    assert.ok(luma(y)<cut)
    while(y>358&&luma(y-1)<cut)y--
    assert.ok(y>358,'Lost edge of jacket in '+name+' at column '+x)
    const level=y-1+(cut-luma(y-1))/(luma(y)-luma(y-1))
    if(x>left){
      const jump=Math.abs(level-prev)
      travel+=jump
      if(jump>peak){peak=jump;at=x-1}
      if(jump>1)overOne++
    }
    prev=level
  }
  return {left,right,cut,peak,at,travel,overOne}
}
const rows=[]
for(const [j,{name}] of reports[0].rows.entries()){
  const inputs=reports.map(r=>r.rows[j])
  const spec=({sha256,band,...other})=>other
  assert.equal(inputs[1].band,inputs[2].band)
  for(const input of inputs.slice(1))assert.deepEqual(mismatches(spec(inputs[0]),spec(input)),[])
  const images=[]
  let width,height
  for(const [i,folder] of dirs.entries()){
    const data=await readFile(join(folder,'sling-'+name+'.png'))
    assert.equal(createHash('sha256').update(data).digest('hex'),inputs[i].sha256)
    const img=await loadImage(data)
    if(i===0)({width,height}=img)
    assert.equal(img.width,width);assert.equal(img.height,height)
    const ctx=createCanvas(width,height).getContext('2d')
    ctx.drawImage(img,0,0)
    images.push(ctx.getImageData(0,0,width,height).data)
  }
  const [a,b,c]=images
  const wardrobe=difference(a,b,width,height),renderer=difference(b,c,width,height)
  const hem=['city','ride'].includes(name)?[100,125,150].map(cut=>{
    const [before,gl,gpu]=images.map(data=>hemLine(data,width,height,name,cut))
    return {before,gl,gpu}
  }):undefined
  rows.push({state:spec(inputs[1]),slingVertices:inputs.map(o=>o.band),hashes:inputs.map(o=>o.sha256),width,height,wardrobe,renderer,hem})
  console.log(name,wardrobe.atLeast16,renderer.mae)
}
await writeFile(out,JSON.stringify({method:'RGB absolute display errors. Same camera, torso and pose. No hardware timing.',
  hemMethod:'Absolute vertical step (px) between adjacent columns at the lowest crossing of display Y709, rows 358 to 450. Two fixed back views only.',
  sources:reports.map(r=>({browser:r.browser,warnings:r.warnings})),rows},null,2)+'\n')
