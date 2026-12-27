// Simulated air, ratchet and water. Filtered noise only, no samples, music or microphone.
export class RideSound{
  constructor(){this.active=true;this.last=0}
  unlock(){
    if(!globalThis.AudioContext||!this.active)return
    if(this.ctx){this.ctx.resume().catch(()=>{});return}
    const c=this.ctx=new AudioContext()
    this.output=c.createGain();this.output.gain.value=0
    const limiter=c.createDynamicsCompressor()
    this.output.connect(limiter);limiter.connect(c.destination)
    const n=c.createBuffer(1,c.sampleRate*6,c.sampleRate)
    const values=n.getChannelData(0)
    for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1
    this.noise=n
    const stream=(filter,center)=>{
      const source=c.createBufferSource(),gain=c.createGain(),f=c.createBiquadFilter()
      gain.gain.value=0;f.type=filter;f.frequency.value=center;f.Q.value=.53
      source.buffer=n;source.loop=true;source.connect(f);f.connect(gain);gain.connect(this.output)
      source.start(0,Math.random()*5)
      return {gain:gain.gain,freq:f.frequency,rate:source.playbackRate}
    }
    this.air=stream('lowpass',406)
    this.road=stream('bandpass',1200)
    this.wave=stream('bandpass',455)
    this.rush=stream('highpass',2000)
  }
  stop(){
    if(!this.ctx)return
    const a=this.output.gain,t=this.ctx.currentTime
    a.cancelScheduledValues(t);a.setTargetAtTime(0,t,.035)
  }
  accent(type){
    if(!this.ctx||!this.active||!['surge','gate','jump'].includes(type))return
    const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),amp=c.createGain(),t=c.currentTime
    const gate=type==='gate',duration=gate?.28:type==='surge'?1.6:.72
    s.buffer=this.noise;f.type='bandpass';f.Q.value=gate?12:1.3
    f.frequency.setValueAtTime(gate?760:210,t)
    f.frequency.exponentialRampToValueAtTime(gate?2900:1020,t+duration)
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(gate?.35:.22,t+duration*.175)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    s.connect(f);f.connect(amp);amp.connect(this.output);s.start(t,.55,duration)
  }
  update(r){
    if(!this.ctx||!this.active)return
    const c=this.ctx,t=c.currentTime
    if(t-this.last<.046)return
    this.last=t
    const fade=(param,value)=>param.setTargetAtTime(value,t,.21)
    const velocity=Math.min(1.45,r.speed/18),gust=1+.16*Math.sin(t*.7)+.06*Math.sin(t*2.14)
    const wet=r.r.surf,fly=r.r.air
    fade(this.output.gain,.76)
    fade(this.air.gain,velocity*.34*gust);fade(this.air.freq,162+velocity*297+fly*111)
    fade(this.road.gain,(1-fly-wet)*velocity*(.034+r.r.trail*.08))
    fade(this.road.freq,430+velocity*904)
    fade(this.road.rate,.45+velocity)
    fade(this.wave.gain,(.018+wet*.19)*(1+.35*Math.sin(t*1.05)))
    fade(this.wave.freq,411+wet*420+211*Math.sin(t*.54))
    fade(this.rush.gain,wet*velocity*.043+velocity*.006)
  }
}
