import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {unpack} from '../src/riderData.js'
import {sculpt} from '../src/sculpt.js'

const bytes=readFileSync(new URL('../public/rider/surface.bin',import.meta.url))
const data=unpack(Uint8Array.from(bytes).buffer)
const tri=data['kit.tri']
const zones=data['kit.zones']

test('Sculpt shaping preserves the hand, ankle and neck and the winding of the real body mesh',()=>{
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  function normal(p,k,out){
    a.fromArray(p,3*tri[k])
    b.fromArray(p,3*tri[k+1])
    c.fromArray(p,3*tri[k+2])
    return out.crossVectors(b.sub(a),c.sub(a)).normalize()
  }
  for(const model of ['female','male'])for(const training of [false,true]){
    const base=Float32Array.from(data[model+'.surface'],n=>n/32000)
    const fit=base.slice()
    sculpt(fit,zones,model==='female',training)
    const orig=new Vector3(),next=new Vector3()
    let displacement=0
    for(let i=0;i<base.length;i+=3){
      const d=orig.fromArray(base,i).distanceTo(next.fromArray(fit,i))
      if(base[i+1]>.522||base[i+1]<-.773||zones[i/3*4]>150)assert.equal(d,0)
      displacement=Math.max(d,displacement)
    }
    assert.ok(displacement>.003&&displacement<.02)
    for(let k=0;k<tri.length;k+=3){
      normal(base,k,orig)
      if(orig.lengthSq()===0)continue
      assert.ok(orig.dot(normal(fit,k,next))>0,'inverted triangle '+k/3)
    }
  }
})
