import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {measure} from '../tools/korea/geo/measure.mjs'

const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const source=key=>JSON.parse(read('data/korea/'+key+'.json'))
const db=key=>JSON.parse(read('public/korea/db/'+key+'.json'))
const near=(a,b,tolerance)=>assert(Math.abs(a-b)<=tolerance,a+' and '+b+' differ by more than '+tolerance)
const index=db('index')
const stages=index.groups.flatMap(g=>g.stages)
const cityKeys=['city','river','seoulwest','bugak','namsan']
const gap=([x,y],[u,v])=>Math.hypot(x-u,y-v)
const increasing=items=>items.every((s,i)=>Number.isFinite(s)&&(!i||s>items[i-1]))
const stats=source('audit').counts
const field=JSON.parse(gunzipSync(read('data/korea/field.json.gz')))

test('Korea source editions, selected survey and shipped data retain provenance and checksums',()=>{
  const inputs=source('inputs'),official=source('official')
  assert.equal(inputs.length,18)
  assert.equal(inputs.filter(q=>q.file.endsWith('.hgt.gz')).length,16)
  assert.equal(inputs.find(q=>q.file==='korea.osm.pbf').snapshotUTC,'2026-12-28T21:21:02Z')
  assert.equal(official.length,19)
  assert.equal(official.filter(q=>q.listedKm===633).length,2)
  for(const q of [...inputs,...official]){
    assert.match(q.url,/^https:\/\//)
    assert.match(q.sha256,/^[a-f0-9]{64}$/)
    assert(q.size>0&&Number.isFinite(Date.parse(q.retrievedUTC)))
  }
  const files=source('manifest')
  assert.equal(Object.keys(files).filter(p=>p.startsWith('public/korea/db/')).length,202)
  for(const [path,item] of Object.entries(files)){
    assert.match(path,/^(?:data\/korea|public\/korea\/db)\/[a-zA-Z0-9./_-]+$/)
    assert(!path.includes('..'))
    const bytes=read(path)
    assert.equal(bytes.length,item.bytes,path)
    assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256,path)
  }
  const notices=read('public/korea/db/CREDITS.txt').toString()
  for(const attr of ['© OpenStreetMap contributors','odbl/1-0','Geofabrik','Mapzen','Natural Earth']){
    assert(notices.includes(attr),attr)
  }
})

test('18 Korea courses keep their original OSM node and way chains apart from the playable alignments',()=>{
  assert.deepEqual(Object.fromEntries(index.groups.map(g=>[g.id,g.stages.length])),{
    city:1,river:1,seoulwest:1,bugak:1,namsan:1,cross:27,bukhan:3,geum:6,yeongsan:6,
    seomjin:7,ocheon:4,jeju:10,gangwon:11,gyeongbuk:4,daegwal:1,misi:1,hangye:1,jungmi:1
  })
  assert.equal(stages.length,87)
  assert.equal(new Set(stages.map(q=>q.id)).size,87)
  let count=0
  for(const group of index.groups){
    const raw=source('osm/'+group.id)
    assert.equal(raw.nodes.length,raw.points.length)
    assert.equal(raw.points.length-1,raw.ways.length)
    assert.equal(raw.m.length,raw.points.length)
    assert.equal(raw.m[0],0)
    assert(increasing(raw.m))
    near(raw.m.at(-1),group.length,.00551)
    for(const [x,y] of raw.points)assert(x>126&&x<130&&y>33&&y<39)
    for(const way of raw.ways){
      const tag=raw.edges[way]
      assert(tag?.highway)
      assert(!['no','private','dismount','use_sidepath'].includes(tag.bicycle))
      assert(!['no','private','military'].includes(tag.access))
      assert.notEqual(tag.motorroad,'yes')
    }
    for(const mark of raw.marks)near(mark.m,raw.m[mark.point],.00551)
    count+=raw.points.length
  }
  assert.equal(count,stats.osmVertices)
  const cross=source('osm/cross')
  assert.deepEqual(cross.relations,[4145848,8280682,8280693,8281515,8283141])
  assert.equal(cross.marks.length,28)
  assert.equal(cross.marks[0].name,'아라서해갑문')
  assert.equal(cross.marks[13].name,'이화령휴게소')
  assert.equal(cross.marks.at(-1).name,'낙동강하굿둑')
  const jeju=source('osm/jeju')
  assert.equal(jeju.nodes[0],jeju.nodes.at(-1))
  assert.deepEqual(jeju.points[0],jeju.points.at(-1))
})

test('Every Korea stage closes on a shared raw vertex and altitude, with strictly increasing station conversion',()=>{
  let joins=0
  for(const group of index.groups){
    const raw=source('osm/'+group.id)
    const meta=db('groups/'+group.id)
    let first=0,altitude,initial,length=0
    for(const stage of group.stages){
      const doc=db('stages/'+stage.id)
      assert.deepEqual(doc.info,meta.stages[stage.n-1])
      assert.equal(doc.info.first,first)
      assert(doc.info.last>first)
      assert.equal(doc.path.length,doc.pathElevation.length)
      assert(doc.pathElevation.every(Number.isFinite))
      if(altitude!==undefined){
        assert.equal(doc.pathElevation[0],altitude,stage.id)
        joins++
      }else initial=doc.pathElevation[0]
      altitude=doc.pathElevation.at(-1)
      first=doc.info.last
      const measured=doc.path.slice(1).reduce((sum,point,i)=>sum+gap(point,doc.path[i]),0)
      near(measured,doc.length,.004)
      near(doc.length,stage.gameLength,.0051)
      assert(measured>3700&&measured<36000)
      assert.equal(Math.round(measured),stage.routeLength)
      assert.deepEqual(doc.stations[0],[0,0])
      for(const axis of [0,1])assert(increasing(doc.stations.map(v=>v[axis])),stage.id)
      near(doc.stations.at(-1)[0],stage.length,.051)
      near(doc.stations.at(-1)[1],doc.length,.35)
      length+=stage.gameLength
    }
    near(length,group.gameLength,.051)
    assert.equal(first,raw.points.length-1)
    if(group.id==='jeju')assert.equal(initial,altitude)
  }
  assert.equal(joins,69)
})

test('Selector graphs retain course endpoints and measured grade extremes after filtering',()=>{
  assert(index.coast.length>=50&&index.han.length>0)
  for(const ring of [...index.coast,...index.han])assert.deepEqual(ring[0],ring.at(-1))
  for(const group of index.groups){
    const raw=source('osm/'+group.id),meta=db('groups/'+group.id)
    for(const stage of group.stages){
      const p=stage.preview
      assert(p.length>=76&&p.length<=151)
      assert(increasing(p.map(v=>v[0])))
      assert.equal(p[0][0],0)
      assert.equal(p.at(-1)[0],stage.routeLength)
      for(const [edge,key] of [[0,'first'],[-1,'last']]){
        const [x,y]=raw.points[meta.stages[stage.n-1][key]]
        const [,u,v]=p.at(edge)
        assert(Math.hypot((x-u)*90000,(y-v)*111000)<.08)
      }
      const grades=p.map(v=>v[4])
      near(Math.max(...grades),stage.maxGrade,.00551)
      near(Math.min(...grades),stage.minGrade,.00551)
      assert(stage.minGrade>=-11.2&&stage.maxGrade<=11.2)
      assert(stage.maxBend>0&&stage.maxBend<=.12)
    }
  }
})

test('AtlasRoute preserves 69 height joins with bounded grade changes, including Baekjebo',()=>{
  const forecast=source('geometry'),measured=measure()
  for(const [i,row] of measured.entries()){
    const expected=forecast[i]
    assert.equal(row.id,expected.id)
    near(row.horizontalMetres,expected.horizontalMetres,.002)
    near(row.surfaceMetres,expected.surfaceMetres,.002)
    assert(row.horizontalMetres<=row.surfaceMetres)
    assert.equal(row.stationCount,expected.stationCount)
    for(const seam of row.joins){
      assert(Math.abs(seam.gradeDelta)<.43,seam.stage)
      if(seam.stage==='kr-geum-04')assert(Math.abs(seam.gradeDelta)<.005)
      if(seam.stage==='kr-cross-12')assert(seam.headingDelta>175)
    }
  }
  const main=measured.find(q=>q.id==='cross')
  near(main.sourceMetres,590784.71,.01)
  near(main.conditionedMetres,589235.8,.1)
  near(main.horizontalMetres,588513.469,.002)
  assert.equal(main.joins.length,26)
})

test('Crossings, tunnels and non-relation links stay auditable against source tags',()=>{
  let bridges=0,tunnels=0
  for(const group of index.groups){
    const meta=db('groups/'+group.id),raw=source('osm/'+group.id)
    assert.equal(meta.spans.filter(q=>q[0]==='bridge').length,meta.bridgeCount)
    assert.equal(meta.spans.filter(q=>q[0]==='tunnel').length,meta.tunnelCount)
    bridges+=meta.bridgeCount
    tunnels+=meta.tunnelCount
    for(const [kind,a,b,wayIds] of meta.spans){
      assert(a>=0&&b>a&&b<=meta.length+.001)
      assert(wayIds.length)
      for(const wayId of wayIds){
        const edge=raw.edges[wayId]
        if(kind==='link')assert.equal(edge.in_route,false)
        if(kind==='bridge'||kind==='tunnel')assert(edge[kind]&&edge[kind]!=='no')
        if(kind==='check')assert(['trunk','trunk_link'].includes(edge.highway))
      }
    }
  }
  assert.deepEqual([bridges,tunnels],[541,34])
  const main=db('groups/cross')
  assert.deepEqual([main.bridgeCount,main.tunnelCount],[159,16])
  near(main.check,587.61,.01)
})

test('Terrain tiles keep bounded grids, closed water rings, island holes and national OSM features',()=>{
  const hydro=source('hydro'),counts={sea:0,river:0,lake:0}
  let cells=0,holes=0,spots=0
  const limits={stop:120,guidepost:120,lighthouse:500,viewpoint:500,weir:1500,peak:1500}
  for(const q of stages){
    const tile=db('terrain/'+q.id)
    assert.equal(tile.dx,105)
    assert.equal(tile.missing,0)
    assert.equal(tile.grid.length,tile.width*tile.height)
    assert(tile.grid.every(y=>Number.isInteger(y)&&y>=-200&&y<2000))
    cells+=tile.grid.length
    if(['gangwon','gyeongbuk','jeju'].includes(q.group))assert(tile.water.some(w=>w.kind==='sea'))
    for(const water of tile.water){
      counts[water.kind]++
      const refs=hydro[q.id][water.kind==='sea'?'coast':water.kind]
      assert(refs?.length>0)
      if(water.kind==='sea')assert.equal(water.y,0)
      holes+=water.rings.length-1
      for(const ring of water.rings){
        assert(ring.length>=4)
        assert.deepEqual(ring[0],ring.at(-1))
        for(const [x,n] of ring){
          assert(x>=tile.x&&x<=tile.x+tile.dx*(tile.width-1))
          assert(n>=tile.n&&n<=tile.n+tile.dx*(tile.height-1))
        }
      }
    }
    assert(tile.sights.length>0&&tile.sights.length<=20)
    for(const spot of tile.sights){
      assert(field[spot.id]&&spot.distance<=limits[spot.kind])
      // Sight chainage is computed *after* the millimetre XY export.
      assert(spot.s>=0&&Math.round(100*spot.s)<=Math.round(100*q.gameLength)+1)
      spots++
    }
  }
  assert.deepEqual(counts,{sea:38,river:264,lake:347})
  assert.deepEqual([cells,holes,spots],[2172485,872,1298])
})

test('32 recognisable Seoul subjects keep source footprints, aligned bridge axes and dispersed urban buildings',()=>{
  const anchors=db('seoul/anchors')
  const expected='문화역서울284|숭례문|대한문|세종대왕 동상|광화문|흥례문|근정전|보신각|흥인지문|동대문디자인플라자|서울시청|서울광장|반포대교|한남대교|동호대교|성수대교|영동대교|청담대교|잠실종합운동장|잠실대교|롯데월드타워|잠실철교|올림픽대교|천호대교|국회의사당|더현대 서울|63빌딩|창의문|북악 팔각정|국립극장|N서울타워|남산팔각정'.split('|')
  assert.equal(index.landmarks.length,32)
  assert.deepEqual(new Set(index.landmarks.map(q=>q.name)),new Set(expected))
  let bridges=0,buildings=0,reused=0
  for(const key of [...cityKeys,'kr-cross-02','kr-cross-03']){
    const district=db('seoul/'+key)
    const centres=new Set(district.buildings.map(r=>r[0]+','+r[1]))
    assert(centres.size>district.buildings.length*.99)
    if(!district.reused)buildings+=district.buildings.length
    for(const item of district.landmarks){
      const sight=index.landmarks.find(q=>q.name===item.name)
      assert.deepEqual(item.gps,sight.gps)
      assert(item.ways.every(w=>anchors[w]?.length))
      if(district.reused)reused++
      else{
        assert.equal(key,sight.group)
        assert(sight.approach>=0&&sight.approach<=item.s)
        assert.deepEqual(item.xy,sight.xy)
        if(item.axis)bridges++
      }
      if(item.axis){
        const axis=item.axis
        assert(gap(axis[Math.floor(axis.length/2)],item.xy)<.025)
        assert(axis.slice(1).every((p,i)=>gap(p,axis[i])>=13&&gap(p,axis[i])<=21))
      }
      if(item.name==='반포대교'){
        assert(item.width>950&&item.width<970)
        assert(item.gps[1]<37.516)
      }
    }
  }
  assert.deepEqual([bridges,buildings,reused],[10,7152,15])
})

test('Han underpasses are independent of video timing and correctly repeat at Tancheon',()=>{
  const pilot=db('seoul/river').corridor
  const overlap=db('seoul/kr-cross-03').corridor
  const video=source('pov')
  assert.equal(video.observations.length,7)
  for(const event of video.observations)for(const name of event.at)assert(pilot.passages.some(q=>q.name===name))
  assert.equal(pilot.passages.length,18)
  assert.deepEqual([pilot.decks.length,pilot.paths.length,pilot.signs.length],[37,301,147])
  for(const [i,pass] of pilot.passages.entries()){
    const match=overlap.passages[i]
    assert.deepEqual(pass.wayIds,match.wayIds)
    assert.equal(pass.order,match.order)
    near(pass.gps[0],match.gps[0],.000001)
    near(pass.gps[1],match.gps[1],.000001)
    near(pass.s,pass.crossings.reduce((s,v)=>s+v,0)/pass.crossings.length,.006)
  }
  const tan=pilot.passages.filter(q=>q.name==='탄천2고가교')
  assert.deepEqual(tan.map(x=>x.order),[1,2])
  near(tan[0].s,10776.28,.01)
  near(tan[1].s,10980.26,.01)
  for(const segment of [pilot,overlap]){
    assert(increasing(segment.passages.map(p=>p.s)))
    for(const q of [...segment.paths,...segment.decks]){
      assert(q.wayIds.every(w=>field['w'+w]))
      assert(q.width>0&&q.axis.length>1)
      assert(q.axis.slice(1).every((p,i)=>gap(p,q.axis[i])<15.02))
    }
    for(const q of segment.signs)assert(field[q.id]&&q.xy.length===2)
  }
})

test('82 national stages preserve roadside evidence and continuous, compact rider-facing classes',()=>{
  const survey=JSON.parse(gunzipSync(read('data/korea/land.json.gz')))
  const ids=new Set(survey.buildings.map(q=>q[0]))
  assert.equal(ids.size,stats.buildingSources)
  assert.equal(survey.regions.length,stats.landPolygons)
  assert.equal(survey.walk.length,stats.walkSources)
  const seen=new Set(),classes=new Set(),roads=new Set()
  let profiles=0,runs=0,blocks=0,measured=0,walk=0
  for(const stage of stages){
    const side=db('terrain/'+stage.id).roadside
    if(cityKeys.includes(stage.group)){
      assert(!side)
      continue
    }
    profiles++
    assert(Buffer.byteLength(JSON.stringify(side))<34000)
    let cursor=0
    for(const [a,b,kind,left,right,mask,lanes,surface] of side.spans){
      assert.equal(a,cursor)
      assert(b>a)
      assert([0,1,2,3].includes(mask))
      assert(Number.isInteger(lanes)&&lanes>=0)
      assert.equal(typeof surface,'string')
      classes.add(left).add(right)
      roads.add(kind)
      cursor=b
      runs++
      if(mask)walk+=b-a
    }
    near(cursor,stage.gameLength,.061)
    assert(side.buildings.length<=480)
    for(const block of side.buildings){
      const [x,n,y,w,d,h,a,id,traced]=block
      assert(block.length===9&&[x,n,y,w,d,h,a,id].every(Number.isFinite))
      assert(w>0&&d>0&&h>0&&h<=185)
      assert(ids.has(id)&&[0,1].includes(traced))
      seen.add(id)
      blocks++
      measured+=traced
    }
  }
  assert.deepEqual([profiles,runs,blocks,measured],[82,6386,8992,629])
  assert.equal(seen.size,ids.size)
  near(walk,76782.2,.01)
  assert.deepEqual(roads,new Set(['cycleway','path','lane','local','highway']))
  assert.deepEqual(classes,new Set(['sea','river','lake','sand','rock','forest','farm','park','shops','homes','industry','open']))
})

test('One-sided OSM sidewalks switch to the rider’s left only when travelling against way order',()=>{
  const survey=JSON.parse(gunzipSync(read('data/korea/land.json.gz')))
  for(const [course,stage,probe,way,expected] of [
    ['seomjin','kr-seomjin-04',26000,132787743,1],
    ['jeju','kr-jeju-07',21500,351116027,2]
  ]){
    const [tags,order]=survey.roads[way],raw=source('osm/'+course)
    assert.equal(tags.sidewalk,'right')
    const i=raw.ways.indexOf(way)
    assert(i>=0)
    const forward=order.indexOf(raw.nodes[i])<order.indexOf(raw.nodes[i+1])
    assert.equal(forward,expected===2)
    const q=db('terrain/'+stage).roadside.spans.find(([a,b])=>a<=probe&&b>probe)
    assert.equal(q[5],expected)
  }
  const places=source('audit').landscape
  assert(places.jeju.sideCoveragePct.sea>20)
  assert(places.yeongsan.sideCoveragePct.farm>15)
  assert(places.misi.sideCoveragePct.forest>90&&places.hangye.sideCoveragePct.forest>90)
})

test('Han skyline uses the same 320 tagged buildings on the far bank in two local projections',()=>{
  const data=JSON.parse(gunzipSync(read('data/korea/han.json.gz')))
  const footprints=new Map(data.towers.map(([way,height,levels,ring])=>[way,{height,levels,ring}]))
  assert.equal(footprints.size,320)
  const originals=new Map(db('seoul/river').skyline.map(q=>[q[7],q]))
  for(const key of ['river','kr-cross-03']){
    const pack=db('seoul/'+key),nearIds=new Set(pack.buildings.map(q=>q[7]))
    assert.equal(pack.skyline.length,320)
    const centres=new Set()
    for(const row of pack.skyline){
      const [x,n,base,w,d,h,angle,id,tagged]=row
      assert(!nearIds.has(id)&&originals.has(id))
      assert([x,n,base,w,d,h,angle].every(Number.isFinite))
      const {height,levels,ring}=footprints.get(id)
      assert((height||levels)&&tagged===1)
      assert.deepEqual(ring[0],ring.at(-1))
      assert(w>4&&d>4&&h>=30)
      assert.equal(h,originals.get(id)[5])
      if(key==='kr-cross-03')assert(gap(row,originals.get(id))>1000)
      centres.add(x+','+n)
    }
    assert.equal(centres.size,320)
  }
})

test('Han ramp ends follow shared OSM nodes to their host or ground, including both Seongsu links',()=>{
  const survey=JSON.parse(gunzipSync(read('data/korea/han.json.gz')))
  const ways=new Map(survey.network.map(([id,,nodes])=>[id,nodes]))
  let total=0
  for(const key of ['river','kr-cross-03']){
    const {decks}=db('seoul/'+key).corridor
    const added=new Set()
    const main=decks.find(q=>q.wayIds[0]===59079485)
    const extension=main.approaches.find(q=>q.end===-1)
    assert.deepEqual(extension.wayIds,[59079454,59079468])
    assert.equal(extension.kind,'ground')
    near(extension.raisedMetres,67.75,.01)
    const length=extension.axis.slice(1).reduce((sum,p,i)=>sum+gap(p,extension.axis[i]),0)
    assert(length>219&&length<221)
    assert.deepEqual(decks.filter(q=>q.atGrade).map(q=>q.wayIds[0]).sort(),[1419166020,1419166021])
    for(const deck of decks){
      assert.deepEqual(deck.approaches.map(a=>a.end),[0,-1])
      for(const port of deck.approaches){
        assert.deepEqual(port.axis[0],deck.axis.at(port.end))
        assert(port.axis.slice(1).every((p,i)=>gap(p,port.axis[i])<15.02))
        let node=ways.get(deck.wayIds[0]).at(port.end)[0]
        for(const way of port.wayIds){
          assert(!added.has(way))
          added.add(way)
          const a=ways.get(way)[0][0],b=ways.get(way).at(-1)[0]
          assert(a===node||b===node)
          node=a===node?b:a
        }
        const host=port.host??port.terminalWayId
        if(host)assert(ways.get(host).some(q=>q[0]===node))
        if(port.kind==='join')assert(port.axis.length===1&&port.host)
        else assert(port.axis.length>1&&['ground','deck'].includes(port.kind))
        total++
      }
    }
  }
  assert.equal(total,156)
})
