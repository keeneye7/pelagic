import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BufferGeometry,Float32BufferAttribute,Frustum,Matrix4,Vector3,Mesh,PerspectiveCamera,OrthographicCamera,BufferAttribute} from 'three'
import {partition,installCells,lockTriangles,compactLocks} from '../src/sceneCells.js'
import {scanLevels,landscapeDetail} from '../src/visibility.js'
import {readPlants} from '../src/herbarium.js'
import {passDetail} from '../src/passDetail.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'

function unpack(file){
  const bytes=gunzipSync(readFileSync(new URL('../public/'+file,import.meta.url)))
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
}
test('Camera, shadow and mirror culling preserves every potentially visible facade triangle',()=>{
  const g=new BufferGeometry(),p=[],ix=[]
  for(let i=0;i<160;i++)for(let k=0;k<120;k++){
    const x=(i-80)*12,z=(k-60)*9,a=p.length/3
    p.push(x,0,z,x+25,0,z-3,x,22,z)
    ix.push(a,a+1,a+2)
  }
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setIndex(ix)
  const regions=partition(g)
  assert.equal(regions.length,16)
  // No changed winding, missing triangles or repeated vertices.
  const sorted=g.index.array
  assert.equal(new Set(sorted).size,ix.length)
  for(let i=0;i<ix.length;i+=3){
    assert.equal(sorted[i]%3,0)
    assert.equal(sorted[i]+1,sorted[i+1])
    assert.equal(sorted[i]+2,sorted[i+2])
  }
  const mesh=new Mesh(g)
  mesh.position.set(19,11,-62);mesh.rotation.y=.347;mesh.updateMatrixWorld()
  const indices=new Set()
  const ren={renderBufferDirect(cam,scene,geo,mat,o,range){
    const {start=0,count=ix.length}=range||{}
    for(let i=start;i<start+count;i+=3)indices.add(i)
  }}
  installCells(ren)
  const cameras=[new PerspectiveCamera(68,1.5,.04,650),new PerspectiveCamera(64,.7,.1,1000),new OrthographicCamera(-34,34,34,-34,.1,390)]
  cameras[1].up.set(0,-1,0)
  for(const camera of cameras){
    indices.clear()
    camera.position.set(32,45,74);camera.lookAt(0,11,-12);camera.updateMatrixWorld()
    const vp=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
    const planes=new Frustum().setFromProjectionMatrix(vp)
    ren.renderBufferDirect(camera,{},g,mesh.material,mesh,null)
    assert.ok(indices.size>0&&indices.size<ix.length/3)
    const box=new Box3(),point=new Vector3()
    for(let i=0;i<ix.length;i+=3){
      box.makeEmpty()
      for(let j=i;j<i+3;j++)box.expandByPoint(point.fromBufferAttribute(g.attributes.position,sorted[j]))
      if(planes.intersectsBox(box))assert.ok(indices.has(i))
    }
  }
})

test('Distant hair keeps all lock ends, duplicate UV seam and original close-up triangles',()=>{
  const spans=[[0,15,7],[128,16,5]],triangles=[]
  for(const [base,n,sides] of spans){
    const out=[]
    lockTriangles(base,n,sides,out)
    const last=base+(n+1)*(sides+1)-1
    assert.equal(Math.min(...out),base);assert.equal(Math.max(...out),last)
    assert.ok(out.includes(base+sides)&&out.includes(last-sides))
    triangles.push(...out)
  }
  const g=new BufferGeometry()
  g.setIndex([0,1,8,1,9,8])
  compactLocks(g,spans)
  assert.deepEqual(Array.from(g.index.array.slice(6)),triangles)
  let count=0
  const ren={renderBufferDirect(){count=g.drawRange.count}}
  installCells(ren)
  const cam=new PerspectiveCamera(57,1,.1,50)
  cam.userData.pixels=800
  const mesh=new Mesh(g)
  for(const range of [1,8,1]){
    mesh.modelViewMatrix.makeTranslation(0,0,-range)
    ren.renderBufferDirect(cam,{},g,mesh.material,mesh,null)
    assert.equal(count,range===1?6:triangles.length)
    assert.deepEqual(g.drawRange,{start:0,count:6})
  }
})

test('All three distant bark and fern levels reuse the original UVs and return to full detail',()=>{
  const {trees,plants}=readPlants(unpack('art/grove.bin'))
  const levels=scanLevels([...trees.map(t=>t.wood),...plants],unpack('art/grove-lod.bin'))
  assert.equal(levels.length,6)
  for(const group of levels){
    const mesh={},update=landscapeDetail(mesh,group,[[new Matrix4()]])
    const base=group[0].geometry
    update(new Vector3(0,0,550),0,900)
    assert.ok(mesh.geometry.index.count<base.index.count*.3)
    assert.equal(mesh.geometry.attributes.uv,base.attributes.uv)
    update(base.boundingSphere.center,0,900)
    assert.equal(mesh.geometry,base)
  }
})

test('Every distant pass tile keeps the original border connected with every neighbour',()=>{
  const raw=unpack('bernard/relief.bin'),d=new DataView(raw),tiles=[]
  for(let at=0;at<raw.byteLength;){
    const n=d.getUint32(at+8,true),faces=d.getUint32(at+12,true)
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new BufferAttribute(new Float32Array(n*3),3))
    geometry.setIndex(new BufferAttribute(new Uint16Array(raw,at+16+n*10,faces*3),1))
    tiles.push({geometry,original:geometry})
    at+=16+n*10+6*faces
  }
  const update=passDetail(tiles,unpack('bernard/pass-detail.bin'))
  const cam=new PerspectiveCamera(50,1,.1,30000)
  cam.position.set(0,0,24000)
  update(cam,900)
  let count=0
  function boundary(g){
    const edges=new Set(),ids=g.index.array
    for(let i=0;i<ids.length;i+=3)for(let k=0;k<3;k++){
      const a=ids[i+k],b=ids[i+(k+1)%3]
      if(!edges.delete(a*65536+b))edges.add(b*65536+a)
    }
    return edges
  }
  for(const {original,geometry} of tiles){
    count+=geometry.index.count/3
    if(geometry===original)continue
    assert.equal(geometry.attributes.position,original.attributes.position)
    assert.deepEqual(boundary(geometry),boundary(original))
  }
  assert.ok(count<320000)
  cam.position.set(0,0,0);update(cam,900)
  for(const t of tiles)assert.equal(t.geometry,t.original)
})
