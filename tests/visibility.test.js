import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,PlaneGeometry,Matrix4,Vector3,Frustum} from 'three'
import {OceanWindow,rockLevels,landscapeDetail} from '../src/visibility.js'
import {readRocks} from '../src/herbarium.js'

test('Ocean partitions preserve the original triangles for backward, portrait and elevated views',()=>{
  const w=48,h=54,g=new PlaneGeometry(2,2,w,h),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getY(i)
    p.setXYZ(i,x*(18+14400*x**6),-.23,-z*(24+14400*z**6))
  }
  const source=g.index.array.slice(),clip=new OceanWindow(g,w,h,7)
  const cam=new PerspectiveCamera(60,1,.08,16500),offset=new Vector3(0,-1,0)
  const point=new Vector3()
  for(let n=0;n<28;n++){
    cam.aspect=n%2?.65:1.6;cam.position.set(1,3+n%3*62,-2)
    cam.rotation.order='YXZ'
    cam.rotation.set(n%3?-.48:-.05,.004+n*.49,n%4*.17)
    cam.updateProjectionMatrix();clip.clip(cam,offset)
    const frustum=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const used=new Set()
    for(let j=0;j<clip.count;j+=3)used.add(g.index.array.slice(j,j+3).join())
    assert.equal(used.size*3,clip.count)
    for(let j=0;j<source.length;j+=3){
      for(let k=0;k<3;k++){
        point.fromBufferAttribute(p,source[j+k]).add(offset)
        point.y+=Math.sin(j)*2.8
        if(frustum.containsPoint(point)){
          assert.ok(used.has(source.slice(j,j+3).join()))
          break
        }
      }
    }
    const version=g.index.version
    clip.clip(cam,offset)
    assert.equal(g.index.version,version)
  }
  assert.ok(clip.count<source.length)
})
test('Distant basalt keeps source UVs and a near instance restores the exact full scan',()=>{
  const read=file=>gunzipSync(readFileSync(new URL('../public/art/'+file,import.meta.url)))
  const {stones}=readRocks(read('pali.bin')),data=read('pali-lod.bin')
  const bytes=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)
  const levels=rockLevels(stones,bytes)
  for(let n=0;n<3;n++){
    const v=levels[n]
    assert.equal(v.length,4)
    for(let i=1;i<v.length;i++){
      assert.ok(v[i].geometry.index.count<v[i-1].geometry.index.count)
      assert.equal(v[i].geometry.attributes.uv,stones[n].attributes.uv)
    }
    const mesh={},update=landscapeDetail(mesh,v,[[new Matrix4().makeTranslation(4,0,-22)],[new Matrix4()]])
    update(new Vector3(0,0,1),-360,960)
    assert.equal(mesh.geometry,v[3].geometry)
    update(new Vector3(0,0,1),0,960)
    assert.equal(mesh.geometry,stones[n])
  }
  const broken=bytes.slice(0)
  new DataView(broken).setUint16(12,65535,true)
  assert.throws(()=>rockLevels(stones,broken))
  assert.throws(()=>rockLevels(stones,bytes.slice(0,-2)))
})
