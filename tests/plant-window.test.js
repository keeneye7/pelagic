import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  Box3,BoxGeometry,Color,DirectionalLight,Frustum,Group,InstancedMesh,
  Matrix4,MeshStandardMaterial,PerspectiveCamera,Quaternion,Vector3
} from 'three'
import {plantBatch,PlantWindow} from '../src/plantWindow.js'

test('Camera and sun prefixes include all visible plants, including shadow-only and wind-deformed plants',()=>{
  const source=new BoxGeometry(1.5,7,1.8),mat=new MeshStandardMaterial()
  const positions=Array.from({length:132},(_,i)=>[
    new Matrix4().compose(new Vector3(6*(i%11-5),.05*i,-Math.floor(i/11)*6),
      new Quaternion().setFromAxisAngle(new Vector3(0,1,0),i),new Vector3(.69+(i%8)*.1,.9+i*.005,.75)),
    new Color(i,2*i,3*i)
  ])
  const mesh=new InstancedMesh(source,mat,positions.length)
  positions.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  const chunk=new Group(),chunks=new Map([[1,chunk]])
  chunk.add(mesh)
  mesh.userData.plants=plantBatch(mesh,positions,true)
  const camera=new PerspectiveCamera(53,1.4,.01,86),sun=new DirectionalLight()
  const light=sun.shadow.camera
  Object.assign(light,{left:-15,right:15,bottom:-15,top:15,near:1,far:150})
  light.updateProjectionMatrix()
  const window=new PlantWindow(),view=new Frustum(),matrix=new Matrix4()
  const expanded=source.boundingBox.clone().expandByScalar(.2)
  expanded.min.y-=3.6
  let outside=0,all=0,only=0,saved=0
  const check=(wanted,visible)=>{
    const filled=new Set()
    for(let i=0;i<mesh.count;i++){
      const index=mesh.instanceColor.array[i*3]
      assert.ok(index>=0&&index<positions.length)
      mesh.getMatrixAt(i,matrix)
      assert.deepEqual(matrix.elements,positions[index][0].elements.map(Math.fround))
      filled.add(index)
    }
    assert.equal(filled.size,mesh.count)
    for(const index of wanted)assert.ok(filled.has(index),'Missing '+visible+' tree '+index)
  }
  // Exercise both directions, jumping across tile seams and returning to
  // the same frustum. Guard against changing the previous depth transform.
  for(let t=0;t<72;t++){
    mesh.visible=true
    chunk.position.z=t%13===0?-320:Math.sin(.17*t)*34
    camera.position.set(Math.sin(t*.19)*23,6,6)
    camera.lookAt(Math.cos(t*.11)*28,3,-37)
    sun.target.position.set(Math.cos(t*.23)*14,0,-15)
    sun.position.copy(sun.target.position).add(new Vector3(20,75,Math.sin(t*.26)*44))
    sun.updateMatrixWorld();sun.target.updateMatrixWorld()
    const savedMatrix=sun.shadow.matrix.clone()
    window.select(chunks,camera,sun)
    assert.ok(sun.shadow.matrix.equals(savedMatrix))
    sun.shadow.updateMatrices(sun)
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const main=new Set(),depth=new Set()
    for(const [i,[m]] of positions.entries()){
      const box=new Box3().copy(expanded).applyMatrix4(m).translate(chunk.position)
      if(view.intersectsBox(box))main.add(i)
      if(sun.shadow.getFrustum().intersectsBox(box))depth.add(i)
    }
    if(!mesh.visible){assert.equal(main.size+depth.size,0);outside++;continue}
    if([...depth].some(x=>!main.has(x)))only++
    const count=mesh.count
    mesh.onBeforeShadow()
    check(depth,'shadow')
    saved+=positions.length-mesh.count
    mesh.onAfterShadow()
    assert.equal(mesh.count,count)
    check(main,'camera')
    saved+=positions.length-count
    all+=positions.length*2
    mesh.instanceMatrix.clearUpdateRanges()
    mesh.instanceColor.clearUpdateRanges()
  }
  assert.ok(outside>0&&only>0&&saved>all*.2)
})
