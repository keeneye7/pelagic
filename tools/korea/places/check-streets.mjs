// SPDX-License-Identifier: MIT
// Check both ends of the pipeline without visiting a tile service. Candidates
// are unique by OSM node, references and placements are per itinerary.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {mapped} from './check-sightlines.mjs'
import {District,modelStation} from '../../../src/korea/places/index.js'
import {underBridge} from '../../../src/korea/places/crossings.js'

const read=path=>readFileSync(new URL('../../../'+path,import.meta.url))
const json=path=>JSON.parse(read(path))
const count=(out,x)=>out[x]=(out[x]??0)+1
const tidy=n=>Math.round(n*100)/100

export function streetAudit(){
  const nodes=JSON.parse(gunzipSync(read('data/korea/street.json.gz'))).nodes
  const source=new Map(nodes.map(row=>[row[0],row]))
  assert.equal(nodes.length,source.size)
  const tagged={},placed={},deltas=[],examples={},refs=new Set(),used=new Set()
  let matching=0,references=0,sections=0,striped=0,masts=0,duplicates=0,total=0
  let closest=Infinity
  for(const group of json('public/korea/db/index.json').groups){
    const raw=json('data/korea/osm/'+group.id+'.json')
    for(const {id} of group.stages){
      const {route,doc,pack,data,seoul}=mapped(id)
      const root=new Group(),district=new District(root,route,doc,data,seoul,pack)
      const {index,street,crossings,terrain}=district.ctx
      const {first,last,start}=doc.info
      const host=new Map()
      for(let j=first;j<=last;j++){
        const key=raw.nodes[j]
        if(!host.has(key))host.set(key,[])
        host.get(key).push(+(raw.m[j]-start).toFixed(3))
      }
      const ways=new Set(raw.ways.slice(first,last))
      for(const [node,x,n,kind,detail,way,highway,...chain] of pack.street??[]){
        references++
        refs.add(node)
        count(tagged,kind)
        const row=source.get(node)
        assert.ok(row)
        assert.ok(Number.isFinite(x+n+row[1]+row[2]))
        assert.deepEqual(row.slice(3),[kind,detail])
        assert.ok(ways.has(way))
        assert.equal(raw.edges[way].highway,highway)
        assert.deepEqual(chain,host.get(node)??[])
        if((kind==='crossing'||kind==='traffic_signals')&&chain.length)matching++
      }
      if(pack.street?.length)sections++
      duplicates+=street.replaced.size
      for(const {source:chain,s,paint,lights,node} of street.junctions){
        assert.ok(host.get(node)?.includes(chain))
        assert.equal(modelStation(doc,chain),s)
        if(paint){
          assert.ok(street.paint(s,[0,0,9,0])[0]>.99)
          striped++
          used.add(node)
        }
        if(lights)masts++
      }
      for(const [i,p] of street.items.entries()){
        const {x,y,z,node,kind,roadType,s,radius,lane,offset}=p
        count(placed,kind)
        total++
        used.add(node)
        assert.ok(Number.isFinite(x+y+z+s+lane))
        assert.ok(street.occupied(s,Math.sign(lane)))
        assert.ok(!index.on('bridge',s)&&!index.on('tunnel',s)&&!underBridge(crossings,s))
        assert.ok(!terrain.shore.kind(x,z))
        const reach=index.nearest(x,z,27)
        assert.ok(reach)
        closest=Math.min(closest,reach.distance-radius)
        assert.ok(reach.distance-radius>7)
        for(const q of street.items.slice(0,i))
          assert.ok(Math.hypot(x-q.x,z-q.z)>radius+q.radius+1.4)
        if(kind==='traffic_signals'||kind==='bus_stop'||kind==='subway_entrance'){
          assert.ok(!['path','cycleway','track','pedestrian','footway'].includes(roadType))
        }
        if(offset!=null){
          assert.equal(Math.sign(lane),Math.sign(offset))
          deltas.push(Math.abs(lane-offset))
        }
        if(!examples[kind]||id==='kr-city-01'&&Math.abs(s-1814)<17)
          examples[kind]={stage:id,node,station:tidy(s),sourceLane:offset==null?null:tidy(offset),lane:tidy(lane)}
      }
      district.dispose()
      assert.equal(root.children.length,0)
    }
  }
  assert.equal(refs.size,nodes.length)
  deltas.sort((a,b)=>a-b)
  const quantile=q=>tidy(deltas[Math.ceil(q*deltas.length)-1])
  return {credit:'© OpenStreetMap contributors, ODbL 1.0',sourceNodes:source.size,references,
    sections,tagged,matchingJunctionReferences:matching,crossings:striped,signalSites:masts,
    placed,objects:total,representedNodes:used.size,replacedLegacyEntries:duplicates,
    minClearRadius:tidy(closest),lateralShift:{count:deltas.length,median:quantile(.5),p95:quantile(.95),max:quantile(1)},
    examples}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  console.log(JSON.stringify(streetAudit(),null,2))
