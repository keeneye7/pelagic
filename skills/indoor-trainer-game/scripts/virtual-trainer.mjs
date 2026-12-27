#!/usr/bin/env node
// In-memory FTMS and Cycling Power fixtures. No radio or global patches.
// The app under test receives {requestDevice} and a monotonic clock explicitly.
import {realpathSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const notification='characteristicvaluechanged'
const view=bytes=>new DataView(Uint8Array.from(bytes).buffer)
const pair=n=>[n&255,(n>>8)&255]
export const ids={cps:0x1818,ftms:0x1826,power:0x2a63,indoor:0x2ad2,
  feature:0x2acc,point:0x2ad9,status:0x2ada}

class Endpoint extends EventTarget{
  constructor(rig,properties={}){
    super();this.rig=rig;this.properties=properties
    this.notifying=false;this.value=null
  }
  async readValue(){if(!this.properties.read)throw Error('Not readable');return this.value}
  async startNotifications(){
    if(!this.properties.notify&&!this.properties.indicate)throw Error('Unsupported notifications')
    this.notifying=true;return this
  }
  async stopNotifications(){this.notifying=false;return this}
  feed(bytes){
    if(!this.notifying||!this.rig.device.gatt.connected)return false
    this.value=view(bytes)
    this.dispatchEvent(new Event(notification))
    return true
  }
  async writeValueWithResponse(data){
    if(!this.properties.write||!this.notifying||!this.rig.device.gatt.connected)throw Error('Control point inaccessible')
    const bytes=Array.from(new Uint8Array(data.buffer??data,data.byteOffset||0,data.byteLength))
    const transaction={at:this.rig.time,bytes}
    this.rig.log.push(transaction)
    const answer=this.rig.responses.shift()??1
    if(answer==='error')throw Error('Mock write rejected')
    // A write can resolve while the application indication never arrives.
    if(answer==='silent')return
    const generation=this.rig.generation
    const reply=()=>generation===this.rig.generation&&this.feed([0x80,bytes[0],answer==='late'?1:answer])
    if(answer==='late')this.rig.waiting.push(reply)
    else queueMicrotask(reply)
  }
}

export function virtualTrainer({cps=true,ftms=true,simulation=true}={}){
  const device=new EventTarget()
  const rig={time:0,generation:0,device,log:[],responses:[],waiting:[],clock:()=>rig.time,
    bluetooth:{requestDevice:async()=>device},advance(ms){
      if(!Number.isFinite(ms)||ms<0)throw Error('Clock must be monotonic')
      rig.time+=ms
    }}
  device.name='Virtual trainer'
  const features=new Endpoint(rig,{read:true})
  features.value=view([2,64,0,0,0,simulation?32:0,0,0])
  const power=new Endpoint(rig,{notify:true})
  const indoor=new Endpoint(rig,{notify:true})
  const status=new Endpoint(rig,{notify:true})
  const point=new Endpoint(rig,{write:true,indicate:true})
  const services=new Map()
  if(cps)services.set(ids.cps,new Map([[ids.power,power]]))
  if(ftms)services.set(ids.ftms,new Map([[ids.indoor,indoor],[ids.status,status],[ids.feature,features],[ids.point,point]]))
  device.gatt={
    connected:false,
    async connect(){this.connected=true;return this},
    disconnect(){
      if(!this.connected)return
      this.connected=false
      rig.generation++;rig.waiting.length=0;rig.responses.length=0
      for(const e of [power,indoor,status,point])e.notifying=false
      device.dispatchEvent(new Event('gattserverdisconnected'))
    },
    async getPrimaryService(id){
      const group=services.get(id)
      if(!group)throw Error('Missing service')
      return {async getCharacteristic(key){
        if(!group.has(key))throw Error('Missing characteristic')
        return group.get(key)
      }}
    }
  }
  Object.assign(rig,{
    frames:{indoor,power,status,point},
    indoor(watts,cadence){
      const has=cadence!=null
      return indoor.feed([has?68:64,0,0,0,...(has?pair(Math.round(cadence*2)):[]),...pair(watts)])
    },
    power(watts,count,stamp){
      const has=count!=null&&stamp!=null
      return power.feed([has?32:0,0,...pair(watts),...(has?[...pair(count),...pair(stamp)]:[])])
    },
    reply(){const respond=rig.waiting.shift();if(respond)respond();return !!respond},
    drop(){device.gatt.disconnect()}
  })
  return rig
}

// Older Node versions can retain a symlink in argv while resolving the module.
const main=import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&
  realpathSync(process.argv[1])===fileURLToPath(import.meta.url))
if(main){
  const fake=virtualTrainer()
  const device=await fake.bluetooth.requestDevice()
  const server=await device.gatt.connect()
  const service=await server.getPrimaryService(ids.ftms)
  const indoor=await service.getCharacteristic(ids.indoor)
  assert.equal(fake.indoor(100,80),false)
  await indoor.startNotifications()
  assert.ok(fake.indoor(195,77.5))
  assert.equal(indoor.value.getInt16(6,true),195)
  assert.equal(indoor.value.getUint16(4,true),155)
  assert.equal(fake.log.length,0)
  fake.drop()
  assert.equal(fake.power(200),false)
  console.log('Virtual trainer passed. No Bluetooth connection made.')
}
