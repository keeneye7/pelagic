const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./world-yx3cpD54.js","./three-core-ySAVQypf.js","./three-webgl-C4z0zTnS.js"])))=>i.map(i=>d[i]);
import{P as Kl,m as Rn,t as or,a as Xl,R as rc,W as $l}from"./three-webgl-C4z0zTnS.js";import{V as be,c6 as ha,c7 as At,i as Vt,aG as Fn,al as Ce,c8 as Se,ak as Ie,D as he,an as Me,am as xe,c9 as Es,g as Fe,a as Ho,ca as Vs,q as sr,a1 as _e,a3 as lt,L as To,H as Pn,b as Qo,cb as Ts,cc as ar,cd as ya,B as cc,M as eo,a6 as hn,C as $e,n as lc,U as fc,m as hc,b_ as xi,ag as e0,ay as dc,av as es,aJ as uc,aL as pc,ah as wi,ai as t0,ce as Da,ab as o0,cf as ue,cg as ct,ch as s0,ci as mc,S as ft,aA as ts,cj as Mo,ck as mo,cl as Lt,cm as a0,cn as gc,co as n0,cp as qt,F as i0,bM as vc,az as bi,bx as r0,cq as to,cr as c0,bI as l0,cs as ka,ct as nr,cu as f0,cv as h0,cw as xc,cx as wc,cy as d0,P as u0,cz as p0,cA as m0,bR as g0}from"./three-core-ySAVQypf.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const i of n.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function t(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(a){if(a.ep)return;a.ep=!0;const n=t(a);fetch(a.href,n)}})();const{sin:S,cos:E,PI:_,abs:J,min:Z,max:G,exp:ms,floor:Y}=Math,K=_*2,B=(s,e,t)=>s+(e-s)*t,V=(s,e=0,t=1)=>G(e,Z(t,s)),D=(s,e,t)=>{const o=V((t-s)/(e-s));return o*o*(3-2*o)},oe=(s,e)=>s-e*Y(s/e),Ne=(s,e,t,o)=>B(s,e,1-ms(-o*t));function ae(s){return s=Math.imul(s^s>>>16,73244475),s=Math.imul(s^s>>>16,73244475),((s^s>>>16)>>>0)/4294967296}const ye=s=>()=>ae(++s);function te(s,e=22){const t=Y(s);return B(ae(t+e),ae(t+1+e),D(0,1,s-t))}const zo=42e3,Ja=[{index:0,start:0,view:0,ko:"햇살 해안",en:"Sunlit coast",kind:"ROAD"},{index:1,start:10800,view:10980,ko:"청록빛 파도",en:"Glass breaker",kind:"SURF"},{index:2,start:16800,view:17340,ko:"구름 항로",en:"Sea of clouds",kind:"FLIGHT"},{index:3,start:24600,view:24715,ko:"하늘 정원",en:"Hanging gardens",kind:"TRAIL"},{index:4,start:32300,view:32388,ko:"화산섬 능선",en:"Volcanic ridge",kind:"ROAD"}],ns=[[-320,400],[-36,382],[295,259],[820,128],[1390,54],[1980,116],[2710,25],[3420,79],[4100,39],[5180,202],[5630,177],[6110,242],[6860,87],[7300,52],[7810,139],[9050,24],[9430,42],[10070,26],[10480,8],[10746,1.27],[10840,.182],[31810,305],[32310,324],[33090,154],[33760,67],[34680,183],[35140,83],[35600,62],[36570,293],[37380,98],[38210,148],[39300,250],[39840,146],[40550,309],[41130,238],[41680,400],[41964,382],[42295,259]];function Rr(s){let e=0,t=ns.length-1;for(;t-e>1;){const o=t+e>>1;ns[o][0]>s?t=o:e=o}return B(ns[e][1],ns[t][1],D(ns[e][0],ns[t][0],s))}class Ls{constructor(e="voyage",t=0){this.mode=e,this.seed=t,this.offset=t*2417.37,this.length=zo}phase(e){return this.mode==="voyage"?oe(e,zo):{coast:0,surf:11800,sky:18e3,trail:26600}[this.mode]}x(e){const t=this.phase(e),o=e+this.offset,a=54*S(o*.0078-1)+22.5*S(.0198*o+1.71)+9.57*S(.043*o-.19)+3.9*S(.069*o+1.01)+31*(te(.0061*o)-.5)+13*(te(.013*o+9)-.5);if(t<10015||t>25450)return a;const n=17*S(o*.0047)+5.7*S(o*.0121-1.08)+2.5*S(.026*o),i=34*S(o*.0094+.4)+12*S(o*.0173)+8*S(.022*o+2.32),r=B(n,i,D(16400,17570,t));return B(a,r,D(10015,10790,t)*(1-D(24170,25450,t)))}y(e){const t=e+this.offset,o=this.phase(e),a=310+59*S(t*.00715)+28*S(t*.01188)+11*E(t*.0275)+27*(te(t*.0038)-.5),n=263+56*S(.0063*t)+37*S(t*.0121+.42)+16*E(t*.028)+3.4*S(.061*t)+1.28*S(.126*t)+5.3*(te(t*.028)-.5);if(this.mode==="sky")return a;if(this.mode==="trail")return n;if(this.mode==="surf")return .18;if(this.mode==="coast"||o<10840||o>=31700){let r=o;if(this.mode==="coast"&&(r=oe(e,zo),r>10600&&r<32300)){const h=133+62*S(.0024*t-.4)+39*S(t*.0043)+11*E(.012*t),u=D(10600,11400,r)*(1-D(31300,32300,r));if(u===1)return h;const d=Rr(r),p=(4.4*S(t*.0215+.52)+1.32*E(.049*t)+.37*S(.081*t)+10.8*S(t*.0088)+38*(te(t*.0027)-.5))*D(2.5,64,d);return B(G(2.18,d+p),h,u)}const f=Rr(r),l=(4.4*S(t*.0215+.52)+1.32*E(.049*t)+.37*S(.081*t)+10.8*S(t*.0088)+38*(te(t*.0027)-.5))*D(2.5,64,f),c=G(.18,f+l);return o>=31700&&this.mode==="voyage"?B(n,c,D(31700,32300,o)):c}if(o<16734)return .18;const i=D(16734,17257,o);return B(B(.18,a,i),n,D(24300,24600,o))}sample(e,t=!0){const o=this.phase(e),a=D(10755,10827,o)*(1-D(16737,16837,o)),n=D(16729,16830,o)*(1-D(24529,24615,o)),i=D(24470,24590,o)*(1-D(32100,32388,o)),r=D(10350,10840,o)*(1-D(31700,32400,o)),f=B(3.07+.186*S(e*.0065),1.606+.23*S(e*.014),i),l=o>=32300?4:+(o>=10800)+ +(o>=16800)+ +(o>=24600),c=this.x(e),h=this.y(e),u={s:e,p:o,x:c,y:h,ch:l,surf:a,air:n,trail:i,seaReach:r,width:f,fastCoast:l===0||l===4,water:V(a+n)};if(t){const d=(this.x(e+1)-this.x(e-1))*.5,p=(this.y(e+1)-this.y(e-1))*.5,m=(this.x(e-3)+this.x(e+3)-2*c)/(9*(1+d*d)**1.5);Object.assign(u,{dx:d,dy:p,curvature:m,yaw:-Math.atan(d),pitch:Math.atan(p/Math.hypot(d,1)),bank:V(-m*4.9,-.159,.159),metric:Math.hypot(d,p,1)})}return u}ground(e,t){const o=J(t),a=t<0?-1:1,n=G(o-e.width,0),i=e.s+this.offset,r=B(t<0?.57:-.71,-.78,e.trail),f=S(i*.092+t*.23)+S(i*.217-t*.75)*.32+E(i*.318+t*1.54)*.19,l=D(0,6,n),c=r*n*(.76+.32*S(.031*i+.06*o)+.12*f)+.39*f,h=D(0,1,e.water),u=B(-1.6+S(i*.1)*.24,4.6,D(40,8,n)),d=B(e.y-.19+c*l+Z(1,n)*.06*f+e.bank*V(t,-e.width,e.width),u-6,h),p=a>0?B(1,0,D(27,166,n)):1;return B(-4,d,p)}gate(e){const t=e*66+52,o=this.sample(t),a=(ae(e+14+this.seed*107)*2-1)*B(1.8,.78,o.trail);return{...o,lane:a,i:e}}}const Ao={nyc:{entry:2354,stops:[0,1125,2310,2982,3810,4570,5240],credit:"NYC Open Data"},seoul:{entry:1370,stops:[0,781,1053,1805,2670,4660,5320,5695,6170,7390],credit:"© OpenStreetMap contributors · Overture Maps · ODbL"},tokyo:{entry:2456,stops:[0,526,980,1467,1801,2107,2395,2879,3285,3980],credit:"MLIT · Project PLATEAU"},zion:{entry:2602,stops:[0,1620,2900,4960,6750,8310],credit:"USGS · USDA · UGRC"},yosemite:{entry:4637,stops:[0,1240,3060,5540,7350,9410,11390,14910],credit:"USGS · USDA · NPS"}},Un=Object.keys(Ao),v0=s=>Object.hasOwn(Ao,s);function x0(s,e){if(s==="tokyo")return 1.95+.092*S(.019*e)+.044*S(.051*e);if(s==="seoul"){const t=D(671,779,e)*(1-D(1717,1822,e)),o=D(1190,1380,e)*(1-D(1450,1630,e));return B(3.48+.39*S(.0048*e)+.167*S(.0156*e),3.36+4.36*o,t)}return 0}function w0(s){const e=s.extension?s.path.concat(s.extension.slice(1)):s.path,t=s.extensionElevation?s.pathElevation.concat(s.extensionElevation.slice(1)):s.pathElevation;let o=0;const a=e.map(([h,u,d],p)=>(p&&(o+=Math.hypot(h-e[p-1][0],u-e[p-1][1])),{x:h,y:u,z:t?.[p]??d??x0(s.id,o),s:o}));if(!(o>3700&&o<36e3))throw Error("Course length outside atlas range");const n=Math.round(o),i=new Float64Array((n+1)*3);let r=0;for(let h=0;h<=n;h++){const u=o*h/n;for(;r+2<a.length&&a[r+1].s<u;)r++;const d=a[r],p=a[r+1],m=V((u-d.s)/G(1e-4,p.s-d.s));i[3*h]=B(d.x,p.x,m),i[3*h+1]=B(d.y,p.y,m),i[3*h+2]=B(d.z,p.z,m)}const f=new Float64Array(i.length),l=s.loop===!0,c=s.park?3.3:s.id==="nyc"?6.08:s.id==="seoul"?5.53:3.89;for(let h=0;h<3;h++){const u=h===2&&s.park?5.4:c,d=Math.round(3*u),p=Array.from({length:2*d+1},(g,x)=>Math.exp(-.5*((x-d)/u)**2)),m=p.reduce((g,x)=>g+x,0);for(let g=0;g<=n;g++){let x=0;for(let v=-d;v<=d;v++){let w=g+v;l&&(w=oe(w,n));const b=w<0?2*i[h]-i[-3*w+h]:w>n?2*i[n*3+h]-i[(2*n-w)*3+h]:i[w*3+h];x+=b*p[v+d]}f[g*3+h]=x/m}}return f}class Bp{constructor(e){if(!v0(e.id))throw Error("Unknown atlas course");this.mode=e.id,this.atlas=!0,this.park=!!e.park,this.loop=!!e.loop,this.alpine=!0,this.snow=!1,this.seed=0,this.data=w0(e);const t=this.length=this.data.length/3-1;this.starts=Ao[this.mode].stops.filter(o=>o<t-50),this.bends=new Float32Array(t+1),this.rates=new Float32Array(t+1),this.limits=new Float32Array(t+1);for(let o=0;o<=t;o++){const a=this.bearing(o-2.2),n=this.bearing(o+2.2),i=this.loop?3:Math.min(t,o+1.5)-Math.max(0,o-1.5),r=this.rates[o]=Math.max(.26,Math.hypot(this.axis(o+1.5,0)-this.axis(o-1.5,0),this.axis(o+1.5,1)-this.axis(o-1.5,1))/i),f=this.bends[o]=Math.atan2(S(n-a),E(n-a))/(4.4*r),l=this.park?6.34:4.45;this.limits[o]=V(Math.sqrt(l/G(1e-4,Math.abs(f))),3.75,this.park?25.3:17.88)}for(let o=t-1;o>=0;o--)this.limits[o]=Z(this.limits[o],Math.sqrt(this.limits[o+1]**2+5.1))}axis(e,t){const o=this.loop?oe(e,this.length):V(e,0,this.length),a=Z(Math.floor(o),this.length-1);return B(this.data[a*3+t],this.data[(a+1)*3+t],o-a)}bearing(e){return this.loop||(e=V(e,0,this.length)),Math.atan2(this.axis(e+1.5,0)-this.axis(e-1.5,0),this.axis(e+1.5,1)-this.axis(e-1.5,1))}station(e){return oe(e,this.length)}x(e){return this.axis(e,0)}y(e){return this.axis(e,2)}widthAt(e){return this.park?this.mode==="zion"?3.43:3.69:this.mode==="nyc"?B(2.14,1.57,D(3790,3960,e)):this.mode==="seoul"?2.32:2.06}sample(e,t=!0,o=!1){const a=this.length,n=o&&!this.loop?V(e,0,a):oe(e,a),i=Z(Math.floor(n),a-1),r=n-i,f=this.bearing(n),l=S(f),c=E(f),h=this.loop?6:Z(n+3,a)-G(0,n-3),u=B(this.rates[i],this.rates[i+1],r),d=(this.axis(n+3,2)-this.axis(n-3,2))/(h*u),p=B(this.bends[i],this.bends[i+1],r),m=this.widthAt(n),g=V(-p*(this.park?1.12:.57),-.043,.043),x=this.y(n),v=Math.atan(d);let w=0;for(;w+1<this.starts.length&&n>=this.starts[w+1];)w++;return{atlas:!0,alpine:!0,snow:0,s:e,p:n,x:this.x(n),z:-this.axis(n,1),y:x,altitude:x,dx:l,dn:c,dy:d,yaw:-f,pitch:v,curvature:p,bank:g,metric:u*Math.hypot(1,d),grade:V(100*d,-13,13),width:m,cover:0,bore:0,opening:0,gallery:0,spacing:V(3+Math.abs(p)*15,3,5.81),limit:B(this.limits[i],this.limits[i+1],r),ch:w,surf:0,air:0,water:0,trail:0,seaReach:0}}at(e,t=0,o=0){const a=this.sample(e,!0,!0);return[a.x+t*a.dn,-a.z-t*a.dx,a.y+o+a.bank*t]}gate(e){const t=e*66+52;return{...this.sample(t),lane:.67,i:e}}}const He=(s,e,t,o,a=16,n=187,i=1.1,r=!0,f=!1)=>({route:s,s:e,pov:t,seconds:o,speed:a,watts:n,t:i,companion:r,hold:f}),b0=He("powder",7178,1,8.5,14),y0=He("surf",765,2,32,15,187,.2,!1),k0=He("voyage",99,0,5.5,17,186),z0=[He("bernard",490,1,5,17,201,2.81),He("bernard",673,1,9.5,19,66,1.42),He("bernard",3925,1,6,14,0,2.71),He("bernard",6528,1,7,20,112,3.1),He("bernard",7880,0,3.5,19,0,3.42)],S0=[He("voyage",10752,0,6,16,198,2.41,!1),{...He("surf",698,0,6,15,178,1.29,!1),light:1},{...He("surf",910,2,5.5,16,174,.91,!1),light:2}],M0=[He("voyage",16709,0,7,18,234,2,!1),He("voyage",17321,0,6,20,167,2.34),{...He("voyage",19600,2,4.5,19,167,2,!1),light:3},He("voyage",24563,0,6,21,214,2.4)],bc=[b0,...z0,He("winter",4660,0,3,16,129),He("freeride",448,0,4.5,17,183),He("snowpark",1662,1,5,19,182),k0,{...He("voyage",707,1,4.5,14,165),light:1},...S0,{...y0,seconds:17},...M0],yc=[["베르비에의 가루눈","Powder at Verbier"],["그랑 생베르나르","Grand St Bernard"],["돌기둥 헤어핀","Stone marker hairpin"],["전나무 숲의 급회전","Fir forest switchback"],["산골 마을에서 갤러리로","Village to gallery"],["빛이 드는 회랑","Sunlit gallery"],["한겨울의 알프스","Alpine winter"],["능선 점프","Ridgeline jump"],["글레이셔 파크","Glacier park"],["화산섬 내리막","Volcanic descent"],["노을빛 다리","Sunset bridge"],["해안에서 바다로","Into the ocean"],["노을 속 배럴","Sunset barrel"],["해무 속 파도","Waves in the mist"],["파도의 안쪽","Inside the wave"],["수면 위 이륙","Ocean takeoff"],["구름 사이로","Through the clouds"],["하늘 위의 일몰","Above the clouds"],["하늘 정원에 착륙","Landing on the ridge"]];bc.reduce((s,e)=>s+e.seconds,0);function C0(s,e,t){e.pov=t.pov,e.clock=t.t,e.companion=s.companion=t.companion,s.collect=e.effects.collect=!1,s.assist=!0,s.reference=165,s.speed=t.speed,s.seek(t.s),s.skyMode=t.light||0,s.watts=t.watts,s.rpm=t.watts?80:0,s.launched=t.speed>0,s.guide.speed=t.speed,s.crank=1.1}function Os(s,e){return{shots:e.map(([o,a,n,i,r,f,l,,,c=0])=>({...He(s,o,a,n,i,l,r,f),light:c})),titles:e.map(o=>o.slice(7,9))}}const da={nyc:Os("nyc",[[1384,2,5,11,2.4,!1,174,"이스트강의 아침","East River light"],[2315,1,5,13,3.1,!0,205,"브루클린교로","Approaching Brooklyn Bridge"],[3279,0,4,11,7.6,!1,172,"덤보의 벽돌 창고","DUMBO warehouses"],[4705,1,4.5,10,24,!0,186,"지하철과 나란히","Beside the subway"],[4817,2,5.5,12,1.8,!1,183,"맨해튼으로","Into Manhattan"]]),tokyo:Os("tokyo",[[931,2,5,11,1.6,!1,176,"강 위의 스카이트리","Skytree over the river"],[1889,1,4.5,12,4.8,!0,169,"아즈마교 아래로","Under Azuma Bridge"],[2141,2,5,10,67,!1,179,"철교 위의 전철","Asakusa crossing"],[2422,1,5,12,3.7,!1,169,"흩날리는 꽃잎","Falling petals"],[3211,0,4.5,11,1.8,!0,172,"벚나무 길","Blossom avenue",1]]),zion:Os("zion",[[767,2,5,15,2.9,!1,142,"버진강의 물굽이","A bend in the Virgin River"],[2556,1,6,17,1.4,!0,190,"사암 협곡","Sandstone corridor"],[3375,0,4,15,2.7,!1,179,"협곡 안쪽의 길","The inner road"],[7252,2,5,16,4.2,!1,191,"바람이 깎은 바위","Wind-carved rock"],[9149,1,4,15,2.1,!1,172,"협곡을 나서며","Beyond the narrows"]]),yosemite:Os("yosemite",[[1464,1,4.5,15,1.9,!0,181,"브라이덜베일 크리크","Bridalveil Creek"],[4583,2,5,13,3.3,!1,188,"화강암 성벽","Granite walls"],[5356,2,4.5,14,1.6,!1,152,"계곡을 내려다보며","The valley opens"],[12401,0,4,15,3.9,!0,163,"강 위를 건너","River crossing"],[18688,1,6,15,1.9,!1,201,"머세드강의 굽이","The Merced bends"]]),seoul:Os("seoul",[[1098,1,5,12,3.6,!0,186,"잠수교 진입","Under Banpo Bridge"],[1361,2,5,11,3.7,!1,192,"달빛무지개분수","Moonlight Rainbow Fountain"],[4799,0,4.5,13,1.9,!1,175,"노을빛 한강","Golden hour"],[5705,2,4.5,12,4.6,!1,166,"여의도 전망","Yeouido skyline"],[8040,2,5,12,2.6,!0,177,"해 질 녘 강변","Last light on the Hangang"]])};Object.values(da).flatMap(s=>s.shots);function D0(s){const e=s.get("route"),t=s.get("scene");if(!Object.hasOwn(da,e)||!/^[1-9][0-9]?$/.test(t))return null;const o=Number(t)-1,a=da[e].shots[o];return a?{mode:e,index:o,s:a.s,pov:a.pov,light:a.light??0,clock:a.t}:null}const T0={nyc:[["Brooklyn waterfront","브루클린 수변"],["The piers","선착장"],["Brooklyn Bridge","브루클린교"],["Between the bridges","두 다리 사이"],["The ramp","진입로"],["Manhattan Bridge","맨해튼교"],["Manhattan approach","맨해튼 방면"]],seoul:[["Banpo Hangang Park","반포한강공원"],["Jamsu Bridge","잠수교"],["Banpo fountain","반포대교 분수"],["North bank","한강 북단"],["Dongjak Bridge","동작대교"],["Hangang Bridge","한강대교"],["Rail crossing","한강철교"],["Yeouido skyline","여의도 스카이라인"],["Wonhyo Bridge","원효대교"],["Mapo Bridge","마포대교"]],tokyo:[["Sumida terrace","스미다강 테라스"],["Kuramae","구라마에"],["Umaya Bridge","우마야교"],["Komagata","고마가타"],["Azuma Bridge","아즈마교"],["Tobu crossing","도부 철교"],["Sumida Park","스미다 공원"],["Sakura Bridge","사쿠라교"],["Riverside walk","강변 산책로"],["Shirahige Bridge","시라히게교"]],zion:[["Temple of Sinawava","시나와바 사원"],["The Organ","오르간 바위"],["Virgin River","버진강"],["Red sandstone","붉은 사암"],["Canyon floor","협곡 바닥"],["The watchtower road","파수꾼 바윗길"]],yosemite:[["Western bend","서쪽 굽이"],["Southside Drive","사우스사이드 드라이브"],["El Capitan","엘 캐피탄"],["Granite walls","화강암 절벽"],["River meadow","강변 초원"],["Eastern valley","계곡 동편"],["Northside Drive","노스사이드 드라이브"],["Along the Merced","머세드강을 따라"]]},A0=(s,e,t)=>T0[s][e][+t],Qn=new Map;function vt(s){if(typeof __PELAGIC_PACKED__>"u"||!__PELAGIC_PACKED__)return"./"+s;if(Qn.has(s))return Qn.get(s);const e=document.getElementById("media/"+s);if(!e)throw Error("Missing embedded asset "+s);const t=e.textContent;let o;if(Uint8Array.fromBase64)o=Uint8Array.fromBase64(t);else{const n=atob(t);o=new Uint8Array(n.length);for(let i=0;i<n.length;i++)o[i]=n.charCodeAt(i)}const a=URL.createObjectURL(new Blob([o],{type:e.dataset.mime}));return Qn.set(s,a),e.remove(),a}const R0="modulepreload",F0=function(s,e){return new URL(s,e).href},Fr={},P0=function(e,t,o){let a=Promise.resolve();if(t&&t.length>0){let l=function(c){return Promise.all(c.map(h=>Promise.resolve(h).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};const i=document.getElementsByTagName("link"),r=document.querySelector("meta[property=csp-nonce]"),f=r?.nonce||r?.getAttribute("nonce");a=l(t.map(c=>{if(c=F0(c,o),c in Fr)return;Fr[c]=!0;const h=c.endsWith(".css"),u=h?'[rel="stylesheet"]':"";if(o)for(let p=i.length-1;p>=0;p--){const m=i[p];if(m.href===c&&(!h||m.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${c}"]${u}`))return;const d=document.createElement("link");if(d.rel=h?"stylesheet":R0,h||(d.as="script"),d.crossOrigin="",d.href=c,f&&d.setAttribute("nonce",f),document.head.appendChild(d),h)return new Promise((p,m)=>{d.addEventListener("load",p),d.addEventListener("error",()=>m(new Error(`Unable to preload CSS for ${c}`)))})}))}function n(i){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=i,window.dispatchEvent(r),!r.defaultPrevented)throw i}return a.then(i=>{for(const r of i||[])r.status==="rejected"&&n(r.reason);return e().catch(n)})},_a=[.239,1.014,-.503],Za=[.265,.913,-.52];function U0(s,e){const[t,o,a]=s?_a:Za;return new be(e*t,o,a)}const Pr=(s,e)=>Math.atan2(S(e-s),E(e-s));class E0{constructor(){this.last=-2}position(e,t,o,a,n){const{s:i,r,route:f,speed:l,crank:c,lean:h}=o,u=D(.3,21,l),d=a-this.last,p=d>0&&d<.19&&Math.abs(i-this.station)<.13+d*(l*1.81+4)&&r.snow===this.snow&&n===this.reduce;this.last=a,this.station=i,this.snow=r.snow,this.reduce=n;const m=(ee,ie,le)=>p?Ne(ee,ie,le,d):ie,g=Math.min(1,o.rpm/64)*Math.min(1,o.watts/Math.max(65,o.reference)),x=(n?0:1)*D(.5,7,l),v=p?V((this.speed-l)/d,-3.8,5.8):0;this.speed=l;const w=Math.max(o.braking?.52:0,v/5.8);this.brace=m(this.brace,Math.max(0,w),9);const b=f.sample(r.p+1.79+l*.18,!0,!0),y=f.sample(r.p+5.6+l*.5,!0,!0),k=Pr(r.yaw,b.yaw),z=Pr(r.yaw,y.yaw),M=V(.419*k+.108*z,-.247,.247),C=V((y.pitch-r.pitch)*.34,-.052,.052);this.yaw=m(this.yaw,M,20),this.pitch=m(this.pitch,C,14);const T=h+r.bank;this.bank=m(this.bank,T,12.5);const A=S(i*1.867+.65*S(i*.31))*.00148+S(i*.804)*.00209+E(i*3.51)*79e-5,P=x*(.024*S(c)*g+.0065*S(i*.277)+.0054*E(i*.118)),R=x*(A+.0056*g*S(c*2+.27)+.003*E(i*.136)),N=x*this.brace,j=o.watts/Math.max(65,o.reference);this.push=m(this.push,D(1.08,2.67,j)*D(26,71,o.rpm),4.12);const I=x*this.push,O=D(.263,.683,Math.abs(this.bank))*(r.snow?.44:1),q=(r.snow?1.323:1.283)-.023*u*x+.017*O+.037*I,Q=(r.snow?-.186:-.148)+.008*N-.022*x*u-.038*O-.103*I,X=(.044+.124*O)*this.bank+P-.026*x*S(i*.102)+.043*I*S(c-.57);e.position.set(X,q+R+.009*N,Q).applyQuaternion(t.quaternion).add(t.position);const $=x*A,se=(n?.031:.153)*this.bank-.118*P+.54*$+.026*I*S(c-.14),H=(r.snow?-.135:-.106)+.013*u*x-.014*N+.008*O-.066*I;e.rotation.set(r.pitch+H+x*this.pitch+.49*R-.24*$,r.yaw+this.yaw*(n?.46:1-.28*O)-o.steer*.028-.102*P,se,"YXZ"),e.fov=B(75.7,80.33,u*x)+(e.aspect<1.16?6.8:0)}}class V0{constructor(){this.ready=new Map,this.clear()}clear(){this.ready.clear(),this.pending=null,this.build=null,this.key=null,this.wait=0}plan(e,t,o,a){this.clear(),this.key=e,this.pending=Array.from({length:o-t+1},(n,i)=>t+i),this.build=a}step(e){if(!this.pending?.length||(this.wait-=e,this.wait>0))return;const t=this.pending.shift(),o=this.build(t);o&&this.ready.set(t,o),this.wait=.033,this.pending.length||(this.build=null)}take(e,t){if(this.key!==e)return;const o=this.ready.get(t);return this.ready.delete(t),o}}async function L0(s){const e=new Uint8Array(s),t=e[0]===80&&e[1]===76&&e[2]===49;if(!t&&(e[0]!==31||e[1]!==139))return s;if(t&&(e.length<10||![1,4].includes(e[3])))throw Error("Invalid packed field");const o=new Blob([e.subarray(t?8:0)]),a=await new Response(o.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();if(!t)return a;const n=e[3],i=new DataView(s).getUint32(4,!0);if(a.byteLength!==i||i%n||!i)throw Error("Invalid field length");const r=new Uint8Array(a),f=new Uint8Array(i);for(let l=0;l<n;l++){let c=0,h=l*(i/n);for(let u=l;u<i;u+=n)c=c+r[h++]&255,f[u]=c}return f.buffer}async function Jo(s){const e=vt(s);ha.itemStart(e);try{const t=await fetch(e);if(!t.ok)throw Error(s+" "+t.status);return await L0(await t.arrayBuffer())}finally{ha.itemEnd(e)}}const dn=`
  uniform sampler2D footprints;
  uniform float traceOrigin;
  vec4 contactAt(float metresAhead){
    float id=clamp(metresAhead*4.+traceOrigin,.0,254.9999);
    int i=int(id);
    return mix(texelFetch(footprints,ivec2(i,0),0),texelFetch(footprints,ivec2(i+1,0),0),fract(id));
  }
`;class kc{constructor(){this.memory=new Float32Array(256*4),this.data=new Float32Array(256*4),this.map=new At(this.data,256,1,Vt,Fn),this.origin={value:128},this.uniforms={footprints:{value:this.map},traceOrigin:this.origin},this.last=[null,null]}record(e,t,o){const a=t.s*4,n=t.lane,i=o?1-D(.015,.22,t.flying||0):0,r=e*2,f=this.last[e],l=(c,h,u)=>{const d=(c&255)*4+r;this.memory[d]=h,this.memory[d+1]=u};if(!f||f.visible!==o||a<f.at||a-f.at>62)for(let c=0;c<256;c++)l(c,n,i);else for(let c=Y(f.at)+1;c<=Y(a);c++){const h=V((c-f.at)/(a-f.at));l(c,B(f.offset,n,h),B(f.load,i,h))}l(Y(a)+1,n,i),this.last[e]={at:a,offset:n,load:i,visible:o}}update(e){this.record(0,e,!0),this.record(1,e.guide,e.companion!==!1);const t=e.s*4,o=Y(t)-128&255,a=o*4;this.origin.value=128+t-Y(t),this.data.set(this.memory.subarray(a),0),this.data.set(this.memory.subarray(0,a),this.memory.length-a),this.map.needsUpdate=!0}}const zc=dn+`
uniform float pixels,showGuide,firstZ;
uniform vec2 boardSpeed,lean,currentLane,pressure,railWidth,crab;
uniform vec3 board,pacer;
float waterY(Cross p,float off){
  float u=clamp((off-p.front-p.shift)/length(vec2(p.width,p.shift)),-.99,.925);
  float phi=clamp(asin(u)+atan(p.shift,p.width),0.,1.478);
  float y=p.tide+p.radius*(1.-cos(phi));
  return y+.25*wobble(p.z+waterPhase.x,off,y);
}
// History exists behind the rail. The nose must use the current
// contact, never an unwritten cell in front of a turning or airborne board.
vec2 loadAt(vec3 rider,float z,float other){
  float path=max(0.,z-rider.z);
  vec4 contact=contactAt(board.z-rider.z-path);
  float lane=mix(contact.r,contact.b,other);
  float pressure=mix(contact.g,contact.a*showGuide,other);
  float live=mix(currentLane.x,currentLane.y,other);
  return vec2(mix(live,lane,smoothstep(.04,.62,path)),pressure);
}
// The board tapers from its nose to a square stern in foil().
float boardWidth(float distance){
  float u=clamp((distance+1.415)/2.596,0.,1.);
  float q=1.-u;
  return .407*sqrt(1.-q*q*q)*(.974-.25*u*u*u*u*u);
}
`,B0=zc+`
attribute float guide;
uniform vec4 entry,splash;
varying vec3 positionWS;
varying vec4 wake;
// The first impact sends a pair of sheets outwards from the landing
// point. They leave the hull behind, tear apart, then fall under gravity.
void landingFan(float start,float f,float side){
  float z=entry.z+waterPhase.x;
  float signal=1.743*z+1.4*side;
  float tremor=sin(signal+6.77*start+1.62*f)+.43*sin(2.71*z+14.19*start-2.21*f);
  float chop=sin(.717*z-2.86*start+1.19*side);
  float launch=.046*(1.-f)+.037*(1.+start);
  float age=max(.0,entry.w-launch);
  float struck=smoothstep(.0,.047,age)*(1.-smoothstep(.142,.447,age));
  float load=splash.w*(.56+.51*smoothstep(4.,17.,splash.x));
  float force=load*(1.+.11*chop+.121*tremor);
  vec3 startAt=vec3(side*boardWidth(start),.016,start-.717*launch*splash.x);
  vec3 speed=vec3(side*(.871+3.78*f)*force,
                  (.683+3.62*f+.624*tremor)*force,
                  -splash.x*(.249+.317*f)+1.73*start+.286*tremor);
  vec3 p=startAt+age*speed;
  float a=splash.z;
  p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
  p.y-=4.905*age*age;
  positionWS=entry.xyz+p;
  float edges=smoothstep(-1.14,-.71,start)*(1.-smoothstep(.54,1.1,start));
  wake=vec4(struck*edges*load*1.29,start+side*1.39,f*.861,age+.214*f);
  gl_Position=projectionMatrix*viewMatrix*vec4(positionWS,1.);
}
void main(){
  float start=position.x,f=position.y,side=position.z;
  if(guide>1.5){landingFan(start,f,side);return;}
  vec3 rider=mix(board,pacer,guide);
  float turn=mix(lean.x,lean.y,guide);
  float speed=mix(boardSpeed.x,boardSpeed.y,guide);
  float stern=smoothstep(-1.08,1.04,start);
  float intensity=smoothstep(.46,13.,speed);
  float load=mix(pressure.x,pressure.y,guide);
  float force=(.23+.77*intensity)*clamp(.961-.773*turn*side,.46,1.38)*(.56+.44*load);
  float clock=waterClock.x;
  float origin=rider.z+waterPhase.x+start;
  float chop=.49+.294*sin(1.36*origin+1.91*side-clock*1.76)
                  +.19*sin(3.81*origin-2.65*clock+side);
  float duration=.064+.096*stern;
  float age=f*duration;
  float path=start+age*speed*(.648+.23*stern);
  float z=rider.z+path;
  vec2 contact=loadAt(rider,z,guide);
  float lane=contact.x,weight=contact.y;
  float row=clamp((firstZ-z)/.17,1.,383.);
  int i=int(row)+BREAK_START;
  Cross a=readRow(i),b=readRow(i+1);
  float h=fract(row);
  float spread=(.153+.307*chop+.294*stern)*force;
  float trim=mix(crab.x,crab.y,guide)*start*(1.-smoothstep(.0,.69,path));
  float width=mix(railWidth.x,railWidth.y,guide)*boardWidth(start);
  float x=lane+trim+side*(width+spread*f*(1.24-.26*f));
  float y=mix(waterY(a,x),waterY(b,x),h);
  float lift=(1.12+1.43*stern+1.13*chop)*force;
  float turbulence=sin(3.76*origin+3.82*f-2.41*clock+1.26*side)
            +.57*sin(9.17*origin+6.39*f-3.73*clock);
  y+=-.008+age*(lift+.74*turbulence-4.905*age);
  x+=.093*turbulence*f;
  float root=.62+.38*stern;
  float edges=smoothstep(-1.15,-.774,start)*(1.-smoothstep(.32,1.09,start));
  float local=(.62+.47*load)*weight*intensity*edges*root*smoothstep(.53,.75,mix(a.surf,b.surf,h));
  positionWS=vec3(mix(a.x,b.x,h)+x,y,z);
  wake=vec4(local,start+side*1.86,f,age);
  gl_Position=projectionMatrix*viewMatrix*vec4(positionWS,1.);
}`,N0=`
uniform sampler2D polarMap;
uniform vec3 sun,lightTint;
uniform vec4 waterClock;
uniform float marine,gold;
varying vec3 positionWS;
varying vec4 wake;
void main(){
  float f=wake.z,t=waterClock.y;
  vec3 N=normalize(cross(dFdx(positionWS),dFdy(positionWS)));
  vec3 V=normalize(cameraPosition-positionWS);
  vec2 uv=vec2(.264*wake.y,.98*wake.w+.17*wake.z)+t*vec2(-.014,-1.126);
  vec4 mass=texture2D(polarMap,uv);
  vec4 bubbles=texture2D(polarMap,1.5*uv+.051*(mass.ga-.5)+t*vec2(.042,.112));
  vec4 drops=texture2D(polarMap,uv.yx*vec2(3.,2.)+.071*(bubbles.ag-.5));
  float spray=.29*mass.r+.21*mass.g+.32*bubbles.r+.18*drops.r;
  float air=.51*mass.a+.31*mass.g+.18*bubbles.a;
  float torn=.71*spray+.29*air-.339*f*f;
  float alpha=smoothstep(.206,.621,torn)*wake.x;
  alpha*=1.-smoothstep(.356,.99,f);
  alpha*=.86+.27*drops.g;
  if(alpha<.002)discard;
  float glint=max(dot(reflect(-V,N),sun),0.);
  float lit=smoothstep(.26,.73,spray+.091*air);
  float band=smoothstep(.317,.759,.6*bubbles.b+.28*mass.b+.12*air);
  vec3 ice=mix(vec3(.021,.161,.214),vec3(1.14,1.24,1.29),.096+.812*lit);
  ice+=lightTint*(.036*max(0.,N.y)+1.83*pow(glint,134.)+.29*band);
  ice*=mix(vec3(1.),vec3(1.11,.608,.387),gold)*(1.-.33*marine);
  gl_FragColor=vec4(ice,min(.957,.766*alpha));
}`;function j0(s,e,t){const n=[],i=[],r=[];for(const u of[0,1,2])for(const d of[-1,1])for(let p=0;p<=59;p++)for(let m=0;m<=14;m++){const g=i.length;p&&m&&r.push(g-14-2,g-14-1,g-1,g-1,g-14-1,g),n.push(-1.15+2.26*p/59,m/14,d),i.push(u)}const f=new Ce;f.setAttribute("position",new Se(n,3)),f.setAttribute("guide",new Se(i,1)),f.setIndex(r);const l=new Ie({uniforms:e,defines:{BREAK_START:t},transparent:!0,depthWrite:!1,side:he,forceSinglePass:!0,vertexShader:s+B0,fragmentShader:N0}),c=new Me(f,l),h=826*6*2;return c.userData.stride=h,c.frustumCulled=!1,c.renderOrder=6,c}const I0=zc+`
  uniform vec4 entry,splash;
  attribute vec4 randoms;
  varying vec4 state;
  varying vec3 streak;
  // A short sheet peels off both rails as the board decelerates into
  // the face. Droplets inherit a fraction of its forward momentum and
  // follow their own ballistic arcs from the fixed impact point.
  void impact(){
    vec4 r=randoms;
    float side=position.y,mist=position.z;
    float bow=step(.837,r.w)*(1.-mist);
    float delay=.144*r.z*(1.-.61*bow);
    float t=entry.w-delay;
    float flight=.384+.312*r.y+.213*mist;
    float phase=t/flight;
    if(t<=0.||phase>=1.){
      gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;state=vec4(0.);streak=vec3(0.);return;
    }
    float scatter=6.283*r.w;
    float across=side*(.26+.114*r.x);
    vec3 source=entry.xyz+vec3(across,across*tan(splash.z)+.082,(r.x-.5)*1.43-delay*splash.x*.74);
    // A few droplets leave the plunging nose with forward momentum.
    source.z-=bow*(.91+.24*r.z);
    float load=splash.w*(.67+.38*smoothstep(3.,18.,splash.x));
    vec3 v=vec3(side*(1.29+4.17*r.x)*load,
                (2.34+3.63*r.y-.21*mist+1.84*bow)*load,
                -splash.x*(.302+.371*r.y+bow*(.31+.14*r.y))+1.938*sin(scatter));
    v.xy=mat2(cos(splash.z),sin(splash.z),-sin(splash.z),cos(splash.z))*v.xy;
    vec4 p=viewMatrix*vec4(source+t*v-vec3(0.,4.905*t*t,0.),1.);
    float d=max(.16,-p.z);
    vec3 velocity=mat3(viewMatrix)*(v-vec3(0.,9.81*t,0.));
    vec2 direction=velocity.xy+velocity.z*p.xy/d;
    streak=vec3(normalize(direction+vec2(.0001)),1.+min(2.73,.28*length(direction)));
    float radius=mix((.0034+.0112*r.z)*(1.-.47*bow),.039+.082*r.x+.063*phase,mist);
    gl_PointSize=clamp(pixels*radius*mix(streak.z,1.,mist)/d,1.,128.);
    gl_Position=projectionMatrix*p;
    float alpha=smoothstep(0.,.065,phase)*(1.-smoothstep(.18,.99,phase))*smoothstep(.32,1.18,d);
    state=vec4(alpha*(.93+.134*mist),mist,r.w,phase);
  }
  void main(){
    if(position.x>1.5){impact();return;}
    float other=position.x,side=position.y,mist=position.z;
    float speed=mix(boardSpeed.x,boardSpeed.y,other);
    vec4 r=randoms;
    float intensity=smoothstep(.43,12.,speed);
    float life=.151+.289*r.y+.023*mist;
    // Round the number of flights per clock interval, preserving the
    // spread of lifetimes without losing sub-frame precision after hours.
    float rate=round(1000./life)*.001;
    float u=fract(waterClock.y*rate+fract(186.3*r.z+97.23*r.w));
    float t=u*life;
    float aft=smoothstep(.052,.77,r.z);
    float offset=mix(-1.05,1.046,aft);
    float turn=mix(lean.x,lean.y,other);
    float swept=t*speed*(.639+.311*r.z)+offset;
    vec3 center=mix(board,pacer,other);
    float z=center.z+swept;
    vec2 contact=loadAt(center,z,other);
    float lane=contact.x,weight=contact.y;
    float row=clamp((firstZ-z)/.17,1.,383.);
    int index=int(row)+BREAK_START;
    Cross a=readRow(index);
    Cross b=readRow(index+1);
    float f=fract(row);
    float x=mix(a.x,b.x,f);
    // The outside rail sheds a wider fan when the rider loads a turn.
    float load=mix(pressure.x,pressure.y,other);
    float spread=clamp(.987-.79*turn*side,.477,1.41);
    float force=spread*(.306+.747*intensity)*(.506+.494*load);
    float trim=offset*mix(crab.x,crab.y,other)*(1.-smoothstep(.0,.69,swept));
    float width=mix(railWidth.x,railWidth.y,other);
    float across=side*(width*boardWidth(offset)+.041*(r.y-.5));
    float path=lane+trim+across;
    float outward=side*(1.16+2.47*r.x+1.29*r.w)*force;
    float y=mix(waterY(a,path),waterY(b,path),f);
    // Short droplets fan off the nose. A finer and higher spray follows
    // the tail. The slot directly behind the rider is kept free.
    float jet=smoothstep(.63,.962,r.x)*smoothstep(.46,.98,r.y);
    float vy=(1.07+2.61*r.w-.396*mist+1.426*jet)*(.612+.422*aft)*force;
    float pathY=mix(waterY(a,path+t*outward),waterY(b,path+t*outward),f);
    vec3 p=vec3(x+path+t*outward,mix(y,pathY,.76)+.019+t*(vy-4.905*t),z);
    float mass=smoothstep(-.022,.082,p.y-pathY+.04)*smoothstep(.0,.026,u);
    float alpha=(1.-smoothstep(.28,1.,u))*intensity*mass*weight*smoothstep(.53,.75,mix(a.surf,b.surf,f));
    vec4 view=viewMatrix*vec4(p,1.);
    float d=max(.16,-view.z);
    vec3 velocity=mat3(viewMatrix)*vec3(outward,vy-9.81*t,speed*(.54+.311*r.z));
    vec2 direction=velocity.xy+velocity.z*view.xy/d;
    float extent=length(direction);
    streak=vec3(normalize(direction+vec2(.0001)),1.+min(3.54,.262*extent));
    float radius=mix(.00277+.00663*r.y*r.y,.027+.092*r.y+.071*u,mist);
    float pointSize=pixels*radius*mix(streak.z,1.,mist)/d;
    gl_PointSize=clamp(pointSize,1.,119.);
    gl_Position=projectionMatrix*view;
    alpha*=smoothstep(.28,.93,pointSize);
    state=vec4(alpha*smoothstep(.23,1.03,d)*(1.-smoothstep(32.,59.,d)),mist,.82*r.w+.18*r.x,u);
  }
`,Q0=`
  uniform sampler2D polarMap;
  uniform float gold,marine;
  varying vec4 state;
  varying vec3 streak;
  void main(){
    vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
    float d=length(p);
    if(d>=.49)discard;
    float a=state.x;
    vec2 q=vec2(dot(p,streak.xy),dot(p,streak.yx*vec2(1.,-1.)));
    float light=state.z;
    if(state.y>.5){
      vec4 air=texture2D(polarMap,q*vec2(.233,.127)+state.z+state.w*.176);
      float haze=.43*air.r+.37*air.g+.2*air.a;
      d=length(q*vec2(.92,1.71))+(.51-air.r)*.13;
      a*=.289*smoothstep(.267,.661,haze-.146*d);
      light=.72*haze+.12*light;
    }else{
      d=length(q*vec2(1.,streak.z));
      a*=.917;
    }
    a*=1.-smoothstep(.137,.496,d);
    if(a<.004)discard;
    vec3 ice=mix(vec3(.22,.411,.519),vec3(1.51,1.64,1.71),.13+.84*light);
    ice*=mix(vec3(1.),vec3(1.11,.608,.387),gold)*(1.-.33*marine);
    gl_FragColor=vec4(ice,a);
  }
`;function O0(s,e,t=0){const o=ye(4718),a=5832,n=8200,i=11180,r=new Float32Array(i*3),f=new Float32Array(i*4);for(let u=0;u<i;u++){r[u*3]=u<a?0:u<n?1:2,r[u*3+1]=u%2?1:-1,r[u*3+2]=u%(u<n?7:5)===0?1:0;for(let d=0;d<4;d++)f[4*u+d]=o()}const l=new Ce;l.setAttribute("position",new xe(r,3)),l.setAttribute("randoms",new xe(f,4));const c=new Ie({uniforms:e,defines:{BREAK_START:t},transparent:!0,depthWrite:!1,vertexShader:s+I0,fragmentShader:Q0}),h=new Es(l,c);return h.userData.fans=j0(s,e,t),h.add(h.userData.fans),h.userData.count={rider:a,two:n,num:i},h.frustumCulled=!1,h.renderOrder=7,h}const Bo=(s,e)=>oe(s+e*.5,e)-e*.5;function G0(s,e){s.set(Bo(-e,K*1e3),Bo(-e,2e3),Bo(-e,32768))}function W0(s,e){s.set(Bo(e,K*1e3),Bo(e,1e3),Bo(-e*2.43,2e3),Bo(e*.376,2e3))}const Sc=`
vec3 packetWave(vec2 p,float t,float grid,vec2 k,float omega,vec2 envelope,
                float beat,float offset,float amplitude){
  float wave=length(k)*grid;
  float cut=1.-smoothstep(.58,1.63,wave);
  float sharp=.246*(1.-smoothstep(.24,.86,wave));
  float a=dot(p,k)+omega*t+offset;
  float b=dot(p,envelope)+beat*t;
  float shape=sin(a)-sharp*cos(2.*a);
  float height=.761+.242*cos(b);
  vec2 slope=k*(cos(a)+sharp*2.*sin(2.*a))*height-.242*envelope*sin(b)*shape;
  return vec3(height*shape,slope)*(amplitude*cut);
}
vec3 crossSwell(vec2 point,float clock,float grid){
  vec3 wave=packetWave(point,clock,grid,vec2(.078,.034),.913,
                       vec2(.028,.019),.176,1.87,.83);
  wave+=packetWave(point,clock,grid,vec2(.142,-.063),1.234,
                   vec2(.069,-.041),.316,.93,.779);
  wave+=packetWave(point,clock,grid,vec2(.161,.163),1.499,
                   vec2(.039,.083),.271,3.28,.411);
  return wave;
}`,Mc=`
float plungingAngle(float angle){
  float x=max(0.,angle-2.49);
  float fall=1.612*(1.-exp(-x*(.62035+1.725*x)));
  return angle-x+fall+.331*smoothstep(3.65,5.88,angle);
}`,Cc=`
uniform vec3 waterPhase;
uniform vec4 waterClock;
uniform sampler2D polarMap;
uniform float seaDetail;
// Foam filaments, entrained air, refracted sun, large vortices.
// Generated by tools/polarSea.cpp. Use complete turns across waterPhase
// and waterClock so an endless ride never tears the advancing film.
vec4 polar(vec2 uv){return texture2D(polarMap,uv);}
// The seafloor uses non-periodic noise. In the last 512 m of each end,
// sample both sides of the join with matching weights and tangents.
vec2 seaFloor(vec2 p){
  return vec2(p.x,mod(p.y+waterPhase.z-waterPhase.y+16384.,32768.)-16384.);
}
float overlap(vec2 p){return .5*smoothstep(15872.,16384.,abs(p.y));}
vec2 opposite(vec2 p){return vec2(p.x,p.y-sign(p.y)*32768.);}
float shallows(vec2 p){return noise(p*.0028)+.15*noise(p*.013);}
vec4 seaNoise(vec2 p){return texture2D(waterMap,p);}
vec2 chop(vec2 p){
  return seaNoise(p*.0155+waterClock.y*vec2(.009,.018)).xy+
         seaNoise(p.yx*.042-waterClock.y*vec2(.015,.021)).xy*.54+
         seaNoise(p*.127+waterClock.y*vec2(.03,-.052)).xy*.23-vec2(.885);
}
vec3 surfWater(vec2 st,vec3 V,float dist,vec3 facing,float heightY){
  vec2 q=chop(st);
  vec3 N=normalize(facing);
  float distant=smoothstep(73.,641.,dist);
  vec2 tidal=vec2(.0045*st.x+.002*st.y,.006*st.y-.0015*st.x);
  vec4 longWave=seaNoise(tidal+waterClock.y*vec2(.002,-.009));
  vec4 shore=polar(tidal.yx*2.+waterClock.y*vec2(.009,.006));
  vec4 line=seaNoise(st*.034+vec2(.02,.015)*waterClock.y);
  float breeze=smoothstep(.14,.73,.48*longWave.b+.27*shore.g+.25*longWave.r);
  vec2 wind=(longWave.rg-.5)*(.21+.17*breeze);
  N=normalize(N+vec3(wind.x,0.,wind.y)+vec3(q.x,0.,q.y)*mix(.443,.139,distant));
  float view=sat(dot(V,N));
  float grazing=pow(1.-view,4.72);
  vec3 reflected=reflect(-V,N);
  float exposed=smoothstep(-.17,.136,reflected.y);
  vec3 R=skyBase(vec3(reflected.x,abs(reflected.y),reflected.z));
  R=mix(vec3(.037,.094,.137),min(vec3(1.7),R),.39+.61*exposed);
  float glint=sat(dot(reflected,sun));
  float cap=pow(glint,216.);
  float glimmer=pow(glint,1730.);
  vec2 bedUV=seaFloor(st);
  float depth=shallows(bedUV);
  float fade=overlap(bedUV);
  if(fade>0.)depth=mix(depth,shallows(opposite(bedUV)),fade);
  float aqua=smoothstep(.27,.88,depth+.13*(shore.a-.5))*(1.-smoothstep(165.,843.,dist));
  float light=.78+.27*dot(N,sun);
  vec3 deep=mix(vec3(.002,.033,.083),vec3(.006,.079,.136),breeze);
  vec3 shoal=mix(vec3(.01,.268,.309),vec3(.036,.414,.394),longWave.b);
  vec3 base=mix(deep,shoal,aqua*aqua);
  base*=light*(.712+.56*line.b);
  if(seaDetail>.5&&dist<131.){
    vec2 floorUV=st+refract(-V,N,.75).xz*4.8;
    vec4 sand=polar(floorUV*.059+vec2(.009,-.016)*waterClock.y);
    float coral=smoothstep(.21,.76,.71*shore.g+.29*sand.a);
    float visible=aqua*smoothstep(.17,.73,V.y)*(1.-smoothstep(29.,131.,dist));
    base+=mix(vec3(.035,.185,.146),vec3(.002,.035,.038),coral)*sand.b*visible;
  }
  base*=1.-evening*.26;
  base*=mix(vec3(1.),vec3(.731,.469,.67),gold*(1.-.49*air));
  base*=mix(vec3(1.),vec3(.74,.71,.81),marine*(1.-.54*air));
  vec3 sea=mix(base,R*vec3(.49,.64,.76),.024+(.49+.153*distant)*grazing);
  sea+=lightTint*(1.67*cap+7.68*glimmer)*(.61+.62*longWave.r)*(1.-.63*distant)*(1.-.93*marine);
  // A packet rises above neighbouring facets before wind strips its top.
  float steep=.45*longWave.g+.36*line.b+.19*shore.a;
  float capMask=smoothstep(.641-.036*marine,.844,steep+.064*breeze);
  float aerated=smoothstep(.28,.755,.43*shore.r+.39*line.a+.18*longWave.a);
  float foam=capMask*(.12+.68*aerated)*(.32+.46*breeze+.32*marine);
  foam+=.39*smoothstep(.66,.89,line.b)*smoothstep(.064,.2,heightY+.041*q.x);
  vec3 white=vec3(.81,1.02,1.11)*(.41+.67*light);
  white*=mix(vec3(1.),vec3(1.1,.621,.337),gold)*(1.-.39*marine);
  sea=mix(sea,white,sat(foam));
  sea=mix(sea,horizon*vec3(.46,.68,.89),1.-exp(-dist*.000217));
  return sea;
}
`,Y0=`
struct Throw{
  vec3 start;
  vec2 speed;
  float duration;
  float splash;
  float wind;
  vec2 lag;
  float impactX;
};
Throw release(Cross r,vec3 start){
  float z=r.z+waterPhase.x,t=waterClock.x;
  float wind=.5+.213*sin(.635*z+1.27*t)+.136*sin(1.41*z-.61*t)+.129*sin(.257*z-.327*t);
  vec2 tangent=normalize(vec2(r.width*cos(r.span)+r.shift*sin(r.span),
                                  max(.01,r.radius)*sin(r.span)));
  float lip=smoothstep(2.13,3.68,r.span);
  vec2 speed=vec2(-.69-7.51*lip*max(.03,-tangent.x),-.33-5.95*max(.0,-tangent.y));
  float spent=smoothstep(3.15,4.42,r.span);
  speed.y-=spent*(.64+.54*r.packet.z);
  float deep=smoothstep(2.81,3.67,r.span);
  float height=max(.04,start.y-r.tide);
  float rain=mix(.113+.782*wind*wind,height+.31,deep);
  float duration=(sqrt(speed.y*speed.y+19.62*rain)+speed.y)/9.81;
  // A pitching lip overtakes the trough. Bound its run-out by the
  // height of the set to keep the plunging edge over open water.
  float runout=13.87+.67*r.packet.x+.517*r.packet.y+.318*r.packet.z;
  float along=(r.x-runout-start.x)*(.536+1./max(.49,duration));
  float releaseSpeed=.5*(along+speed.x-length(vec2(.71,along-speed.x)));
  speed.x=mix(speed.x,max(-16.8,releaseSpeed),smoothstep(2.88,3.42,r.span));
  float entering=smoothstep(3.11,3.79,r.span);
  float landed=smoothstep(3.02,3.79,r.prior);
  float splash=mix(entering,landed,.641);
  vec2 lag=arc(r,r.prior)-arc(r,r.span);
  lag=lag/(1.+abs(lag)*vec2(.24,.36));
  float reached=start.x+speed.x*duration/(1.+.536*duration);
  float impact=mix(r.x-runout,reached,smoothstep(3.26,3.71,r.span));
  return Throw(start,speed,duration,splash,wind,lag,impact);
}
// Smooth footprint on the trough. The small-scale folds of an
// airborne sheet do not survive the shock at the foot of the fall.
Throw bulkRelease(Cross r){
  return release(r,vec3(arc(r,r.span)+vec2(r.x,0.),r.z));
}
float landX(Throw c){
  return c.impactX+.36*(c.wind-.5);
}
vec3 curtain(Throw c,float f){
  float time=c.duration*f;
  vec2 delta=c.speed*time-vec2(0.,4.905*time*time);
  // The pitching edge slows laterally as it breaks up in the wind.
  delta.x/=1.+.536*time;
  // Water partway through its fall left a different crest position.
  // The impact line already contains the final displacement.
  delta+=c.lag*(min(1.,time/.79)*(1.-f)*1.12);
  #ifdef SHEET_DEPTH
  return c.start+vec3(delta,0.);
  #else
  float z=c.start.z+waterPhase.x;
  float flutter=.12*sin(1.89*z+2.71*waterClock.x-3.4*time)+.052*sin(5.43*z-5.06*waterClock.x+6.08*f);
  float gust=sin(2.162*z+waterClock.x*3.81-3.62*time+.61*flutter);
  float turbulence=sin(z*5.441-3.24*waterClock.x+2.3*gust+7.1*f);
  delta.x+=(flutter+.204*gust+.118*turbulence)*f+.43*(c.wind-.5)*f*f;
  delta.y+=.64*f*(1.-f)*turbulence;
  return c.start+vec3(delta,.139*f*sin(.827*z+1.282*waterClock.x+1.11*gust));
  #endif
}
`,Ur=`
uniform vec3 board;
varying vec4 emitter;
varying vec4 run;
varying vec3 at;
void main(){
  Cross r=readRow(int(position.y));
  float f=position.x,layer=position.z;
  float s=r.z+waterPhase.y,t=r.z+waterPhase.x;
  float now=waterClock.x;
  Throw c=release(r,shape(r,1.));
  float raw=smoothstep(.49,.92,r.surf);
  float alpha=raw;
  float flight=f;
  vec3 p;
  float breeze=.49+.23*sin(t*1.74+now*2.61)+.137*sin(t*.88-now*1.39)+.11*sin(t*3.89-now*2.04);
  if(layer<.5){
    #ifdef SHEET_DEPTH
    // Trace the bulk of the sheet for the camera. Its transient folds
    // should not cast deep contact shadows on overlapping mist particles.
    vec3 root=vec3(arc(r,r.span)+vec2(r.x,0.),r.z);
    c=release(r,mix(c.start,root,smoothstep(0.,.36,f)));
    #endif
    p=curtain(c,f);
    flight=c.duration*f;
    float earlier=mix(r.span,r.prior,min(1.,flight/.79));
    float pressure=smoothstep(2.37,3.21,earlier);
    alpha*=smoothstep(1.51,2.61,r.span)*(1.-smoothstep(.31+.26*pressure,.54+.58*pressure,f));
  }else if(layer>2.5){
    // A low-pressure side of the jet peels into slender, independently
    // accelerating fingers. The air between them catches the sun.
    float gust=sin(2.67*t+.47*now+1.19*sin(.81*t-1.924*now));
    float reach=.29+.48*breeze+.16*c.wind+.091*gust;
    float theta=f*reach;
    p=curtain(c,theta);
    float force=smoothstep(0.,.3,f)*(.38+.78*breeze+.26*c.wind);
    float kick=.53+.24*gust+.28*sin(3.37*t+2.14*now+2.71*f);
    p.xy+=force*vec2(.23+.63*theta,-kick*(.157+1.37*theta));
    p.z+=force*.273*sin(2.39*t+3.17*now-2.21*f);
    flight=theta*c.duration;
    alpha*=smoothstep(1.87,2.63,r.span)*smoothstep(.0,.227,f)*
           (1.-smoothstep(.36,.99,f))*(.59+.64*breeze);
  }else{
    // Two curved fans on opposite sides of the impact line. Mist right
    // above the surface is dense and shadowed. High plumes break apart.
    float wing=layer<1.5?-1.:1.;
    p=vec3(landX(bulkRelease(r)),0.,r.z);
    float strike=smoothstep(.12,.87,c.splash);
    float surge=sin(.74*t+now*2.13+1.59*sin(.41*t-now*.817)+1.73*wing);
    float direction=wing*(.37+f*(.99+.46*c.wind))+.131*breeze;
    p.x+=direction+f*.314*surge;
    float height=1.38+1.86*c.wind+1.93*breeze+1.16*r.crash;
    height+=.921*surge+.26*sin(2.91*t-3.751*now+2.*f);
    p.y=r.tide-.36+height*f*(1.38-.411*f)*(.67+.36*strike);
    p.z+=f*(.23+.14*wing+.28*c.wind+.28*surge);
    alpha*=c.splash;
  }
  float d=length(cameraPosition-p);
  alpha*=1.-smoothstep(43.,83.,d);
  alpha*=1.-smoothstep(13.,27.,r.z-board.z);
  alpha*=smoothstep(.53,2.16,d);
  at=p;
  run=vec4(s,f,flight,layer);
  emitter=vec4(alpha,c.wind,smoothstep(2.69,3.34,r.span),c.splash);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,Dc=`
vec4 jetFilm(float s,float f,float age,float plunge,vec3 V){
  float t=waterClock.y;
  vec2 bodyUV=vec2(.019*s+.003*t,.113*(age-t)+.023*f);
  vec4 tide=texture2D(polarMap,bodyUV);
  vec2 slip=.035*(tide.ag-.5);
  vec2 spool=vec2(s*.068+.006*t,.074*f+.219*age-.236*t)+slip;
  vec4 broad=texture2D(polarMap,spool);
  vec2 streak=vec2(s*.193-.012*t,.141*f+.519*age-.594*t)+.043*(broad.ga-.5);
  vec4 thin=texture2D(polarMap,streak+slip);
  vec4 rope=texture2D(waterMap,streak*vec2(2.,1.5)+.019*(thin.ag-.5)+.027*(broad.ga-.5));
  vec4 micro=texture2D(polarMap,streak*vec2(3.,4.)+.112*(thin.ga-.5)+t*vec2(.009,-.05));
  float clear=smoothstep(.254,.757,.48*tide.a+.21*broad.g+.31*broad.a);
  float air=smoothstep(.23,.79,.37*broad.g+.22*broad.a+.23*thin.a+.18*micro.g);
  float sheet=.59*thin.a+.24*broad.g+.17*rope.b;
  float sweep=smoothstep(.172,.812,.43*sheet+.31*broad.a+.26*tide.g);
  float stringer=smoothstep(.327,.755,.49*thin.r+.31*rope.b+.2*micro.r);
  float body=.38*tide.g+.41*broad.a+.21*thin.g;
  float ends=smoothstep(.13,.843,.54*sheet+.46*body);
  float turbulence=.487*plunge*f*f;
  float edge=.17*thin.g+.29*air+.38*sweep+.18*rope.r;
  float torn=1.-smoothstep(.12+.31*ends,.33+.66*ends,f);
  float thick=smoothstep(.07,.77,.66*body+.34*sheet+.19*stringer-.13*f);
  float holes=smoothstep(.073,.33,body+.13*thin.r-.067*f);
  float opacity=mix(torn,.841+.16*thick,plunge)*(.91+.093*thick+.06*air);
  opacity=mix(1.,opacity*holes,smoothstep(.016,.46,f));
  opacity*=1.-smoothstep(.682,.977,f);
  #ifdef SHEET_DEPTH
  return vec4(0.,0.,0.,opacity);
  #else
  float rim=pow(max(.0,dot(-V,sun)),4.);
  float flare=smoothstep(.28,.822,.62*micro.b+.22*rope.b+.16*tide.g);
  vec3 deep=mix(vec3(.003,.073,.093),vec3(.039,.293,.324),clear);
  vec3 tint=mix(lightTint,vec3(1.),.28);
  vec3 glass=deep*(.67+.71*edge+.67*flare+.43*rim);
  glass+=tint*vec3(.116,.202,.251)*rim*(.39+.61*thin.g);
  float scattered=.13+.367*air+.284*edge+.197*micro.g;
  vec3 foam=mix(vec3(.071,.182,.219),vec3(1.17,1.26,1.31),smoothstep(.18,.781,scattered));
  float ribbon=smoothstep(.316,.984,.147*micro.r+.28*thin.g+.157*sweep+
                     .22*air+.41*stringer+turbulence-.124*clear);
  vec3 scatter=mix(glass,foam,ribbon);
  scatter*=.614+.317*tide.a+.31*air;
  float back=.176+.413*air+.91*rim;
  scatter+=tint*back*(.391*flare+.201*stringer)*(.43+.67*air);
  return vec4(scatter,opacity);
  #endif
}
vec3 sprayLight(vec3 colour,vec3 V,float a){
  float rim=pow(max(dot(-V,sun),0.),6.);
  colour+=lightTint*(.53*rim+.024)*(.46+.54*a);
  vec3 lowSun=colour*vec3(.861,.407,.351)+vec3(.36,.207,.133)*colour.g;
  return mix(colour,lowSun,gold)*(1.-.33*marine);
}`,Er=`
uniform float gold,marine,seaDetail;
uniform vec3 sun,lightTint;
uniform vec4 waterClock;
uniform sampler2D polarMap;
uniform sampler2D waterMap;
varying vec4 emitter;
varying vec4 run;
varying vec3 at;
${Dc}
// The turbulent fan is thickest at the break and thins as the air
// rises. Integrate a short path through it along the camera and sample
// another point towards the sun for the cast shadow at each depth.
vec4 mistVolume(vec3 V,vec2 warp,float tuft,float soft){
  float z=run.x,f=run.y,t=waterClock.y;
  vec3 p=vec3(at.xy,z);
  float thickness=1.54*(1.-.57*f)*(.71+.68*tuft);
  float spread=thickness/(.71+.33*abs(V.x));
  float lengthStep=spread*.25;
  float transmittance=1.;
  vec3 scattered=vec3(0.);
  vec2 drift=warp*.064+vec2(-.083,-.179)*t;
  float incident=pow(max(dot(-V,sun),.0),4.);
  float air=soft*smoothstep(.019,.19,f);
  vec3 ray=V*lengthStep;
  for(int i=0;i<4;i++){
    vec3 sampleAt=p+(1.51-float(i))*ray;
    vec2 uv=vec2(.093*sampleAt.z+.048*sampleAt.x,.084*sampleAt.y-.029*sampleAt.z)+drift;
    vec4 cloud=texture2D(polarMap,uv);
    vec2 rayUV=vec2(.093*sun.z+.048*sun.x,.084*sun.y-.029*sun.z);
    float shadow=texture2D(polarMap,uv+.37*rayUV).a;
    vec2 strand=vec2(.221*sampleAt.x-.113*sampleAt.z,.286*sampleAt.y+.157*sampleAt.z);
    vec4 swirl=texture2D(polarMap,strand+vec2(.093,-.467)*t+.056*(cloud.ag-.5));
    float water=.42*cloud.a+.18*cloud.g+.22*swirl.g+.18*swirl.a;
    float density=smoothstep(.318,.771,water+.184*tuft-.181*f);
    float extinction=air*density*lengthStep*4.68;
    float beam=exp(-1.59*shadow*(.67+air-.42*f));
    float edge=smoothstep(.334,.712,.51*swirl.r+.28*cloud.r+.21*swirl.g);
    float radiance=.057+.183*f+.377*edge+1.21*beam*beam+.43*incident;
    vec3 scatter=vec3(.69,.831,.925)*radiance+vec3(.022,.066,.076)*(1.-beam);
    float attenuation=exp(-extinction);
    scattered+=transmittance*(1.-attenuation)*scatter;
    transmittance*=attenuation;
  }
  return vec4(scattered/max(.001,1.-transmittance),1.-transmittance);
}
void main(){
  if(emitter.x<.002)discard;
  float s=run.x,f=run.y,layer=run.w;
  float t=waterClock.y;
  float elevation=emitter.y;
  vec3 V=normalize(cameraPosition-at);
  float a=emitter.x;
  vec3 colour;
  if(layer<.5){
    vec4 film=jetFilm(s,f,run.z,emitter.w,V);
    a*=film.a;
    #ifdef SHEET_DEPTH
    if(a*emitter.z<.153)discard;
    gl_FragColor=vec4(0.);
    return;
    #endif
    colour=film.rgb;
  }else if(layer>2.5){
    float age=run.z;
    vec2 uv=vec2(.123*s+.026*t,.27*age+.137*f-.396*t);
    vec4 strand=texture2D(polarMap,uv);
    vec4 rope=texture2D(polarMap,uv*vec2(2.5,2.)+.047*(strand.ga-.5));
    vec4 drops=texture2D(polarMap,uv.yx*vec2(4.,6.)+.07*(rope.ga-.5));
    float fibre=.21*strand.r+.24*strand.g+.21*rope.g+.19*rope.r+.15*drops.r;
    float decay=smoothstep(.347,.714,fibre-.217*f);
    a*=decay;
    float scatter=.32*rope.g+.23*strand.g+.21*drops.r+.24*strand.a;
    colour=mix(vec3(.047,.25,.266),vec3(1.47,1.59,1.61),smoothstep(.26,.784,scatter));
  }else{
    // Co-moving vortices shear the low mist, tearing filaments off its
    // upper surface. Each shell occupies a different strip in world space.
    vec2 material=vec2(.089*s+.273*layer,.283*f-.046*s+.31*layer)+t*vec2(-.054,-.171);
    vec4 cloud=texture2D(polarMap,material);
    vec4 lace=texture2D(polarMap,2.*material+.11*(cloud.ga-.5)+vec2(.023,-.079)*t);
    float air=.56*cloud.a+.29*cloud.g+.15*lace.g;
    float grain=.33*lace.g+.42*cloud.g+.25*lace.r;
    float tuft=smoothstep(.19,.8,.73*air+.27*grain+.096*(elevation-.5));
    float soft=1.-smoothstep(.029+.157*tuft,.486+.51*tuft,f);
    float shade=.45*grain+.43*air+.12*f;
    float opacity=soft*(1.18+2.46*tuft+.99*grain)*(1.-.76*f)*smoothstep(.037,.218,f);
    colour=mix(vec3(.114,.282,.314),vec3(1.36,1.44,1.59),smoothstep(.208,.676,shade));
    float density=1.-exp(-opacity);
    if(seaDetail>.5){
      vec4 mist=mistVolume(V,cloud.ag-.5,tuft,soft);
      density=mix(density,mist.a,.83);
      colour=mix(colour,mist.xyz,.761);
    }
    a*=density*(.74+.26*tuft);
  }
  if(a<.003)discard;
  colour=sprayLight(colour,V,a);
  gl_FragColor=vec4(colour,min(.985,a));
}`;function q0(s,e,t){const o=[],a=[];let n=0,i=0;for(const[u,d]of[[0,16],[2,8],[1,8],[3,12]]){for(let p=1;p<=560;p++)for(let m=0;m<=d;m++){const g=o.length/3;p>1&&m&&a.push(g-d-2,g-d-1,g-1,g-1,g-d-1,g),o.push(m/d,t+p,u)}u===0&&(i=a.length),u===2&&(n=a.length)}const r=new Ce;r.setAttribute("position",new Se(o,3)),r.setIndex(a);const f=new Ie({uniforms:e,vertexShader:s+Ur,fragmentShader:Er,transparent:!0,depthWrite:!1,side:he,forceSinglePass:!0}),l=new Me(r,f);l.frustumCulled=!1,l.renderOrder=3,l.userData.economy=n;const c=new Ce;c.setAttribute("position",r.attributes.position),c.setIndex(r.index),c.setDrawRange(0,i);const h=new Me(c,new Ie({defines:{SHEET_DEPTH:1},uniforms:e,vertexShader:s+Ur,fragmentShader:Er,side:he,transparent:!0,forceSinglePass:!0,depthWrite:!0,colorWrite:!1}));return h.frustumCulled=!1,h.renderOrder=12,l.add(h),l}const H0=`
attribute vec4 seed;
uniform float pixels,seaDetail;
uniform vec3 board,sun;
varying vec4 data;
varying vec4 motion;
varying vec2 offset;
void main(){
  Cross r=readRow(int(position.y));
  float z=r.z+waterPhase.x,t=waterClock.x;
  float world=r.z+waterPhase.y;
  float wind=1.-step(.248,seed.z);
  float lip=step(.248,seed.z)*(1.-step(.673,seed.z));
  float surf=step(.673,seed.z);
  float cloud=step(.764-.124*wind,seed.y);
  float raw=smoothstep(.48,.92,r.surf);
  Throw c=release(r,shape(r,1.));
  float alpha=raw*(wind+lip+surf*c.splash);
  if(alpha<.002||seed.w>.64+.37*seaDetail){
    gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);return;
  }
  // Re-use the small seed group at each world row with a different phase.
  // Rates span whole cycles of the 1,000 s clock, even after a long ride.
  float jitter=sin(.917*z+84.64*seed.z+1.18*sin(1.117*z+47.19*seed.x));
  float angle=6.283185*fract(seed.y+world*.151+.31*jitter);
  float along=cos(angle),f=sin(angle);
  float rate=.732+round(seed.w*1324.)*.001;
  float u=fract(seed.x+waterClock.y*rate+world*.237+.48*jitter);
  float age=u/rate;
  float gust=.5+.29*sin(z*.359+t*1.16)+.16*sin(z*.91-t*.581);
  float launch=clamp(.29+.42*c.wind+.46*gust,.08,1.13);
  float burst=smoothstep(.24,.83,.49+.216*sin(.347*z-1.743*t)+
                         .197*sin(1.77*z+2.16*t)+.13*sin(3.51*z-3.17*t));
  float size=(.0037+.0147*seed.w*seed.w)*(.721+.962*burst);
  float diffuse=0.;
  vec3 p,v;
  if(wind>.5){
    // Loose spindrift shears off the top even when the leading edge
    // has already folded. The particles separate and catch the wind.
    // When the barrel closes, the visible crest is on the *outer*
    // surface. Emitting at the inner ceiling would form a straight
    // column of droplets down the middle of the tube.
    float overhang=clamp((r.span-3.108)/max(.001,r.span-2.61),0.,1.);
    p=shape(r,1.+.5*overhang);
    float top=p.y;
    float pressure=smoothstep(1.14,1.87,r.span);
    v=vec3(1.32+2.73*launch+1.78*f,2.39+3.23*launch+1.72*along,3.58+1.61*along);
    v.y+=.33*sin(z*.36-t*1.117);
    p+=age*v;
    p.y-=4.905*age*age;
    v.y-=9.81*age;
    alpha*=pressure*(.38+.97*launch)*(1.+.36*burst);
    alpha*=mix(1.,smoothstep(-.16,.18,p.y-top),overhang);
    diffuse=.93;
    if(cloud>.5)size=.261+.843*seed.w+.72*u;
  }else if(lip>.5&&seed.z<.377){
    // Released from the inner arc while the lip pitches, not from a
    // fixed screen position. A short flight keeps these close to the rim.
    float near=smoothstep(2.16,3.72,r.span);
    float at=1.-(.112+.112*near)*(.49+.48*f+.091*jitter);
    float phi=r.span*at;
    p=shape(r,at);
    vec2 edge=normalize(vec2(r.width*cos(phi)+r.shift*sin(phi),
                            max(.01,r.radius)*sin(phi)));
    float fall=age*.667;
    vec2 slip=edge*(2.31+4.57*seed.w+1.34*c.wind)-.391*vec2(along,f);
    vec2 inward=vec2(-edge.y,edge.x);
    v=vec3(slip+inward*(.387+1.82*launch+1.73*burst),1.21+2.49*along);
    p+=fall*v;
    p.y-=4.905*fall*fall;
    v.y-=9.81*fall;
    alpha*=.26+.94*burst;
    diffuse=.49;
    if(cloud>.5)size=.176+.43*seed.w+.37*u;
  }else if(lip>.5){
    // Separate thick and thin portions across the free surface.
    float reach=min(1.,u*(.911+.34*seed.w));
    p=curtain(c,reach);
    float drag=1.+.536*reach*c.duration;
    v=vec3(c.speed.x/(drag*drag),c.speed.y-reach*c.duration*9.81,0.);
    vec3 spread=vec3(f*1.35-.56*launch,.41+1.28*along,1.39*sin(2.*angle));
    p+=spread*(.096+u*(.37+seed.w*.52));
    p.y+=.426*u*(1.-u);
    v+=spread;
    alpha*=.52+.37*launch+.771*burst;
    diffuse=.3+reach*.21;
    if(cloud>.5)size=.186+.57*seed.w+.237*u;
  }else{
    p=vec3(landX(bulkRelease(r)),r.tide+.04,r.z);
    p.x+=.56*jitter;
    float jet=smoothstep(.62,1.,seed.x)*(1.-cloud)*(.51+1.24*burst);
    float energy=(1.92+2.78*launch+2.24*seed.w+2.32*jet)*(.68+.28*r.crash+.47*burst);
    v=vec3(3.17*f+.94*along,energy-.85*f,1.66+.42*launch+2.37*along);
    p+=age*v;
    p.y-=4.905*age*age;
    v.y-=9.81*age;
    alpha*=.92+.51*launch;
    diffuse=1.;
    if(cloud>.5)size=.227+.727*seed.w+.58*u;
  }
  p.x+=.069*f;p.z+=.117*along;
  vec4 q=viewMatrix*vec4(p,1.);
  float dist=max(.16,-q.z);
  alpha*=smoothstep(.004,.094,u)*(1.-smoothstep(.36,.99,u));
  float cutoff=mix(.405,.924,seaDetail);
  alpha*=smoothstep(.28,1.24,dist)*(1.-smoothstep(44.*cutoff,77.*cutoff,dist));
  alpha*=1.-smoothstep(13.,26.,r.z-board.z);
  alpha*=smoothstep(-.14,.127,p.y-r.tide);
  vec3 delta=mat3(viewMatrix)*v;
  vec2 dir=delta.xy+q.xy*(delta.z/dist);
  float speed=length(dir);
  float diameter=pixels*size/dist;
  float stretch=1.+min(3.67,speed*.354)*smoothstep(.52,2.3,diameter)*(1.-cloud);
  float px=diameter*stretch;
  gl_PointSize=clamp(px,1.38,mix(22.,198.,cloud));
  gl_Position=projectionMatrix*q;
  alpha*=mix(smoothstep(.179,.983,diameter),.48+.52*diffuse,cloud);
  float rim=pow(max(.0,dot(normalize(p-cameraPosition),sun)),3.46);
  float lit=clamp(.184+.36*launch+.33*along+.147*u+.31*seed.w,0.,1.);
  data=vec4(alpha,cloud,lit+.497*rim+.217*burst,u);
  motion=vec4(normalize(dir+vec2(.0001)),stretch,diffuse);
  offset=vec2(seed.x+world*.187+u*.076,seed.z+u*.114);
}`,J0=`
uniform sampler2D polarMap;
uniform float gold,marine;
varying vec4 data;
varying vec4 motion;
varying vec2 offset;
void main(){
  vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
  float a=data.x;
  float l=data.z;
  float d=length(p);
  if(d>.495||a<.003)discard;
  vec2 q=vec2(dot(p,motion.xy),dot(p,motion.yx*vec2(1.,-1.)));
  if(data.y>.5){
    vec4 m=texture2D(polarMap,offset+q*vec2(.196,.113));
    float air=.45*m.g+.33*m.a+.22*m.r;
    float density=smoothstep(.316,.819,air+.41*(.26-d));
    a*=smoothstep(.0,.247,.493-d)*density*(.367+.134*motion.w);
    l=.48*l+.416*air+.42*p.y;
  }else{
    float r=length(q*vec2(1.,motion.z));
    a*=.941*(1.-smoothstep(.19,.493,r));
  }
  if(a<.003)discard;
  vec3 scatter=mix(vec3(.082,.176,.221),vec3(1.44,1.57,1.65),l*l);
  scatter*=mix(vec3(1.),vec3(1.17,.62,.37),gold)*(1.-.35*marine);
  gl_FragColor=vec4(scatter,min(1.,a));
}`,_0=dn+Mc+`
varying vec3 waterAt,normalOf,tangentOf;
varying vec3 arcBasis;
varying vec4 section;
varying vec2 incoming;
varying vec4 state,wave,film;
uniform sampler2D waterMap;
uniform vec3 horizon;
uniform float zTravel,velocity;
uniform vec4 entry,splash;
uniform vec3 board,pacer;
uniform float showGuide;
uniform vec2 currentLane,hullLoad,pressure,railWidth,crab;
${Cc}
${Dc}

vec2 reef(vec2 bed,vec2 low,vec2 ripple){
  float shelf=smoothstep(.13,.81,noise(bed*.016+.083*low)+.23*noise(bed*.039)-.14);
  float sand=fbm(bed*.256+.31*ripple);
  return vec2(shelf,smoothstep(.35,.608,sand-.08*noise(bed*.76)));
}

// The first ray test fits the ellipse under the eye. A reflected ray
// inclined to its axis actually sees a different section of the wave.
// Refine its hit with that row of the simulation, including its own
// centre, rising tide, opening angle and foam. Interpolate in metres to
// avoid glints jumping between rows as a wave overtakes the observer.
uniform sampler2D trainTex;
uniform float firstZ;
vec4 reflectedRow(int column,int row,float blend){
  return mix(texelFetch(trainTex,ivec2(column,row),0),
             texelFetch(trainTex,ivec2(column,row+1),0),blend);
}
vec4 tubeBounce(vec3 R,float x,float y,float cloud){
  float r=max(wave.y,.125),w=max(arcBasis.y,.125);
  vec2 point=vec2((x-arcBasis.x-arcBasis.z*y/r)/w,y/r-1.);
  vec2 ray=vec2((R.x-arcBasis.z*R.y/r)/w,R.y/r);
  float reach=-2.*dot(point,ray)/max(.00017,dot(ray,ray));
  float travel=clamp(reach,0.,31.);
  vec2 hit=point+travel*ray;
  float angle=state.y;
  float visibility=1.;
  float distanceAlong=wave.w+travel*R.z;
  float span=clamp(.153+.046*travel,.16,1.);
  float grain=cloud;
  if(seaDetail>.5&&travel>.068&&abs(x)<23.){
    vec3 target=waterAt+travel*R;
    float address=clamp((firstZ-target.z)/.17,1.,382.99);
    int i=int(address)+BREAK_START;
    vec4 a=reflectedRow(0,i,fract(address));
    vec4 b=reflectedRow(1,i,fract(address));
    float h=max(.16,a.w),width=max(.16,b.x);
    float offset=(target.y-b.w)/h;
    vec2 arrival=vec2((target.x-a.x-a.z-b.y*offset)/width,offset-1.);
    float gap=length(arrival)-1.;
    vec2 stepAlong=vec2((R.x-b.y*R.y/h)/width,R.y/h);
    float correction=clamp(-gap/max(.064,dot(arrival,stepAlong)),-3.1,4.6);
    float influence=smoothstep(.7,3.4,travel)*(1.-smoothstep(17.,23.,abs(x)));
    hit=mix(hit,arrival+.71*correction*stepAlong,influence);
    angle=mix(angle,plungingAngle(b.z),influence);
    visibility=1.-influence*(1.-smoothstep(-.64,-.13,gap));
    distanceAlong+=R.z*correction*influence;
    vec2 textureUV=vec2(.088*distanceAlong,.297*hit.y+.035*target.x)
                 +vec2(-.017,-.106)*waterClock.y;
    vec4 foam=textureLod(polarMap,textureUV,3.11+.078*travel);
    grain=.26*cloud+.51*foam.g+.23*foam.a;
  }
  hit*=inversesqrt(max(.017,dot(hit,hit)));
  float h=sat(.5+.5*hit.y);
  float hinge=hit.y+cos(angle);
  float lid=smoothstep(-.16,.16,angle-3.141593);
  float region=mix(min(hit.x,-hinge),max(hit.x,hinge),lid);
  float extent=smoothstep(.111,1.31+2.4*span,reach)*(1.-smoothstep(13.,34.,reach));
  float coverage=extent*visibility*smoothstep(-.12-.43*span,.16+.47*span,region);
  float back=smoothstep(-.27,.69,dot(hit,sun.xy));
  float light=h*h*(.69+.67*back)*(.35+1.14*grain);
  vec3 shade=mix(vec3(.003,.029,.062),vec3(.038,.341,.287),light);
  float crest=1.-smoothstep(.0,.19+.412*span,abs(hinge));
  crest*=smoothstep(-.243,.51,(1.-2.*lid)*hit.x);
  vec3 spray=mix(vec3(.171,.31,.34),vec3(1.21,1.39,1.43),grain*grain);
  shade=mix(shade,spray,crest*(.221+.71*grain));
  shade*=mix(vec3(1.),vec3(.93,.58,.517),gold)*(1.-.22*marine);
  return vec4(shade,.884*coverage);
}
// Intersect an oblique ray with the second side of the sheet. Removing
// the shear maps the local cross section to a unit circle. A parcel
// carries its own outer radius, so the optical path changes as it folds.
vec2 flatten(vec2 ray,vec2 inv){
  float y=ray.y*inv.y;
  return vec2((ray.x-arcBasis.z*y)*inv.x,y);
}
vec2 outward(vec2 point,vec2 inv){
  float x=point.x*inv.x;
  return vec2(x,(point.y-arcBasis.z*x)*inv.y);
}
float through(vec2 point,vec2 dir,float radius){
  float a=max(.00024,dot(dir,dir));
  float b=dot(point,dir);
  return min(19.,(sqrt(b*b+a*radius)-b)/a);
}
vec3 transmission(vec3 V,vec3 N,vec3 normal,float air,float thread,float grain,float light){
  vec2 inv=1./max(vec2(.1),vec2(arcBasis.y,wave.y));
  vec2 p=normalize(section.xy);
  vec2 gradient=outward(p,inv);
  float t=waterClock.y;
  vec2 st=vec2(film.x,wave.w)+waterClock.zw;
  vec4 mass=polar(st*vec2(.009,.019)+vec2(.016,-.004)*t);
  float density=smoothstep(.214,.791,.56*mass.a+.29*mass.g+.15*thread);
  float shell=section.z*length(gradient)*(.82+.536*density);
  float radius=shell*(2.+shell);
  vec3 ray=refract(-V,N,.7502);
  vec2 ndc=flatten(ray.xy,inv);
  float path=through(p,ndc,radius);
  // Outside wavelength packets are not painted onto the inner surface.
  // Follow the refracted view, then sample the second interface there.
  vec3 hit=vec3(waterAt.x-wave.z,waterAt.y-film.z,wave.w)+ray*path;
  vec2 sheet=vec2(hit.x+.68*hit.y,hit.z-.32*hit.y);
  vec4 crest=seaNoise(sheet*vec2(.031,.055)+vec2(.037,.021)*t);
  vec4 volume=polar(sheet*vec2(.047,.098)+vec2(.093,.019)*t+.031*(crest.rg-.5));
  vec4 bubbles=polar(sheet.yx*vec2(.112,.054)+vec2(-.016,.089)*t+.046*(volume.ga-.5));
  vec2 outer=normalize(outward(p+ndc*path,inv));
  float agitation=.21*section.w+.43*(crest.g-.5)+.28*(volume.g-.5)-.36*normal.z;
  vec3 up=normalize(vec3(outer.x+.16*(crest.b-.5),outer.y+.11*(volume.a-.5),agitation));
  // Total internal reflection at the outer surface changes the view
  // from sky to suspended air below. Avoid a binary transition as the
  // normal varies within the footprint of one pixel.
  float cosine=sat(dot(ray,up));
  float eta=1.333;
  float k=1.-eta*eta*(1.-cosine*cosine);
  vec3 outRay=normalize(eta*ray+(sqrt(max(.0,k))-eta*cosine)*up);
  float width=.171+.146*p.x*p.x;
  float window=smoothstep(-width,width,k)*smoothstep(-.162,.318,outRay.y);
  float focused=smoothstep(.146,.751,.49*volume.b+.39*bubbles.b+.12*crest.b);
  float pockets=smoothstep(.303,.716,.39*volume.g+.26*volume.a+.23*bubbles.g+.12*grain);
  float foam=smoothstep(.362,.853,.53*volume.r+.31*bubbles.r+.16*crest.a);
  vec3 loss=vec3(1.317,.376,.394)+vec3(.121,.208,.196)*pockets;
  loss.x*=1.-.26*gold;
  vec3 clear=exp(-loss*path*(.73+.31*pockets+.42*foam));
  vec3 outside=cloudCeiling(vec3(outRay.x,max(.002,outRay.y),outRay.z),4.87);
  float mu=sat(dot(outRay,sun));
  float spot=.46*pow(mu,18.)+2.91*pow(mu,162.)+7.13*pow(mu,1094.);
  vec3 tint=mix(lightTint,vec3(1.),.235+.151*gold);
  vec3 backlight=min(vec3(1.71),outside)*vec3(.854,.92,.812);
  backlight+=tint*spot*light*(.383+1.14*focused)*(1.-.92*marine);
  float open=window*(1.-.47*pockets-.24*foam);
  // The sun has its own entry path to the film. Diffuse light from
  // suspended bubbles is visible even along a trapped camera ray.
  vec3 towards=normalize(.75*sun+.32*up);
  float travel=through(p,flatten(towards.xy,inv),radius);
  float exposure=smoothstep(-.24,.49,dot(up,sun));
  float glint=sat(dot(-V,sun));
  // Track the sun towards a different exit on the broken skin.
  // Ribbons of microbubbles shade clear water deeper in the wave.
  vec2 sunSlope=vec2(-p.y*towards.x+p.x*towards.y,towards.z);
  vec2 sunAt=st+sunSlope*travel;
  vec4 concentration=polar(sunAt*vec2(.015,.037)+vec2(-.026,.004)*t+.037*(mass.ga-.5));
  vec4 caustic=polar(sunAt*vec2(.089,.139)+vec2(-.182,.013)*t+.053*(concentration.ag-.5));
  float lace=.67*concentration.a+.33*concentration.g;
  float airyness=smoothstep(.183,.743,.39*air+.21*thread+.236*lace+.164*mass.g);
  float concentrated=smoothstep(.132,.82,.64*caustic.b+.23*concentration.b+.13*focused);
  float obscured=smoothstep(.233,.724,.173*volume.g+.227*mass.a+.451*lace+.149*foam);
  float beam=1.-.764*obscured;
  float boost=1.19*pow(glint,3.)+.183;
  vec3 lobe=vec3(.201,.471,.452)*exp(-loss*(.551+.21*density)*travel);
  float direct=light*(.236+.764*exposure)*(.283+.64*focused+.32*boost+
                                           .694*concentrated)*beam;
  vec3 diffuse=lobe*(vec3(.132,.157,.166)+tint*direct*(.39+.86*airyness)*(1.-.77*marine));
  float spume=smoothstep(.418,.871,.43*caustic.r+.32*bubbles.r+.25*air);
  vec3 sparkle=exp(-loss*path*.433)*vec3(.386,.511,.47)*spume*(.21+.88*foam)*airyness;
  vec3 water=mix(vec3(.0008,.012,.033),vec3(.006,.07,.129),air);
  water+=sparkle+vec3(.029,.107,.134)*pockets*foam*exp(-.349*path);
  // Fold the short-wavelength caustic with the longer sun path. The
  // circulating air pockets darken the trough, but a tilted transparent
  // patch can still light up from behind a rolling lip.
  float lensing=smoothstep(.26,.89,.35*caustic.b+.28*bubbles.b+.37*volume.g);
  float filament=smoothstep(.29,.76,.39*thread+.31*concentration.a+.30*mass.g);
  float hot=lensing*lensing*(.38+filament)*light*(1.-.78*marine);
  water*=.71+.28*filament;
  water+=vec3(.046,.273,.179)*clear*hot*(.62+1.1*exposure);
  return water+diffuse*(.53+.647*focused+.512*concentrated)+clear*backlight*open*(.744+hot);
}
void main(){
  vec3 V=normalize(cameraPosition-waterAt);
  float dist=length(cameraPosition-waterAt);
  float s=wave.w,u=state.x,phi=min(1.,u)*state.y;
  float across=waterAt.x-wave.z;
  float back=waterAt.z-board.z;
  float height=sat((waterAt.y-film.z)/max(.23,film.w));
  float sidewall=smoothstep(.21,1.07,phi)*(1.-smoothstep(1.,1.34,u));
  float wall=smoothstep(-.12,.62,phi)*(1.-smoothstep(1.,1.54,u));
  float lip=abs(film.y-film.x);
  float rim=1.-smoothstep(0.,3.6,lip);
  float curl=smoothstep(2.14,4.43,state.y);
  float hollow=curl*(1.-smoothstep(1.,1.23,u));
  float outside=smoothstep(1.,1.22,u);
  float water=smoothstep(.21,.78,state.w);
  float t=waterAt.z+waterPhase.x,scroll=waterClock.y;
  float drift=(.41*sin(t*.23+.79*waterClock.x)+.15*sin(t*1.19))*(.23+.77*wall);
  vec2 sheet=vec2(film.x+drift,s);
  vec2 coord=sheet+waterClock.zw;

  // Shear three spectra in the moving surface frame. Narrow ridges
  // travel faster than the body of the wave and show through its skin.
  vec4 low=seaNoise(coord*vec2(.019,.029)+scroll*vec2(.014,.006));
  vec4 mid=seaNoise(coord.yx*vec2(.061,.043)+vec2(-.019,.01)*scroll);
  vec4 high=seaNoise(coord*vec2(.21,.276)+vec2(.04,-.068)*scroll);
  vec2 ripple=(low.xy-.5)*.65+(mid.yx-.5)*.46+(high.rg-.5)*.29;
  vec2 displacement=(low.ba-.5)*.024+(mid.br-.5)*.009;
  vec4 column=polar(vec2(.008*sheet.x+.001*sheet.y,.024*sheet.y)
                  +scroll*vec2(-.015,.003)+displacement*.53);
  vec2 warp=(column.ga-.5)*.016+displacement*.43;
  vec4 lace=polar(coord*vec2(.022,.093)+warp+vec2(-.016,.007)*scroll);
  vec4 foamTex=polar(coord*vec2(.078,.121)+.76*displacement+(lace.ga-.5)*.033
                    +vec2(.016,-.008)*scroll);
  vec4 stream=polar(vec2(.021*coord.x,.109*coord.y+.0015*coord.x)
                    +.69*warp+.43*displacement+vec2(-.041,.007)*scroll);
  // On a stretched face, centimetre wavelets refract the long columns.
  // A diagonal shear preserves variation around the bend without pinning
  // streaks to the crest or the camera.
  vec4 comb=seaNoise(vec2(.041*coord.x+.0075*coord.y,.224*coord.y+.0185*coord.x)
        +.52*warp+.51*displacement+scroll*vec2(-.021,.041));
  float airLoad=.34*column.g+.21*lace.g+.25*foamTex.g+.2*low.b;
  float spray=.28*lace.r+.44*foamTex.r+.16*high.a+.12*mid.a;
  float thread=.37*stream.a+.25*lace.a+.21*column.g+.17*mid.b;
  float grain=.53*high.b+.23*high.a+.24*mid.b;
  float wavelets=smoothstep(.22,.791,.62*comb.b+.22*stream.g+.16*high.g);
  ripple+=vec2(comb.r-.5,comb.g-.5)*vec2(.104,.221)*(.38+.62*sidewall);

  vec4 rails=contactAt(-back);
  vec2 gap=vec2(back,waterAt.z-pacer.z);
  vec2 side=vec2(across)-mix(currentLane,rails.rb,smoothstep(vec2(.09),vec2(1.21),gap));
  side-=crab*clamp(gap,-1.42,1.22)*(1.-smoothstep(vec2(.0),vec2(.69),gap));
  vec2 behind=max(vec2(0.),gap);
  vec4 wash=polar(vec2(across*.179,s*.054)+vec2(-.015,.013)*scroll+warp);
  vec2 ridge=.341*railWidth+.181*behind+(wash.a-.48)*(.26+.119*behind);
  ridge+=.072*sin(2.02*behind+13.5*wash.g);
  vec2 edge=abs(abs(side)-ridge);
  vec2 breaker=1.-smoothstep(vec2(.011),.18+.132*behind,edge);
  vec2 eddy=1.-smoothstep(vec2(.018),.301+.145*behind,abs(side+(.51-wash.g)*.46));
  vec2 trail=smoothstep(vec2(-.41),vec2(.61),gap)*(1.-smoothstep(vec2(1.17),vec2(17.7),gap));
  vec2 wet=mix(hullLoad,rails.ga,smoothstep(vec2(.0),vec2(.29),gap));
  vec2 weight=wet*trail*velocity*vec2(1.,showGuide)*smoothstep(.42,.76,state.w);
  // The V-shaped pressure wave under the foam displaces reflected
  // highlights even where the water between successive bubbles is clear.
  vec2 slopeMark=(abs(side)-ridge)/(.146+.122*behind);
  vec2 facetsAtWake=weight*slopeMark*exp(-.787*slopeMark*slopeMark);
  ripple+=vec2(-.321*dot(facetsAtWake,sign(side)),.116*(facetsAtWake.x+facetsAtWake.y));

  // View-dependent reflection, small directional glints and self shade.
  vec3 normal=normalize(normalOf);
  vec3 along=normalize(tangentOf);
  if(dot(normal,V)<0.)normal=-normal;
  vec3 sideways=normalize(cross(along,normal));
  // A capillary train crosses the longer ripples. Sample it diagonally,
  // so the trough does not inherit one set of straight parallel glints.
  vec2 ripples=vec2(.167*coord.x+.141*coord.y,.129*coord.y-.148*coord.x);
  vec4 small=seaNoise(ripples+.047*(mid.gr-.5)+vec2(.126,.029)*scroll);
  vec2 roughness=(small.rg-.5)*(.173+.149*thread);
  vec3 N=normalize(normal+along*(ripple.x*(.437-.248*sidewall+.26*rim)+roughness.x)
              +sideways*(ripple.y*(.47-.22*wall)+.074*(thread-.5)+roughness.y));
  // Micro-facets turned away at grazing incidence are masked by the
  // next ripple. Keep a soft visibility term instead of inverting them.
  float visible=sat(dot(normal,V));
  float slopeWidth=.062+.037*airLoad+.033*rim;
  float smith=2.*visible/max(.0001,visible+sqrt(visible*visible+
               slopeWidth*slopeWidth*(1.-visible*visible)));
  N=normalize(N+max(.0,.046-dot(N,V))*.86*V);
  float fresnel=.0204+.962*pow(1.-sat(dot(V,N)),5.)*(.32+.68*smith);
  vec3 reflected=reflect(-V,N);
  vec3 above=min(vec3(1.68),skyBase(vec3(reflected.x,abs(reflected.y),reflected.z)));
  float sunlight=cloudShade(waterAt,now,zTravel);
  float lean=max(0.,dot(-N,sun));
  float roof=hollow*(1.-smoothstep(1.17,2.78,phi));
  float shade=roof*(.731+.19*sidewall);
  float penumbra=1.-smoothstep(.13,.71,height);
  float cover=wall*(.49+.41*curl)*penumbra;
  float fringe=smoothstep(.62,1.,height);
  float shallow=1.-smoothstep(.1,.49,height+.09*wall);
  float volumeAir=smoothstep(.23,.75,.41*airLoad+.32*column.a+.27*thread);
  float bright=sat(.642*height+.226*rim+.091*thread+.169*column.a);
  // Green and blue survive a longer path through a moving lip. The
  // interior of a tube sees less sky but receives the light travelling
  // through the upper sheet from the other side.
  float path=max(.09,1.19-bright+.33*(.5-airLoad)+.172*(.5-thread)+.051*(.5-stream.r));
  vec3 filterLight=exp(-vec3(8.71,4.49,3.86)*path);
  vec3 base=mix(vec3(.002,.031,.074),vec3(.009,.072,.123),volumeAir);
  vec3 scatter=vec3(.153,.532,.439)*filterLight*(.61+.72*lean+.52*volumeAir);
  vec3 body=mix(vec3(.003,.026,.054),vec3(.007,.052,.083),volumeAir)+scatter;
  body*=.833+.442*thread+.25*(airLoad-.5)+.115*(stream.g-.5);
  vec3 face=mix(base,body,wall);
  face+=vec3(.016,.091,.067)*fringe*(.3+.7*lean)*sidewall;
  float lift=smoothstep(.29,.843,height)*sidewall;
  face+=vec3(.017,.079,.072)*lift*(.46+.72*thread+.31*lean);
  face*=mix(.79,1.04,sunlight)*(1.-.27*shade)*(1.-.24*cover);
  face+=hollow*vec3(.019,.056,.061)*(.23+thread)*smoothstep(.33,.9,height);
  // Subsurface filaments arriving from the transparent top of the wall.
  float veil=smoothstep(.34,.74,.42*column.g+.32*stream.a+.26*mid.g);
  float glissade=.5*stream.r+.24*stream.g+.26*low.g;
  face*=.72+.19*veil+.23*grain+.12*low.x;
  face+=vec3(.035,.11,.09)*veil*glissade*bright*wall;
  float focus=wavelets*wavelets;
  face*=1.-.34*sidewall*(.61-wavelets);
  face+=vec3(.036,.189,.157)*focus*(.48+.68*lean)*lift;
  face+=vec3(.057,.087,.114)*smoothstep(.61,.83,.52*low.b+.31*mid.x+.17*high.b);

  float skin=smoothstep(.62,1.74,phi)*(1.-smoothstep(.993,1.16,u));
  if(seaDetail>.5&&skin>.001){
    vec3 filtered=transmission(V,N,normal,volumeAir,thread,grain,sunlight);
    face=mix(face,filtered,.845*skin);
  }

  // Refract the view towards the sea floor. A preintegrated sun focus
  // pattern follows the reef below the surface, not the face texture.
  if(shallow>0.&&seaDetail>.5){
    vec3 ray=refract(-V,N,1./1.333);
    vec2 target=vec2(waterAt.x,s)+ray.xz*min(9.,3.39/max(.1,-ray.y));
    vec2 bed=seaFloor(target);
    vec2 rock=reef(bed,low.xy,ripple);
    float fade=overlap(bed);
    if(fade>0.)rock=mix(rock,reef(opposite(bed),low.xy,ripple),fade);
    float depth=mix(13.8,2.74,rock.x);
    float rays=polar(target*.067+.031*displacement+vec2(.016,-.011)*scroll).b;
    vec3 floorLight=mix(vec3(.391,.503,.334),vec3(.031,.085,.055),rock.y);
    vec3 sand=floorLight*exp(-vec3(.615,.169,.124)*depth);
    float clarity=shallow*rock.x*smoothstep(.055,.73,V.y)*(1.-.91*shade);
    face+=sand*clarity*(.22+1.36*rays)*sunlight*(1.-.87*cover);
  }
  vec4 bounce=tubeBounce(reflected,across,waterAt.y-film.z,thread);
  float window=smoothstep(-.21,.19,reflected.y);
  float block=bounce.w*smoothstep(-.48,.37,phi)*(1.-outside);
  vec3 seaReturn=mix(vec3(.037,.113,.162),above*vec3(.59,.67,.72),window);
  vec3 returnLight=mix(seaReturn,bounce.xyz,block);
  // A frosted reflection under the roll sees much less daylight than
  // the flat sea. The lower face is shaded by the water rising above it.
  float skyView=1.-.18*wall-.36*shade-.13*cover;
  returnLight*=mix(vec3(.159,.231,.314),vec3(1.),max(.02,skyView));
  // In the trough the reflected ray often meets the turbulent impact
  // line first. Trace its height and fade the reflection with distance.
  float fromFall=waterAt.x-wave.x;
  float flight=abs(fromFall)/max(.077,abs(reflected.x));
  float hitY=waterAt.y-film.z+reflected.y*flight;
  float sprayTop=1.13+1.89*airLoad+1.83*(column.a-.5);
  float crossing=state.z*(1.-smoothstep(1.46,8.43,flight));
  crossing*=smoothstep(-.33,.18,-reflected.x*fromFall);
  crossing*=(1.-smoothstep(.57,sprayTop,hitY))*smoothstep(-.21,.17,hitY);
  returnLight=mix(returnLight,vec3(.43,.577,.62)*(.48+.73*grain),crossing);
  float aperture=sat((1.-.21*wall)*(1.-.87*block)*(1.-.76*shade));
  face=mix(face,returnLight,fresnel*(.837+.142*wall));
  face+=.043*pow(sat(dot(N,V)),.8)*smoothstep(.41,.74,stream.r)*vec3(.113,.23,.27);
  // Tiny deviations in the reflection cone bring out the short wind sea.
  float facets=smoothstep(.13,.73,.42*high.r+.38*mid.g+.21*low.b);
  face*=.622+.501*facets+.114*foamTex.g;
  face+=vec3(.038,.063,.099)*smoothstep(.616,.84,.67*mid.g+.33*high.r)*(.31+.69*window);
  float glint=sat(dot(sun,reflected));
  float speckle=.46+.54*smoothstep(.32,.72,.57*comb.r+.43*high.g);
  float sharp=smoothstep(.24,.77,.53*small.r+.27*comb.b+.2*high.g);
  float spark=.245*pow(glint,88.)+(4.47+7.89*sharp)*pow(glint,1965.)*speckle;
  face+=lightTint*spark*aperture*sunlight*(.19+.91*grain)*(1.-.86*marine);

  // The narrowing edge drains into uneven channels. Keep much of the
  // dark lower face clear, with only scattered remnants of earlier breaks.
  float capNoise=.38*column.a+.32*lace.a+.30*foamTex.g;
  float crest=1.-smoothstep(.04,.51+1.15*capNoise+.52*state.z,lip);
  float ribbons=(1.-smoothstep(.0,1.48+2.97*lace.a,lip))
    *smoothstep(.4,.81,.41*column.g+.42*lace.g+.17*stream.r);
  float pores=smoothstep(.213,.743,.61*foamTex.r+.39*lace.r);
  float bubbles=smoothstep(.41,.94,.37*airLoad+.47*spray+.28*thread);
  float foam=crest*(.09+.48*pores+.52*airLoad);
  foam+=ribbons*(.091+.42*pores+.723*bubbles);
  foam+=rim*(.14*stream.r+.12*wavelets)*smoothstep(.47,.86,thread);
  foam+=.23*outside*(.25+.75*bubbles)*fringe;
  float residue=smoothstep(.641,.84,.55*column.g+.34*low.b+.11*mid.b);
  foam+=residue*(.08+.32*pores)*shallow;
  float leftover=smoothstep(.656,.811,.31*column.a+.42*foamTex.g+.27*low.b);
  float streak=smoothstep(.4,.96,.49*stream.r+.29*spray+.22*high.a);
  foam+=leftover*(.011+.061*pores+.067*streak);
  foam+=.118*smoothstep(.67,.87,.56*lace.r+.28*lace.g+.16*column.a)*bubbles;
  float openWater=smoothstep(9.,26.,abs(across));
  float peak=waterAt.y-film.z+.54*(lace.g-.5)+.36*(mid.g-.5);
  float cap=smoothstep(.86,1.81,peak)*openWater;
  float slope=smoothstep(-.3,.37,-N.x+.37*(grain-.5));
  float blowing=smoothstep(.164,.73,.48*stream.a+.52*foamTex.r);
  float patchy=smoothstep(.33,.766,airLoad+.127*grain);
  foam+=cap*(.14+.51*pores+.43*blowing)*(.21+.49*slope+.43*patchy);
  float over=smoothstep(-.48,1.43,peak);
  face*=1.+openWater*(.264*(over-.53)-.37*(slope-.5));
  face+=openWater*vec3(.026,.162,.116)*over*over*(.26+.74*thread);
  // The train crossing the trough has its own pitching face. Bubbles
  // disperse in the lee, behind the advancing line of broken water.
  float approach=incoming.x+.41*(lace.g-.5)+.43*(foamTex.a-.5);
  float crestLoad=smoothstep(.601,1.19,approach);
  float remnants=smoothstep(.61,.923,incoming.y)*smoothstep(.412,.778,.51*airLoad+.49*pores);
  float tint=smoothstep(.11,1.12,incoming.x);
  vec3 wallLight=mix(vec3(.005,.121,.137),vec3(.112,.467,.383),blowing);
  face=mix(face,wallLight,tint*(.34+.53*grain));
  foam+=crestLoad*(.214+.59*pores+.37*bubbles)+.43*remnants;
  float footprint=abs(fromFall+.32*drift)+.62*(column.a-.5)+.53*(foamTex.g-.5);
  float breakerLoad=smoothstep(.04,.91,state.z)*(1.-smoothstep(.16,.39,height));
  float impact=(1.-smoothstep(.87,3.87,footprint))*breakerLoad;
  float foamPulse=1.-smoothstep(.0,.751,abs(footprint-1.53-1.46*lace.g));
  float boil=(1.-smoothstep(.0,6.37,footprint))*breakerLoad;
  float head=smoothstep(.36,.71,.47*lace.r+.31*foamTex.g+.22*foamTex.r);
  foam+=impact*(.48+.64*pores+.26*spray)+.31*boil*head*(.41+foamPulse);
  face+=vec3(.025,.181,.162)*boil*(.213+1.09*airLoad+.53*head);

  // Trace the two rails at the station that actually cut this part of
  // the wake. Airborne sections carry no load and leave a clean gap.
  float outflow=dot(weight,breaker),turbulence=dot(weight,eddy);
  float froth=smoothstep(.16,.74,.28*airLoad+.28*wash.g+.44*wash.r);
  float wake=(.71*outflow+.72*turbulence)*froth;
  vec2 depthToBoard=abs(waterAt.y-vec2(board.y,pacer.y));
  vec2 immersed=(1.-smoothstep(vec2(.047),vec2(.399),depthToBoard))*vec2(1.,showGuide);
  vec2 ellipse=side*side*5.83+gap*gap*.792;
  vec2 hull=exp(-.863*ellipse)*immersed;
  // Contact water follows the pointed bow and the square tail.
  vec2 station=clamp((gap+1.415)/2.596,0.,1.);
  vec2 q=1.-station;
  vec2 width=.407*sqrt(1.-q*q*q)*(.974-.25*station*station*station*station*station)*railWidth;
  vec2 root=abs(side)-width-.031+(.47-wash.g)*.136+(.5-high.z)*.104;
  vec2 laceRim=1.-smoothstep(vec2(.011),vec2(.061)+.092*spray,abs(root));
  vec2 lengthwise=smoothstep(vec2(-1.374),vec2(-.991),gap)*(1.-smoothstep(vec2(.87),vec2(1.27),gap));
  vec2 loaded=immersed*hullLoad*lengthwise*(.58+.42*pressure);
  float swash=dot(laceRim,loaded)*(.102+.63*wash.r+.39*high.b);
  float shadow=dot(hull,vec2(1.,showGuide));
  // Light lost beneath the rider falls towards the real solar azimuth.
  vec2 shadowRay=sun.xz/max(sun.y,.32);
  float gapY=clamp(board.y-waterAt.y,-.18,2.03);
  vec2 anchor=vec2(waterAt.x-board.x,back)+ripple*.23;
  vec2 fromRider=anchor+(gapY+.96)*shadowRay;
  vec2 fromFoil=anchor+(gapY+.079)*shadowRay;
  float projected=exp(-dot(fromRider*vec2(6.12,1.94),fromRider));
  float silhouette=1.-smoothstep(.38,1.34+.34*abs(gapY),
                        dot(fromFoil*vec2(6.43,.67),fromFoil));
  float riderShadow=sat(.47*projected+.38*silhouette)*sunlight*(1.-marine)*(1.-shade);
  face*=1.-riderShadow*(1.-smoothstep(1.32,2.84,depthToBoard.x));
  face+=vec3(.025,.159,.173)*(outflow*.35+wake)*(.42+.62*wash.g);
  foam+=swash*(.66+.53*velocity)+wake*(.37+.64*wash.g+.43*wash.r);
  if(splash.w>0.&&abs(waterAt.z-entry.z)<8.){
    float age=entry.w;
    vec2 delta=vec2(across-splash.y,waterAt.z-entry.z);
    delta+=vec2(.22*age,.144*age*splash.x);
    float front=length(delta*vec2(1.,.443))+.273*(.48-foamTex.g)+.13*(.44-grain);
    float pulse=1.-smoothstep(.026,.37+.273*age,abs(front-.25-2.69*age));
    float boil=1.-smoothstep(.23,.92,front/(1.+age*3.21));
    foam+=(pulse*(.132+.361*wash.r)+boil*(.149+.627*froth+.41*spray))*
      splash.w*(1.-smoothstep(.29,1.21,age))*(1.-smoothstep(.62,2.37,abs(waterAt.y-entry.y)));
  }
  float airiness=sat(.54*airLoad+.32*grain+.14*spray);
  // The pressure ridge advances at a different phase from aerated water.
  // Integrate three ages of drifting froth with a quieter, broken tail.
  float distantCrest=smoothstep(21.,51.,dist)*(1.-smoothstep(96.,179.,dist));
  float surge=.5+.5*cos(.142*t-1.327*waterClock.x+.78*sin(.083*t+.541*waterClock.x));
  float trailAge=lip+.31*drift-.82*lace.g;
  float headFoam=1.-smoothstep(.0,1.369,abs(trailAge-.35));
  float backFoam=1.-smoothstep(.39,3.82,abs(trailAge-1.97-.48*stream.r));
  foam+=distantCrest*(.13+.93*surge)*(.74*headFoam+.39*backFoam*(.16+.84*foamTex.g));
  foam+=hollow*lift*smoothstep(.62,.89,airLoad*.44+.32*stream.b+.24*high.r)*.29;
  face*=.762+.291*facets+.062*wavelets;
  vec3 whitewater=mix(vec3(.157,.31,.371),vec3(1.36,1.47,1.55),smoothstep(.25,.81,airiness));
  whitewater*=mix(.53,1.1,sunlight)*(1.-.56*shade);
  whitewater+=vec3(.19,.285,.35)*crest*sunlight;
  float lowSun=gold*(1.-.52*air);
  if(lowSun+marine>.001){
    float lit=smoothstep(-.42,.76,dot(normal,sun))*(1.-.78*shade);
    float rimLight=.18+.82*lit;
    vec3 amber=vec3(1.11,.493,.247);
    vec3 warm=face*vec3(.734,.45,.695)+amber*(.005+.083*bright*bright)*rimLight;
    warm+=face.g*vec3(.128,.057,.086);
    warm+=above*(.059+.19*fresnel)*(.53+.47*lit);
    face=mix(face,warm,lowSun);
    vec3 steel=face*vec3(.718,.736,.826)+vec3(.021,.047,.083)*(.15+.63*fresnel);
    face=mix(face,steel,marine*.72);
    whitewater*=mix(vec3(1.),mix(vec3(.54,.41,.54),vec3(1.43,.74,.41),rimLight),lowSun);
    whitewater*=1.-.27*marine;
  }
  vec3 color=mix(face,whitewater,sat(foam*water));
  color*=1.-min(.87,1.04*shadow)*(1.-.56*swash);
  float release=(1.-smoothstep(.0,.531+2.86*lace.a,lip))*smoothstep(1.54,2.62,state.y);
  if(release>.001){
    vec3 jet=jetFilm(s,-.128*lip,-.117*lip,state.z,V).rgb;
    color=mix(color,sprayLight(jet,V,1.),release);
  }
  color=mix(color,horizon,1.-exp(-dist*.00165*(1.+.76*smoothstep(23.,142.,dist))));
  float joinSea=max(1.-smoothstep(.34,.835,state.w),smoothstep(52.,116.,abs(across)));
  joinSea=max(joinSea,smoothstep(43.,112.,back));
  joinSea*=1.-.61*crestLoad;
  if(joinSea>0.){
    vec3 distant=surfWater(vec2(waterAt.x,s),V,dist,vec3(0.,1.,0.),-.23);
    float aboveRoll=smoothstep(.184,.71,height)*wall*smoothstep(.41,.72,state.w);
    color=mix(color,distant,joinSea*(1.-aboveRoll)*(1.-sat(swash+wake)));
  }
  gl_FragColor=vec4(color,1.);
}`;function Wt(s,e,t=1){const o=s*.0091+e*.137-.68,a=s*.0172+e*.071-.593,n=.68*E(o)+.35*S(a+.79)+.18*E(s*.035-e*.17-1.64),i=D(-.74,.49,n),r=oe(e*.116+s*.00766+.103*S(o)+.048*S(a)+.083*S(e*.435+s*.019)+.039*E(s*.045-e*.71)+.072,1),f=D(.5,.97,t),l=f*(.108+.892*i),c=D(.026,.519,r)*(1-D(.798,.992,r)),h=c*l,u=l*D(.508,.809,r)*(1-D(.898,.998,r)),d=l*D(.695,.825,r)*(1-D(.894,.998,r)),p=f*(1-i)*(.56+.44*c),m=B(-2.67-2.62*h-.57*S(.67*e+.052*s)-.13*d,-5.57+.29*S(s*.032-.68*e),p),g=8.31-.59*h+.32*E(s*.117+1.64*e)-1.29*p,x=1.98+.45*S(.048*s+.73*e),v=3.51-g-x,w=.5*(m+v+Math.hypot(m-v,.23)),b=1.54+2.47*h+1.88*u,y=.18*S(.253*s-2.34*e)+.063*E(.551*s+2.93*e)+.19*S(.128*s+e*1.09),k=(2.27+2.13*h+.52*S(.034*s+e*.86)+.37*S(s*.111+1.33*e)+.82*p)*(1-d*.17),z=t*(.172+y)-(1-t)*.79,M=3.32*D(.026,.337,l)*D(.32,.91,t),C=t===0?0:.5*(k*t+M+Math.hypot(k*t-M,.21*t));return{front:w,width:g,shift:x,radius:C,span:b,phase:r,tide:z,curl:h,fall:u,crash:d}}function Z0(s,e,t){const o=D(.28,1.58,t),a=e*.854+s*.0253+.91*S(s*.013+e*.218),n=.5+.5*S(a);return B(-1.26+.71*o,.81+2.24*o,n)+.39*S(.73*e+s*.054)}function Oo(s,e){const{front:t,width:o,shift:a,radius:n,tide:i}=s,r=Math.asin(V((e-t-a)/Math.hypot(o,a),-.99,.925))+Math.atan2(a,o),f=V(r,0,1.478),l=i+(1-E(f))*n,c=Math.atan2(n*S(f),o*E(f)+a*S(f));return{y:l,bank:c}}function Go(s,e,t,o){if(!s.surf)return s;const a=s.air?D(.1,.83,s.surf):D(.065,.68,s.surf),n=Wt(s.s,e,s.surf),{y:i,bank:r}=Oo(n,t),f=o?.steer?V(o.steer/G(7.5,o.speed),-.24,.24):0,l=(s.yaw||0)-.87*a*f,c=.776*E(l),h=-.776*S(l)-c*(s.dx||0),u=Oo(Wt(s.s+c,e,s.surf),t+h).y,d=Oo(Wt(s.s-c,e,s.surf),t-h).y,p=(u-d)/1.552,m=V(r,-.22,.746),g=-s.s,x=.055*S(g*1.25+e*2.75+i*.93)+.009*S(4.4*g+e*4.45-t*2.35),v=(.12*S(.64*t+g*.27+e*2.16)+.066*E(.91*g-.39*t+e*1.9))*D(1,13,Math.abs(t)),w=i+.37*V(.5*(u+d)-i,-.089,.089)+(.31-.2*Math.tan(m))*x+v-.049;let b=B(s.y,w-t*m,a);if(!s.air&&s.surf<.82){const y=s.y-1.86*s.surf*s.surf,k=s.width*(1-D(.045,.88,s.surf)),z=w-t*m,M=G(0,1-Math.abs(y-z)/.126),C=B(z,G(y,z)+.0315*M*M,D(-.16,.54,k-Math.abs(t)));b=B(C,b,D(.68,.82,s.surf))}return{...s,y:b,dy:B(s.dy??0,p,a),yaw:l,pitch:B(s.pitch??0,Math.atan(p)*.977,a),bank:B(s.bank??0,m,a),spray:n.crash,barrel:n.curl}}function Vr(s,e,t){if(t<.43)return 1;const o=.073,a=s.s,n=s.lane,i=o*s.speed,r=o*(s.steer||0),f=Oo(Wt(a-i,e-o,t),n-r).y,l=Oo(Wt(a,e,t),n).y,c=Oo(Wt(a+i,e+o,t),n+r).y,h=(f+c-2*l)/(o*o);return 1+.48*Math.tanh(h*.081)}const Ka=Sc+Mc+`
uniform sampler2D trainTex;
uniform vec3 waterPhase;
uniform vec4 waterClock;
struct Cross{
  float x;float z;float front;float radius;
  float width;float shift;float span;float tide;
  float surf;float crash;float curl;float prior;
  vec3 packet;
};
Cross readRow(int i){
  vec4 a=texelFetch(trainTex,ivec2(0,i),0);
  vec4 b=texelFetch(trainTex,ivec2(1,i),0);
  vec4 c=texelFetch(trainTex,ivec2(2,i),0);
  // A long oblique set runs into a shorter one. The first lifts
  // the face, the second tears the rim into plunging and spilling
  // sections. They pass a stationary observer at different rates.
  float z=a.y+waterPhase.x,t=waterClock.x;
  float longSet=sin(.134*z+1.126*t+.68*sin(.079*z-.531*t));
  float crossSet=sin(.293*z+1.716*t+.92*sin(.094*z+.691*t));
  float shortSet=.67*sin(.793*z-1.967*t)+.33*sin(1.323*z+2.217*t);
  float full=smoothstep(.52,.99,c.x);
  // Once the jet separates it travels under gravity instead of
  // continuing around the ellipse and closing it into a full pipe.
  float nose=.139*longSet+.121*crossSet+.071*shortSet;
  float steep=smoothstep(1.54,2.49,b.z);
  float span=plungingAngle(b.z)+full*((1.-steep)*(.136+.37*nose)+steep*nose);
  float prior=plungingAngle(c.w);
  return Cross(a.x,a.y,a.z,a.w,b.x,b.y,span,b.w,c.x,c.y,c.z,prior,
               vec3(longSet,crossSet,shortSet)*full);
}
vec2 arc(Cross r,float phi){
  vec2 p=vec2(r.front+r.width*sin(phi)+r.shift*(1.-cos(phi)),r.tide+r.radius*(1.-cos(phi)));
  if(phi>1.48){
    // Leave the entire support chord intact. Pressure rises behind a
    // breaking section, pushing the shoulder up while its edge drops.
    float upper=smoothstep(1.48,2.51,phi);
    float rake=smoothstep(2.37,3.71,phi);
    float jaw=smoothstep(3.09,4.51,phi);
    float lift=.68*r.packet.x+.49*r.packet.y+.27*r.packet.z;
    float swell=.19+.51*r.packet.y-.28*r.packet.x+.24*r.packet.z;
    float down=jaw*(.337+.41*r.crash+.36*r.packet.x);
    p.y+=upper*(.273+lift*(.61+.17*rake))-down;
    p.x-=upper*(1.-rake)*swell;
    p.x+=jaw*(.48+.96*r.crash+.431*r.packet.y);
  }
  return p;
}
float wobble(float z,float x,float y){
  float now=waterClock.x;
  return .084*sin(z*1.25+now*2.75+y*.93)+.041*sin(4.4*z+now*4.45-x*2.35)
    +.021*cos(7.09*z-y*4.+now*7.6);
}
// Thickness of the outside skin as it rounds the crest. Both geometry
// and refraction use the same changing thickness, measured in metres.
float waterSkin(Cross r,float v){
  float z=r.z+waterPhase.x,t=waterClock.x;
  float mass=.764+.396*r.curl+.179*r.packet.x-.123*r.packet.z;
  mass+=.186*sin(.927*z+t*2.06)+.13*sin(2.04*z-3.7*t+sin(z*.6));
  return mass*r.surf*(.41+.72*v)*smoothstep(0.,.157,v);
}
${Y0}
vec3 shape(Cross r,float u){
  float t=r.z+waterPhase.x,now=waterClock.x;
  float phi=clamp(u,0.,1.)*r.span;
  vec2 p=arc(r,phi);
  float lip=0.;
  if(u<0.){
    p.x+=u;
    if(u<-.29&&max(r.span,r.prior)>2.94&&u> -24.){
      // The trough buckles at impact. Its reflected wave propagates
      // back towards the board independently of the falling sheet.
      Throw c=bulkRelease(r);
      float across=r.x+p.x-landX(c);
      float plume=smoothstep(.29,2.9,-u)*(1.-smoothstep(16.,24.,-u))*c.splash;
      float wave=.59*sin(t*.497-now*1.96)+.37*r.packet.z;
      float d=across+.37*wave;
      float weight=1./(1.+.44*d*d);
      float impact=.77+.298*wave+.197*sin(2.71*d+1.163*t-5.11*now);
      float rebound=sin(3.82*d+4.45*now+.61*sin(.81*t));
      p.y+=plume*(impact*weight+.217*rebound/(1.+.329*abs(d)));
      p.x+=plume*weight*(.217+.33*wave);
    }
  }else if(u>1.){
    float v=clamp((u-1.)*2.,0.,1.);
    float feather=1.-smoothstep(1.97,3.19,r.span);
    float ridge=min(2.61,r.span-.013)-.367*feather;
    float a=mix(r.span,ridge,v);
    phi=a;
    vec2 base=arc(r,a);
    vec2 norm=normalize(vec2(sin(a)*max(.1,r.radius),-cos(a)*r.width-r.shift*sin(a)));
    vec2 rim=norm*waterSkin(r,v);
    // Round the back of unbroken crests instead of terminating them at
    // a continuous, straight ridge above the individual foam plumes.
    p=base+rim;
    p.y-=feather*.247*v;
    if(u>1.5){
      float x=(u-1.5)*2.;
      p.x+=x;
      p.y=mix(p.y,r.tide,1.-exp(-.048*x-.0058*x*x));
    }
  }
  lip=smoothstep(.57,.999,u)*(1.-smoothstep(1.02,1.42,u));
  lip*=smoothstep(1.12,1.72,phi);
  // A short wind chop roughens the face. At its tip the strain of the
  // pitching water stretches the chop into a less repetitive torn lip.
  float ripplePhase=sin(t*.421+.55*p.y-now*.97)+.65*sin(.76*p.x+.659*t+now*.65);
  float swept=smoothstep(2.95,5.47,abs(p.x)+.32*max(.0,p.y-r.tide));
  float irregular=wobble(t+(.19*lip+.21*swept)*ripplePhase,p.x,p.y);
  float chop=(.12*sin(.64*p.x+t*.27+now*2.16)+.066*cos(.91*t-.39*p.x+now*1.9))
    *smoothstep(1.,13.,abs(p.x));
  float tip=smoothstep(.83,1.,u)*(1.-smoothstep(1.03,1.21,u))*smoothstep(1.21,1.84,phi);
  p.y+=irregular*(.31+.53*lip+.86*tip)+chop+.169*lip*sin(.692*t+now*3.33+sin(t*.417));
  p.x+=irregular*(.2+lip*.81+tip*.71)+lip*(.25*sin(t*.48+now*2.1)+.072*sin(t*2.52+now*3.07));
  // Side swells roll across the trough independently of the main tube.
  // Submerge the end of the strip before reaching the open-ocean grid.
  if(abs(p.x)>7.){
    float deep=.216*sin(.262*p.x+.117*t+1.71*now)+.157*cos(.174*p.x-.211*t+1.56*now);
    p.y+=smoothstep(7.,24.,abs(p.x))*deep;
    float water=smoothstep(9.,22.,abs(p.x))*smoothstep(.42,.92,r.surf);
    if(water>0.){
      // Fade the short train before it falls below the local mesh pitch.
      float pitch=.56+max(.0,abs(p.x)-8.)*.099;
      float ridge=crossSwell(vec2(p.x+r.x,t),now,pitch).x;
      p.y+=water*ridge;
    }
  }
  p.y-=smoothstep(64.,222.,abs(p.x))*2.53;
  p.y-=1.08*(1.-smoothstep(.083,.487,r.surf));
  // The roof pitches as the pressure changes along a set. Keep these
  // irregular, travelling hollows clear of the supporting board surface.
  float roll=smoothstep(1.416,2.68,phi)*(1.-smoothstep(1.5,7.4,u));
  if(roll>0.){
    float bulge=sin(.316*t+1.082*now+.71*sin(.643*t-.521*now)+.37*p.y);
    float rake=.48*sin(.978*t-.873*now-.43*p.x)+.31*sin(1.76*t+.92*now+.74*p.x);
    float squeeze=smoothstep(2.32,3.68,phi);
    p.y+=roll*(.421*bulge+.227*rake-.286*squeeze);
    p.x+=roll*(.242*bulge-.361*rake-.191*bulge*squeeze);
  }
  if(lip>0.){
    float roil=(.181*sin(.637*t-2.29*now)+.163*sin(1.261*t+1.73*now)
      +.081*sin(3.764*t-1.949*now))*(1.-r.curl)*lip;
    p.y+=roil;
    p.x-=.67*roil;
  }
  return vec3(p.x+r.x,p.y,r.z);
}`,K0=Ka+`
varying vec3 waterAt;
varying vec3 normalOf;
varying vec4 state;
varying vec4 wave;
varying vec4 film;
varying vec3 tangentOf;
varying vec3 arcBasis;
varying vec4 section;
// A wind sea intersects the swell at an angle. Incoming breakers
// build only on the open side, and decay into the offshore spectrum.
// Keep the original material coordinate as the crest leans forward.
// Differentiate the displacement along its carrier for both tangents.
varying vec2 incoming;
void incomingSea(Cross r,inout vec3 p,inout vec3 dx,inout vec3 dz){
  incoming=vec2(0.);
  if(position.x>=0.)return;
  float across=r.x-p.x;
  float amount=smoothstep(11.7,21.,across)*(1.-smoothstep(67.,117.,across))*
               smoothstep(.51,.89,r.surf);
  if(amount<=0.)return;
  vec2 at=vec2(p.x,p.z+waterPhase.x);
  float t=waterClock.x;
  float run=dot(at,vec2(.048,-.067))+.379*t;
  float angle=dot(at,vec2(.048,.059))+.26*t;
  float brush=dot(at,vec2(.157,.094))-.824*t;
  vec2 k=vec2(.135,-.108);
  float theta=dot(at,k)+1.294*t+.89*sin(angle)+.32*sin(brush);
  float power=.49+.247*cos(run-.237)+.159*sin(dot(at,vec2(.028,.203))-.639*t)+.131*cos(2.*run);
  float energy=smoothstep(.213,.816,power);
  float A=(.464+1.573*energy)*amount;
  float y=cos(theta),x=sin(theta);
  float ridge=.5+.5*y;
  float fourth=ridge*ridge*ridge*ridge;
  float shape=fourth*ridge;
  vec2 direction=normalize(k);
  float tilt=1.+.902*energy;
  vec2 shift=-direction*x*tilt;
  p+=A*vec3(shift.x,.273*y+shape-.161,shift.y);
  vec3 slope=A*vec3(-direction.x*y*tilt,-x*(.273+2.5*fourth),-direction.y*y*tilt);
  k+=.89*vec2(.048,.059)*cos(angle)+.32*vec2(.157,.094)*cos(brush);
  dx+=slope*dot(k,dx.xz);
  dz+=slope*dot(k,dz.xz);
  incoming=amount*vec2(shape*(.36+energy),energy*(.5+.5*cos(theta-.917)));
}
// Approximate arc length of the elliptical rolling section, in metres.
// The crest is a material edge. Map the back separately, returning
// towards the shoulder before continuing along the flat outer water.
float alongArc(Cross r,float a){
  return .5*(r.width+r.radius)*a+.25*(r.width-r.radius)*sin(2.*a)
       +.25*r.shift*(1.-cos(2.*a));
}
void main(){
  int i=int(position.y);
  Cross r=readRow(i);
  float u=position.x;
  vec3 p=shape(r,u);
  vec3 x=shape(r,u+.002)-shape(r,u-.002);
  vec3 z=shape(readRow(i+1),u)-shape(readRow(i-1),u);
  float along=p.z+waterPhase.y;
  incomingSea(r,p,x,z);
  normalOf=normalize(cross(x,z));
  tangentOf=normalize(x);
  arcBasis=vec3(r.front,r.width,r.shift);
  float top=alongArc(r,r.span);
  float edge=min(2.61,r.span-.013)-.367*(1.-smoothstep(1.97,3.19,r.span));
  float sheet=u<0.?u:alongArc(r,min(u,1.)*r.span);
  if(u>1.)sheet=top+(u-1.)*2.+
    (top-alongArc(r,edge))*min(1.,(u-1.)*2.);
  film=vec4(sheet,top,r.tide,r.radius*(1.-cos(min(r.span,3.141593))));
  // Underneath the rolled skin the open body joins the deep ocean.
  float phi=clamp(u,0.,1.)*r.span;
  float v=clamp((r.span-phi)/max(.01,r.span-edge),0.,1.);
  float below=max(.0,edge-phi);
  float bulk=1.79*below*below*(.81+.042*r.radius);
  section=vec4(sin(phi),-cos(phi),.056+waterSkin(r,v)+bulk,r.packet.y);
  waterAt=p;
  Throw releaseAt=bulkRelease(r);
  state=vec4(u,r.span,releaseAt.splash,r.surf);
  wave=vec4(landX(releaseAt),r.radius,r.x,along);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,ao=128,Vo=896+ao,un=384,Lr=576,X0=47,$0=s=>s<-64?-43.52+(s+64)*1.36:s<0?s*.68:s<un?s*.17:s<Lr?65.28+(s-un)*.34:130.56+(s-Lr)*.68;class e2{constructor(e,t,o){const a=this.profile=new Float32Array(Vo*12),n=new At(a,3,Vo,Vt,Fn);n.needsUpdate=!0,this.contacts=new kc,this.U={...t,...this.contacts.uniforms,trainTex:{value:n},pixels:{value:1024},velocity:{value:0},currentLane:{value:new Fe},hullLoad:{value:new Fe},board:{value:new be},pacer:{value:new be},showGuide:{value:0},entry:{value:new Ho},splash:{value:new Ho(0,0,0,0)},firstZ:{value:0},boardSpeed:{value:new Fe},lean:{value:new Fe},pressure:{value:new Fe},railWidth:{value:new Fe},crab:{value:new Fe}};const i=[];for(let v=52;v>0;v--)i.push(-.17*v-118*(v/52)**3-129*(v/52)**9);for(let v=0;v<=79;v++)i.push(v/79);for(let v=1;v<=26;v++)i.push(1+v/52);for(let v=1;v<=38;v++)i.push(1.5+.18*v+124*(v/38)**3);const r=i.length;this.stride=6*(r-1);const f=new Ce,l=new Float32Array((Vo-2)*r*3),c=new Uint32Array((Vo-3)*(r-1)*6);let h=0,u=0;for(let v=1;v<Vo-1;v++)for(let w=0;w<r;w++)l[h*3]=i[w],l[h*3+1]=v,w&&v>1&&(c[u++]=h-r-1,c[u++]=h-r,c[u++]=h-1,c[u++]=h-1,c[u++]=h-r,c[u++]=h),h++;f.setIndex(new xe(c,1)),f.setAttribute("position",new xe(l,3)),this.face=new Me(f,new Ie({vertexShader:K0,fragmentShader:o+_0,uniforms:this.U,defines:{BREAK_START:ao},side:he})),this.face.frustumCulled=!1;const d=new Ce,p=160,m=311*p,g=new Float32Array(3*m),x=new Float32Array(4*m);for(let v=0;v<m;v++){const w=Y(v/p)+4;g[v*3+1]=ao+(w<un/2?2*w:w+un/2);for(let b=0;b<4;b++)x[4*v+b]=oe(S(v%p*3.248513+b*37.47)*7283.821,1)}d.setAttribute("position",new xe(g,3)),d.setAttribute("seed",new xe(x,4)),this.spray=new Es(d,new Ie({uniforms:this.U,vertexShader:Ka+H0,fragmentShader:J0,transparent:!0,depthWrite:!1})),this.spray.frustumCulled=!1,this.spray.renderOrder=4,this.spray.userData.economy=204*p,this.rails=O0(Ka,this.U,ao),this.fall=q0(Ka,this.U,ao),e.add(this.face,this.fall,this.spray,this.rails),this.face.visible=this.spray.visible=this.rails.visible=this.fall.visible=!1}update(e,t,o,a,n,i){const r=i.r,f=o.sample(t+326,!1),l=r.surf>0||f.surf>0||o.sample(t-27,!1).surf>0;if(this.face.visible=this.spray.visible=this.fall.visible=l,this.rails.visible=l&&r.surf>.43&&i.speed>.5,!l)return;this.spray.geometry.setDrawRange(0,e.userData.low?this.spray.userData.economy:1/0),this.fall.geometry.setDrawRange(0,e.userData.low?this.fall.userData.economy:1/0);const c=(Y(t/.68)-X0)*.68,h=this.profile,u=e.userData.surfDolly>0;for(let M=u?0:ao;M<Vo;M++){const C=c+$0(M-ao),T=o.sample(C,!1),A=D(56,149,t-C),P=T.surf*(1-A),R=Wt(C,n,P),N=D(33,77,C-t),j=G(D(8,23,t-C),N);let I=j<1&&P>.47?Wt(C,n-.79,P).span:R.span;if(j>0){const q=.5+.5*E(.142*C+1.327*n+.78*S(.083*C-.541*n)),Q=1.205+.134*S(.497*C+n*1.56)+.104*S(.337*C-n*1.21)+N*(.193+.439*R.curl+.437*q);R.front+=N*(1.28*q+.89*S(.079*C-.62*n)),R.tide+=N*P*(.693*q-.219),R.radius*=1+N*(.092+.151*q),R.span=B(R.span,Q,j),I=B(I,Q,j),R.radius*=1-(.382+.21*R.crash)*j,R.curl*=1-.91*j,R.crash=B(R.crash,.29+.228*S(.44*C+1.83*n)+.33*N*q,j)}const O=M*12;h[O]=T.x,h[O+1]=a-C,h[O+2]=R.front,h[O+3]=R.radius,h[O+4]=R.width,h[O+5]=R.shift,h[O+6]=R.span,h[O+7]=R.tide-A*1.61,h[O+8]=P,h[O+9]=R.crash,h[O+10]=R.curl,h[O+11]=I}this.U.trainTex.value.needsUpdate=!0,this.U.pixels.value=V((e.userData.pixels||1180)*.93,430,2260),this.U.velocity.value=D(.1,9,i.speed);for(let M=0;M<2;M++){const C=this.contacts.last[M],T=M?i.guide:i;C&&Math.abs(T.lane-C.offset)>.3+.14*Math.abs(4*T.s-C.at)&&(this.contacts.last[M]=null)}this.contacts.update(i);const d=Go(r,n,i.lane,i),p=i.guide,m=Go(o.sample(p.s),n,p.lane,p);this.U.board.value.set(r.x+i.lane,d.y+d.bank*i.lane+(i.flying||0),a-t),this.U.pacer.value.set(m.x+p.lane,m.y+m.bank*p.lane,a-p.s);const g=i.splash;if(g){const M=i.time-g.time,C=Go(o.sample(g.s),n-M,g.lane);this.U.entry.value.set(C.x+g.lane,C.y+g.lane*C.bank,a-g.s,M),this.U.splash.value.set(g.speed,g.lane,C.bank,g.load)}else this.U.splash.value.w=0;const x=this.rails.userData.count,v=i.companion===!1||m.surf<.1,w=this.rails.userData.fans;w.geometry.setDrawRange(0,w.userData.stride*(g?3:v?1:2));const b=v?x.rider:x.two;this.rails.geometry.setDrawRange(0,g?x.num:e.userData.low&&v?3050:b),this.U.firstZ.value=a-c,this.U.currentLane.value.set(i.lane,p.lane),this.U.hullLoad.value.set(1-D(.015,.22,i.flying||0),1-D(.015,.22,p.flying||0)),this.U.boardSpeed.value.set(i.speed,p.speed);const y=.043*r.surf*S(n*2.5);this.U.lean.value.set(i.lean+y-.043*i.steer,p.lean+y),this.U.pressure.value.set(Vr(i,n,r.surf),v?1:Vr(p,n,m.surf)),this.U.railWidth.value.set(E(d.bank+i.lean+y),E(m.bank+p.lean+y)),this.U.crab.value.set(S(d.yaw)-S(r.yaw),0),this.U.showGuide.value=i.companion===!1?0:m.surf;const k=this.stride,z=u?0:ao*k;this.face.geometry.setDrawRange(z,Math.min(this.face.geometry.index.count,t2(e)*k)-z)}}function t2(s){return s.userData.low?736+ao:Vo-3}function o2(s,e=0){if(e)return[+(e===1),+(e===2)];const t=S(s*792e-6-2.2)+.26*S(s*.0013+1.2),o=S(s*76e-5-3.11)+.33*S(s*.00179+.16),a=D(.32,.96,t),n=D(.25,1.04,o)*(1-a);return[a,n]}function s2(s,e,t,o){const[a,n]=t.alpine||t.extreme?[0,0]:o2(t.s,e),i=o<=0||Math.abs(s.atStation-t.s)>60||s.atStation===void 0||t.alpine||t.extreme;s.atStation=t.s,s.gold.value=i?a:V(Ne(s.gold.value,a,2.43,o)),s.marine.value=i?n:V(Ne(s.marine.value,n,2.43,o))}function a2(s){return Number.isFinite(s.p)?D(16110,17392,s.p)*(1-D(23890,25206,s.p)):s.air||0}async function n2(){const s=new Vs,e=await Promise.all(["midday","haze","dusk","overcast"].map(async i=>{const r=await s.loadAsync(vt("art/sky-"+i+".jpg"));return r.colorSpace=sr,r.wrapS=_e,r.magFilter=lt,r.minFilter=To,r})),[t,o,a,n]=e.map(i=>({value:i}));return{middayMap:t,veilMap:o,duskMap:a,greyMap:n}}const ir=`
uniform sampler2D middayMap,veilMap,duskMap,greyMap;
uniform vec2 windEast;
vec3 radiance(sampler2D field,vec2 coord,float lod){
  vec3 encoded=textureLod(field,coord,lod).rgb;
  return (exp2(9.*encoded)-1.)*.03125;
}
vec3 cloudCeiling(vec3 ray,float lod){
  // Pin the brightest feature at the sun position even when the terrain
  // needs a lower light angle. Near the horizon the wind shift approaches 0.
  vec3 d=normalize(ray);
  float h=sat(d.y);
  float incidence=sat(dot(d,sun));
  vec2 w=d.xz+windEast*h*(1.-smoothstep(.86,.997,incidence));
  float lengthXZ=max(.00008,length(w));
  float k=length(sun.xz)/max(.025,sun.y);
  float u=.5+.159154943*atan(w.y*sun.x-w.x*sun.z,.000001+dot(w,sun.xz));
  float up=.636619772*atan(h,lengthXZ);
  float v=.636619772*atan(h*clamp(k*1.105,.78,1.64),lengthXZ);
  vec3 sunny=radiance(middayMap,vec2(u,v),lod);
  vec3 cirrus=radiance(veilMap,vec2(u,.636619772*atan(h*clamp(.776*k,.64,1.51),lengthXZ)),lod);
  // Rayleigh blue in the upper hemisphere, with low-angle aerosol haze.
  float grazing=exp(-6.4*h);
  float aerosol=.11+.087*alps+.118*grazing;
  vec3 blue=vec3(.042,.183,.421);
  vec3 milk=vec3(.61,.753,1.);
  vec3 daylight=mix(blue,milk,grazing);
  vec3 field=mix(sunny*vec3(.88,1.19,1.23),cirrus*vec3(.73,1.12,1.39),aerosol);
  float diffuseLevel=dot(field,vec3(.2126,.7152,.0722));
  float scattering=1.-smoothstep(.23,1.,diffuseLevel);
  field=mix(field,daylight,(.13+.096*alps)*scattering);
  field*=vec3(1.16,1.265,1.18);
  // Correct for the long blue air column in the captured panoramas.
  // Increase separation only in clear sky, preserving white cloud radiance.
  float clear=smoothstep(.048,.308,h)*smoothstep(.18,.52,(field.b-field.r)/(.027+field.b));
  field*=mix(vec3(1.),vec3(.505,.856,1.05),clear*(.61+.39*alps));
  field*=1.+.15*smoothstep(.57,2.3,diffuseLevel);
  if(evening>.018){
    float row=.636619772*atan(h*clamp(k*.1759,.35,2.78),lengthXZ);
    vec3 sunset=radiance(duskMap,vec2(u,row),lod);
    vec3 warm=vec3(.743,.374,.193)*(.94+.28*air);
    vec3 shade=vec3(.242,.228,.316);
    sunset*=mix(warm,shade,smoothstep(.07,.56,h)*.67+.33*(1.-incidence));
    // Preserve the hue of bright clouds just above the sunset. Constrain
    // the isolated green edge left by clipping in the warm source sky.
    float excess=max(0.,sunset.g-dot(sunset.rb,vec2(.55,.45)));
    sunset+=vec3(.82,-.82,.37)*excess;
    float green=max(0.,sunset.g-max(sunset.b,sunset.r));
    sunset+=vec3(.86,-.812,.41)*green;
    field=mix(field,sunset,smoothstep(.07,.949,evening));
  }
  if(marine+storm>.002){
    vec3 cover=radiance(greyMap,vec2(u,up),lod);
    cover*=mix(vec3(.354,.386,.422),vec3(.167,.202,.253),storm);
    field=mix(field,cover,mix(.89,.966,storm)*max(marine,storm));
  }
  float line=exp(-23.*h);
  vec3 low=mix(milk,mix(vec3(.56,.347,.262),vec3(1.4,.774,.389),pow(incidence,10.)),evening);
  low=mix(low,vec3(.51,.64,.759),marine);
  low=mix(low,vec3(.205,.236,.292),storm);
  return mix(field,low,.77*line);
}
`,rr=`
varying vec2 vUv;
const vec3 cie=vec3(.2126,.7152,.0722);
float lum(vec3 c){return dot(c,cie);}
`,Tc=`
uniform vec3 roof,tangent;
vec3 portalLight(vec3 color,vec3 delta,float clearPath){
  if(roof.x<.001)return color;
  float side=-dot(delta.xz,vec2(-tangent.z,tangent.x));
  float along=dot(delta,normalize(tangent));
  float spill=smoothstep(5.14,8.02,side);
  spill*=1.-roof.y;
  float forward=smoothstep(roof.z+2.,roof.z+13.,along)*smoothstep(.01,3.,roof.z);
  float seen=max(spill,forward);
  float far=smoothstep(2.52,9.12,length(delta));
  float doorway=far*seen*roof.x*max(0.,clearPath);
  color*=1.+doorway*mix(4.68,4.84,roof.y);
  color+=vec3(.102,.113,.145)*doorway;
  float racer=(1.-smoothstep(.61,1.42,length(delta)))*roof.x;
  vec3 bounced=mix(vec3(.786,.812,.81),vec3(.432,.341,.269),roof.y);
  color*=mix(vec3(1.),bounced,racer);
  return color;
}`,i2=rr+Tc+`
uniform vec2 offsetPx;
uniform sampler2D sceneTex,cloudsTex,zbuf;
uniform vec2 clipRange,lens;
uniform mat3 viewToWorld;
vec4 collect(vec2 uv){
  vec4 fog=texture2D(cloudsTex,uv);
  float z=texture2D(zbuf,uv).r;
  float depth=clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));
  vec4 hit=texture2D(sceneTex,uv);
  vec3 c=hit.rgb;
  if(depth>11.)c=c*(1.-fog.a)+fog.rgb;
  c=max(c,vec3(0.));
  vec3 delta=viewToWorld*vec3((uv*2.-1.)*lens,-1.)*depth;
  vec3 halo=portalLight(c,delta,hit.a);
  float y=lum(c);
  // Soft saturation prevents one glint from changing the exposure.
  return vec4(halo/(1.+.046*y),clamp(log2(y+.003),-7.,4.));
}
void main(){
  vec2 d=offsetPx;
  gl_FragColor=.25*(collect(vUv+d)+collect(vUv-d)+collect(vUv+vec2(d.x,-d.y))+collect(vUv-vec2(d.x,-d.y)));
}`,r2=rr+`
uniform sampler2D stream;
uniform vec2 offsetPx;
void main(){
  vec2 d=offsetPx;
  vec4 c=texture2D(stream,vUv)*.16;
  c+=.147*(texture2D(stream,vUv+d)+texture2D(stream,vUv-d)
    +texture2D(stream,vUv+d*vec2(1.,-1.))+texture2D(stream,vUv+d*vec2(-1.,1.)));
  c+=.063*(texture2D(stream,vUv+vec2(1.84*d.x,0.))+texture2D(stream,vUv-vec2(1.84*d.x,0.))
    +texture2D(stream,vUv+vec2(0.,1.84*d.y))+texture2D(stream,vUv-vec2(0.,1.84*d.y)));
  gl_FragColor=c;
}`,c2=rr+`
uniform sampler2D wideField,previous;
uniform float elapsed,alps,frost,storm,air,marine,evening;
void main(){
  float y=0.,w=0.,lights=0.;
  for(int i=0;i<7;i++)for(int j=0;j<5;j++){
    vec2 h=vec2((float(i)+.5)/7.,(float(j)+.5)/5.);
    vec2 p=(h-vec2(.5,.465))*vec2(1.86,1.57);
    float weight=1./(.43+dot(p,p));
    vec4 tap=texture2D(wideField,h);
    y+=tap.a*weight;
    w+=weight;
    lights+=max(0.,lum(tap.rgb))*weight;
  }
  y/=w;
  lights/=w;
  // Calibrate the target for white snow and for backlight. A bright
  // sky is allowed to exceed diffuse white, even through a tunnel mouth.
  float snow=alps*frost;
  float target=mix(-2.35,-1.33,snow)-.59*storm-.3*evening+.24*air;
  float e=target-y;
  float ev=clamp(e*mix(.275,.46,smoothstep(.8,3.6,e)),-.485,1.72);
  ev-=.084*smoothstep(.72,2.4,lights);
  float was=texture2D(previous,vec2(.5)).r;
  float k=elapsed<=0.?1.:1.-exp(-elapsed*(ev<was?6.8:2.14));
  gl_FragColor=vec4(mix(was,ev,k),y,lights,1.);
}`;function l2(s,e,t){const o=e-s;return t&&o>0&&o<.25?o:0}class f2{constructor(e,t,o){this.active=o===Pn;const a=(c=1,h=1)=>new Qo(c,h,{depthBuffer:!1,type:o,minFilter:lt,magFilter:lt});this.layers=[a(),a(),a()],this.state=[a(),a()],this.U=e.U;const[n,i,r]=this.layers,f=c=>({value:c}),l={wideField:f(r.texture),midField:f(i.texture),nearField:f(n.texture),exposure:f(null),meterOn:f(0),previous:f(null),elapsed:f(0),offsetPx:f(new Fe),stream:f(null)};Object.assign(this.U,l),this.reduce=t(i2),this.gather=t(r2),this.sample=t(c2)}resize(e,t,o){this.previousTime=void 0,this.enabled=this.active&&o!==0,this.U.meterOn.value=+this.enabled;for(let a=0;a<this.layers.length;a++){const n=(o===1?6:4)*4**a;this.layers[a].setSize(Math.max(1,Math.ceil(e/n)),Math.max(1,Math.ceil(t/n)))}}run(e,t,o,a){if(!this.enabled)return;const{U:n,layers:i,state:r}=this,[f,l]=r;n.elapsed.value=l2(this.previousTime,a,o===this.view),this.previousTime=a,this.view=o;for(let c=0;c<i.length;c++){const h=i[c],u=c===0?.247:.286;n.offsetPx.value.set(u/h.width,u/h.height),c>0&&(n.stream.value=i[c-1].texture),e.setRenderTarget(h),e.render(c===0?this.reduce:this.gather,t)}n.previous.value=f.texture,e.setRenderTarget(l),e.render(this.sample,t),n.exposure.value=l.texture,r.reverse()}}const h2=Tc+`
uniform float meterOn;
uniform sampler2D exposure,wideField,midField,nearField;
// A smooth camera shoulder. The colour channels approach a shared white
// as exposure increases and retain their relative hue in the midtones.
vec3 film(vec3 c){
  const vec3 Y=vec3(.2126,.7152,.0722);
  c=max(c,vec3(0.));
  float y=dot(c,Y);
  float amount=.075+.126*smoothstep(.82,4.9,y);
  vec3 filmLight=mix(c,vec3(y),amount);
  vec3 s=pow(filmLight,vec3(1.246));
  s=pow(s/(s+.241),vec3(.702));
  float grey=dot(s,Y);
  vec3 result=mix(vec3(grey),s,1.045-.135*smoothstep(.59,.99,grey));
  result*=1.046;
  return clamp(.007+.989*result,0.,1.);
}
// Approximate in-lens scattering with three point-spread scales, allowing
// broad highlight shoulders while retaining local texture at smaller scales.
vec3 expose(vec3 c,vec2 uv){
  if(meterOn<.5)return c;
  float ev=texture2D(exposure,vec2(.5)).r;
  vec3 wide=texture2D(wideField,uv).rgb;
  vec3 mid=texture2D(midField,uv).rgb;
  vec3 local=texture2D(nearField,uv).rgb;
  const vec3 Y=vec3(.2126,.7152,.0722);
  vec3 bleed=wide*.012+mid*.021+local*.034;
  float luminance=dot(max(vec3(0.),c),Y);
  float surround=dot(mid,Y);
  float detail=clamp((luminance-surround)/(.068+luminance+surround),-.69,.69);
  float high=smoothstep(.35,3.,dot(wide+mid,Y));
  float wrap=.51+.53*high+1.11*roof.x;
  c+=wrap*(bleed-.067*c);
  return max(vec3(0.),c*(1.+.146*detail)*exp2(ev));
}`;class Br{constructor(){this.rear=new be,this.front=new be}set(e){const{root:t}=e;if(!t.visible||!e.grounded){this.front.set(0,-32e3,0),this.rear.copy(this.front);return}const o=e.road.body.visible;this.rear.set(0,0,o?.538:.557).applyQuaternion(t.quaternion).add(t.position),this.front.set(0,0,o?-.557:-.609).applyQuaternion(t.quaternion).add(t.position)}}const d2=`
uniform vec3 tread[4];
float contactShadow(vec3 point,vec3 rear,vec3 front){
  vec3 centre=point-.5*(rear+front);
  if(dot(centre,centre)>1.12)return 0.;
  vec3 axle=front-rear;
  float halfWheelbase=length(axle)*.5;
  float d=dot(centre,axle)*(.5/halfWheelbase);
  vec3 offset=centre-axle*(.5*d/halfWheelbase);
  float side=dot(offset,offset);
  float distance=abs(d)-halfWheelbase;
  float rim=distance*distance;
  float contact=.577*exp2(-519.*side-45.*rim);
  float underside=.167*exp2(-33.*side-9.*rim);
  float body=.117*exp2(-8.*side-2.79*d*d);
  return contact+underside+body;
}
`;class u2{constructor(){this.position=new be,this.orientation=new Ts,this.delta=new Ts,this.where=new be,this.move=new be,this.rotation=new be,this.angle=new be,this.travel=new be,this.valid=!1}sample(e,t,o,a,n=0){const i=t-this.last,r=this.where.copy(e.position);typeof n=="number"?r.z+=n:r.add(n);const f=this.delta.copy(this.orientation).invert().multiply(e.quaternion),l=this.move.subVectors(r,this.position),c=i>0&&i<.15&&a===this.pov&&o>.35&&Math.abs(f.w)>.99&&l.lengthSq()<(.08+i*(o*1.82+5))**2;if(c){const h=this.valid?1-Math.exp(-i*32):1,u=this.rotation.set(f.x,f.y,f.z).multiplyScalar(Math.sign(f.w)*2/i).clampLength(0,1.75),d=l.applyQuaternion(this.orientation.invert()).multiplyScalar(1/i);d.clampLength(0,Math.max(1.27*o,o+2.1)),this.angle.lerp(u,h),this.travel.lerp(d,h)}else this.angle.setScalar(0),this.travel.setScalar(0);return this.valid=c,this.last=t,this.pov=a,this.orientation.copy(e.quaternion),this.position.copy(r),c}}const p2=`
uniform vec3 angularRate;
uniform vec3 travelRate;
uniform float measured;
vec2 opticalFlow(vec2 p,float depth,float boost){
  vec3 r=vec3(2.*p*lens,-1.);
  // Linearised reprojection of the current ray into the preceding
  // camera. No history buffer or ghost of an occluded rider is needed.
  float distant=smoothstep(12.,170.,depth);
  vec3 derivative=cross(angularRate,r)*mix(.0068,.00158,distant)
    +travelRate*((.0142+.004*boost)/max(1.92,depth));
  return -(derivative.xy+derivative.z*r.xy)*.5/lens;
}
`,m2=`
#include <packing>
uniform sampler2D sunDepth;
uniform mat4 lightMatrix;
uniform float hazeLit;
vec4 airColumn(vec4 scene,vec3 dir,float distanceToHit){
  if(hazeLit<.001||distanceToHit<8.)return scene;
  float reach=min(54.,distanceToHit);
  vec3 start=(lightMatrix*vec4(eye,1.)).xyz;
  vec3 increment=mat3(lightMatrix)*dir*(reach/16.);
  vec3 p=start+increment*(.27+.46*jitter(gl_FragCoord.xy));
  float lit=0.;
  for(int i=0;i<16;i++){
    float z=unpackRGBAToDepth(texture2D(sunDepth,p.xy));
    vec3 clip=abs(p-.5);
    float edge=smoothstep(.405,.497,max(clip.z,max(clip.x,clip.y)));
    lit+=mix(smoothstep(p.z-.0007,p.z+.00046,z),.716,edge);
    p+=increment;
  }
  float mu=max(0.,dot(dir,sun));
  float g=.746;
  float phase=(1.-g*g)/pow(max(.001,1.+g*g-2.*g*mu),1.5);
  float density=(.00041+.00039*evening+.00111*marine)*(.98-.41*alps);
  float alpha=(1.-exp(-reach*density))*hazeLit*smoothstep(8.,22.,distanceToHit);
  vec3 indirect=vec3(.06,.105,.174);
  vec3 direct=lightTint*(.203+.127*phase)*lit/16.;
  return vec4(scene.rgb*(1.-alpha)+alpha*(indirect+direct),scene.a+(1.-scene.a)*alpha);
}`;class g2{constructor(e,t,o,a,n){if(!n)return;this.world=t,this.light=o,this.filter=new Kl(e),this.scene=new ar;const i=new Me(new ya(8,24,16),new Ie({side:cc,uniforms:o,vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:a+`
      varying vec3 dir;
      void main(){
        vec3 ray=normalize(dir);
        vec3 sky=cloudCeiling(ray,1.2);
        float mu=sat(dot(ray,sun));
        sky+=lightTint*(.085*pow(mu,20.)+2.36*pow(mu,234.))*(1.-marine)*(1.-storm);
        vec3 soil=mix(vec3(.074,.089,.063),vec3(.129,.113,.098),alps);
        soil=mix(soil,vec3(.398,.521,.73),frost);
        vec3 ground=mix(soil,sky*.38,exp(6.*min(0.,ray.y)));
        gl_FragColor=vec4(mix(ground,sky,smoothstep(-.07,.11,ray.y)),1.);
      }`}));this.scene.add(i),this.sun=new be}update(){if(!this.filter)return;const{light:e,world:t}=this,o=1-.956*e.shelter.value;t.environmentIntensity=o*(.176-.062*e.frost.value+.132*e.evening.value);const a=[e.alps,e.frost,e.evening,e.marine,e.storm,e.air];if(this.last&&a.every((i,r)=>Math.abs(i.value-this.last[r])<.184)&&e.sun.value.dot(this.sun)>.978)return;this.sun.copy(e.sun.value),this.last=a.map(i=>i.value);const n=this.filtered;this.filtered=this.filter.fromScene(this.scene,0,.1,20,{size:128}),t.environment=this.filtered.texture,n?.dispose()}}const v2=`
vec3 groundPoint(vec2 q){
  float z=rangeOf(texture2D(zbuf,q).r);
  return vec3((q*2.-1.)*lens,-1.)*z;
}
vec3 tangentGround(vec3 at,vec2 q,vec2 dx){
  vec3 a=groundPoint(q+dx)-at,b=at-groundPoint(q-dx);
  return abs(a.z)<abs(b.z)?a:b;
}
vec2 findReflection(vec3 sampleAt){
  return .5+.5*sampleAt.xy/(max(.08,-sampleAt.z)*lens);
}
vec3 wetSurface(vec2 uv,vec3 color,float wet,float z){
  vec3 hit=vec3((uv*2.-1.)*lens,-1.)*z;
  vec3 dx=tangentGround(hit,uv,vec2(2.6,0.)/screen);
  vec3 dy=tangentGround(hit,uv,vec2(0.,2.6)/screen);
  vec3 normal=normalize(cross(dx,dy));
  vec3 V=normalize(hit);
  vec3 ray=reflect(V,normal);
  if((viewToWorld*normal).y<.79||ray.z>=-.06)return color;
  float facing=max(0.,-dot(V,normal));
  float fresnel=.032+.93*pow(1.-min(1.,facing),5.);
  float influence=wet*fresnel*(1.-smoothstep(22.,62.,z));
  if(influence<.012)return color;
  vec2 low=uv,site=uv;
  float t=.225;
  float last=.07;
  // A missed ray is already represented by the environment on the
  // source asphalt. A nearby screen texel is not a reflected object.
  float certainty=0.;
  // Grow step length with the widening footprint as the ray approaches
  // the horizon. Refine the first crossing, rejecting thin foreground hits.
  for(int i=0;i<14;i++){
    vec3 sampleAt=hit+t*ray;
    site=findReflection(sampleAt);
    if(any(greaterThan(abs(site-.5),vec2(.499))))return color;
    float dz=-groundPoint(site).z+sampleAt.z;
    if(dz<-.034){
      float behind=t;
      for(int j=0;j<4;j++){
        float mid=(last+behind)*.5;
        vec3 p=hit+mid*ray;
        vec2 q=findReflection(p);
        if(groundPoint(q).z-p.z>.034)behind=mid;
        else last=mid;
      }
      vec3 surface=hit+behind*ray;
      site=findReflection(surface);
      float gap=abs(groundPoint(site).z-surface.z);
      certainty=1.-smoothstep(.27,.82+behind*.214,gap);
      break;
    }
    last=t;
    t=t*1.53+.22;
  }
  if(certainty<=.001)return color;
  float border=1.-smoothstep(.421,.499,max(abs(site.x-.5),abs(site.y-.5)));
  vec2 blur=vec2(1.31,1.93)*(1.35-wet*.81)/screen;
  vec3 bounce=.39*texture2D(sceneTex,site).rgb
    +.203*(texture2D(sceneTex,site+blur).rgb+texture2D(sceneTex,site-blur).rgb
      +texture2D(sceneTex,site+blur*vec2(-.63,.57)).rgb);
  return mix(color,min(vec3(2.8),bounce),influence*certainty*border);
}`,x2=`
uniform mat4 toPrevious;
uniform float reuse,surfaceMotion,frost;
uniform sampler2D prevSurface,sceneTex;
uniform vec3 bikes[2];
const vec3 K=vec3(.2126,.7152,.0722);
float luma(vec3 rgb){return dot(K,rgb);}
float riderField(vec3 p,vec3 rider){
  vec3 d=p-rider;
  return smoothstep(1.72,3.15,dot(d,d));
}
struct Field {
  vec4 crossY, diagonalY, depth, space, time;
  vec3 row,col,diagonal,prior;
};
Field neighbourhood(vec2 uv,vec3 centre,float z,bool reactive){
  vec2 x=vec2(1./screen.x,0.),y=vec2(0.,1./screen.y);
  vec3 e=texture2D(sceneTex,uv+x).rgb,w=texture2D(sceneTex,uv-x).rgb;
  vec3 n=texture2D(sceneTex,uv+y).rgb,s=texture2D(sceneTex,uv-y).rgb;
  vec3 a=texture2D(sceneTex,uv+x+y).rgb,b=texture2D(sceneTex,uv-x-y).rgb;
  vec3 c=texture2D(sceneTex,uv-x+y).rgb,d=texture2D(sceneTex,uv+x-y).rgb;
  float mid=luma(centre);
  vec4 pairs=vec4(luma(e),luma(w),luma(n),luma(s));
  vec4 corners=vec4(luma(a),luma(b),luma(c),luma(d));
  float mean=dot(pairs+corners,vec4(.125));
  float denom=.024+.55*mid+.45*mean;
  Field v;
  v.row=.5*(e+w)-centre;
  v.col=.5*(n+s)-centre;
  v.diagonal=.25*(a+b+c+d)-centre;
  v.crossY=clamp((pairs-mid)/denom,-2.,2.);
  v.diagonalY=clamp((corners-mid)/denom,-2.,2.);
  vec4 z1=vec4(rangeOf(texture2D(zbuf,uv+x).r),rangeOf(texture2D(zbuf,uv-x).r),
    rangeOf(texture2D(zbuf,uv+y).r),rangeOf(texture2D(zbuf,uv-y).r));
  v.depth=clamp((z1-z)/(.02+.065*z),-1.,1.);
  float dev=sqrt(dot(v.crossY,v.crossY)*.25);
  v.space=vec4(mid/(.2+mid),z/(18.+z),min(dev,1.65),clamp((mean-mid)/denom,-1.,1.));
  v.prior=vec3(0.);
  v.time=vec4(0.);
  float opacity=(1.-surfaceMotion)*(1.-smoothstep(.11,.81,frost));
  if(!reactive&&reuse>.01&&z>1.2&&opacity>.03){
    vec3 p=vec3((uv*2.-1.)*lens,-1.)*z;
    vec3 pos=eye+viewToWorld*p;
    vec4 prev=toPrevious*vec4(p,1.);
    vec2 q=.5+.5*prev.xy/max(.01,prev.w);
    float score=riderField(pos,bikes[0])*riderField(pos,bikes[1]);
    if(score>.01&&prev.w>1.&&all(lessThan(abs(q-.5),vec2(.49965)))){
      vec4 old=texture2D(prevSurface,q);
      float dz=abs(old.a-prev.w)/(.008+prev.w*.011);
      float validity=(1.-smoothstep(.24,1.46,dz))*score*opacity;
      vec3 lower=min(centre,min(min(n,s),min(e,w)));
      vec3 upper=max(centre,max(max(n,s),max(e,w)));
      vec3 aged=clamp(old.rgb,lower,upper)-centre;
      float relative=abs(luma(old.rgb)-mid)/denom;
      float chroma=length((old.rgb-centre)-vec3(luma(old.rgb)-mid))/denom;
      float motion=length((q-uv)*screen);
      validity*=1.-smoothstep(.13,.69,chroma);
      validity*=1.-smoothstep(.31,.81,relative);
      validity*=1.-smoothstep(21.,66.,motion);
      // Subpixel phase distinguishes a sharp carry from a filtered blend.
      vec2 phase=fract(q*screen-.5);
      v.prior=aged*validity;
      v.time=vec4(luma(v.prior)/denom,validity,motion/(5.+motion),dot(phase,1.-phase)*2.);
    }
  }
  return v;
}
`,w2=`
vec4 inferKernel(Field v){
  vec4 h00=vec4(0.2216825,-0.217082,-0.2298651,0.0200573)
    +mat4(-0.6192424,-1.4044441,0.2348627,-0.350172,0.1055776,-0.7325781,0.2095321,-0.3843739,0.0380181,-0.1563657,0.5120626,0.0019306,-0.0731798,0.5000119,0.5735436,0.3370586)*v.crossY
    +mat4(-0.2297233,0.0210344,0.4826108,0.5713748,0.1191718,0.3842724,0.0109973,0.5179171,0.3437292,0.3972128,0.0550654,-1.3182775,-0.4815845,0.4496723,0.0963943,-0.7550794)*v.diagonalY
    +mat4(-0.7388872,0.1603237,-0.4554832,-0.3546161,0.4065204,0.1530713,-0.3095043,1.0216789,0.836841,0.1517527,-0.315041,-0.3017445,0.3625502,-0.2079434,-1.2664266,0.6569554)*v.depth
    +mat4(-0.4470935,-0.218406,0.9712456,0.1907344,-0.5266196,0.1757838,0.3258113,-0.9396589,-0.5326606,-0.3541478,0.001791,-0.4310808,-0.5640894,-0.0459996,-0.2719978,0.426411)*v.space
    +mat4(1.5050817,-3.3925335,-3.1435938,-0.320864,-1.6051672,0.7897308,0.7257808,-0.3109688,0.8746814,0.179143,-0.5814678,-0.2939646,-0.1949966,0.8631674,-0.3267389,-0.5853976)*v.time;
  h00=max(.12*h00,h00);
  vec4 h01=vec4(-0.0261072,-0.0357971,-0.483405,0.1352674)
    +mat4(0.1837584,0.391482,0.5160084,0.0631404,-0.0567568,0.7105921,-0.0423988,0.5142747,0.1195981,-0.9030363,-0.6577118,0.2150045,0.024713,0.1962327,-0.3157097,0.8856702)*v.crossY
    +mat4(-0.5030993,-0.9849704,-0.6211782,-0.0270707,-0.626793,0.1045692,0.0873645,0.3614995,0.537021,-1.1392211,0.4382347,0.268993,0.6280517,-0.3857377,0.640082,0.5822563)*v.diagonalY
    +mat4(0.1430281,0.0035588,-0.3670605,0.3728922,0.0273557,0.3895809,-0.18245,-0.1453565,0.2386865,0.3817707,-0.7359602,0.1462611,0.1712962,0.3532793,0.0374942,-0.144072)*v.depth
    +mat4(0.1869033,-0.3772808,0.9359567,-2.2692795,-0.9519856,0.2427025,-0.167529,0.4997016,0.0825852,-0.8411099,-0.4402208,-0.6192774,-0.3771152,0.5594577,0.2442033,-0.0617821)*v.space
    +mat4(-5.432065,-1.6759408,0.3927731,-0.2353766,0.4261894,0.4241286,1.1775218,-0.194092,-0.0819987,-0.1119894,-0.7166344,0.2719845,0.1140362,-0.087254,0.4367266,-0.1219881)*v.time;
  h01=max(.12*h01,h01);
  vec4 h02=vec4(-0.0510746,-0.6743096,-0.1235832,-0.9399871)
    +mat4(-0.8665567,0.5068826,-0.9088157,0.5358708,0.8024723,-0.2107128,-0.4395398,-0.1627411,0.1118817,-0.1354102,-0.4508958,0.712906,-0.3723864,0.3188026,-0.4001083,0.1912875)*v.crossY
    +mat4(-0.6908472,-0.0532933,-0.3651936,-0.0960151,0.7764858,0.1825293,-0.3179217,0.6021702,0.2585768,-0.3226232,-0.4538665,0.1328177,-0.5760758,0.1910138,-0.1227026,0.068944)*v.diagonalY
    +mat4(-0.2816514,0.6917022,-0.1169474,0.0770943,-0.654733,1.2493047,-0.1921542,0.545598,0.3698175,0.1506944,-0.6469212,1.1396658,-0.0490348,0.2795637,-0.4815779,1.0570256)*v.depth
    +mat4(-0.1121299,0.6530052,0.2745345,0.4062394,-0.4803682,-0.930416,-0.4013283,0.0480038,-0.666296,0.2377136,0.3269536,0.0706368,0.4465904,-0.2374588,-0.2056825,-0.627175)*v.space
    +mat4(-0.6431803,2.3656881,-1.5688114,-1.7955157,0.8260838,0.3949044,-1.6861534,0.0010025,0.2724049,-0.824413,-0.1396251,-0.58116,-0.2196188,-0.1162096,0.6382644,-0.120742)*v.time;
  h02=max(.12*h02,h02);
  vec4 h03=vec4(-0.0047348,-0.197601,-0.0854065,0.4594649)
    +mat4(0.1204872,0.2920136,-0.3895842,-0.1318468,0.1178725,0.5387193,-0.3628747,-0.787975,0.2326215,0.0470934,-0.4421646,0.3315106,-2.0501983,0.3686225,-0.0016217,0.3775652)*v.crossY
    +mat4(0.377694,-0.1703169,-0.416013,-0.362948,-0.5793174,0.2557908,0.1696559,-0.644267,0.4283519,-0.0552949,-0.1342577,-0.6091866,-1.1084867,0.0224201,0.1345322,-0.4011298)*v.diagonalY
    +mat4(-0.0516013,0.9333038,0.2500128,0.0520236,-0.391453,1.3093071,0.7468645,-0.1047625,0.0878479,0.6307644,0.77549,-0.359754,0.8410931,0.5129572,0.0503488,0.1921923)*v.depth
    +mat4(0.32643,-1.4027568,0.2437658,-0.4217939,0.0734176,0.6977485,-0.3382382,0.4223929,-0.3778318,-0.6530015,-0.7031792,0.2189305,-0.2684297,0.2654952,0.0462073,-0.7482534)*v.space
    +mat4(-0.4900568,-0.4909211,4.7197571,1.0387231,0.8790717,-0.3172088,0.3799852,0.6341648,-0.4226386,0.3174051,-0.0225215,-0.1950461,0.0697329,0.1790975,0.2392729,-0.2419062)*v.time;
  h03=max(.12*h03,h03);
  vec4 h04=vec4(-0.6031722,-0.1070878,0.3423086,-0.0544222)
    +mat4(-0.1230991,-0.6751351,0.589005,0.3558076,0.8484308,-0.120881,-0.0604422,0.3957937,0.1246039,0.641959,-0.3088206,-0.1432124,-0.0985689,-0.0810772,0.0807502,0.1064936)*v.crossY
    +mat4(0.2748628,0.2288359,-0.4200352,0.4293048,0.7109821,0.0268476,-0.0107907,0.0003803,0.2836787,0.244348,-0.2493618,-0.1000771,-0.0911178,0.2207756,-0.2238266,0.5692739)*v.diagonalY
    +mat4(0.2571542,0.2149412,-0.3413111,-0.2166668,0.5177112,0.1526173,-0.1643702,0.3906344,-0.1242415,-1.8716975,-2.0885735,0.3957828,-0.1953802,0.4268752,-0.1456926,0.1242037)*v.depth
    +mat4(0.8713249,-0.1526263,0.1211213,0.7699965,-0.4231016,-0.5687456,-1.1329842,-0.8907123,-0.1626942,-0.2114222,0.2495807,-0.556764,-0.0455925,0.5103609,0.4157434,-0.360978)*v.space
    +mat4(1.9534022,0.258704,0.5447228,-1.6607171,0.0378257,0.4201834,0.5494432,1.0801178,-0.4885797,0.6888898,-0.7728891,0.8515239,0.2450436,0.1296668,-0.2780433,0.0926414)*v.time;
  h04=max(.12*h04,h04);
  vec4 h05=vec4(-0.1807641,-0.4117316,-0.0433426,0.1349498)
    +mat4(0.214389,-0.5176825,0.3551954,0.0981891,-1.2520311,0.0237384,0.0542965,-0.0191377,0.7733894,0.1738774,0.3221354,-1.6318028,0.3858414,-0.1284016,-0.0531441,0.3529065)*v.crossY
    +mat4(0.5370504,-0.1837564,-0.3272363,-0.5567868,-0.0382829,-0.4267208,-0.7181999,0.4827584,-0.8793828,0.0213378,-0.6729184,-0.7507177,0.2600019,-0.0424438,-0.644788,0.1839022)*v.diagonalY
    +mat4(-0.1701254,1.2905213,0.3038054,-0.0295606,-0.0626218,0.581688,0.6443052,-0.395324,0.4908421,0.9326248,-0.2806729,0.4517166,0.0439244,0.4827426,-0.0039956,-0.3195062)*v.depth
    +mat4(-0.1617984,-0.3575221,-0.6122748,-0.3735941,-0.2215152,0.3754692,-1.7842712,-0.14081,-0.4211634,0.9062679,0.0516497,-0.6570986,-0.5732334,-0.0688419,0.5133434,-0.165105)*v.space
    +mat4(-1.6380081,-1.9388624,-1.63214,-1.9245476,0.3498907,0.318265,0.5251352,0.0428381,0.0570575,-0.4542982,0.2926738,0.9392027,0.2987118,-0.1476751,0.2299218,-0.0352196)*v.time;
  h05=max(.12*h05,h05);
  vec4 h06=vec4(-0.5259186,-0.0135077,-1.3336647,0.448403)
    +mat4(0.411298,0.4042969,0.0970574,-0.3556913,0.1282195,0.6857404,0.2180784,-0.0996013,-0.1100552,-0.1610655,0.4050114,0.6086912,0.4994744,0.0267523,0.4639458,-0.2027179)*v.crossY
    +mat4(0.6006618,-0.0088845,-0.0965067,0.1180457,0.5586577,-0.5619099,0.2425621,0.1022423,0.4123722,-0.0851429,0.1252119,-0.1361897,-0.2630481,-0.078681,-0.0582014,0.3975766)*v.diagonalY
    +mat4(-0.3019163,-0.9395001,-0.1627611,-0.5565569,-0.184131,-0.8856384,0.0975542,-0.3526323,0.4044821,0.4267398,-0.3556194,0.9204714,0.2154486,0.3227687,-0.5001774,-1.6220796)*v.depth
    +mat4(-1.7649804,-0.6669016,0.6761493,0.6850952,0.1250109,0.1157639,0.5904254,-1.0596038,-0.5504687,-0.0061021,0.1677394,-0.2377145,0.1759903,0.426289,0.0753128,-0.269719)*v.space
    +mat4(0.0517367,-1.9399062,1.9354944,-0.1425148,0.5826394,0.1974599,0.4564745,-0.3313816,0.0852522,0.045403,-0.4278113,0.0877906,0.5858258,0.0322216,0.2062536,0.0902618)*v.time;
  h06=max(.12*h06,h06);
  vec4 h10=vec4(-0.3077043,-0.124419,-0.9111882,-0.5750078)
    +mat4(0.0026707,-0.3524485,-0.5119644,-1.0462353,0.1605323,-0.7779824,0.9408515,0.3031651,0.0186058,0.1921508,0.2285808,-1.2406677,0.286331,0.1284147,0.1647189,-0.7345062)*h00
    +mat4(-0.2608363,-0.0411115,0.7024262,0.3851808,0.602573,-1.2620945,0.2299656,-0.001833,0.1493298,0.5400715,0.791956,0.4839819,-0.6955456,-0.149572,-0.041592,-0.0751249)*h01
    +mat4(-0.1057139,-1.1265135,-0.1638781,-0.9634595,0.3753235,-0.1980732,0.222441,0.813702,0.3583223,-0.0305559,-0.4496557,-0.3876579,0.3793317,-0.7490192,0.2891011,0.1887707)*h02
    +mat4(0.8547178,0.114545,-0.3839719,0.0694281,-0.7857857,-0.5816162,-0.424659,0.3979908,0.563959,-0.6780298,-0.302688,-0.576418,-0.5131318,-0.4158269,0.5922774,-0.0179964)*h03
    +mat4(-0.2017265,-0.6522078,0.3836869,0.7782583,-0.0101483,-0.4863148,0.0502657,0.1788661,-0.7767486,0.085939,-0.5691067,-0.0667101,0.518543,0.8980758,-0.3166787,-0.0293175)*h04
    +mat4(-0.4057522,0.503276,0.1071567,0.5948934,-0.1932095,-0.3966056,0.053093,-0.2214476,0.5741138,-0.6502664,1.2190797,0.9754392,-0.5785186,0.5530882,-0.215501,0.0088461)*h05
    +mat4(-0.7192656,0.6678584,-0.0069219,-0.2412825,0.1843898,0.3976613,0.3131083,-0.4616109,0.1480593,-0.2374661,0.0291491,0.2771958,-0.2052315,0.0887449,-0.5275064,-0.3360557)*h06;
  h10=max(.12*h10,h10);
  vec4 h11=vec4(-0.6071677,0.3458228,0.2404047,-0.1086192)
    +mat4(-0.1083591,0.8550697,-0.5053506,0.1516841,-0.5851091,1.1001239,0.365763,0.0267169,-0.6773573,-0.4629725,0.0413248,-0.6243511,0.279419,1.5037774,-0.9364274,-0.3919205)*h00
    +mat4(0.3943026,-1.350728,-0.5134638,-0.229654,0.3167521,0.6111296,0.0748542,0.8105026,0.0423204,-0.1764672,-0.2379553,-0.3937968,-0.1312086,-0.56245,-0.3477829,-0.2123214)*h01
    +mat4(-0.1844632,1.3110189,-1.5721154,-0.708561,0.2426705,-0.4242076,0.1463695,-0.2136694,-0.749965,-0.1094967,-0.630713,-0.2320657,0.2236808,-0.466244,-0.0578151,-0.1412334)*h02
    +mat4(-0.2477475,-0.2091896,0.2806986,1.2300085,-0.39965,-0.340802,0.4037468,-0.2275557,-0.2387051,0.1223041,-0.719854,-0.0925579,-0.27713,-0.0735409,-0.5123456,-1.0225573)*h03
    +mat4(-0.0410984,-0.2878224,-0.6564266,0.0364642,0.6135378,0.658489,0.2179745,0.5736135,-0.1119322,-0.3502474,0.0025893,0.0503734,1.1018598,-0.6432882,-0.2070769,-0.2088718)*h04
    +mat4(-0.4694168,-0.353983,0.1263382,0.1385013,0.1779391,0.4918883,0.1019951,0.3812476,0.4788131,0.6874282,-0.6526541,1.1656569,0.1762631,-0.3229216,0.5108249,0.0541392)*h05
    +mat4(0.6018118,-0.309721,-0.1361569,-0.7147692,0.2178024,0.5289045,-0.4355608,0.4759474,1.1375238,-0.3691324,0.2578592,0.5633841,0.1973523,-0.7007455,-0.0247205,0.3050154)*h06;
  h11=max(.12*h11,h11);
  vec4 h12=vec4(0.7688701,0.7469896,-0.305959,0.7911968)
    +mat4(-0.5287644,0.1265099,0.3837295,0.2251482,-0.2235864,-0.0544305,0.4975242,-0.0076329,0.6050471,0.1791138,-0.399652,0.1059229,0.6940204,-0.0690881,-0.1687366,0.5536976)*h00
    +mat4(0.1211113,-0.4263536,0.5546594,0.7656172,0.9436926,0.3652082,-0.6235557,-0.1671026,0.1192503,0.1001539,0.8401186,-0.1981008,-0.4018166,0.3622284,-0.4366948,-0.146026)*h01
    +mat4(-0.5217031,0.2152821,-0.0323338,0.735788,-0.3477894,-0.225845,0.7738269,-0.4154597,-0.4338548,-0.6429783,0.0375359,-0.2831406,-0.1050704,0.2192357,0.9926457,-0.8230444)*h02
    +mat4(-0.05774,0.1904578,-0.2139388,0.2444254,-0.0130864,-0.8126038,-0.4699582,-0.5715217,0.6410377,0.5323894,-0.4649122,-1.6465607,0.0317195,-0.3819018,-0.1383916,-1.3994844)*h03
    +mat4(-0.1434838,0.3763507,-0.3271351,0.1729922,0.8176862,-0.4080228,0.612618,-0.814043,-0.3121448,0.1433348,-0.0818849,0.2809878,-0.5931458,0.0402291,-0.1973619,0.4377486)*h04
    +mat4(-0.450607,0.8585227,0.1455251,0.9768806,-0.7941764,-0.8753365,0.2186988,-0.6159884,-0.23855,0.1998265,0.395181,0.0569994,1.1977119,-0.3180108,0.3706786,0.3968345)*h05
    +mat4(-0.1366642,-0.0417982,0.3758515,-0.4656062,-0.6830522,-0.3058945,-0.3085786,-0.4766412,0.442214,-0.4098183,-0.2842338,-0.7724312,-0.3215517,-0.9597245,-1.1105902,-0.7616064)*h06;
  h12=max(.12*h12,h12);
  vec4 h13=vec4(-0.8139632,1.1158156,-0.4232476,0.6627574)
    +mat4(0.0257845,-0.7309528,-0.0087769,0.4604072,0.2999745,-0.2390065,0.1924552,0.3937391,-0.1887152,-0.8884142,-0.2802547,0.2743419,-0.3734119,0.1307677,1.1660987,0.135428)*h00
    +mat4(0.1986277,-0.3817487,0.6555432,1.0813295,-0.3063859,0.1882485,-0.049656,0.2453759,0.927038,0.139635,0.8021893,0.242343,0.1043823,0.0528284,0.4541198,-0.6927432)*h01
    +mat4(0.5833506,-0.5107397,0.1590999,-0.2961679,0.1596876,-0.8437041,0.3146967,-0.4483651,-0.058252,-0.3738537,-0.9217753,-0.5454894,0.3484692,-1.0334965,-0.9514738,-0.605343)*h02
    +mat4(0.0118485,-0.0881545,-1.2995242,0.69744,0.2116892,0.5842108,-0.4568417,-0.6623394,-0.5799056,0.7904602,-0.1195836,-0.1370392,0.0946154,0.32002,-0.0958356,-0.613226)*h03
    +mat4(0.4175606,-0.2687811,-0.0011483,-0.1039478,-0.0858694,0.1769081,-1.5896733,0.1568144,-0.2632817,0.5251679,1.0329124,-1.5060277,0.0706374,-0.7010703,0.1912333,0.2211772)*h04
    +mat4(-0.1551468,-0.7503774,-0.2654668,0.137747,0.3998464,-0.740836,-0.211643,-0.2275238,0.5734524,0.2479375,-0.0741203,0.2867104,-0.3871953,-0.9388756,0.6717214,-0.0166196)*h05
    +mat4(0.1543706,0.3818842,-0.0600475,-0.6868652,-0.651443,-0.280328,-0.4834572,-0.6183896,0.0706181,-0.8719419,-0.4399128,0.2676098,-1.1992912,0.6963834,-0.3553055,0.1461538)*h06;
  h13=max(.12*h13,h13);
  vec4 h14=vec4(-0.5158286,0.3537126,0.3145314,0.4449962)
    +mat4(-0.6820408,0.2457346,0.2274044,-0.0521575,0.9597219,0.3492956,-0.1949219,0.1986355,0.0381203,0.4777222,-0.5162702,-0.2434698,0.3200921,0.719394,0.469714,0.0080701)*h00
    +mat4(0.6003641,0.3540799,0.4341965,0.6344447,0.0801146,0.5781746,-0.3854128,0.2721035,0.0083197,0.0394513,0.179291,-1.0302941,-0.8985801,-0.796441,-0.0117233,0.0104695)*h01
    +mat4(0.2277336,0.6499612,0.2581692,0.78328,0.1807782,0.2045032,0.1390072,0.5689189,-0.4391982,0.2444545,-0.5468247,-0.5007908,0.6531822,0.5656153,-1.1133868,-0.7209188)*h02
    +mat4(0.2442428,-0.3852058,-0.4046198,-0.3306053,-0.8939745,-1.0505196,-0.8201228,-0.1678694,0.1119346,0.7885062,-0.433212,-0.1413408,0.1211776,-1.0235443,-0.1601574,0.9020146)*h03
    +mat4(0.5989911,-0.1759919,-0.7081284,-0.1784216,-0.2735304,-0.2273675,-0.9573585,0.593797,-0.1345057,-0.057755,0.2462539,-1.2914962,0.4542935,0.3247384,0.2093051,-0.9187636)*h04
    +mat4(0.0621746,1.0217206,1.8895488,-1.0592999,-0.1543104,-0.9491207,0.1632254,0.1522303,-0.0705273,-0.2175513,0.6540029,-0.2847532,0.0603942,0.5804648,-0.1541921,-0.4347693)*h05
    +mat4(0.3938037,-1.1108872,-0.2855453,-1.0593798,0.2850578,-0.3990196,0.0970263,0.3632993,0.3372963,0.0441441,-0.8856396,-0.1116562,-0.0688466,-1.2182727,-0.1514703,-0.5456146)*h06;
  h14=max(.12*h14,h14);
  vec4 h15=vec4(0.3014524,0.5688894,0.9360703,-0.2004454)
    +mat4(0.0694563,0.0638749,0.2144829,-0.5519935,0.0181745,0.767602,-0.3007029,1.0600111,-0.5234818,-0.675737,-0.9255296,0.1339989,0.4860312,-0.3988504,-0.625506,1.3293133)*h00
    +mat4(-0.2404055,0.646441,-0.3801636,-0.5187655,-0.1333056,-0.1447265,0.038321,0.4900654,0.9572695,0.7062499,-0.9628119,-0.2193908,-0.8287964,-0.8077076,0.0994999,-0.8117526)*h01
    +mat4(1.0615716,0.3452897,0.6942146,0.2762506,0.3095431,0.9283881,-0.1765242,-0.1214897,-0.8239267,-0.6903724,-0.4275688,-0.257405,-0.0305375,-0.4648898,-0.1299362,0.301922)*h02
    +mat4(-0.181528,-0.1660464,-0.0100289,0.6454698,-0.822339,0.0603933,0.2566386,-0.1479126,-0.7289774,-0.2965159,-0.4758004,-0.7472406,0.5506054,0.0506194,-0.0253884,-0.1177128)*h03
    +mat4(0.3898207,0.567297,-0.536004,0.3194414,0.0507736,-0.3248619,-0.2540164,0.4122444,-0.2871206,0.1556573,-0.0123943,-0.8704829,0.390883,-0.2558978,0.4998156,-0.1139063)*h04
    +mat4(0.4472095,0.9375114,0.2438986,0.63685,0.4728278,-0.0153396,-0.5115466,-0.6278609,0.7874936,-0.1656069,-0.6268234,0.35617,-0.4190359,-0.8277035,-0.6824398,0.6672616)*h05
    +mat4(0.5551596,-0.8739656,-0.0342928,-0.0703464,0.0206892,-0.6819862,-0.0661937,-0.2249424,0.5964898,0.0198778,-0.2682138,0.2653633,-0.3888136,-0.5331166,0.2942785,-0.1727523)*h06;
  h15=max(.12*h15,h15);
  vec4 h20=vec4(-1.6755375,-1.3972265,-3.4512537,-0.7985472)
    +mat4(0.9282346,0.2230837,0.2332353,-0.1440354,-0.6750762,0.0349245,0.1161451,-0.6765812,-0.1517515,-0.7563906,-0.3556808,-0.6122384,-0.6211452,0.1494484,-0.3939842,-0.3278715)*h10
    +mat4(-0.0672529,0.1341315,-1.5399314,-2.3209338,-0.9816697,0.1896435,0.0700102,-0.41663,0.185368,-0.0530433,-0.6573516,-1.315452,0.1502183,-2.0612762,0.1451497,0.1385457)*h11
    +mat4(0.1226319,-1.365831,-0.1885726,-0.1169388,-0.2539991,-0.5481739,0.3947112,0.894694,0.6027919,-0.5990129,0.1812833,-0.027818,-0.8631815,0.3192448,-0.3660458,1.252417)*h12
    +mat4(-0.0707333,-0.3930738,0.0802865,-0.9980108,1.0493666,1.0172369,-0.3512474,1.3660438,0.1638845,-1.5942723,-0.8578143,0.0935959,-0.0137623,-1.0648906,-1.1470563,0.6281958)*h13
    +mat4(-0.1545194,-0.7981985,0.0073168,-0.5882622,0.6265694,1.0536356,0.5493313,0.5504802,-0.9249394,0.1306828,-0.4767681,0.1325384,-0.2982952,-0.3545824,-0.2714874,1.0111649)*h14
    +mat4(-0.7749722,0.2386643,-0.3469158,-1.2266769,-1.1059933,0.437237,-0.8686829,0.5221637,0.4355132,0.0228159,-0.9363244,-1.3973843,-0.3095406,-1.0299348,-0.3558262,-0.1892643)*h15;
  vec4 k=exp(clamp(h20,-14.,3.));
  return k/(1.+dot(k,vec4(1.)));
}
`,b2=x2+w2+v2+`
void main(){
  vec2 uv=vUv;
  float z=rangeOf(texture2D(zbuf,uv).r);
  vec4 surface=texture2D(sceneTex,uv);
  vec3 centre=surface.rgb;
  // Negative depth invalidates moving meshes and reflected road light
  // for the next frame. No generated samples are carried across a cut.
  bool reactive=surface.a>1.01||surface.a<-.025;
  if(z>12000.||z<.17){gl_FragColor=vec4(centre,z);return;}
  Field v=neighbourhood(uv,centre,z,reactive);
  vec4 k=inferKernel(v);
  vec3 correction=v.row*k.x+v.col*k.y+v.diagonal*k.z+v.prior*k.w;
  // A flake may cover one sample only. Bound the change against local
  // radiance so a dark branch cannot wash out in new snow.
  float mid=max(.0,luma(centre));
  float cap=.187*sqrt(.005+mid)*(1.+mid);
  float blend=min(1.,cap/(.00001+abs(luma(correction))));
  float edge=smoothstep(.062,.368,v.space.z);
  float preserve=mix(1.,.545,edge);
  if(reactive)preserve*=.68;
  blend*=min(preserve,mix(1.,.438,smoothstep(.13,.72,frost)));
  vec3 outRGB=centre+blend*correction;
  if(surface.a<-.025&&z<62.)outRGB=wetSurface(uv,outRGB,-surface.a,z);
  gl_FragColor=vec4(max(vec3(0.),outRGB),reactive?-z:z);
}`;class y2{constructor(e,t,o){this.U=e,Object.assign(e,{bikes:{value:[new be,new be]},prevSurface:{value:null},surfaceMotion:{value:0}}),this.mesh=t(o+b2),this.buffers=Array.from({length:2},()=>new Qo(1,1,{type:Pn,depthBuffer:!1}))}resize(e,t,o){this.enabled=o;for(const a of this.buffers)a.setSize(o?e:1,o?t:1)}draw(e){const{ren:t,U:o}=e,[a,n]=this.buffers;o.prevSurface.value=a.texture;for(let i=0;i<2;i++){const r=(i?e.friend:e.hero).root,f=o.bikes.value[i];r.visible?(f.copy(r.position),f.y+=.78):f.set(0,-32e3,0)}o.surfaceMotion.value=e.waterMotion||0,t.setRenderTarget(n),t.render(this.mesh,e.camera),o.sceneTex.value=n.texture,this.buffers.reverse()}}const k2=`
uniform sampler2D sceneTex;
uniform float sampleSpin;

vec3 atPixel(vec2 px){
  vec2 uv=(floor(px)+.5)/screen;
  float z=rangeOf(texture2D(zbuf,uv).r);
  return vec3((uv*2.-1.)*lens,-1.)*z;
}
vec3 samePlane(vec3 p,vec2 px,vec2 dir){
  vec3 a=atPixel(px+dir)-p;
  vec3 b=p-atPixel(px-dir);
  return abs(a.z)<abs(b.z)?a:b;
}
struct Surface {
  vec3 p;
  vec3 n;
  float widthM;
  float nearM;
  float wideM;
  float angle;
};
Surface atSurface(vec2 px,vec3 p){
  float z=-p.z;
  vec3 du=samePlane(p,px,vec2(1.,0.));
  vec3 dv=samePlane(p,px,vec2(0.,1.));
  vec3 n=normalize(cross(du,dv));
  float pixel=2.*lens.y*z/screen.y;
  float nearM=clamp(.038+.021*z,pixel*4.,.73+pixel*4.);
  float wideM=clamp(.24+.105*z,pixel*8.,3.86+pixel*8.);
  float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+sampleSpin;
  return Surface(p,n,pixel,nearM,wideM,6.2831853*angle);
}
const vec3 Y=vec3(.2126,.7152,.0722);
vec3 diffuseCap(vec2 uv){
  vec3 c=max(vec3(0.),texture2D(sceneTex,uv).rgb);
  // A compact radiance range keeps a glint from illuminating a whole wall.
  return c/(.64+c);
}
struct Ring { vec4 stats; vec3 radiance; };
Ring ringLight(Surface s,vec2 px,float radius,float spin){
  vec2 dir=vec2(cos(spin),sin(spin));
  float rp=min(radius/s.widthM,86.);
  float bias=.049+.028*smoothstep(23.,98.,-s.p.z);
  vec4 sum=vec4(0.);
  vec3 glow=vec3(0.);
  for(int i=0;i<PROBES;i++){
    float f=(float(i)+.52)/float(PROBES);
    vec2 site=px+dir*(1.31+(rp-1.31)*f*(.51+.49*f));
    dir=mat2(-.7373689,.6754903,-.6754903,-.7373689)*dir;
    vec3 v=atPixel(site)-s.p;
    float d2=dot(v,v);
    float w=1.-smoothstep(.022,1.,d2/(radius*radius));
    float cosA=dot(v,s.n)*inversesqrt(d2+1.e-9);
    float access=w*max(0.,cosA-bias);
    sum+=vec4(access,access*access,w,w*step(.13,cosA));
    if(access>.001)glow+=access*diffuseCap((floor(site)+.5)/screen);
  }
  return Ring(sum/float(PROBES),glow/float(PROBES));
}
struct LocalLight {vec4 a;vec4 b;vec4 c;vec4 d;};
LocalLight measureLight(Surface s,vec2 px){
  Ring n=ringLight(s,px,s.nearM,s.angle);
  Ring m=ringLight(s,px,s.wideM,s.angle+1.896);
  vec3 bounce=mix(n.radiance,m.radiance,.62);
  float facing=clamp(dot(s.n,normalize(-s.p)),0.,1.);
  vec4 a=vec4(facing,(viewToWorld*s.n).y*.5+.5,
    min(1.,s.widthM*8./s.nearM),dot(Y,diffuseCap((floor(px)+.5)/screen)));
  return LocalLight(a,sqrt(n.stats),sqrt(m.stats),
    sqrt(vec4(bounce,dot(n.radiance,Y))));
}
vec4 integrateLight(LocalLight l){
  float obscured=mix(l.b.x*l.b.x,l.c.x*l.c.x,.57);
  return min(vec4(1.),vec4(2.97*obscured,2.35*l.d.xyz*l.d.xyz));
}
`,z2=`
vec4 inferLight(LocalLight f){
  vec4 h00=vec4(-0.0495572,-0.0790793,0.0595582,0.1194009)
    +mat4(-0.0041593,-0.0337286,-0.0761759,0.0847814,0.0901974,0.0574659,0.1472902,0.1038226,-0.0159377,0.0166808,-0.0323783,-0.0594163,0.0051571,0.1381885,0.039662,-0.2873075)*f.a
    +mat4(0.4534738,-0.3543586,0.4287818,-0.0003309,-0.1173912,-0.1187174,0.0347898,0.5261542,0.0836513,-0.0245363,-0.1799758,-0.0908384,0.2199882,0.1804516,0.1237834,0.4291163)*f.b
    +mat4(0.235729,-0.1910033,0.5005045,0.0324874,-0.0852554,-0.024392,-0.0679491,0.5755657,0.0833046,0.1082478,0.1798737,-0.1749069,0.0514874,0.1150442,0.0208446,0.0959052)*f.c
    +mat4(0.6725314,0.1192612,1.17,-0.5627809,-2.3028765,-0.2888938,0.2350704,-0.1809727,0.7850826,2.0259221,-0.2246252,0.1663314,-0.3014232,0.7877798,0.4710068,-1.1673934)*f.d;
  h00=max(.12*h00,h00);
  vec4 h01=vec4(-0.2269391,-0.3364295,0.0059414,-0.2845452)
    +mat4(0.0615792,0.0985499,-0.1764571,0.1051941,-0.1028384,0.0583269,0.3497293,-0.2986853,-0.5406374,-0.0112349,-0.016591,0.1497752,-0.6644036,-0.0382035,0.2858562,-1.0940526)*f.a
    +mat4(0.2136469,-0.0663434,-0.6760198,-0.613411,-0.3395872,-0.2368844,0.2375345,-0.4530348,0.3994474,-0.2440743,-0.2772829,-0.1674959,0.1453766,0.0245552,0.251084,-0.4602292)*f.b
    +mat4(0.0949138,0.8300596,-0.2181561,-0.087717,-0.3875418,0.2116321,-0.0854125,-0.6741919,0.2279761,0.2767076,0.3455716,0.4363896,0.0496569,0.1337204,-0.1301676,-0.3095814)*f.c
    +mat4(-0.1506612,0.2814984,0.1808425,-1.1337374,0.5785074,-0.1943323,-0.3111418,-1.0905142,-0.0505268,0.3193718,0.0664227,-0.5307767,-0.6670152,-0.0449016,0.429966,-0.7053224)*f.d;
  h01=max(.12*h01,h01);
  vec4 h02=vec4(-0.0662186,-0.4213946,-0.1048288,0.1353766)
    +mat4(-0.1842983,-0.0405644,-0.0833894,-0.0611638,-0.3997055,-0.0181473,-0.1409897,-0.0170096,-0.1123409,0.0130131,0.0002808,0.0058695,0.4026474,-0.0745803,-0.3054627,-0.0266967)*f.a
    +mat4(-0.176592,0.9378943,-0.5190121,0.8149512,0.9545395,-0.107803,0.1448698,0.4522618,-0.7918127,0.1395485,0.281375,-0.0155326,-0.0719473,0.1978674,-0.91829,-2.7194443)*f.b
    +mat4(-0.4879222,0.0857312,-0.3536856,-0.2955841,0.874198,0.0861979,0.057896,0.3711362,-0.523746,0.0190073,-0.1902506,0.0850904,-0.279996,0.0397466,-0.143143,-0.181188)*f.c
    +mat4(2.2886343,0.1313935,0.1682752,-0.3137398,-1.1053797,-0.5788138,-1.8299044,-0.7245813,0.4802093,0.6057552,1.2375621,0.6696396,0.0088272,-0.0661237,-0.1612232,0.9535801)*f.d;
  h02=max(.12*h02,h02);
  vec4 h03=vec4(0.1648861,-0.0360715,-0.0205324,0.0419359)
    +mat4(0.1196988,-0.4414414,0.1957862,-0.00617,0.0978343,-0.1503316,0.0560248,0.0831089,0.1680071,0.0810913,0.0163815,0.2823514,0.0674143,-0.0455141,-0.1346541,0.2963631)*f.a
    +mat4(0.67654,0.1319367,-0.0687725,-0.5316608,0.2061997,0.2005412,-0.204138,0.4155346,-0.2217241,-0.0680652,-0.0238772,0.0473006,-0.3095934,0.0031874,-0.0949543,0.3240566)*f.b
    +mat4(0.4284426,-0.3764236,-0.1722629,-0.2948284,0.1897113,-0.3452926,0.0919744,0.2101189,-0.1424355,0.1495317,0.0596782,-0.1526476,-0.1366224,0.0817854,-0.0937044,0.2639339)*f.c
    +mat4(-1.3734108,-0.7146406,1.6354316,0.4133864,0.5408312,0.0877061,0.1635741,-0.5074663,1.1467125,-0.4571292,0.1232234,-0.3591918,0.145247,0.0346206,0.4877638,-0.1965334)*f.d;
  h03=max(.12*h03,h03);
  vec4 h10=vec4(-0.028881,-0.1447116,-0.1675054,-0.194562)
    +mat4(-0.2933738,-0.1890894,0.0311638,-0.0718821,-0.0783054,-0.3529359,0.8794053,-0.2730086,0.3661264,0.3716008,-0.147063,0.0445524,-0.4039644,-0.1428351,-0.2113559,-0.4852262)*h00
    +mat4(-0.2224008,-0.139881,-0.290103,-0.4395539,0.0345813,-0.4368274,0.1337652,-0.0302398,-0.1349947,-0.312871,0.1046158,0.1283045,-0.4928061,-0.5125022,0.3364436,0.5626372)*h01
    +mat4(0.4146456,0.2718328,-0.1021112,-0.6854698,0.2674527,-0.6345682,0.5502949,0.144854,-0.421151,0.7535643,0.5345016,0.0164939,-0.1954431,-0.0462108,-0.0752263,0.125704)*h02
    +mat4(-0.1234857,-0.0903927,-0.0262922,-0.3200022,-0.639197,-0.1217272,0.3734073,-0.4522376,0.3073916,0.4004444,0.3998018,0.3208786,-0.1733911,-0.24553,-0.4262012,-0.1460854)*h03;
  h10=max(.12*h10,h10);
  vec4 h11=vec4(0.0899818,0.0411431,-0.1680941,-0.2026098)
    +mat4(-0.083122,0.3890807,0.1083569,-0.0691604,-0.8466665,0.5494556,0.0163062,-0.2234117,0.59685,-0.160053,-0.5747976,0.5017174,-0.2604446,-0.127128,-0.0534101,-0.323442)*h00
    +mat4(-0.1545626,-0.1198366,0.0496278,-0.125714,0.304664,0.0296185,-0.0908349,0.1673983,-0.2278589,-0.0687879,-0.0066055,-0.1950966,0.2280862,0.2617615,0.6891774,0.3304125)*h01
    +mat4(-0.2862498,0.3146904,-1.0756911,0.2573613,0.7176882,0.1259402,-0.1553174,0.1499684,-0.0510699,0.7395664,0.2127261,-0.2347965,-0.5109618,-0.15177,-0.0133335,-0.1021496)*h02
    +mat4(0.2487362,0.2638728,0.2451082,-0.2351645,0.1974453,-0.373956,-0.4262382,-0.278276,-0.1387965,-0.1502087,-0.2319455,0.3772727,-0.2080363,-0.1874447,-0.5892232,0.0068539)*h03;
  h11=max(.12*h11,h11);
  vec4 h12=vec4(0.0338401,-0.1898322,0.044237,0.0128606)
    +mat4(-0.1972067,0.3291608,-0.1179248,-0.7322006,0.0885994,0.098082,-0.4488348,0.0114021,0.0465935,-0.1363782,-0.1938255,0.2406341,-0.2484994,0.2160631,-0.4014255,0.1236188)*h00
    +mat4(-0.1520592,-0.1617493,0.0072038,-0.263219,0.1003232,0.848923,-0.797085,-0.1257535,-0.1471114,-0.2731704,0.1117489,-0.1678326,-0.3487595,0.1466219,0.053507,0.2444231)*h01
    +mat4(-0.4973464,0.1646557,-0.258084,-0.3707437,0.2989913,0.4436182,-0.3403034,-0.0747516,-0.408175,0.0790549,-0.0059719,-0.4417411,-0.342419,0.4772284,-0.2700128,-0.3740263)*h02
    +mat4(0.3554748,-0.1466028,0.043854,0.2029353,-0.2594437,-0.1271323,0.2339897,0.2547566,-0.2751984,-0.0127025,0.1732872,-0.2667989,-0.3670216,-0.0774773,-0.0545495,-0.1999866)*h03;
  h12=max(.12*h12,h12);
  vec4 h20=vec4(0.0089895,0.0068422,0.0047304,0.0058575)
    +mat4(0.0715162,0.0954458,0.0774985,0.0321745,-0.3494885,0.2072119,0.083207,0.0822595,-0.0890567,0.0759243,0.1172768,0.1754945,-0.1881655,-0.07727,-0.0967512,-0.1861378)*h10
    +mat4(0.4897963,-0.0027193,-0.023698,-0.019715,0.1126993,0.0165695,-0.0084979,0.206144,-0.1523789,-0.2323788,-0.1320894,-0.0646096,0.2573672,0.1963492,0.1296866,0.0569395)*h11
    +mat4(0.4958065,0.0082458,0.0830265,0.0455498,0.5352305,0.0016641,0.0036339,0.0075446,-0.0413436,0.0306558,0.0367051,0.02164,-0.5219698,-0.0743158,-0.0182715,-0.0346764)*h12;
  return (f.b.x+f.c.x>0.)?clamp(h20,0.,1.):vec4(0.);
}
`,S2=`#define PROBES 8
`+k2+z2+`
uniform sampler2D priorLight;
uniform mat4 toPrevious;
uniform float reuse;

vec3 stabilise(vec3 estimate,vec3 cameraPoint){
  if(reuse<.01||-cameraPoint.z<1.1||texture2D(sceneTex,vUv).a>1.01)return estimate;
  vec4 prev=toPrevious*vec4(cameraPoint,1.);
  vec2 q=.5+.5*prev.xy/max(.001,prev.w);
  if(prev.w<.1||any(lessThanEqual(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))return estimate;
  vec4 old=texture2D(priorLight,q);
  // Discard newly uncovered surfaces, particularly spokes, cables and railings.
  float dz=abs(old.a-prev.w)/(.008+.015*prev.w);
  float stable=(1.-smoothstep(.42,1.31,dz))*smoothstep(1.1,3.,prev.w);
  vec3 diff=old.rgb-estimate;
  // Only light of a comparable value can contribute on a moving surface.
  stable*=1.-smoothstep(.055,.233,max(abs(diff.x),max(abs(diff.y),abs(diff.z))));
  return estimate+clamp(diff,-.086,.086)*(stable*reuse);
}
void main(){
  vec2 px=clamp(vUv*screen,vec2(1.),screen-2.);
  vec3 p=atPixel(px);
  float z=-p.z;
  if(z>106.||z<.125){gl_FragColor=vec4(0.,0.,0.,600.);return;}
  Surface s=atSurface(px,p);
  LocalLight f=measureLight(s,px);
  vec4 transport=inferLight(f);
  float shadow=min(.84,transport.x);
  // Incident light is capped by the size of the occluding lobe. A dark
  // recess steals cold skylight, a bright neighbour returns its own hue.
  vec3 back=min(transport.yzw,vec3(.62*shadow));
  float shade=1.-smoothstep(.02,.49,f.a.w);
  vec3 loss=shadow*(.76+.19*shade)*vec3(.981,1.,1.026)-back*(.83+shade*1.12);
  loss=clamp(loss,-.12,.735)*smoothstep(.129,.412,z)*(1.-smoothstep(46.,105.,z));
  gl_FragColor=vec4(stabilise(loss,p),z);
}`;class M2{constructor(e,t,o,a){this.capable=!!a,this.U=e;const n=()=>new Qo(1,1,{type:Pn,depthBuffer:!1,minFilter:hn,magFilter:hn});this.buffers=[n(),n()],this.origin=new be,this.offset=new be,this.fromWorld=new eo,this.delta=new eo,Object.assign(e,{useRelight:{value:0},sampleSpin:{value:0},reuse:{value:0},toPrevious:{value:new eo},priorLight:{value:null}}),this.mesh=t(o+S2)}resize(e,t,o){this.enabled=this.capable&&o>=2,this.valid=!1;for(const a of this.buffers)a.setSize(this.enabled?e:1,this.enabled?t:1)}advance(e,t,o){const{U:a,offset:n}=this;typeof t=="number"?n.set(0,0,t):n.copy(t);const i=this.valid&&o;i&&(this.delta.makeTranslation(n.x-this.origin.x,n.y-this.origin.y,n.z-this.origin.z),a.toPrevious.value.copy(this.fromWorld).multiply(this.delta).multiply(e.matrixWorld)),this.origin.copy(n),this.fromWorld.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this.valid=!0,a.reuse.value=i?.714:0,a.sampleSpin.value=i?(a.sampleSpin.value+.38196601125)%1:0}draw(e,t){const{ren:o,cam:a,camera:n,U:i}=e;this.advance(a,t,!!i.measured.value&&!e.cut&&i.liftFade.value<.01);const[r,f]=this.buffers;i.priorLight.value=r.texture,o.setRenderTarget(f),o.render(this.mesh,n),i.ambientTex.value=f.texture,this.buffers.reverse()}}const C2=`
uniform float sampleCount;
vec3 eyePoint(vec2 px){
  vec2 st=(floor(px)+.5)/screen;
  float z=rangeOf(texture2D(zbuf,st).r);
  return vec3((st*2.-1.)*lens,-1.)*z;
}
vec3 tangentAt(vec3 p,vec2 xy,vec2 direction){
  vec3 a=eyePoint(xy+direction)-p;
  vec3 b=p-eyePoint(xy-direction);
  // Pick the neighbour that belongs to the same depth surface.
  return abs(a.z)<abs(b.z)?a:b;
}
void main(){
  vec2 px=clamp(vUv*screen,vec2(1.),screen-2.);
  vec3 p=eyePoint(px);
  float z=-p.z;
  if(z>110.){gl_FragColor=vec4(0.,1.,1.,1.);return;}
  vec3 a=tangentAt(p,px,vec2(1.,0.));
  vec3 b=tangentAt(p,px,vec2(0.,1.));
  vec3 n=normalize(cross(a,b));
  // Pixel footprint grows slowly with distance. Hands receive much smaller
  // contact radii than a village across the road.
  float footprint=2.*lens.y*z/screen.y;
  float radius=min(.162+.082*z,2.97);
  float r=clamp(radius/footprint,4.,69.);
  float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float phi=phase*6.2831853;
  vec2 axis=vec2(cos(phi),sin(phi));
  float mask=0.;
  float bias=.066+.047*smoothstep(20.,76.,z);
  for(int i=0;i<19;i++){
    if(float(i)>=sampleCount)break;
    float t=(float(i)+.663)/sampleCount;
    vec2 q=px+axis*(1.5+(r-1.5)*t*t);
    vec3 v=eyePoint(q)-p;
    axis=mat2(-.7373689,.6754903,-.6754903,-.7373689)*axis;
    float dd=dot(v,v);
    float access=max(0.,dot(v,n)*inversesqrt(dd+.0000001)-bias);
    float falloff=1.-smoothstep(.04,1.,dd/(radius*radius));
    mask+=access*falloff;
  }
  mask=clamp(2.83*mask/sampleCount,0.,.79);
  mask*=smoothstep(.113,.42,z)*(1.-smoothstep(37.,105.,z));
  // Log eye depth is split over two bytes. Leaves thin spokes and the
  // irregular edge of a helmet crisp when the filter crosses a silhouette.
  float q=log2(1.+z)*.141;
  gl_FragColor=vec4(mask,floor(255.*q)/255.,fract(255.*q),1.);
}
`,D2=`
uniform float occlusion,useRelight;
uniform sampler2D ambientTex;
vec3 ambientContact(vec2 uv,float z){
  if(occlusion<.001||z>105.)return vec3(0.);
  float q=log2(1.+z)*.141;
  ivec2 size=textureSize(ambientTex,0);
  vec2 p=uv*vec2(size)-.5;
  ivec2 centre=ivec2(floor(p+.5));
  float w=0.;
  vec3 m=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    ivec2 ij=clamp(centre+ivec2(i,j),ivec2(0),size-1);
    vec4 tap=texelFetch(ambientTex,ij,0);
    float delta=useRelight>.5?(tap.a-z)/(.018+.033*z):(tap.g+tap.b/255.-q)*143.;
    vec2 d=vec2(ij)-p;
    float f=max(0.,1.-dot(d,d)*.261)/(1.+delta*delta);
    m+=(useRelight>.5?tap.rgb:tap.rrr)*f;
    w+=f;
  }
  return min(vec3(.69),occlusion*m/max(.92,w));
}
`,Nr="data:application/octet-stream;base64,BgcICQYHCAoGBwkKBwgJCgcICQsICAoLCQkKDAwMDA0TEhERHh8cGigsKykwNjg2Nj1APzpCRkY9RUlKP0hMTkFKT1FDS1BTBgcICQYHCAkGBwgKBwcJCgcICQsICAoLCgoLDA4NDQ4YFxUUIyYkISwyMzAzOj08OEBERDtESEo+RktNP0hOUEFKUFNCTFJVBgYICQYHCAkGBwgKBwcJCgcICQsICQoLCwsLDREQEBAdHRsZKCwsKTA2OTg1PUFCOUFGSDtESkw9R01PP0lPUkBKUVRBS1NWBQYHCQYGCAkGBwgJBgcICgcICQoJCQoLDAwMDhUVExMiJCIgKzEyMTI5PT02PkRFOUJISztFTE49R05RPkhQVD9KUlZAS1RYBQYHCAYGBwkGBwgJBgcICgcICQsJCgsMDw8PDxobGRgmKiooLjQ3NzM7QEE2P0ZIOEJKTTpETVA8Rk9TPUhRVj5JU1g/SlRaBQYHCAUGBwkGBwgJBwcICggJCgsLCwwNEhISEh4gHx4oLS8uLzY6OzI7QkQ1PkdKN0FKTzlDTVI6RU9VO0ZRVzxHU1o+SVRbBQYHCAUGBwgGBwgJBwgJCgkJCwwMDQ4PFRYWFiEkJCMpLzIyLjY8PjE6QkYzPUdMNT9KUDdBTVQ4Q09WOURRWTtGUls8R1NdBQYGCAYGBwgGBwgJBwgKCwoLDA4OEBESGBoaGiImKCgpLzU2LTU9QDA4QkgyO0ZNMz1JUTU/TFU2QU5XN0JPWjlDUVw6RVJdBgYHCAYGBwkHCAkKCAkLDQsMDhAQEhMUGh0eHSMoKywoLzY4LDM9Qi43QUkwOUVOMTtIUjM9SlU0PkxYNUBOWjZBT1w3QlFeBgYHCAcHCAoICAoMCQoMDgwNDxETFBYXHB8iIiMoLi8nLjY7KjI8Qyw0QEouN0NOLzhGUjA6SFUyO0pYMz1MWjQ+TVw1P09dBwcICQgICQsJCQsNCwsNDw8PERMWFxkaHiElJyMoLzMnLTY9KTA7RCsyP0osNEJOLTZEUi83RlUwOUdXMTpJWTI7S1szPExdCAgJCwkJCgwKCgwODQ0OERISFBUaGh4fISIoLCUoMTcnLDY/KS46RSowPUorMkBOLDNCUS01Q1QuNkVWLzdGWDA4SFoxOUlbCQkLDAoKDA4MDA0QDw8RExYWGBkeHiIlJCQrMScoMjooKzZBKS06RiovPEsrMD5OKzFAUSwzQVMtNENVLjVEVy82RVgwN0ZaCwsMDgwMDQ8ODg8SExMUFhsaHR8jIicrJycuNSkpMz0qKzZDKy05SCsuO0srLz1OLDA+UCwxP1ItMkFULTNCVi40Q1cvNERYDAwOEA4ODxERERMVGBgaHCEgJCcnJiwyKikxOywrNUEtLDdFLi05SS4uOkwtLjxOLS89UC0wPlItMD9TLjFAVS4yQFYvM0FXDg4QEhAQEhQWFhgaHh4hJCYmKjArKjE5Li01QC8uN0UwLjhIMC85SzAvOk0wLztPMC88UC8vPVIvMD1TLzE+VC8xP1UvMj9VEBASFBQUFhkbHB8iJCUqLiorMTkuLzZBMDA5RjIxOkoyMTtMMzE7TTMxO08zMDtQMzA8UTIwPFIyMD1TMTE9VDExPlQxMj5UEhMVGBgaHR8hIygsKSoxOS4vOEMxMjxKMzQ+TjQ1P1A0NT5RNTQ+UTU0PVI1Mz1SNTM9UzUyPVM0Mj1TNDI9VDMyPVQzMj1UBgcICgYHCQoGBwkKBwgJCwcICQsICQoMCQoLDA0MDQ4VExISHyAeHCcsKyovNTc1NTw/PjpBRUU9RUlKP0dMTkFJTlFCS1BTBgcICQYHCAoGBwkKBwcJCwcICQsICQoMCgoLDQ8ODg8ZGRYWIyYlIywxMjEyOj08Nz9DRDtDSEo9RktOP0hOUUFKUFNCS1JVBgYICQYHCAkGBwgKBwcJCgcICQsICQoMCwsMDRMSEREeHx0bKCwtKy82OTg1PUFCOUFHSTtESk09R01QP0lQU0BKUlVBS1NXBQYHCQYGCAkGBwgKBgcJCgcICQsJCQoMDQ0NDhcXFRUiJiUjKzI0MzI6Pj82P0VHOUJJTDtFTFA9R09SPklRVT9KU1dAS1RZBQYHCAUGBwkGBwgJBgcICgcICQsKCgsNEBAQEBwdGxonKywrLjU5OjM7QUQ2P0dKOEJLTjpFTlI8RlBVPUhSVz5JVFk/SlVbBQYHCAUGBwkGBggJBgcICggJCgsLDAwOFBQTFCAjIiEpLzIyLzc9PzM8Q0c1P0hMN0JMUDlETlQ6RVBWO0dSWT1IVFs+SVVdBQUGCAUGBwgGBggJBwcJCgkJCwwNDg8QFxkYGCMnKCgqMTY3Lzc/QjI7RUk0PklONkBMUjdCTlY4Q1BYOkVSWztGU108R1ReBQUGCAYGBwgGBwgJBwgJCwoLDA4QERITGh0dHSQpLC0qMTg6LTY/RDA5RUsyPEhQND5LVDVATVc2QU9aOENRXDlEUl46RVRfBgYHCAYGBwkHBwkKCAkLDQwMDhATFBUWHSAiIiQqLzEpMDk9LDQ/Ri43RE0wOkdRMjtKVTM9TFg0P05bNUBPXTdBUV84QlJgBgYHCQcHCAoICAoMCgoMDg4OEBIWFxgZHyImJiUqMTUpLzlAKzI/SC01Q04uN0ZSMDlIVjE6SlkyPExbMz1NXTQ+T182P1BgBwcICggICgsKCgsNDAwOEBERExQaGh0eIiMpKyYqMjgpLjlCKzE+SSwzQU4tNURTLjZGVi84SFkwOUlbMTpLXTI7TF40PE1gCQkKCwoKCw0MCw0PDw4QEhYVFhgfHiEjJSUsMSgqNDwqLTlEKy89SiwxP08tMkJTLTRDVi41RVgvNkdaMDdIXDE4SV4yOkpfCgsMDQwMDQ8ODg8RExITFRsaHB0jIycqKCgvNisrNT8sLTlGLS88Sy0wPk8uMUBTLjJBVS4zQ1cvNERZLzVFWzA2R1wxN0deDAwOEA4ODxERERIUFxcZGiAgIyUnJywyLCszPC4uN0MvLzpJMC87TTAwPVAwMD5TMDFAVS8yQVcvMkJYMDNDWjA0RFsxNURcDg4PEhAQEhQUFRYYHR0gISYmKy8rLDI6Ly83QjAwOkgxMTtMMjE8TzIxPVEyMT5TMjE/VTIxP1YyMkBYMTJBWTEzQloxM0JaDxASFBMTFRcZGh0eIyQoKyorMjkvMDhDMTI8SjM0Pk40ND5QNDQ+UjU0PlM1Mz5UNTM/VTUyP1Y0Mj9XNDNAWDQzQFkzM0BZERIUFxYYGhwfISUoKCowNi4wOUMxND5MMzZBUjU3Q1U1N0NWNjdCVjY3QVc3NkBXNzVAVzc1QFc3NEBYNjRAWDY0QFg1Mz9YFBUYGxseISQkJy0yLC84QTE0P0wzNkNUNThGWjY5R1w2OUddNzpHXTc6Rlw4OURbODhDWjg4Qlo4N0FaODZBWTg1QFk2ND5XBgcICgYHCQoGBwkLBwgJCwcICgsICQoMCgoLDQ4NDQ8XFhQUHyEgHycrKysuNDU1NDs9PThAQ0Q8REhJPkdLTUBJTlFCS1BTBgcICQYHCAoGBwkKBwgJCwcICgsICQoMCwsMDREQDxAbGxkYIyYmJSswMjExODs8Nz5CQzpDR0k9RktOP0hOUUBKUFRCS1JWBQYICQYHCAoGBwkKBwcJCwcICgsJCQsMDQwNDhUUEhMfIB8eJywtLC82OTk0PEFCOEFHSTtESk49R01RP0lQVEBKUlZBS1NYBQYHCQUGCAkGBwgKBgcJCwcICgsJCgsNDw4ODxkZFxcjJyclKzI1NTE5P0A2P0VIOUJJTTtFTVE9R09UPklRVj9KU1hAS1VaBQYHCAUGBwkGBggKBgcJCggICgsLCwwNEhIREh0fHh0nLC4uLjY7PDM8Q0Y2QEhMOENMUDpFTlM8R1FWPUhTWD5JVFo/SlZcBQUHCAUGBwkGBggJBgcICggJCgwMDA0PFhYWFiElJiUqMDU2Lzg/QjM8RUo1QEpPN0JNUjlET1Y6RlFYPEdTWj1IVVw+SVZeBQUHCAUGBwkGBggJBwcJCwkJCw0PDxARGRwcGyQpLCwrMjk7LzhBRjI8R0w0P0pRNkFNVTdCUFg5RFJaOkVTXTtGVF48R1VgBgYHCAYGBwkGBwgKCAgJCwsLDA4SExMVHSAhISUrMDIrMjs/LjdCSDE6R08zPUpTND9NVzZAT1o3QlFcOENSXjlEVGA6RVViBgYHCAYGBwkHBwkKCQkLDQ0NDxEWFhcYICMmJycsMzYrMTxCLTVCSi84RlAxOklVMjxMWDQ+Tls1P1BeNkBRYDdCUmE5Q1NjBwcICQgICQoJCQoMCwsNDxEQERMaGhwdIyUqLCgsNTorMDxFLTNBTC42RVIwOEhWMTlKWjI7TFwzPE5fND5PYDU/UGI3QFFjCAgJCgkJCgwLCwwODg4PERUUFRcfHyEiJictMSosNj4sMDxHLjJATi80Q1MvNUZXMDdIWjE4Sl0yOUtfMztNYTQ8TmI1PU9jCgoLDAsLDA4NDQ4REhESFBoaGxwkIycpKSoxNy0uOEIuMDxKLzE/UDAyQlQwM0RXMDVGWjE2R10xN0lfMjhKYDM5S2EzOkxiCwwNDw0NDxEQEBETFhYXGCAgIiMoKC0xLS01PS8wOkYxMT1NMTI/UTIyQVUyM0JYMjNEWjI0RVwyNUZeMjZHXzM3SGAzN0hhDQ4PEQ8PERMTExUXGxweHyUmKi0sLTQ6LzE6RTIzPkwzND9QNDRAVDQ0QVY1NEFYNTRCWjU0Q1w0NERdNDVFXjQ1RV80NUVfDw8RFBISFBYXGRscISMmKCorMjcvMTpEMjQ/TTQ2QlI1NkNWNjdDVzY3Q1k3NkJaNzZCWzc1Qlw3NUNdNzVDXjY1Q141NEJdERETFhUWGBodHyIjJikvMy4wOUIyNEBNNDdEVTU4Rlo2OUdcNzlHXTc5Rl04OUVdOTlEXTk4Q105N0NdOTZDXTk2Ql03NEBcExQWGRgbHiAiJSotKy42PjA0P0szN0RVNTlIXTY6SmE3O0tjODtLYzg8S2M5PElhOTtIYDo7RmA6OkVfOjlEXjo3Ql04NT9aFRcaHR0hJSgnKzI4LjI8RzI2Q1Q1OUhdNjpLYzc7TWg3PE5qODxPazg9T2o5PU5oOj1MZjo9SmQ6PEhjOztGYTo5Q184NT9aBgcICgYHCQoGBwkLBwgKCwcICgwICQsNCwsMDhAPDxAYGBYWICIiIiYqLC0sMTQ1Mjg7PDc+QUI7QkZIPkVKTEBITVBBSk9TBgcICgYHCAoGBwkLBwgJCwcICgwJCQsNDAwMDhMSERIcHRsbIyYnKCkvMTIwNzo7NT1BQzlBRkk8RUpNPkdNUUBJT1RCS1JXBQYICQYHCAoGBwkKBgcJCwcICgwJCgsNDg0ODxYWFRUfIiEhJiwuLi00ODkzO0BCOEBGSTtESk49Rk1RP0hQVEBKUldBS1NZBQYHCQUGCAoGBwgKBgcJCwgICgwKCgsNERAQERobGhojJygoKjE1NjE5PkE1PkVJOUJJTjtFTVI9R09VPkhSVz9KU1lBS1VbBQYHCQUGBwkGBggKBgcJCwgICgwLCwwOFBQTFB4hISEnLTAxLjY8PjM8Q0g2QEhOOUNMUjtFT1U8R1FXPUhTWj5JVVxASlZeBQYHCAUGBwkGBggKBwcJCwgJCgwNDQ4QFxgYGCImKSkqMTc6LzhARTM9Rkw2QEtROENOVTlEUFc7RlJaPEdUXD1IVV4+SVdgBQYHCAYGBwkGBggKBwcJCwoKCw0QERESGx4fHyUrLzErMztAMDlDSTM8SE81P0xUN0FPVzhDUVo5RFNcO0VUXjxGVmA9R1ZiBgYHCQYGBwkHBwgKCAgJDAwMDQ8UFRYXHyMlJyctNDgsND5EMDhFTDI7SVI0PUxWNT9PWjZBUVw4QlNfOUNUYTpEVWI7RVZkBwYHCQcHCAoICAkLCgoLDQ8PEBIaGhscIyYqLSouNzwtMz9HMDdFTzE5SVQzO0xYND1OXDU+UF42QFJhN0FTYzhCVGQ6Q1RlCAgICggICQsKCgsNDQ0OEBQUFBYfHyEiJykvMiwvOUAvM0BKMDVEUTI3SFYyOUpaMzpNXjQ8TmA1PVBiNj5RZDc/UmU4QFJmCQkKDAoKCw0MDA4QEBARExkZGhskJCgpKywzOC4wO0QwM0BNMjVEUzM2RlgzN0lcNDhLXzQ5TGE0Ok5jNTtPZDY8T2U2PU9lCgsMDgwMDhAPDxATFRUWFx8fISIoKS8xLi84PzAzPkoyNEJRMzVEVjQ2Rlo1NkddNTdIXzU3SmE2OEtjNjlMZDY6TWU2OkxlDA0OEA4PEBMSEhQWGhocHSQmKissLjU7MDM9RzM1QlA0N0RWNTdFWTY3Rlw3N0ZeNzdHYDg3SGE4N0ljODhJZDc4SmQ2N0hjDg8QExERExUWFxgaHyEkJCkrMTUvMjxEMzVCUDU4Rlc2OUhbNzlIXjg6SF84OkhgOTlHYTo5R2I6OEdjOjhHYzo3R2M4NkVhEBETFRMUFhgaHB8gJSgsLi0wOT8yNUFNNDhGVzY6Sl43O0tiODxMYzk8TGQ5PEtjOjxJYzs8SGM8O0hjPDpHYzw4RWI5NUJeEhMVGBYYGx0gIycoKS00OTA0P0k0OEZVNjpKXzc7TWU4PE9oOD1Qajk+UGo6Pk9pOj5OaDs+TGY8PkplPTxIZDw6RWI6NUBcFBUYGxseISMlKS8zLTE7RDI3RFI1OUldNjtNZTc8T2s4PVFuOD5ScTk+U3E6P1NwOj9SbztAUGw8P05qPD5LZzs7RmM5Nj9cFxkcHyAkKCwpLjY9MDRATTQ4R1k1OktiNztOaTc8UG84PVJzOD5TdTk+VHc5P1V3OkBVdjtAVHM7QFFwOz5Nazo7RmU3NT9cBgcICgYHCQoGBwkLBwgKDAcICgwJCQsNCwsMDhIREBEaGhkZICMkJSUpLS8qLzM2MDU5PDU7PkE5QENGPUNISz9GS1BBSU5UBgcICgYHCAoGBwkLBwgKDAcICgwJCgsNDQ0NDxUUExQcHh4fIiYpKygtMTQuNDg7NDo+Qjg/REc7Q0hMPkZMUUBIT1RCSlFYBQYICQYHCAoGBwkLBwcJCwgICgwKCgwODw8PERgYGBgfIiQlJisuMCwyNzoyOT5CNz9ESDpDSU49RUxSPkhPVUBJUVhCS1RbBQYHCQUGCAoGBwgKBgcJCwgICgwLCwwOEhISExsdHR4iJyosKTA1ODA3PUI1PURJOEFJTztETVM9Rk9WPkhSWUBKVFtCS1ZdBQYHCQUGCAoGBggKBwcJCwgJCgwNDA0PFRYVFh4hIyQmLDE0LTU8QDI7Q0k2QElPOUNMUztFT1Y8R1JZPkhUWz9JVV5BS1dgBQYHCQYGBwkGBggKBwcJCwkJCw0PDw8RGRobHCInKy0qMTg8MDhBRzQ9R042QExTOENPVzpFUVk8RlNcPUdVXj5IVmBASVhiBgYHCQYGCAkHBwgKCAgJCwsLDA4TExMUHSAiIyYsMjYtND1EMTlFTTQ9SlI2QE1WOEJQWTlDUlw6RVRePEZWYT1HV2I/SFhkBgYICgcHCAoHBwkLCQkKDA4NDhAYGBkaIiUpLCovNz0vNUFJMjlHUDQ8S1U2Pk5ZN0BRXDhCU185Q1RhOkRVYzxFVmU9RldmBwcICggICQsJCQoMCwsMDhISEhQeHyAhJyowMy0xO0IxNkNMMzlIUzU7S1g2PU5cNz5QXzg/UmE4QVNkOUJUZTpDVWc8Q1VnCAgJCwkJCgwLCwwODw8QEhgYGRkjJSgpKy41OjAzP0cyN0RQNDlIVjY6S1s3O01eNzxPYTg9UWQ4PlJmOT9TZzpAU2g6QFJnCQoLDQsLDA4NDg8RExMUFh0fICAoKjAyLjI7QTI2Qk00OEdVNjlJWjc6S144O0xhOTtOYzk8T2U6PFBnOj1RaDo9UWg5PU9mCwwNDw0NDxEQERIVGBkaGyMlKCksLzc7MTRASjQ4RlQ1OkpaNztLXjg7TGE5PExjOztNZTs7TWY8PE5oPDxOaDs7Tmg6OktlDQ4PEQ8QEhQUFRYYHR8hISgrMDIvMz1EMzdFUjU6Sls3O01hODxOZDk9TmU7Pk5mPD1NZz09TWg+PE1oPjxMaD06Smc7N0ZiDxASFBITFRcYGhwdIyYpKiwwODwyNkJNNTlJWTc7TWI4PVBnOT5Rajo/Ums7QFFrPEBQaj5AT2o/P01pPz5LaD87SGU8NkJfERIUFxUWGBsdICMjKCwyNDA0P0Y0OUdVNjtMYDc9UGg4PlJtOT9UcDpAVXE7QVVxPEJVcD1CU24+QlBsP0BNaj48R2U7NkBdEhQWGhgbHR8iJistLDA5PzI3RFA1OkpcNzxPZjg9Um04PlRyOT9WdjpAV3g6QVh4O0JYdzxCV3U9QlRyPUFPbTw8SGY5N0BdFRcZHR0gJCYnLDM3LzQ/STM4R1c2O0xiNzxQajg9UnE4PlR2OT9WeTk/WHw6QFl+O0FafjtCWXw8Qld4O0BRcjk7SWg2NkFfGBseISImKy8rMDlBMTZDUTQ5SV02O01nNzxQbTg9UnM4PlR3OT5Vezk/V346P1iAOkBZgTpAWYE6QFZ9OT1RdjY5SGszNkJiBgcICgYHCQoGBwkLBwgKDAcICg0JCgsODAwNDxMTEhMbHRwdICQnKSQpLTEoLTI3LjI3PDM4O0A3PEBFO0FFSj9FSU9CSU5VBQcICgYHCQoGBwkLBwgKDAgICg0KCgwODg4PEBYXFhcdICEjIiYqLicsMTUsMTY7Mjc8QTY8QUY6QUZMPURKUEBITlVES1JaBQYICgYHCAoGBwkLBwcJDAgICg0LCwwOEREREhkaGxwfIyYpJSkuMyowNTswNzxCNTxCSDlBR008REtSP0dOVkFJUlpETFVeBQYICgYGCAoGBwkLBwcJDAgJCg0MDA0PFBQUFRseICIiJisvKC40OS81PEI0O0JJOEBITztDTFM9Rk9XP0hSWkFKVF5ETVdhBQYICgYGCAoGBwgLBwcJDAkJCw0ODg8RFxgYGh4iJSgmKzE2LDM7QTI6Qko2P0hQOUJMVDtFT1g9R1JbP0hUXkFKVmBETFljBgYICgYGCAoGBwgLCAgJDAoKCw4RERETGhweHyMnLDAqMDg/MDhBSTU9R1A4QExVOkNPWTtFUls9RlRePkhWYEBJWGNDS1plBgcICgcHCAsHBwkLCQgKDA0MDQ8VFRYXICIlJygtNDkvNT9HMzpGTzY+S1U4QU5ZOkNRXDtEU148RVVhPkdXY0BIWGVCSllmBwcJCwcHCQsICAoMCgoLDRAQEBIbHB0eJikuMS0yO0IyOENNNTxJVDg+TVk5QFBcOkJSXztDVGE8RFZkPUVXZj9GWGdAR1hnCAgJDAgICgwKCgsNDQ0OEBUWFhciJCYnKy82OzE2QUk0OkdSNz1MWDk+T1w7P1FfPEBTYjxBVGQ9QlVmPkNWaD5EVmk/RFVnCQkKDQoKCw4MDA0QERESFBsdHh8nKzAyLzM9QzM5RlA2PEtYOD5OXDo/UGA8QFJjPUBTZT5AVGc+QVRpP0FVaj9BVGk+QFFmCgoLDgwMDRAPDxATFhcYGSIkJycsMDc7MjZDTDU6S1c3PU9eOT9RYjtAUmU9QVNnPkFTaEBBU2pAQFNrQUBTa0A/UWk+PU1lDAwNEA4OEBISExQXGx0eHycqLzAwND5ENDlIUzY8Tl44PlJlOkBUaTtBVWs9QlVsP0JUbEFCVG1CQlNtQ0BRbEI+TWg/OkhjDg4QEhARExYWGBkbISQmJiwwNzkyN0NMNjtLWjg9UWQ5P1RrOkFXcDxCWHI9Q1lyP0RYcUFFVnBDRFRvQ0JQbEI+S2c/OUVgEBETFRMUFhkaHR8gJiovLy80PkM0OUhUNzxPYTg+U2o5QFZwOkFZdTtCW3g8RFx4PkVceEBGWnZBRldzQkNRbkA+SmY+OkRfERIVGBYYGh0fIycnKi83OjE3RE01O0xcNz1RZzg/VW85QFd1OkFaejtCXH08Q15/PURffz5GXn0/Rlt5P0NUcT0+S2g7O0VhExUXGxodICIkKS8xLjM+RTM5SFY2PE5iNz1SbDg+VXM5P1d4OkBZfTpBW4E7Ql2DPENehTxEXoQ8Q1x/O0BVdjk8TGw4O0hlFhgbHx4iJikpLjY7MDVCTjQ6Slw2PE9nNz1Sbzg+VXU5P1d6OT9YfjpAWoI6QVuFO0FchztBXIc6QFmDODxSejU5THE1OkpsGRwfIyMoLTItMTtFMjdFVTU6TGE3PE9qOD1ScTg+VHY5PlV6OT9Xfjk/WIE6QFmEOkBZhzo/WIY4PFSCNTlOejI3S3QyOEtyBgcJCgYHCQsGBwkLBwgKDAcICg0JCgwODQ0OEBUVFRYbHiAiHyQpLSMoLjQnKzI5Ky81PTA0OUE1OT1GOj5DS0BESVFGS1BZBgcICgYHCQsGBwkLBwgKDAgJCw0KCwwOEBAQEhcZGRsdISQnISYsMSUqMDcqLzU8LzQ5QTQ5PkY5PkNMPkNJUUNITlhIT1VfBgcICgYHCQsGBwkLBwgKDAgJCw0MDA0PEhMTFRocHiAfIygsJCgvNSkuNDwvMzpCNDk/Rzg+RE08QklSQEZOWERLU11KUVljBgcICwYHCQsGBwkLBwgKDAkJCw0ODQ4RFRYXGRwfIiYiJisxJywzOi4zOkIzOUBJNz5FTztCSlQ+RU5ZQUlSXUVNV2JKUlxmBgcJCwYHCQsGBwkLCAgKDAoKDA4QEBETGBkbHh8iJywmKjE4LDE5QjI4QEo3PUZQOkFLVT1ET1o/R1JdQkpWYUVNWWVJUV1oBgcJCwcHCQwHBwkMCAgKDQwMDQ8UExQWHB4hJCQnLTMrMDhAMjdASjY9R1E6QExXPENPWz5FUl5AR1VhQkpYZEVNW2dIT11pBwcJDAcHCQwICAoNCgoLDg8ODxEYGRobIiQoLCouNj0xNkBJNjxHUjpATFc8Qk9bPkRSXj9FVWFBR1dkQ0lZZkVLW2hHTVxpBwgKDAgICg0JCQsODAwNDxMTExUeICIjKCwzNzA2P0c1PEdSOT9MWDxCUFw+Q1JfQERUYkFFVmRCRlhnREhaaUVJWmpGSlpqCAgKDQkJCw4KCgwPDw8QEhgaGhslKS0vLjM9QzQ6R1E4P05ZO0JSXj1EVGFARFVjQUVWZkNFV2hERlhqRUdZa0VHWGpFRldpCQkLDgoKDA8NDQ4RExQUFh8iIyQrLzY6MjhFTTY9TVk5QFNhO0NWZT5FWGdARlhpQ0ZYakVGWGxGRlhtR0ZXbEZEVWpFQ1RpCwsMDgwMDhAQERIUGBobHCYpLS0vND5DNTtKVDg+UWA6QVdoPERabD5GXG9AR1xvQ0hccEZIWnBISFlvSEZWbUdDUmlGQlFpDA0OEA8PERMUFRYYHiEjIysvNTczOERLNj1OWjlAVGY6QlluPERccz5GX3ZASGB3Qklfd0VKXnVHSlpzSEdVbkdDT2lHQk9pDg8RExESFBcYGhwdJCgrKy80PUA0O0pTNz5SYTlBV2s7QltzPEReeD1GYHw/SGJ+QUpjfkNLYnxFS153RUhWcEREUGlGRVBqEBETFhQWGBscICIjKC40NTE3REo2PE5bOD9UZzlAWHA6Qlx3O0NefTxFYYE9RmOEP0hlhUBJZYNBSWB+QUZZdEBEU21DR1RuEhMWGhcZHB8hJiorLDI8QDM5SFM2PVBiOD9VbTlAWXU6QVt7O0JegDtDYIQ8RGKIPUVkij5GZIk9RV+EPEJZejtCVXQ/R1l2FBUYHRseISQmKzI1LzVBSjQ6S1s3PVJoOD5VcTk/WHc5QFp9OkFcgTtCXoY7QmCJPENhjDtCX4s6QFuGNz1Wfzc+Vnw7RVyAFxkcICAkKCsrMDk/MjdFUjU7TWE3PVJrOD5Vczk/V3k5P1l9OkBagTpAXIU6QV2IOkFcijk/Wok3O1SENDlRfzQ7VIA4QlyHGh0gJCUpLzQuMz5IMzhIWTY7TmU3PVJuOD5UdDk+Vnk5P1d9OT9YgDpAWYM6P1mGOT5Yhjc8VIQ0OE5/MTZNfTE5UoE1QFuLBgcJCwYHCQsGBwkMBwgKDAgJCw0KCgwPDw8PEhYXFxobHyMmHyQqMCInLzcmKjI7Ki01Py4xOEM0Nj1IOz1DT0RHTFhNUFVhBgcJCwYHCQsGBwkMBwgKDAgJCw0LCw0PERESFBgaHB8dISYrISUsNCUpMTopLDQ+LjE4QzM2PEg5PEJOQENJVUhMUl5QVVtnBgcJCwYHCQsGBwkMBwgKDQkJCw4NDQ4RFBUWGBodISUfIykwIycvNygrMz0tMDhCMzY9SDg7Qk4+QUhUREhQXEtRWGVRV2BsBgcJDAYHCQwHCAoMCAgKDQoKDA4PDxATFxgaHR0gJSoiJSw0JyoyPC0wOEIzNj1JODtDTzxASVVBRk9bR0xVYk1TXWlRV2JvBgcKDAcHCgwHCAoNCAkLDgwMDRATExQWGhwfIiEjKS8nKTE6LTA4QjM2Pko4PERRPEBKVkBFT1xESVRhSU5aZ05UYGxQVmNxBwgKDQcICg0ICAsOCgoMDw4ODxEWFxgaHiAkKSYoLzYtMDhCNDdASzk9RlI9QUtYQERPXUNHU2FGS1hmSk9dak5TYW5OVGNyBwgKDQgICw4JCQsOCwsNEBEREhQbHB8hJCctMSwwOUEzOEJNOT5JVT5CTlpBRVFeREdUYkZJV2VJTFtpTE9ebE5RYW9NUWJyCAgLDgkJCw4KCgwPDQ0PEhYWFxkhJCcqKi83PjI5RE44P0xYPERRXkBHVWFDSFdkRkpYZklLWmlLTV1rTk5fbk5PX29NT2F0CQkLDgoJDA8LCw0QEBESFBsdHh8nLDI1MDdCSjY+TVk6Q1RhPkZZZkFJW2lES1xqR0xda0pNXW1NTl5uT05eb09NXnBPTmB2CgoLDwsLDBAODg8SFRYWGCMmKCkuMzxBNDtKVDhBU2E7RFlpPkddbkFKYHBETGJySE5icktPYXJOT2ByUE5dcFBNXHFRTmB4CwsMDw0NDhEREhMVGx4eHikuMjMyOURKNz9PWzpCV2Y8RVxuPkhgdEFKZHhETWZ6R09mekpRZXlNUWJ2T09dclBOXHNTUWF8DQ0OEQ8QERQVFxgaISUnJy40Oz01PEpROEBUYDtDWms8RV5zPkdieUBKZn5CTGiBRU9qgkhRaYBKUGR7S09fdk5RX3dUVWWADg8RFBITFRgaHR4fJiwxMDE3Q0c2PlBZOUFXZzpDXHE8RWB4PUZjfj5IZ4NASmmHQkxriUROa4dFTWaBRU1ifElRZX5RWWuIEBEUFxUXGRweIiUmKzA5OzM5SVA3PlNhOUFZbTpCXXY7Q2B9PEVjgj1GZoc+SGiLP0lpjkBJaIw/R2SHP0hjg0RPaYhNWXOTEhQXGxgbHiEjKC0vLjRARTQ7TVk3PlRoOUBZcjpBXHo6Ql+AO0NhhTxEY4k9RWWNPUVljzxEYo06QV+JOkNhiT9LapJIV3efFRYZHh0gIyYoLTU5MTZETjU7T2A3PlVtOT9YdTlAW3w6QV2BOkJfhTtCYIk7Q2GMO0JfjTk/W4o2PFiHNj9ciztHaJdDU3enFxkcISElKi0sMTtCMzhIVjY8UGU4PlRwOD9XdzlAWnw6QFuBOkFdhDpBXYc6QF2JOT5ZiDY7VIQzOFODMztYijdEZZlAUHWsGx4hJiYqMTYvNEBLNDlKXDY8UGk4PlRxOD5Wdzk/WHw5QFmAOkBagzpAWoU5P1mFNztUgjQ3T34xNk9/MTlViDVBYpg9TXOtBggKDAYICgwGCAoMBwgKDQgJCw4LCw0PEBARFBcZGh4cICUrHyQsNCInMDolKTM+KSw2Qy8xOkg2OEBQQEFJWUpLU2NPUFlqBggKDAYICgwHCAoMBwgKDQkJCw4MDQ4RExMUFxkcHyQeISgvISUtNyUoMTwpKzRBLS84RjQ1PUw8PUVVRkdPX09RWGhSVF1uBggKDQYICg0HCAoNCAkLDgoKDA8PDxATFhcZHBweIykgIyszJCcvOigqMz8tLjdEMzQ8Sjo6QlJDREtbTE5WZVNVXm5TVmFzBwgLDQcICw0HCAsOCQkMDgsMDRASEhMWGRseIh8hJy4jJi43KCoyPi4vN0Q0NDxKOjpCUUFBSVlJSlNiUVNcbFVYY3NTV2R4BwgLDgcICw4ICQsOCgoMDw4OEBIVFhgaHR8jKCIlLDQoKjI9LjA4RDU1Pks7O0RSQUFKWUdIUWFOUFppVFZicVZYZXZTV2Z7BwgLDggJDA8JCQwPCwsOEREREhUZGx0gICMpLycqMjsuMTpFNThBTjs+R1VBQ01bRkhSYUxNWGdSU19uVlhldFZYZ3hUVmh+CAkLDwgJDA8KCg0QDQ0PEhQVFhgdICQnJSkxOC0yPEY0OkVRO0FMWkBGUmBFSlZkSk5ZaFBSXm1VVmNyWFhndldXaHpWVmqBCAkLDwkJDBALCw0RDw8RFBgZGx0jJisvKzE6QjM6RlI5QVBePkdWZUNLW2lITl5sTFJhb1JVZHJXWGd1WVhod1hXaXxYV2uECQkMDwoKDBAMDA4SExMTFh4gIiMqLjU6MjlFTjhAUF48RVhoQEpdbkRNYnJIUWV0TVRndlJYaXdXWmp4WVlpelpZa4BcWm6JCgoMEAwLDREPDxATGBkZGiUpLC0wNkBFNz9NWDtEVmU+SF1uQUtidEROZnlIUmp8TFVtflFZbn5VWm19WFtsfltcboZfX3GPCwsNEA0ODxISExQWHiEhISwyNzg1PElPOUJUXzxGW2o+SWFyQUtleUNOaX5GUW2DSlVwhU5YcIVRWW+DVFxwhVpgdI1gZHiXDQ0PEhAREhUXGRobJCkrKjA3QUM3P1BYOkNaZjxGYHA+SGR3P0pofkFNa4RET2+IRlJxi0lUcYpLVnGJT1t1jldjfJhfaYGhDw8RFBMUFhkcHyEiKS81NTM6SU03QFVgOkNdbTtFYnY9R2V9Pklogz9Ka4hBTG6NQk1vj0NObo5EUG+PSVd4mFJigqRca4mvERIUGBYYGh0gJCgpLTM9QDQ7Tlc4QFdnOkJdcztEYXs8RWSCPUZnhz5IaYw/SGuPP0hqkD5HaI8+SWuTQ1J3oE1ehK9XaY+8ExQXGxocHyIlKjAyMDZDSjU8UF44P1htOUFddzpDYH87RGOEPERliTxFZo08RWaPO0NjjjlBYI05RGaUPk1zo0hZg7ZSZZDFFRcaHx4hJSgqLzc8MjhIUzY9UmU4P1hxOUFcejpCXoA7QmCFO0NiiTtDYow6QmCMOD9cijY8Woo2QGGTO0lvpENVf7hOYo7KGBodIyMmKy8uMj1GNDlLWjc9Umk4P1d0OUBaezpBXIA6QV6EOkJfiDpBXok5P1uINjtWhTM5VYYzPV2ROEZrpEBSfLlKXo3MHB4iJygsMjgwNUJONTpMYDc9U2w4P1Z1OUBZezlAW4A6QVyDOkBchjk/WoY3PFWDNDhRgDE3UoMxO1uPNkRpoz5Qe7lHXIvNBggLDQcICw0HCAsNBwkLDgkKDA8MDA4RERITFxgbHiMdIScwICQtOCMnMT4nKjVELC86SjM1QVM9PkpdRUZSZ0pJVmxKSVZxBwgLDQcICw4HCQsOCAkLDgoLDQ8ODhATFRYYGxseIykfIyo0IiYvOyYpM0ErLDdGMTE8TTk5RFZEQ01hTEpWak9NWXBOTVp1BwkLDgcJCw4ICQwOCQoMDwsMDhEREhMWGBodIR0hJy8iJS04JSgyPyorNUQwLzlKNzZAUUE/SVtMSlNnU1Bbb1RRXXVSUV97BwkMDwgJDA8ICgwPCgsNEA0OEBMUFhgaGx4jKCEkLDQlKDE9Kis1Qy8wOUk2NT5PPz1GWEpIUGNUUlttWVZhdVdVYnpVVWSBCAkMDwgJDBAJCg0QCwwOERARExUYGh0gHyIpLyQnMTspLDZDLzE7SjY3QFA+PkdYSEdPYVJRWmtaWWN1XFtmelpYZ4BYWGmHCAkMEAgKDRAKCw4RDQ0QExMUFhkcHiMmIiYuNigsNkIuMj1LNThEUz1AS1tFSFJjTlBaa1haZHReX2p7Xl5rf1xba4RcW26MCAkMEAkKDRELCw4SDg8RFBcYGh0fIigtJio0PS0yPUo0OUZWO0FPX0NIVmdKUF5uUlhldVtfbXtgYnCAYGBvg19ecIlfXnORCQkMEAoKDREMDA4SERETFhscHyEkKC40LDE7RjQ6R1U6QVBhQEhZa0ZOYHJNVWd4VFxuflxidIJfZHWFYGN1iWJido9kY3iXCgoMEAsLDREODQ8TFRUWGCEjJScrMDc9MzpGUDpCUWA/R1lrQ0xgc0hRZnpNV22AVF50hVpjeIheZXqLYGZ7kGRnfJdnaX+fCgoNEQwMDhIQEBEUGhsbHCgsLzAyOUNIOUFQWz1HWWhAS2BxRE9leEdTa39MWHGFUl13ilZhe41aZH6SX2iBmWRshKFpb4epCwwOEQ4OEBMUFBUXICQkIy40Ozw2P05TO0VZZD5JYG5ATGZ2Q09qfUZSb4NJVnSKTVp4jlFee5JVY4GaXGmIpGNwja1pdJG1DQ0PExAREhUYGhscJisvLjI6Rkg4QlZeO0ZfbD1JZXU/S2l8QU1tgkNQcYhGU3SOSFV2kUpYepdPX4KiV2iMr19wlLpnd5rDDw8RFRMUFhkdICIjKzE5OTQ8TVM5QlpmO0Vhcz1HZnw+SWqCP0ttiEFNcI1CTnGRQk5xk0NRdppJWYGoUWSNuFtumMVjd6DQERIUGBcYGx4iJiosLzVBRTU9Ulw5QlxtO0RieTxGZoE9R2mHPkhrjD5JbJA+SGuRPUdqkz5LcJtDVH6sTF+MvlZqmM5fdaPaExQYHBsdICQnLDM1MThHTjY+VGQ5QVxyOkNhfTtEZIQ8RWaJPEZojTxGaJA7RGWPOUJkkTlGa5s/T3quSFuJwVFml9JacqThFhcbIB8iJiorMDo/MzlLVzc+VWk5QFt2OkJffztDYoU7RGSKO0RkjTpCY444P1+MNj5ejjZCZ5o7THauRFiGw01jldVXb6TkGRoeJCQoLTEvNEBJNTtNXjc+VW45QFp4OkFdgDpCYIU7QmGJOkJgizlAXYo2PFmIMztaizRAZJo5SXSuQVWFw0thldZUbaTlHR8jKCktNDoyNkRRNjxPZDg+VXE5QFl5OkFcgDpBXYQ6QV6IOUBciDc9WIY0OVSEMTlYijI+Y5o3SHOvQFSExElhlddSbaXmBwkMDgcJDA4ICQwPCAoMDwoLDRANDhATFBUXGxodIikfIys2IicxPycqNkctMDxPNDdEWT0+TWNERFRsRkRVcEVCVHRFQlV6BwoMDwgKDA8ICgwPCQoNEAsMDhIQERMWFxodIR0hJzAhJS87JSk0QyotOEoxMj5SOTpHXENCUGdKR1ZuTEdWcktGVndMSFp/CAoNEAgKDRAJCg0QCgsOEQ0OEBMTFRcaGx4jKSAkLTYkKDNAKCs3Ry4wPE42NkJWQD9LYUtIVWtRTFpyUkxad1JMW31TT2CGCAoNEAgKDRAJCw4RCw0PEhARExYXGh0gHiIpMCMnMTwnKzdFLC87TDI0QVM8PEhdSEdTaFNQXHJYVGB4WFNgfVhUY4VaVmmPCAoNEQkKDhEKCw4SDA4QFBIUFhkaHiMnISUuNiUqNkIqLjtLMDNAUzg6R1tDRFFmUFFdclpaZnteXGiAXVtphV5bbI1fXnGXCAoNEQkKDhILDA8TDg8SFRYYGh0eISgtJCgyPCktOkguMkBRNjlHWz9CUGVLTlxxV1tpfV9icYVhYnKJYWFyjmJidZZkZHqfCQoNEQoLDhIMDA8TEBETFxkbHiEhJSwyJys3Qi4yPk41OUdZPUFQZUZLW3FRV2h9W2J0iGFneY5iZ3qSY2d7l2Zofp5pa4KnCQoNEQsLDhINDRAUExQVGB0fIyYmKTE4LTE8SDQ5RlY8QVBjQ0lab0tTZXtUXXGHXWZ7kGFpf5ViaoGaZWuEoWluiKhtcYyxCgoNEQsMDhMPDxEVFxgYGyMlKSssMTk/NDtGUTtDUWBBSlpsRlBjd01XbIJUYHeMW2Z/lF5pg5thbIeiZm+Mqmp0kbNveJa8CwsOEg0NDxMRERMWHB0eHykuMjMzOkVKOkNTXT9KXGpDT2R0R1NrfUxZcoZSYHuPVmSBl1pohqBfbY2rZHKTtWp4mr5wfqDIDAwPEw4OERQVFRYZIiUmJi82Pz83QVFXPEhdaEBMZXNCUGt7RlNwg0lYdotNXHySUGCBmlRliaZbbJGzYnOZv2l6ocpvganVDQ0QFBERExcZGxweKC0yMTM8Sk05RFpjPUhjcj9LaXtBTm6CQ1FziUZUd49IVnqVSlp/nk5giaxWaZO8XnGdyWV6p9Ztg7HhDw8RFhQVFxofIiQlLTM8PjY+UVk6RF5sPEdmeT5Ka4I/TG+IQU5yjkJPdJNCUHWXRFN7oUlbh7JRZZPDWW6e0mF4qd9qgrXrERIUGRgZHB8kKC0uMDdFSTc/VmI6Q2BzPEZmfj1IaoY+SW2NP0pvkT5Kb5Q9Sm+XP053o0RXhLVMYZHHVWue1112quVmgbjyFBQYHBweISUpLTU4MzlKUzdAWGk6Q2B4O0VlgjxGaIo9R2qPPUdrkjtFaZM5RGqXO0lzpEBTgrdJXpDKUWme21p0q+ljgLn2FhcbISAjJywtMj1CNDtOXDhAWW86Ql98O0RjhDtFZos8RWePO0RmkThBY5A2QWWVOEZwpT1QgLlGXJDNT2ee3VdyrOxgf7v4GhsfJSUpLjQwNUNMNjxRYzhAWXM6Ql5+OkNhhTtDY4s6Q2OOOUFgjjY+Xo00PmKVNURupjtPf7tEW5DPTWef31Zzru1fgL35HiAjKiouNj0zOEdVNz1SaDlAWHY6QVx/OkJfhTpCYIo5QV+MNz5bijQ7WYoyPGCUNENupzpOf71CW5DQS2eh4VV0sO5egb/6CAoNEAgKDRAICg0QCQsOEQsNDxMQERMXFxkcIh0iKDMiJzJBKC05TC4zQVc3O0piP0JUbURGWXRERFh3QkFWekJAVn9FQluICAsNEAgLDhEJCw4RCgwPEg0PERQTFRcbGh4jKiAlLjolKjZGKi89UTI2RVs6Pk9nQ0VYcUhIW3dIRlp5R0NYfUlEWoRNSWCPCAsOEQkLDhEKDA8SCw0QEw8RExcWGhwhHSMpMSMoM0AnLTpMLTJBVjU5SWA/QlRsSElcdkxMX3tNSl1+Tkldg1FMYYxXUmmXCQsOEQkLDhIKDA8TDQ4RFRIUFhoaHiInICYvOCUrN0YqLz5QMDRFWzk9TmZER1pzTU5ifVJRZIFTUGOFVVJmjFpXbJZfXXSiCQsOEgkLDxILDBAUDhASFhUYGh0dISgtIygzPicsOkosMUFVNDhIYD5BVG1KTWB7U1VphVdYbIpZWW2QXFxymGFieKJmaIGtCQsOEgoLDxMMDRAUEBEUFxgbHiEgJCwzJSo2QiovPU4xNERZOTxNZUVIWnVRVWmEWV1yjlxfdZVeYXicYmV+pGdrha5scY24CQsOEgsLDxMNDhEVExQWGRweIiYkJzA4KS05Ry8zQVM3OkleQURUbU1RY35YXnKNXmN6l19lfZ5iaIOnZm2JsGtzkbpxeZnDCgsOEwsMDxQODxEVFhcYGyAiJyooKzU9LjI+TDY6R1k+Q1JmSE5fdlNbboZbZXqUX2iAnmFqhaZkbYuwaXOTum55nMV0gKXOCgsOEwwMEBQQEBMWGRocHiQnLTAtMjtDNTtHVD1EUmJETV5wTFdqf1Rhd41baICZXWqFo2Bti61kcZO4anicxHB/pc92h6/aCwsPEw0NEBUSExQYHR8hIiovNTgzO0dNO0RUYEFMX25GU2l6TFtzhlJifpJXZ4WdWWmKp11tkrRjc5rBaXukzXCDrtp3jLnlDAwPFA4PERYWFhgbIyYpKjA3QUM4QlNbPkpgbUJPaXlGVHGDSlp5jU5fgZZRY4agVWeNrVpslrxgc6DKZ3uq126FteR2j8HwDQ0QFRERExgbHB0fKi40NDU9TFI7Rl1pPktneEFPboJEU3SLRlZ6k0laf5pLXYWlT2OOtFZqmMNccqPSZHuu4GuFuu10kcf5Dw8SFxQVFxsgIyUnLzU/QjdAVV47RmJzPkpqgEBNcIlBUHSQQ1J4l0NTfJ1FV4OpS1+OulJomcpZcKTZYHqw52mFvfRykcv/ERIUGRgZHCAmKi4xMjlITjhBWmg7RmR6PUlqhT5Lb44/THKUP010mD9Nd59AU4CtRlyNv05lmdBWb6bfXXmz7WaFwPlwks7/FBUYHR0fIiYrLzg7NDtOWDlCXG87RWR/PEdpiT1JbZE9SW6WPEhumTtIcp89T36vQ1mMw0tjmtRTbqfjW3m18GSFw/xuk9H/FxgcISIkKS4uND9GNj1SYTlCXXU7RGOCPEZnjDxGapI7RmqVOURplzhFbqA6THyyQFeMxklim9dRbqnmWXm482KGxv5sldP/GhwgJicqMDYxN0ZRNz5UaDlBXXk7Q2KFO0VljTtEZpI5Q2STN0BklTVCa6A4Snu0PlaMyUdindpQbqzpWXu79WKJyf9sl9b/HyAlLCsvOEA0OUpaOD9WbjlBXHw6Q2CGO0NijDpCYpA4QF+QNT5gkzNBaqE2SXq2PVaNy0Zjnt1PcK7rWX299mKMy/9tmtj/CQsOEQkLDhIKDA8TCw0QFA0PEhYTFRcdGx8jLCIoMkApMD1SMThJYTlBVHBAR158Q0pigkNHYYRAQ16FQEJdikNDYZFIR2ebCQsPEgkMDxIKDA8TDA4RFQ8RFBgWGRwiHiQqNCUsN0crM0JXMztNZztDWXVCSWKARUtlhURIYodDRWCJRUVikElJZ5hQT2+jCQsPEgoMDxMLDRAUDQ8SFhIUFhsZHiIoIScwPCcuPE0tNUVcNT1Qaz5FXHpES2WER0tniUZJZYtHSGWQS0tpmFJScKJaWnqtCQsPEwoMDxQLDRAVDhATFxQXGh4dIigvIyo1QikwP1IwNkhgOD9Tb0FHX35HTGeISU1ojUpMaJJNTmyZU1Rzo1tdfa5kZ4i5CQsPEwoMEBQMDhEVEBIUGRgbHiIgJS01Jiw5RysxQVUyOEpjPEFWckVKYoFLT2mMTVBrkk9RbppUV3WlW1+AsGRpi7xsdJfHCgsPEwsMEBQNDhEWEhQWGhseIicjJzE6KS07Si8zRFg3O01mQUVadktPZoZRVG2RU1ZxmVZad6RcYYGwY2qNvWt0mclzf6bTCgsPFAsNEBUODxIXFRcYHB8iJywmKjU/LDA+TjM3R1s8QFJqSExge1JXbYtXXHSXWV55ol1jgq5ia428aXSZyHF+ptR5iLLeCgwPFAwNEBUQERMYGBocHyImLDAqLjlDMTVDUjk+TWBESVpwT1dqg1hhdpNbZH2eXWeDqmFsjLhmc5jFbXyk0nSGsd59kb7pCwwQFQ0NERYREhUZGx0gIiYqMTYuM0BJNjxLWT9HV2lKVGZ6VGB2jFpngJpcaYamXmyNsmJyl8BoeaLOboKv23aMu+d/mMjyCwwQFQ4OEhcTFBcbHyElJysvOT40O0lTPEVXZURQZXZMW3OGU2SAlVdoh6FZa42tXW+Vu2F1n8lnfKvXboW35HaQxPGAnNH7DAwQFg8PExgXFxkeJCcsLzE3Qkk5Q1VhQExjdEVUb4NLXHuQUGOFnVNmi6hWaZK1Wm+bw191pdJmfrHgbYi+7XaTy/mAoNf/DQ0RFxERFBocHB4iKy81OTY+Tlc8R19vQU5rgERUdY1IWn6YS16FoU1ijK1RZ5W8V26fy111qtpkfrboa4nD9XSV0P9/o9z/Dw8SGBUVFx0iJCYpMDZBRjhCWGU9SWZ6QE5wiUJSd5NEVX2cRViDpUhdi7JNZJbDVG2i0lp1reFhf7ruaYrH+nOX1P9+peD/EREUGhkaHCEoKzAzNDtLVDpEXm89SWmCP0xwj0BPdphAUHqfQVN/qENZirdKYpfJUWyk2Vh1sedggL30aIzL/3KZ1/99p+P/FBUYHh4fIygsMTpANj5SXzpEYXc8SGqIPkpvkz5Lc5o9S3WgPU58qkBWibxGYJjOT2um3lZ2tOxegcH4Z47O/3Gc2v98quX/FxgcIyMlKjAwNkNMNz9WaTpEYn08R2mMPEhtlTxIb5s6R3CgOUp5rD1Tib9EX5nTTWup41V3t/Beg8X7Z5HS/3Gf3f99ref/GxwhKCgrMzozOUlXOEBZcDpEYoI7RmeOO0ZqljpFapo4RGyfN0h3rjtSiMJCX5rWS2yr5lR5uvJehsj9Z5TV/3Ki4P9+sOn/ICEmLi0xO0Q1O05gOUFadjpDYYU7RWWPOkRmlDhCZZc2QmmeNUd2rzlRicVBX5vYSm2t6FR7vPReicr+aJjX/3Om4f9/tOr/CgwPEwoMEBQLDRAVDA4SFxASFRsXGh0lISctOyszP1Q0PU9rO0ZdfUFMaItDTWySQUprlD5HaZY+RWqaQUdtoUZMc6hNUnuwCgwQFAoNEBQLDREWDQ8TGBIUFx0aHyMrJCs0Qy02RVs1P1NwPUhhgUJNao1CTW2TQElrlj9GappBR22gRUt0qExSe7FVW4W6CgwQFAoNEBUMDhEWDxEUGRUYGiAeIykyJy46Si84SWA3QVdzPkljhENMa49DS2yUQUhrmEFHbZ9FS3KoS1F7sVRahbteZpHFCgwQFAsNERUNDhIXEBIVGxgbHiQhJy85KTA+TzE5TGQ5Qll2QElkhkRMa5BESmuVQ0hrm0VKcKVLUHmwU1mEvF1lksdpc5/RCgwQFQsNERYODxIYEhQXHBsfIykkKjQ/LDJCVDQ7TmY8RFt4Q0tmh0ZNa5BGS2uXR0tuoExQdqxTWYK6XWWQx2hzn9Nzga7eCwwQFQwNERYPEBMYFRcZHh8jKC4nLThELzVFWDc9UWlAR156SE5oiUtPbJJLT26bTlN0p1VagLVdZY7EZnKe03GArt98jrzpCwwQFQwOERcQERQZGBocISImLTQqMDxJMjhJWztBVWxFTGJ9TVNsjFBVcJZSWHWhV15/sF1njMBlcpzPbn+s3XiMu+mDmsnzCwwRFg0OEhcRExYbGx0gJCUqMjktM0FONTxNYEBHW3FLU2mDUlt0kVZeeZ1YYoGrXWmNu2Nym8trfarac4m5532Wx/KIo9T8CwwRFw0OExkTFBgdHSAlKSgtOEAwN0dUOkFUZ0VPZHlQXHSMV2N+m1lmhahca462YXKaxmZ7p9VuhbbjdpDE8ICd0fuKqt7/DAwSGA4PFBoVFhofISQqLywxPkc1PE5dP0lecUpXb4VTY3+XV2iIpVlrj7NdcJnBYXek0GeAsd9uir/sd5XN+IGi2f+Mr+X/DA0SGQ8QFBwYGBwiJSgwNjE3RlE7RFhqRFFqf0tcepJRZYeiVGmOr1dtl71cc6HLYXqt2WeDuedujcb0d5nT/4Gm3/+Ns+r/DQ0SGhIRFR0dHSAnLDA4QDc/UF4/S2R4RFRzjEldgZxNYoqpUGeStlRsnMVac6fTYHyz4WaFwO5ukMz6d53Z/4Gq5P+Nt+7/Dw8TGxUVGCAjJCctMjhDTDpFXG1ATWyFQ1R5lkZag6JIXouuTGSVvVFroMxXdKzbXn246WWIxfVtk9H/dqDd/4Gt5/+NuvH/EREVHRoaHCQpLDI4NT1PWzxHZHk/TXGOQVJ6nEJVgaZEWYqyR2GWw05qo9RVdLDiXX+972SKyvptltb/dqTh/4Kx6/+OvfP/FRUYIB8gJCouMz1FOEFXaDxIaII+THKUP094nz9RfqlAVYi2RF6XyEtpptpTdbToW4DB9GSNzv5tmtr/d6fk/4K07f+OwPX/GBkdJCUnLTQyOEdTOUJdczxIaYk9SnGYPUt1oTxNeqo9Uoa5QVyXzUlpqN9SdrftW4PF+GSQ0v9tnt3/eKvn/4O47/+Qw/b/HB0iKyotNj81PE9fOkNfezxHaY48SG6aO0hxoTlJd6o6UIW8P1yX0EhpqeJRd7nwW4XI+2ST1f9uoeD/eq/p/4W78f+Rx/f/ISIoMi4zPks2PlRqOkRggTtGZ5A7RmqZOUZtnzdHdKo5T4S+PluY00Zqq+RRebvyW4jK/GWX1v9wpeH/fLPq/4i/8f+Uyvf/Cg0RFQsNERcMDhIYDxEUHBQWGSIeIiYzKzI9UTZBVHA+S2WIQlBwl0JQdJ5ATXOhPUpypD1JdapATHuxRFGCuUtXisBTYJPGCg0RFgsOEhcNDxMZEBIVHRYZHCUiJy06LjdEWThEWXY/TGiLQlBxmEFPc50/S3KhPUhypj9Kd65DTn+3SVWIwFFdkshbaJ3QCw0RFgwOEhcNDxMaERMXHhodICklLDRCMTpKYDpFXXpATWqNQk9xmEFNcZ0/SXChP0hzqUJLerJHUoS9T1qPx1lmm9Flc6jaCw0RFgwOEhgOEBQaExUZIB0hJS4pMDpJND1PZjxHYH1CTWuOQ05wl0FLcJxASXCjQkp1rEZPfrhOWIrEV2OY0GNxpttxgbTkCw0RFw0OEhgQERUbFhgbIiEmKzQtNEBQN0BTaj9JY4BETm2PRU5wl0NLb51ES3KlR096sU5Xhb9XYpTMYnCj2W+As+V9kcLvCw0SFw0PExkREhYcGRseJSUqMTowN0ZWOkNXbkJMZoJHUG6QR09wl0dOcZ9JUXeqT1eCuFdikMdhcKHWbX+x43qQwe+HoND4DA0SGA4PFBoSFBceHB8iKSguN0EyO0tbPEZcckRPaoVJU3GSSlNzmkxUd6RRWoGyWGSPwmFwn9Jrf7Dhd47A7oOez/iPrNz/DA4TGQ4QFRsUFRkgHiInLioxPkg0PVFhPklheEdSb4pMV3aWT1l6oFNdga1ZZo69YHGezml+rt5zjL/rfZrO94mo2/+Vtef/DA0TGg8QFR0VFxwiISUtNCwzQ082P1ZoQUxnfktXdZBRXXyeVWGDqlloj7pfcp3KZn2s2m6JvOh3lsv1gqPY/42w5P+YvO7/DA0THA8QFh8XGB4mJCgxOy82SFg6Q1txRlJuh09efJpVZIaoWGqQt11xnMdjeqrWaYW55XGRx/F6ndT9hKrg/4+26/+bwfT/DQ0UHRARFyAaGyAqJys2QjQ7TmE/SmN7Sll3klFkhqVWapC0WXCbw153p9JkgLXga4vC7XKWz/l7otz/hq/m/5G78P+cxvj/DQ4UHhISGCIeHyQuLTI+SzlCV2xDUW6HSl6BnlBmjq9UbJi/WHOkzl57sdxkhL7pa4/K9HOb1/98p+L/h7Pr/5K/9P+dyfv/Dw8UHxYVGiQkJis1NDpIVz1KY3lEVXiUSF6Hp0xkk7dQa57HVnSr1l19uORjiMXwa5PR+3Of3P99rOb/iLfv/5PD9/+fzf3/EREWIBsbHigrLjU/OEFVZj9NbYdDVX2eRVuJrkhhlb1NaqLOVHSw3lt/vutjisr3a5fW/3Sj4f9+sOr/ibzy/5TG+f+g0P//FRUZIyEiJi8wNkJOOkVgdT9OcpFBU3+kQleJsURelcJKaaXUUnS05FqBwvFijc/8a5rb/3Wo5f9/tO3/i8D1/5bK+/+h0///GRkeKCcpMDk0PE5dO0dmgD5NdJg/UH2nP1SHtEFclcZHaKbZUHW36VmDxfZikNL/bJ7e/3ar5/+BuO//jcP2/5jN/P+j1v//HR8kLywwO0Y3QFdrPEhpiT1Mc5w9TXqoPFGEtj9alclFZ6fdT3a47FmFx/hjk9X/baHg/3iv6f+DvPH/j8f3/5rQ/P+l2f//IiQrNzA2RFQ4Qlx2O0hqjjxKcZ07S3eoOk+Dtz1ZlctEaKjfTne67liHyfpjltb/b6Xh/3qy6v+Gv/H/ksr3/53T/P+o2///Cw4SGAwPExoOERUeEhQZIxodIi8oLjZKN0JUcUBQbI9EVXmgRFV9qEFRfKs+TnuvPk5/tUFRhb1FVo3FS12XzFNloNNcb6nZDA4SGQ0PFBsPERYfFBYbJR4hJjQtNT9TOkdceUJRcJNEVXmhQlN7p0BPeqo+TXuwQE6At0NTiMBJWZLJUGGc0llsp9pkd7HgDA4TGQ0PFBwQEhcfFhgdJyImLDoyO0hdPUpif0NSc5ZEVHmhQlF5pkBNeapATXyxQ1CDukdWjcVOXpjPV2ij2GJ1r+Fvg7roDA4TGg4QFRwSExghGRsfKicsM0E2QFBlQE1nhEVTdZhFU3mhQlB4pUFOeatDT3+0R1SHvk1ckspWZp/VYHKs322Bueh7kcbxDA8TGg8QFR0TFRkiHR8jLSwyOkg6RVdsQ1BsiUZVd5lGU3mgRFB5pURQfK1HVIO4TVuOxFVlm9BfcancbIC353qRxfGIodP6DQ8UGw8RFh4VFxsjICQoMi84Q1E8SV5zRFNxjUdWeZtHVHqhRlJ7qEhUgbFNW4u+VWSYy19xp9hqgLbleJHF8Iah0/qUseD/DQ8VHA8SFx8WGB0mIyguNzI8S1k+TGV6RVR1kUhWe51IVXykSVaArE1bibhVZJbGXnGl1WmAteN1kMXvg6HT+pCw4P+cvev/DQ8WHhASGCEXGiApJSs0PjM/UmI/TWqBRlV5lUlXfqBKV4CpTlyHtFVkk8JdcaLRZ3+z4HOPw+1/n9L5i63f/5e76/+ixvT/DQ8WIBASGSQZGyMtJy46RjVAWGpATm6IR1Z7m0tZgaZPXYexVWWSvl1xoM5mfrHdcI3B63qc0PeFqt3/kbfp/5zC8v+mzPr/DQ8WIhESGiYbHSUxKTBATzZCXHJCUHKOSll/oVBfhq5WZ5G7XHGfy2R9r9psi7/odZjN9X+l2/+Ksub/lL7w/5/I+P+p0f//DQ8XIxITGygdHyg2LDNFVzlFYXpFVHeVTl+FqVVokbhacZ7IYXyt12iIvOVwlMvyeaDY/IKt4/+Nue3/l8P1/6HN/P+s1v//Dg8XJBQVHCohIyw7MThLXz9LaIJJW3+eUWaPslZvncRceavUY4O64mqPyO9ym9T5e6fg/4Wz6v+PvvL/mcj5/6TR//+t2f//EBAXJhcYHi0nKjNCN0BUaUNTco1KYYmoUGqZvVZzp89cfbbeY4jD62uU0PZzoNz/fKzm/4a47/+Rw/b/m8z8/6XV//+v3P//EhIZJxwdIjEuMz1MPElhd0RYfZlJYpCyTWugxlR1r9dbgL3mY4zL82uY1/x0peH/frHr/4i98v+Tx/n/ndD+/6fY//+x3///FhYcKSMkKjg0PEtbPk5thUNZhKNGYJS5SmqjzFF1s95agsLtY4/P+Gyc2/91qeX/f7Xu/4rB9f+Vy/v/n9T//6nb//+z4v//GhshLiktNkM4Q1lsP1B1kkFXhqpDXpW9SGml0U92tuNZg8XyYpHT/Gyf3v92rej/gbnw/4zE9v+Xzvz/otf//6ze//+15f//HyEoNS81Q1E6R2N7PlB4mj9Vha5BXJTBRmim1U52uOdYhcf1YpTU/22i4P94sOn/g7zx/4/H9/+a0fz/pNn//67g//+35///JSgxPzM8TmE7SWmGPU54nj1Tg7A/WpPDRGem2Ex2uOlXhsj2YpbV/26l4P96sun/hr/x/5HK9/+d0/z/p9v//7Hi//+66P//DRAVHQ8SFyETFRsoGRwjMiUpMkY1P1BrQlNwkkhbgqhHXIexRViHtUNWh7hDVoq+RViQxUldmMxPZKHTVmyp2l51suBnfrrmDhAVHhASGCIUFhwpHB8lNSowOU47R1p2RVd3mEhchKpHWoexRFeGtENVh7lEV4zASFuTyE1hnNBUaabXXHKv32V8uOZwh8HsDhAWHhETGSMWGB4qICIpODA3QVZATWSASFl8nUlchatGWYawRFaGtEVWibpIWpDCTF+Yy1JnotRacKzcZHq25G+GwOt7k8ryDhEWHxIUGSQYGiAsJCcuPTY/S2BEU22ISlyAoUlchqxHWYawRliHtUhajb1MXpXGUmafz1lvqdljebTiboa/6nqTyvKIodT5DxEXIBIVGyYaHCIvKC00QzpGVmpGWHWPSl6EpElch6xHWoexSFqLuEteksFRZZzLWG6n1WF5st9shb7oeZTK8oaj1fqUseD/DxIYIhMWHCcbHyUyLDM8Sj1MYXRHWnyWSl6Hp0lcia5IW4u0S16QvFBjmcZXbKTRYHew3GuFveZ3lMrxhaPW+pOy4v+gwOz/DxIZJBMWHiodISk2LzhFUz9Qan5HW4GcSV2Jqklci7FKXY+5TmKWwlVqoc1edq7ZaYO75HWTye+Do9b6kLLi/53A7f+pzPb/DxIbJhMXIC0eIy07MTxNXUBScodHW4WiSVyKrkpcjbZNYJS/VGieylx0qtZngrjic5LH7oCi1fiNseH/mb/s/6XK9v+v1P7/DxEbKRQXITAgJTFBMj9VZ0BSd49HWoenSVyMsk1fkbtTZ5rGW3Kn0maBtt9xkMXrfaDT94mv4P+Vvev/oMj1/6rS/P+z2v//DxEcLBQXIzMiJzVHNEFbcEFTepZHWoirTF+Pt1JmmMJbcqTPZYCz3G+Pw+l6n9H1ha3f/5C66v+bxfP/pc/7/67Y//+33///DxEcLhUYJDYkKjlMNkNgd0JUfJpKXouwUmaVvlpyosxjf7LabY7B53ec0POBqt39i7fo/5XC8f+fzPn/qNX//7Hc//+54///EBIdLxcaJTknLj5SOUdlfUZZgKBQZZG2WHGgx2B+sNdpjMDlcpnP8Xum2/uFs+b/j77v/5nI9/+i0f3/q9n//7Tg//+85v//ERMdMBodKDwsNERZPk1shUtgiKZTbpy/W3uu0mOIvuJslc3vdaHZ+n6u5P+Iue3/kcT1/5vN+/+l1v//rt3//7bj//++6f//FBUfMh8iLEAzPU5iQ1Z2jk1nk7BUdKjJXIG53WSOyOxtm9X3dqfg/4Cz6v+KvvL/lMj5/57R/v+n2f//sOD//7jm///A7P//FxkiNCYqNEY6R1xvRVyCmkxrnLpTd7DSW4TA5WSSz/Nun9v9d6vl/4G37v+MwvX/lsz7/6DV//+q3P//s+P//7vp///C7v//HB4nOC40QVE9T2t+RV+LpUprocJReLTZWobE62SU0vduot7/eK/n/4O77/+Oxvb/mc/8/6PY//+s3///teX//73r///E8P//IiYvPzM+UGA/U3aNRF+QrkhrpMhPeLbeWYfG7mOW1PpupN//erHo/4W98P+QyPf/m9L8/6Xa//+v4f//uOf//8Dt///H8f//KC46SjdFXXE/VHyYQl6RtEZqpMxOeLfhWIjH8WOX1Pxvpt//e7Po/4e/8P+Syvb/ndP7/6jb//+x4v//uuj//8Lu///J8v//ERMaJhUXHy4bHig6JCk1SzI7TGdDUm6OTWKJq09mlLlNZJW/S2KWwktimMdNZJ3MUWmj0lZvq9lcdbLfY3265GuFwep0jsjuEhQbJxYZITAdICo8KC06UDhDVXBIWniXT2WOsE9mlbpNZJW/TGOXw05km8hRaKHPVW6o1Vt0sNxifLjiaoXA6HOOx+59mM/zEhUcKRcaIjIfIy0/LTNAVj9MYHtMYIKfUGeSs09mlrtOZZfATmWaxVFon8tVbqfSW3Su2WJ8t+Bqhb/nc47H7X2Yz/OIpNf5ExYdKhkcJTQiJzFDMjpIXUVVbIVPZYqmUGmVtk9nl7xPZ5rBUWmex1Vupc5adK3WYXy23WmFvuVyj8fsfZrP84il2PmUseH/ExcfLBkeJzclKjZHN0JSZkhceJBPaJCsT2mYuE9omr9QaZ7FU22ky1lzrNNfe7TbZ4S943GPxup7mtDyh6bZ+pOz4v+fwOv/ExghLxofKzonLjxNO0ldcEpgg5pPaJWxTmiavE9pncJSbKLJV3Gq0F15stllgrzhb43F6XqZz/GGptn5krTi/5/B7P+qzfX/ExgjMhsgLj4pMkJUPU5ofEpiiqJNaJi2Tmicv1BqocZUb6fOWnaw1mOAud9si8Pnd5jN8ISm2PiRtOL/ncHs/6nN9f+z2P7/ExglNhshMUMrNUhbP1Jxhkpjj6pMZpq7Tmiew1JspMtYc6zTYH223GqJwOV1lsvugqXW94+z4f+bwez/p831/7HX/f+64P//ExgnOhsiM0ctOE5jQFV4j0likq9MZpu+UGqhyFZwqdBeerLZaIa94nSVyeyApNX1jbPg/pnA6/+kzPX/rtb9/7ff//+/5f//ExgoPRwjNUsuO1NpQVZ9lklilLNOZ53CU26lzFx4r9ZmhbrgcpPG6X+j0/OLst/8l7/q/6HL9P+r1fz/tN3//7zk///D6v//ExgoPx0kN04wPlhvQleBm0pjlbZRbKDGWnar0mWEuN1xk8XnfaLS8oix3/uTvur/nsnz/6fT+/+w2///uOL//7/o///G7f//FBkpQR8mOVEzQV10RFqEn05ombpYdKfLY4O12W+SxOV6otLxhbDe+o+86f+Zx/L/o9H6/6vZ//+04P//u+b//8Ls///I8P//FRoqQiIpPFM3RmJ5SF+Io1Vxn79ggbHTa5HC4nag0e+Ard76irno/5TE8f+dzvn/ptb//6/e//+35P//vur//8Tv///K8///FxwsQyYuQFY9Tmp/TmiQqFt8qsZljL7cb5vO7Hmp3PiDtef/jcDv/5fK9/+g0/3/qdv//7Lh//+55///wOz//8fx///N9f//GyAvRS43SFtEWXaIU3KcsV2EttBnlMnlcaHX9Huu4/6Fuuz/j8Tz/5nO+v+j1v//rN7//7Tk//+86v//w+///8nz///P9///ISY0SDVCVGRIY4SUVHinvF6JvtlomM/tcqXc+nyx5v+Hve7/kcf1/5vQ+/+l2f//ruD//7fm//++7P//xfD//8z1///R+f//Jy88TjtOZHJKaZChU3uuxl2Lw+BnmdLycqfe/X2z5/+Iv+//k8n2/53S+/+n2v//sOH//7nn///B7f//yPL//872///U+v//LjhIWD9WdIJJa5mtUnyyzluMxeVmmtP1cqje/3615/+JwO//lMr1/5/T+v+p2///s+L//7vo///D7v//yvL//9D2///W+v//",Ac=[18,18,18],T2=4,A2=()=>Uint8Array.from(atob(Nr.slice(Nr.indexOf(",")+1)),s=>s.charCodeAt(0)),R2=`
vec3 encodeCloud(vec4 here,vec4 forwardProbe){
  vec3 z=vec3(0.366198897,0.134262994,-0.275174707);
  z.x+=dot(here,vec4(1.277418733,-0.015025591,0.033948246,-0.054025095))+dot(forwardProbe,vec4(-0.311197579,0.271531582,0.210917369,-0.400828719));
  z.y+=dot(here,vec4(-0.417457312,0.209872246,0.117479317,0.218027711))+dot(forwardProbe,vec4(0.257973343,-0.316028833,-0.372143656,0.654579163));
  z.z+=dot(here,vec4(-0.756864607,-0.054217078,-0.142410845,-0.085491978))+dot(forwardProbe,vec4(0.984206140,0.002771091,0.007539529,0.004924851));
  return .5+.5*tanh(z);
}
`,F2=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,As=`
uniform vec3 sun;
uniform vec3 lightTint;
uniform float evening;
uniform float marine;
uniform float gold;
uniform float alps;
uniform float frost;
uniform float storm;
uniform float liftFade;
uniform float air;
uniform float now;
float sat(float x){return clamp(x,0.,1.);}
float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),
             mix(hash12(i+vec2(0.,1.)),hash12(i+1.),f.x),f.y);
}
float fbm(vec2 p) {
  float n=noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.5*noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.25*noise(p); n+=.125*noise(2.07*p);return n*.5333;
}
${ir}
vec3 skyBase(vec3 d){
  float h=clamp(d.y,0.,1.),mu=clamp(dot(d,sun),0.,1.);
  float hot=pow(mu,8.);
  vec3 zen=mix(vec3(.011,.074,.361),vec3(.009,.025,.073),evening);
  vec3 middle=mix(vec3(.098,.282,.884),vec3(.033,.073,.177),evening);
  vec3 horizon=mix(vec3(.61,.839,1.17),vec3(1.36,.683,.223)+hot*vec3(1.083,.398,.083),evening);
  vec3 sky=mix(middle,zen,smoothstep(.04,.52,h));
  sky=mix(sky,horizon,exp(-h*mix(10.8,13.8,evening)));
  sky*=mix(vec3(1.),vec3(.78,.85,.98)-vec3(.126,.11,.047)*frost,alps*smoothstep(.02,.41,d.y));
  sky=mix(sky,sky*vec3(.987,1.89,1.01)+vec3(.02,.025,.012),alps*(1.-frost)*smoothstep(.011,.42,h));
  vec3 sunGlow=(.088*hot+.36*pow(mu,42.)+1.93*pow(mu,283.)+7.*pow(mu,2230.)
    +35.*smoothstep(.999935,.999962,mu))*lightTint;
  if(gold+marine>.001){
    vec3 cinder=mix(vec3(.058,.046,.14),vec3(1.42,.426,.192),exp(-4.4*h));
    sky=mix(sky,cinder,(.35+.39*air)*gold);
    vec3 overcast=mix(vec3(.711,.808,.877),vec3(.078,.119,.212),smoothstep(.014,.47,h));
    overcast+=vec3(.113,.102,.108)*hot;
    sky=mix(sky,mix(overcast,overcast*vec3(.37,.42,.74)+hot*vec3(.317,.172,.145),air),.918*marine);
  }
  vec3 reflected=cloudCeiling(d,3.25);
  return mix(sky,reflected,.723-.35*air)+sunGlow*(.673-.48*evening)*(1.-.96*marine);
}
vec3 skyColor(vec3 d){
  float mu=sat(dot(d,sun));
  float disc=42.*smoothstep(.999978,.999994,mu);
  vec3 direct=lightTint*(disc+.088*pow(mu,28.)+.63*pow(mu,652.))*(1.-.981*marine)*(1.-storm);
  vec3 high=cloudCeiling(d,.07);
  vec3 c=high+direct;
  if(air>.001){
    // Above the lower deck a long, sunlit slant path gives way to a
    // shorter blue column. Separate the slow dome from fine cirrus in
    // the measured radiance, so the dusk field keeps its real structure.
    vec3 base=cloudCeiling(d,4.75);
    float detail=dot((high+.043)/(base+.043),vec3(.23,.65,.12));
    float up=smoothstep(.009,.482,d.y);
    float back=pow(mu,7.);
    vec3 clear=mix(vec3(.124,.266,.539),vec3(.006,.061,.203),smoothstep(.062,.675,d.y));
    float haze=exp(-max(d.y,0.)*8.31);
    vec3 path=mix(clear,vec3(.886,.72,.488)+vec3(1.,.49,.172)*back,haze);
    float veil=smoothstep(.898,1.413,detail)*smoothstep(.061,.192,d.y);
    vec3 silk=vec3(.32,.388,.473)+vec3(1.63,.869,.391)*(.25+back)*(.57+.29*up);
    vec3 clearSky=mix(path,silk,pow(veil,1.38)*.86);
    clearSky+=vec3(.773,.459,.26)*(.185*back+1.733*pow(mu,128.));
    clearSky=mix(clearSky,high*(1.+.46*(detail-1.)),.093+.283*haze);
    c=mix(c,clearSky+direct,air*(1.-.84*marine));
  }
  if(storm>.001){
    vec2 slopes=d.xz/(.25+max(.0,d.y));
    float cloud=.64*fbm(slopes*.95+now*.0028)+.36*fbm(slopes*3.73-now*.005);
    vec3 cold=mix(vec3(.245,.275,.341),vec3(.102,.132,.188),smoothstep(-.15,.64,d.y));
    cold*=.73+.57*cloud;
    cold+=vec3(.079,.085,.088)*pow(max(0.,dot(d,sun)),6.);
    if(storm>.999)return mix(c,cold,.29);
    c=mix(c,cold,.29*storm);
  }
  vec2 uv=.72*d.xz/(max(.001,d.y)+.121);
  uv=mat2(.9,.435,-.435,.9)*uv;
  float cover=fbm(uv*vec2(1.51,2.3)+now*.0011);
  float streaks=fbm(uv*vec2(4.16,6.27)+now*.0027);
  float low=1.-smoothstep(.04,.31,d.y);
  float n=smoothstep(.552,.814,cover*.51+streaks*.58);
  float fringe=smoothstep(.23,.94,n)*(1.-.67*smoothstep(.28,.72,n));
  vec3 wisps=mix(c*.69+vec3(.42,.456,.52),c*.24+vec3(.061,.064,.099)+lightTint*(.088+fringe*.72),evening);
  c=mix(c,wisps,n*smoothstep(.014,.072,d.y)*(.042+.081*low));
  if(evening>.18&&d.y>.008){
    // A separate high layer catches the low sun after the cloud base
    // falls into shadow. Angular projection avoids a painted sky dome.
    vec2 q=vec2(d.x*3.6+d.z*.87+now*.0011,d.y*18.65);
    q.y+=.32*noise(q*vec2(1.63,.35));
    float sheets=.73*fbm(q)+.27*fbm(q*vec2(4.2,3.64));
    float haze=smoothstep(.065,.187,d.y)*(1.-smoothstep(.36,.742,d.y));
    float rim=smoothstep(.462,.638,sheets);
    float glow=.13+pow(sat(dot(d,sun)),3.2);
    vec3 slender=vec3(.058,.064,.108)+vec3(1.02,.693,.412)*glow*(.078+rim*.42);
    c=mix(c,slender,.073*smoothstep(.53,.713,sheets)*haze*evening);
  }
  if(marine>.002){
    float deck=smoothstep(.28,.72,cover*.82+streaks*.24);
    vec3 haze=mix(vec3(.58,.67,.749),vec3(.13,.167,.203),deck);
    haze+=lightTint*pow(sat(dot(d,sun)),13.)*.35;
    c=mix(c,haze,marine*(1.-air)*(.67-.42*low));
  }
  return c;
}
`,ta=`varying vec2 vUv;
uniform mat3 viewToWorld;
uniform vec2 screen;
uniform vec3 eye;
uniform vec2 lens;
uniform vec2 clipRange;
uniform sampler2D zbuf;
vec3 sight(vec2 uv){return viewToWorld*vec3((uv*2.-1.)*lens,-1.);}
float rangeOf(float z){return clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));}
`,P2=As+ta+`
uniform highp sampler3D vapor;
uniform highp sampler3D erosion;
uniform float zTravel;
uniform float fidelity;
uniform float fieldY;
uniform float fieldSize;
uniform float hazeVisibility,inland;
uniform vec2 drift;

uniform highp sampler3D sunScatter;
${R2}
vec4 cloudDescriptor(vec4 cell){
  return vec4(sqrt(cell.g),sqrt(cell.a),sat(.61+2.4*(cell.r-.5)),sqrt(cell.b))*2.-1.;
}
// The learned first layer compresses visibility at this point and a second
// up-sun probe to 3 coordinates. The rest of the network is a 22.8 KiB LUT.
float solarBounce(vec4 cell,vec3 p,vec4 angles){
  vec3 beam=normalize(vec3(.094,.181,-.976));
  vec4 forwardProbe=texture(vapor,p+beam*(20./128.));
  vec3 z=encodeCloud(cloudDescriptor(cell),cloudDescriptor(forwardProbe));
  const vec3 dimensions=vec3(${Ac.map(s=>s.toFixed(1)).join(",")});
  vec4 bins=texture(sunScatter,(z*(dimensions-1.)+.5)/dimensions);
  float coded=dot(angles,bins);
  return ${T2.toFixed(4)}*coded*coded;
}

float jitter(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 march(vec3 d, float limit, bool sunset){
  // The ocean resets its coordinates every 72 x 1280 m. Keep the axis of
  // travel stationary through the fog blend as well. The alpine field
  // uses independent world coordinates and can scale in every direction.
  vec3 size=sunset?vec3(914.,744.,1280.):vec3(1470.*fieldSize,593.*fieldSize,1280.*mix(1.,fieldSize,alps));
  size=mix(size,vec3(2194.,399.,1570.)*fieldSize,inland);
  vec3 origin=sunset?vec3(0.,67.,0.):vec3(0.,fieldY,0.);
  vec3 entry=(eye+vec3(drift.x,0.,drift.y)-origin)/size+vec3(.5,0.,.036);
  if(sunset)entry.x=(eye.x+16.*sin(.019*now))/size.x+.5;
  vec3 vdir=d/size;
  if(!sunset){
    // Rotate the daytime field off the direction of travel to break the
    // corridor into smaller, detached trade-wind cumulus.
    mat2 turn=mat2(64.,-34.,34.,64.)/72.;
    entry.xz=turn*entry.xz+vec2(.762,.321);
    vdir.xz=turn*vdir.xz;
    // A continental moisture band spans several 3-D tiles. Its drift
    // is continuous with the same world-space wind as the cloud cells.
    entry.xz+=inland*vec2(.064,-.261);
  }
  float pitch=(d.y>=0.?1.:-1.)*max(abs(d.y),.00001);
  float a=((sunset?.002:.454)-entry.y)*size.y/pitch;
  float b=(.999-entry.y)*size.y/pitch;
  float lo=max(1.7,min(a,b)),hi=min(max(a,b),limit);
  if(hi<lo)return vec4(0.);

  float mu=sat(dot(d,sun));
  float broad=pow(mu,8.);
  float aureole=pow(mu,82.);
  float angle=3.*(1.-sqrt(clamp(.5-.5*dot(d,sun),0.,1.)));
  vec4 angles=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-angle));
  float quality=37./fidelity;
  float root=1./length(vdir);
  float j=.5+.084*(jitter(gl_FragCoord.xy)-.5);
  float t=lo+(j+.13)*root*.0021;
  vec3 twilight=min(skyBase(d),sunset?vec3(.74,.672,.547):vec3(.621,.863,1.15));
  vec3 L=vec3(0.);float T=1.;
  float lift=1.-smoothstep(95.,257.,eye.y);
  vec3 shadow=sunset?vec3(.012,.026,.057):vec3(.133,.199,.324);
  vec3 ambient=sunset?vec3(.083,.137,.244):vec3(.39,.48,.56);
  for(int i=0;i<94;i++){
    if(t>hi||T<.012)break;
    vec3 p=entry+vdir*t;
    // Warp the tile on long scales to prevent successive banks from
    // repeating. The large-scale drift is independent of rider speed.
    vec3 q=p;
    float channel=0.;
    float stretch=1.;
    if(sunset){
      float s=p.z-now*(.46/1280.);
      float clear=smoothstep(.146,1.06,.42+.42*cos(4.537856*s+2.03)+.26*sin(7.330383*s-2.84));
      // 24, 162 and 41 full turns across the 72-tile floating origin.
      // The crosswind shears high towers more than the low deck.
      float front=sin(p.z*3.57792497+.7);
      q.x+=.027*sin(p.z*2.094395)+.014*sin(p.z*14.137167+p.y*4.)+
           (p.y-.144)*.095*front;
      q.z+=.023*sin(p.x*10.52+p.y*5.8)*sin(p.z*1.5707963);
      // Lift one flank at a time. All frequencies have an integer number
      // of cycles across the 72-tile origin and are continuous at a rebase.
      float side=smoothstep(-.12,.12,p.x-.5)*2.-1.;
      float push=sin(6.7195176*s+1.48)+.46*cos(13.7008346*s-.53);
      float curl=sin(p.y*8.2+side*2.7+10.733775*s);
      float flank=smoothstep(.038,.21,abs(p.x-.5));
      q.x+=.027*push*(.42+.58*flank)+.011*curl*flank;
      q.z+=.033*side*flank*(.46+.54*cos(4.3633231*s));
      stretch+=1.67*clear+flank*(.172+.138*side*push+.078*curl);
      q.y=(p.y-.122)*stretch+.122+
          .033*sin(p.x*14.33+2.1*front)*smoothstep(.082,.448,p.y)+.026*flank*side*push*smoothstep(.02,.17,p.y);
      channel=(.092+.016*cos(37.69911*p.z)-abs(p.x-.5+.019*push))*lift;
      channel-=.168*(1.-lift)+.141*smoothstep(.128,.411,p.y);
      if(q.y>=.992){
        t+=root*clamp((q.y-.903)/stretch,.015,.163);
        continue;
      }
    }
    vec4 m=texture(vapor,q);
    vec4 probe=m;
    float sdf=(m.r-.5)*.2;
    if(sunset){
      sdf=max(sdf,channel);
      float throat=lift*(1.-smoothstep(.056,.193,abs(q.x-.5)));
      m.g=mix(m.g,1.,.78*throat);
      m.a=mix(m.a,.74,.31*lift+.38*throat);
    }else{
      float tail=.027*sin(12.56637*q.z-1.3)*sin(12.56637*q.x+.47);
      if(inland>.001){
        float front=sin(q.x*3.24+q.z*2.691)+.51*cos(q.z*1.92-q.x*4.78);
        sdf+=inland*(.028-.046*smoothstep(-.481,.892,front))-.004*inland;
      }
      sdf=max(sdf+.028+.017*alps,.486+tail+.021*m.a-q.y);
    }
    float rayScale=root/(1.+abs(d.y)*(stretch-1.));
    if(sdf>.019){
      float advance=max(.006,sdf-.0093);
      float leap=rayScale*advance*(.86+.127*j)*max(.975,quality*.63);
      if(sunset)L+=T*leap*.000157*m.g*vec3(1.,.666,.27)*(.094+.726*broad+1.33*aureole);
      t+=leap;
      continue;
    }
    // Rotation maps that wrap to 34 X and 64 Z periods. The erosion
    // noise must cover whole periods too, including all higher octaves.
    vec3 detail=q*vec3(sunset||alps>.5?1.97:67./34.,1.71,2.5);
    vec4 n=texture(erosion,detail+vec3(0.,now*.00072,.04));
    vec4 tuft=texture(erosion,detail*4.+n.gba*.052+vec3(.32,now*.0018,.59));
    float fleck=texture(erosion,detail*11.+tuft.bga*.062+vec3(now*.0025,0.,.43)).r;
    float micro=.614*n.r+.358*tuft.r+.171*fleck+.064*tuft.b;
    float density=.5-sdf*163.+(micro-.626)*3.856;
    if(sunset)density+=1.98*(micro-.616)+.52*(tuft.b+n.g-.88);
    else density+=1.87*(micro-.616)+.64*(n.b+tuft.g-.877);
    density=smoothstep(.08,1.03,density);
    if(!sunset)density*=smoothstep(.452,.566,q.y+n.g*.047);
    // Keep the view navigable when the route passes through a cloud.
    if(sunset){
      float window=smoothstep(5.,36.,t);
      float pass=smoothstep(.031,.084,abs(p.x-.5))+.74*smoothstep(148.,325.,t);
      density*=window*sat(pass+.083);
    }
    float stepSize=rayScale*max(.00212,.0019+t/root*.00246)*quality;
    stepSize*=mix(1.97,.91,smoothstep(0.,.43,density));
    if(density>.009){
      float single=sunset?m.g:m.b;
      float sky=m.a;
      float scatter=single*(.934+micro*.145);
      float darkening=.759+.251*micro+.061*n.g+.096*tuft.g;
      float softness=smoothstep(.075,.96,sky);
      vec3 colour=shadow*(.75+.31*micro)+ambient*softness;
      if(sunset){
        float rim=pow(max(.0,scatter),2.06);
        float altitude=.69+.412*smoothstep(.095,.448,q.y)+.28*lift;
        float mist=pow(single,.6)*(.052+.138*broad);
        float volume=sky*.148*(.24+.78*broad);
        vec3 ivory=vec3(1.12,.872,.541);
        vec3 silver=vec3(2.16,1.372,.592);
        float glow=.135+.403*broad+2.1*aureole;
        // Map the scalar in-scattering estimate into the existing warm
        // exposure. Keep the thin, bright direct rim on its own path.
        float indirect=solarBounce(probe,q,angles);
        float transport=indirect*(.069+.036*broad)+.071*(mist+volume);
        // Dynamic detail below the resolution of the offline light field.
        // A sunward offset exposes the bright side of each turbulent fold.
        float slope=0.;
        if(fidelity>23.){
          float above=texture(erosion,detail+vec3(.003,now*.00072+.006,.0075)).r;
          slope=n.r-above;
        }
        float veil=1.-smoothstep(.23,.92,density);
        float enrich=clamp(.901+.731*slope+.27*(tuft.r-.463)+.133*(fleck-.43),.523,1.42);
        float wrap=smoothstep(.031,.68,single+.387*indirect);
        float facing=max(0.,.72*slope+.33*(tuft.r-.38)+.12*veil);
        float glint=wrap*facing*(.191+.252*broad+.46*aureole);
        colour+=ivory*(transport+scatter*.119);
        colour+=vec3(.068,.106,.16)*softness*sqrt(single);
        colour+=silver*glint;
        darkening*=enrich;
        colour+=silver*rim*glow;
        colour*=altitude*darkening;
      }else{
        float diffuse=pow(scatter,.97);
        float fresh=smoothstep(.468,.621,q.y+n.b*.022);
        colour+=vec3(1.35,1.27,1.17)*(.068+.928*diffuse+.286*sky)*(.608+.392*fresh);
        colour+=lightTint*(.234+.61*broad+1.39*aureole)*diffuse;
        colour*=.762+.28*micro+.137*tuft.r;
        colour*=darkening;
      }
      if(gold>.001){
        vec3 blue=mix(vec3(.178,.097,.156),vec3(.045,.043,.103),single);
        vec3 dusk=mix(blue,colour*vec3(1.341,.713,.476),smoothstep(.08,.961,single+.27*sky));
        dusk+=vec3(1.,.417,.167)*(.157+.79*broad)*single;
        colour=mix(colour,dusk,gold*(sunset?.518:.931));
      }
      if(marine>.001){
        vec3 pewter=mix(vec3(.063,.101,.153),vec3(.87,.912,.98),sky*.58+single*.45);
        vec3 slate=colour*vec3(.514,.554,.703)+vec3(.018,.025,.061);
        colour=mix(colour,sunset?slate:pewter,marine*.88);
      }
      float dist=sunset?smoothstep(288.,2670.,t):smoothstep(1048.,6720.,t/fieldSize);
      colour=mix(colour,twilight,dist*.687);
      float trans=exp(-density*stepSize/root*(sunset?163.:97.));
      L+=T*(1.-trans)*colour;
      T*=trans;
    }
    t+=stepSize*(.921+.158*j);
  }
  return vec4(L,1.-T*smoothstep(.012,.068,T));
}
// A second volume for a dense, low stratus ceiling. Integrate in distance
// order and terminate at the first opaque surface from the depth buffer.
vec4 stratus(vec3 d,float limit){
  float T=1.;
  vec3 L=vec3(0.);
  float t=23.;
  float j=.14*(jitter(gl_FragCoord.xy)-.5);
  float hi=min(limit,3700.);
  for(int k=0;k<26;k++){
    float stepSize=20.+t*.19;
    stepSize=min(stepSize,hi-t);
    if(stepSize<=0.||T<.016)break;
    vec3 p=eye+d*(t+stepSize*(.5+j));
    vec3 q=(p+vec3(3.4*now,0.,now*.45))*vec3(.00083,.00163,.00094);
    vec4 f=texture(erosion,q);
    vec4 fluff=texture(erosion,q*3.2+f.gba*.29);
    float head=p.y-fieldY+484.*(f.r-.51)+247.*(fluff.b-.52)+96.*(fluff.a-.43);
    float mass=smoothstep(-152.,168.,head);
    float lower=smoothstep(.61,.89,.67*f.b+.33*fluff.r)*.68;
    float mist=.000051+.000044*f.g+.0019*mass+.00082*lower;
    float a=1.-exp(-mist*stepSize*smoothstep(20.,202.,t));
    vec3 tint=mix(vec3(.232,.26,.319),vec3(.308,.345,.41),.65*fluff.g+.35*f.r);
    tint*=1.-.26*smoothstep(.06,.63,d.y);
    L+=tint*T*a;
    T*=1.-a;
    t+=stepSize;
  }
  return vec4(L,1.-T);
}
${m2}
void main(){
  vec3 ray=sight(vUv);float k=length(ray);
  vec3 d=ray/k;
  float depth=rangeOf(texture2D(zbuf,vUv).x)*k;
  float surfaceDistance=depth;
  if(depth<11.&&air>.02)depth=3300.;
  if(depth<8.||hazeVisibility<.002){gl_FragColor=vec4(0.);return;}
  if(storm>.999){gl_FragColor=stratus(d,depth);return;}
  vec4 daytime=vec4(0.),flight=vec4(0.);
  if(air<.999)daytime=march(d,min(depth,6800.*fieldSize),false);
  if(air>.001)flight=march(d,min(depth,3080.),true);
  float veil=1.-inland*(1.-smoothstep(.044,.295,d.y))*.914;
  gl_FragColor=mix(daytime,flight,air)*(veil*hazeVisibility);
  if(storm>.001)gl_FragColor=mix(gl_FragColor,stratus(d,depth),storm);
  gl_FragColor=airColumn(gl_FragColor,d,surfaceDistance);
}`,U2=As+ta+D2+p2+d2+`
uniform sampler2D sceneTex,opaqueTex;
uniform sampler2D cloudsTex;
uniform vec2 sunScreen;
uniform vec2 focal;
uniform float flare;
uniform float boost;
uniform float grain;
uniform float velo;
uniform float optics;
uniform float motion;

${h2}
vec3 base(vec2 uv){
  vec3 c=texture2D(sceneTex,uv).rgb;
  vec4 v=texture2D(cloudsTex,uv);
  return c*(1.-v.a)+v.rgb;
}
void main(){
  vec2 p=vUv-.5;
  vec2 uv=.5+p*(1.-optics*(.046-.092*dot(p,p)));
  float edge=dot(p,p),depth=rangeOf(texture2D(zbuf,uv).x);
  vec3 color=base(uv);
  if(depth<11.)color=texture2D(sceneTex,uv).rgb;
  vec2 asp=vec2(screen.x/screen.y,1.);
  // Keep the frame centre sharp. Preserve the direction of travel
  // through an apex even as the driver's eyes look into the bend.
  float perimeter=smoothstep(.151,.69,length(p*vec2(1.323,.98)));
  float scale=1./max(1.92,depth);
  float nearFade=smoothstep(.94,1.78,depth);
  float distant=1.-smoothstep(15.,115.,depth);
  float vignette=perimeter*nearFade*optics*motion;
  if(air>.001)vignette*=1.-.93*air*(1.-smoothstep(4.92,5.17,depth));
  vec2 zoom=(uv-focal)*((velo*(.003+.018*distant)+boost*(.016+.035*distant+.03*scale))*mix(.16,1.,distant));
  vec2 advance=(uv-focal)*velo*.458*scale;
  vec2 stepUV=mix(advance*.44+zoom*.55,opticalFlow(uv-.5,depth,boost)+zoom*(.144+.64*boost),measured);
  stepUV*=vignette;
  float pixels=length(screen*stepUV);
  if(pixels>.84){
    stepUV*=min(1.,screen.y*.061/pixels);
    int taps=pixels<5.?4:(pixels<12.?7:10);
    float stride=.94/float(taps);
    float shift=(hash12(gl_FragCoord.xy)-.5)*.69;
    vec3 streak=color*1.57;
    for(int i=0;i<10;i++){
      if(i>=taps)break;
      vec2 v=uv+stepUV*((float(i)+.5+shift)*stride-.47);
      vec3 sampleRGB=texture2D(sceneTex,v).rgb;
      if(depth>11.)sampleRGB=base(v);
      streak+=sampleRGB;
    }
    color=streak/(float(taps)+1.57);
  }
  if(roof.x>.001)color=portalLight(color,sight(uv)*depth,texture2D(opaqueTex,uv).a);
  vec2 toward=sunScreen-uv;
  float radial=length(toward*asp);
  vec3 halo=vec3(0.);
  if(flare>.001){
    float visibility=step(.9999,texture2D(zbuf,sunScreen).x)*(1.-texture2D(cloudsTex,sunScreen).a);
    float rays=0.;
    for(int i=0;i<10;i++){
      vec2 q=uv+toward*(float(i)+hash12(gl_FragCoord.xy))*.092;
      rays+=step(.99991,texture2D(zbuf,q).x)*(1.-texture2D(cloudsTex,q).a);
    }
    float veil=(.013+.063*evening+.069*air)*rays*.1*pow(max(1.-radial,0.),3.)*smoothstep(0.,17.,depth);
    float streak=.075*exp(-abs(toward.y)*428.)*exp(-radial*3.);
    vec2 ghost=(p+(.5-sunScreen)*(-.92))*asp;
    float rim=exp(-abs(length(ghost)-.289)*103.);
    float glint=exp(-length(ghost)*19.);
    halo+=lightTint*(veil+optics*visibility*(streak+.007*rim));
    halo+=vec3(.015,.043,.059)*glint*visibility*optics;
  }
  vec3 bloom=vec3(0.);
  if(max(color.r,max(color.g,color.b))>1.26||radial<.212||boost>.01){
    for(int i=0;i<8;i++){
      float a=2.4*float(i);
      vec2 delta=vec2(cos(a),sin(a))*(2.+float(i)*.7)/screen;
      bloom+=max(base(uv+delta)-1.19,vec3(0.));
    }
  }
  color*=1.-ambientContact(uv,depth);
  if(depth<25.){
    vec3 pos=eye+sight(uv)*depth;
    float tyre=max(contactShadow(pos,tread[0],tread[1]),contactShadow(pos,tread[2],tread[3]));
    color*=1.-tyre*(1.-smoothstep(18.,25.,depth));
  }
  color+=bloom*.0046+halo*flare;
  if(marine>.002&&air<.998){
    // Low sea haze gets denser toward the horizon. The same fog leaves the
    // board and breaker readable while concealing only the distant islands.
    float column=1.-exp(-.0027*max(0.,min(depth,2400.)-26.));
    vec3 ray=normalize(sight(uv));
    float bank=1.-smoothstep(.032,.268,ray.y);
    vec3 haze=vec3(.464,.554,.633)+.119*pow(sat(dot(ray,sun)),5.);
    color=mix(color,haze,marine*column*bank*.582*(1.-air));
    color=mix(color,color*vec3(.725,.828,.888),marine*(1.-air)*.68);
  }
  color=expose(color,uv);
  color*=1.-.382*edge;
  color=film(color*1.024);
  if(storm>.001){
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color=mix(color,mix(vec3(luma),color,.675)*vec3(.958,.978,1.013),storm);
  }
  if(marine>.001){
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color=mix(color,vec3(luma),marine*(.274-.146*air));
  }
  color=mix(color,vec3(.814,.851,.902),liftFade);
  color+=grain*(hash12(gl_FragCoord.xy+fract(now))-.5)/214.;
  gl_FragColor=vec4(color,1.);
}`,os=`
float cloudShade(vec3 p,float t,float travel){
  vec2 a=(p.xz+vec2(-.74*t,travel+.46*t)+p.y*vec2(.42,-.68))*.00872664626;
  float k=sin(1.87*a.x+2.*a.y)+cos(2.41*a.x-a.y)+.73*sin(4.29*a.x+4.*a.y)+.21*sin(9.31*a.x-6.*a.y);
  return 1.-.32*smoothstep(.43,2.05,k);
}`;function E2(){const t=new Uint8Array(1048576),o=new Float32Array(8**3*3);let a=1291231;const n=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a&16777215)/16777216);for(let r=0;r<o.length;r++)o[r]=.063+.874*n();for(let r=0;r<64**3;r++){const f=(r%64+.5)/8,l=((r>>6)%64+.5)/8,c=((r>>12)+.5)/8,h=f|0,u=l|0,d=c|0;let p=2,m=2;for(let g=-1;g<=1;g++)for(let x=-1;x<=1;x++)for(let v=-1;v<=1;v++){const w=3*((h+g&7)+8*(u+x&7)+64*(d+v&7)),b=h+g+o[w]-f,y=u+x+o[w+1]-l,k=d+v+o[w+2]-c,z=b*b+y*y+k*k;z<p?(m=p,p=z):m=Z(m,z)}t[4*r]=Math.round(255*V(1.106-Math.sqrt(p))),t[4*r+1]=Math.round(255*V(1.92*(Math.sqrt(m)-Math.sqrt(p)))),t[4*r+2]=n()*255,t[4*r+3]=n()*255}const i=new xi(t,64,64,64);return i.minFilter=i.magFilter=lt,i.format=Vt,i.wrapS=i.wrapT=i.wrapR=_e,i.needsUpdate=!0,i}const ce=s=>({value:s});function V2(){return{sun:ce(new be(.44,.46,-.83).normalize()),lightTint:ce(new $e(1,.84,.65)),windEast:ce(new Fe),shelter:ce(0),roof:ce(new be),gold:ce(0),marine:ce(0),alps:ce(0),frost:ce(0),storm:ce(0),liftFade:ce(0),evening:ce(.22),air:ce(0),now:ce(0),zTravel:ce(0),tangent:ce(new be),fieldY:ce(200),fieldSize:ce(1),inland:ce(0),hazeVisibility:ce(1),drift:ce(new Fe)}}function pn(s,e,t,o,a,n,i,r,f=0){const l=!!(n.alpine||n.extreme);if(n.extreme&&(f=Number(n.snow||0)),s.alps.value=+l,s.frost.value=f,s.windEast.value.set(.034*S(i*.018)+.023*S(i*.00613),.04*E(.013*i)-.028),s.shelter.value=.737*(n.cover||0)+.221*(n.bore||0),s.roof.value.set(n.cover||0,n.bore||0,n.opening||0),s.now.value=i,s.zTravel.value=l?0:-(r%92160),s.inland.value=0,s.hazeVisibility.value=1,s.storm.value=n.storm??0,s.liftFade.value=n.liftFade??0,s.tangent.value.set(n.dx||0,n.dy||0,-(n.dn??1)),l){s.evening.value=0,s.air.value=0,s.fieldY.value=a.position.y+111,s.fieldSize.value=2.5,s.drift.value.set(i*1.45,-i*.54);const g=s.sun.value.set(-1,n.extreme?.73:.97,-.5).normalize(),x=e.target.position.set(n.x+n.dx*16,n.y+n.dy*10,n.z-n.dn*16);if(e.position.copy(x).addScaledVector(g,128),s.lightTint.value.setRGB(1.118,1.02,.895),e.color.copy(s.lightTint.value),e.intensity=3.84,t.color.setRGB(.427-.21*f,.66-.25*f,1.11),t.groundColor.setRGB(.377+.05*f,.327+.2*f,.342+.39*f),t.intensity=1.024,o.fog.color.setRGB(.682,.84,1.08),o.fog.density=n.extreme?32e-5:247e-6,n.powder){const v=s.storm.value;s.fieldY.value=B(s.fieldY.value,G(-84,a.position.y+18)+84*S(.0057*n.s),v),s.lightTint.value.lerp(new $e(.86,.92,1),v),e.color.copy(s.lightTint.value),e.intensity=B(3.84,.627,v),t.color.lerp(new $e(.755,.824,.957),v),t.groundColor.lerp(new $e(.522,.587,.71),v),t.intensity=B(1.024,1.65,v),o.fog.color.lerp(new $e(.216,.24,.302),v),o.fog.density=B(26e-5,289e-6,v)}return}const c=a2(n),h=s.gold.value,u=s.marine.value,d=V(.028+.054*S(n.s*.0021-1)+.986*c+.968*h);s.drift.value.set(.74*i,s.zTravel.value+.46*i),s.fieldSize.value=1-.153*u,s.fieldY.value=-46-47*u+.788*G(0,a.position.y-84),s.evening.value=d,s.air.value=c;const p=s.sun.value.set(B(.45+.217*h,.076,c),B(.735-.614*h,.112-.061*h,c),B(-.632,-.99,c)).normalize();s.lightTint.value.setRGB(1.087+.22*d,.999-.313*d,.856-.58*d);const m=e.target.position.set(n.x+n.dx*14,n.y+n.dy*8,-n.s+r-14);e.position.copy(m).addScaledVector(p,128),e.color.copy(s.lightTint.value),e.intensity=(3.51-.792*d+.397*c)*(1-.704*u),t.color.setRGB(.55+.076*d,.74-.061*d,1.07),t.groundColor.setRGB(.405+.08*d,.347-.01*d,.285+.23*c),t.intensity=1.07-.331*h+.272*u,o.fog.color.setRGB(B(.44,.61,d),B(.69,.373,d),B(1.01,.266,d)),o.fog.density=B(B(.002,94e-5,D(29,304,n.y)),82e-5,c)}class L2{constructor(e,t,o,a,n){this.tyres=[new Br,new Br],this.cameraFlow=new u2,this.motion=1,this.forward=new be,this.ren=e,this.cam=t,this.world=o,this.light=a;const i=e.extensions.has("EXT_color_buffer_float")||e.extensions.has("EXT_color_buffer_half_float"),r=i?Pn:fc;this.main=new Qo(4,4,{type:r,depthTexture:new lc(4,4,hc)}),this.ambient=new Qo(4,4,{depthBuffer:!1,magFilter:hn,minFilter:hn}),this.haze=new Qo(4,4,{type:r,depthBuffer:!1});const f=new xi(new Uint8Array(n),128,128,128);f.minFilter=f.magFilter=lt,f.format=Vt,f.wrapS=f.wrapT=f.wrapR=_e,f.needsUpdate=!0;const l=new xi(A2(),...Ac);l.format=Vt,l.minFilter=l.magFilter=lt,l.needsUpdate=!0,this.U={...a,sunDepth:ce(null),lightMatrix:ce(new eo),hazeLit:ce(0),ambientTex:ce(this.ambient.texture),occlusion:ce(0),sampleCount:ce(14),sunScatter:ce(l),vapor:ce(f),erosion:ce(E2()),viewToWorld:ce(new e0),eye:ce(t.position),lens:ce(new Fe),clipRange:ce(new Fe(t.near,t.far)),screen:ce(new Fe),zbuf:ce(this.main.depthTexture),sceneTex:ce(this.main.texture),opaqueTex:ce(this.main.texture),cloudsTex:ce(this.haze.texture),cloudSize:ce(new Fe),sunScreen:ce(new Fe),flare:ce(0),boost:ce(0),tread:ce(this.tyres.flatMap(u=>[u.rear,u.front])),angularRate:ce(this.cameraFlow.angle),travelRate:ce(this.cameraFlow.travel),measured:ce(0),focal:ce(new Fe(.5,.5)),motion:ce(1),grain:ce(1),velo:ce(0),fidelity:ce(37),optics:ce(1)};const c=new Me(new ya(2600,24,20),new Ie({uniforms:a,side:cc,depthWrite:!1,vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:As+"varying vec3 dir;void main(){gl_FragColor=vec4(skyColor(normalize(dir)),1.);}"}));c.renderOrder=-999,c.frustumCulled=!1,o.add(c),this.sky=c,this.camera=new dc(-1,1,1,-1,0,1);const h=u=>{const d=new Me(new es(2,2),new Ie({depthTest:!1,depthWrite:!1,uniforms:this.U,vertexShader:F2,fragmentShader:u}));return d.frustumCulled=!1,d};this.meter=new f2(this,h,r),this.contact=h(ta+C2),this.probe=new g2(e,o,a,As,i),this.indirect=new M2(this.U,h,ta,i),this.surfaces=new y2(this.U,h,ta),this.volume=h(P2),this.finish=h(U2)}resize(e,t,o){const a=[68e4,126e4,231e4,83e5][o],n=Z(Math.sqrt(a/(e*t)),window.devicePixelRatio||1),i=G(2,Math.round(e*n)),r=G(2,Math.round(t*n));this.ren.setSize(i,r,!1),this.main.setSize(i,r),this.meter.resize(i,r,o);const f=[3.7,3,2.6,2.48][o];this.haze.setSize(Math.ceil(i/f),Math.ceil(r/f)),this.ambient.setSize(Math.ceil(i*.5),Math.ceil(r*.5)),this.indirect.resize(this.ambient.width,this.ambient.height,o),this.surfaces.resize(i,r,this.indirect.enabled),this.U.sampleCount.value=o===3?19:13,this.U.occlusion.value=o>=2?.86:0,this.U.screen.value.set(i,r),this.U.cloudSize.value.set(this.haze.width,this.haze.height),this.U.fidelity.value=[21,29,37,45][o];const l=o>=2?Math.min(4,this.ren.capabilities.maxSamples):0;this.main.samples!==l&&(this.main.dispose(),this.main.samples=l)}render(e,t,o,a=0){const{ren:n,main:i,haze:r,cam:f,U:l,light:c,world:h}=this;f.updateMatrixWorld(),this.tyres[0].set(this.hero),this.tyres[1].set(this.friend),l.measured.value=Number(this.cameraFlow.sample(f,c.now.value,e,this.view,a)),this.sky.position.copy(f.position),l.viewToWorld.value.setFromMatrix4(f.matrixWorld);const u=Math.tan(f.fov*Math.PI/360);l.lens.value.set(u*f.aspect,u);const d=this.forward.copy(c.tangent.value).transformDirection(f.matrixWorldInverse),p=G(.43,-d.z);l.focal.value.set(.5+V(.5*d.x/(p*u*f.aspect),-.155,.155),.5+V(.5*d.y/(p*u),-.175,.175)),l.liftFade.value=G(l.liftFade.value,this.transition||0),l.motion.value=V(this.motion,0,2);const m=new be().copy(f.position).addScaledVector(c.sun.value,500).project(f);l.sunScreen.value.set(.5+.5*m.x,.5+.5*m.y),l.flare.value=m.z<1?1-D(.84,1.08,G(Math.abs(m.x),Math.abs(m.y))):0,l.flare.value*=1-c.storm.value,l.boost.value=t,l.velo.value=V(e/17,0,1.55),l.optics.value=o?1:0,this.probe.update(),this.mirror?.render(this),l.sceneTex.value=i.texture,n.setRenderTarget(i),n.render(h,f),l.useRelight.value=Number(l.occlusion.value>.001&&this.indirect.enabled&&this.relight!==!1),l.useRelight.value?this.indirect.draw(this,a):(this.indirect.valid=!1,l.occlusion.value>.001&&(l.ambientTex.value=this.ambient.texture,n.setRenderTarget(this.ambient),n.render(this.contact,this.camera)));const g=this.shadow;l.hazeLit.value=g?.map&&this.indirect.enabled?(1-c.storm.value)*(1-c.air.value):0,l.hazeLit.value>0&&(l.sunDepth.value=g.map.texture,l.lightMatrix.value.copy(g.matrix)),n.setRenderTarget(r),n.render(this.volume,this.camera),this.cut&&(this.meter.previousTime=void 0),this.meter.run(n,this.camera,this.view,c.now.value),l.useRelight.value&&this.surfaces.enabled&&this.surfaces.draw(this),n.setRenderTarget(null),n.render(this.finish,this.camera)}}const jt=1024,oa=32,Rc=32,yi=oa*Rc,Xa=3.25,$a=72/oa,B2=`vec2(${jt*Xa}.,${yi*$a}.)`;class N2{constructor(){this.data=new Uint8Array(jt*yi*2);const e=this.texture=new At(this.data,jt,yi,pc);e.wrapT=_e,e.magFilter=lt,e.minFilter=To,e.generateMipmaps=!0}add(e,t,o){const a=(e/72&Rc-1)*jt*oa;o?this.data.set(o,a*2):this.raster(t,this.data,a),this.texture.needsUpdate=!0}raster(e,t=new Uint8Array(2*jt*oa),o=0){const a=e.attributes.position.array,n=e.index.array;t.fill(0,2*o,2*(o+jt*oa));for(let i=0;i<n.length;i+=3){const r=n[i]*3,f=n[i+1]*3,l=n[i+2]*3,c=a[r+1],h=a[f+1],u=a[l+1];if(Math.max(c,h,u)<-16)continue;const d=a[r]/Xa+jt/2-.5,p=a[f]/Xa+jt/2-.5,m=a[l]/Xa+jt/2-.5,g=Math.max(0,Math.ceil(Math.min(d,p,m))),x=Math.min(jt-1,Math.floor(Math.max(d,p,m)));if(x<g)continue;const v=-a[r+2]/$a-.5,w=-a[f+2]/$a-.5,b=-a[l+2]/$a-.5,y=Math.ceil(Math.min(v,w,b)),k=Math.floor(Math.max(v,w,b)),z=(p-d)*(b-v)-(m-d)*(w-v);if(Math.abs(z)<1e-8)continue;const M=(b-v)/z,C=(v-w)/z;for(let T=y;T<=k;T++){let A=M*(g-d)-(m-d)*(T-v)/z,P=C*(g-d)+(p-d)*(T-v)/z,R=2*(o+T*jt+g);for(let N=g;N<=x;N++,R+=2,A+=M,P+=C){if(A<-1e-5||P<-1e-5||A+P>1.00001)continue;const j=c+(h-c)*A+(u-c)*P;t[R]=Math.max(0,Math.min(255,128+8*j)),t[R+1]=Math.max(0,Math.min(255,191+112*j))}}}return t}}const Fc=2.37;function Pc(s){const e=s*Math.PI*2/8192;return{x:1940+183*Math.sin(e*3)+107*Math.sin(e*5),s:s+4390+112*Math.sin(e*4),rise:.992+.29*Math.sin(e*3+.8)}}function j2(s){const a=new Uint8Array(1048576).fill(255);for(let i=0;i<1024;i++){const r=Pc(i*8),f=255*Math.sqrt((16+8/r.rise)/768);for(let l=32;l<1024;l++){const c=l*8-2304;if(c<2016)s[i*2048+512+c/4]>=37&&(a[i*1024+l]=0);else{const h=(c-r.x)/Fc;if(h<128||h>2040)continue;const u=Math.round((r.s+h*.32)*.25)&2047;s[u*1024+512+Math.round(h/4)]>=f&&(a[i*1024+l]=0)}}}for(let i=-32*1024;i<1048576;i++){const r=i&1048575,f=i-1024&1048575;a[r]=Math.min(a[r],a[r-1&1048575]+8,a[f]+8,a[f-1&1048575]+11,a[f+1&1048575]+11)}for(let i=1048576+32*1024-1;i>=0;i--){const r=i&1048575,f=i+1024&1048575;a[r]=Math.min(a[r],a[r+1&1048575]+8,a[f]+8,a[f-1&1048575]+11,a[f+1&1048575]+11)}const n=new At(a,1024,1024,uc);return n.wrapT=_e,n.magFilter=lt,n.minFilter=To,n.generateMipmaps=!0,n.needsUpdate=!0,n}const I2=os+`
uniform float zTravel,coastal;
uniform sampler2D bed,reefField;
uniform float reefOrigin;

vec3 islandWater(vec2 p,vec3 V,float d){
  float t=waterClock.y;
  vec2 wind=vec2(.00034*p.x-p.y/5120.,p.y/1536.+.00029*p.x);
  vec4 gust=seaNoise(wind+vec2(.00041,-.00027)*now);
  vec4 trade=textureLod(waterMap,wind/vec2(3.,5.)+vec2(.00032,-.00017)*now,3.);
  vec4 weather=textureLod(polarMap,wind/vec2(2.,5.)+vec2(-.00016,.00014)*now,3.65);
  vec2 drift=(weather.ag-.5)*.071+(trade.rg-.5)*.013;
  vec2 wave=vec2(.00091*p.x+p.y/3072.,p.y/512.-.00058*p.x)+drift;
  vec4 w=seaNoise(wave+vec2(.001,-.003)*t);
  vec4 crossSea=seaNoise(vec2(wind.y,-wind.x)*vec2(3.,4.)+vec2(.002,.001)*t+.76*drift.yx);
  vec4 chopSea=texture2D(waterMap,wave*vec2(3.,6.)+vec2(.003,-.012)*t,-.28);
  vec2 packet=vec2(.00178*p.x+p.y/1536.,p.y/384.-.00103*p.x);
  vec4 roll=polar(packet+t*vec2(.002,-.006));
  vec2 shift=(roll.ga-.5)*.043+(w.bg-.5)*.019;
  vec4 froth=polar(wave*vec2(7.,5.)+shift+vec2(.012,-.021)*t);
  float broad=1.-smoothstep(845.,5470.,d);
  float breeze=smoothstep(.271,.683,.28*gust.b+.27*trade.r+.45*trade.b);
  float breaking=smoothstep(.05,.95,breeze+.31*marine);
  vec2 swell=(w.rg-.5)*.31+(crossSea.gr-.5)*vec2(-.135,.264);
  vec2 slope=(swell+(chopSea.rg-.5)*.312)*(.69+.52*breaking)*(.61+.39*broad);
  float nearWater=1.-smoothstep(18.,228.,d);
  if(nearWater>0.)slope+=nearWater*(chop(mapped.xy)*.406+oceanNormal.xz);
  // Near land the same cloud shadow crosses trees, road and water.
  // Offshore, softer patches and changing wind roughness dominate.
  float remote=smoothstep(127.,1086.,d);
  vec3 drifted=at+vec3(drift.x,0.,drift.y)*819.*remote;
  float localShade=cloudShade(drifted,now,zTravel);
  float overcast=smoothstep(.264,.726,.56*weather.a+.27*weather.g+.17*gust.r);
  float sunlight=mix(localShade,.63+.39*overcast,.59*remote);
  float skies=smoothstep(.223,.729,trade.b*.31+gust.b*.26+.43*weather.g);
  float light=(1.-1.39*(1.-sunlight))*(.653+.59*skies);

  // The near chart is rasterised from the actual coast geometry. Its
  // levels give local depth and the land fraction over 3, 16 and 150 m.
  const vec2 span=${B2};
  vec2 uv=vec2(.5,0.)+vec2(at.x,-at.z-zTravel)/span;
  float nearCoast=(1.-smoothstep(1300.,1570.,d))*(1.-smoothstep(19.,58.,at.z-cameraPosition.z));
  float origin=(-cameraPosition.z-zTravel)/span.y;
  vec2 rim=textureLod(bed,uv,0.).rg;
  float beach=textureLod(bed,uv,2.25).g;
  float shelf=textureLod(bed,uv,4.8).g;
  float bay=textureLod(bed,vec2(uv.x,max(uv.y,origin+8./span.y)),6.).g;
  float depth=max(0.,16.-31.875*rim.r+at.y);
  vec2 sandBar=(trade.gr-.5)*213.+(gust.gb-.5)*116.+(w.gb-.5)*33.;
  vec2 sandUV=uv+sandBar/span;
  sandUV.y=clamp(sandUV.y,origin-59./span.y,origin+1620./span.y);
  float sand=textureLod(bed,sandUV,4.64).r;
  float under=mix(depth,max(3.6,15.77-31.875*sand),smoothstep(1.3,5.1,depth));
  float floorLight=max(0.,exp(-under*.138)-.09);
  float reef=sat(.92*floorLight+.35*smoothstep(.02,.55,shelf)+.29*smoothstep(.01,.48,bay));

  // A continuous coast-distance chart follows both offshore island chains.
  // Its wide sampling footprint hides the 8 m terrain grid. The wave
  // slows and refracts as it crosses the bank and approaches the shore.
  vec2 atoll=vec2(at.x+2308.,reefOrigin-at.z+4.)/8192.;
  float reefs=255.*texture2D(reefField,atoll,.46).r;
  float charted=max(smoothstep(337.,544.,abs(at.x)),1.-nearCoast)
                *(1.-smoothstep(3910.,5250.,d));
  float vicinity=sat(.67*shelf+.81*bay+.41*beach);
  float sandbank=mix(255.,128.*(1.-vicinity),nearCoast*smoothstep(.003,.098,vicinity));
  float range=mix(sandbank,reefs,charted);
  float barrier=max(.03,range+(gust.g-.5)*34.+(trade.g-.5)*57.+(roll.a-.5)*23.+(w.b-.5)*8.);
  float lagoon=(1.-smoothstep(4.,161.,barrier))*(.37+.44*trade.r+.23*gust.b);
  float basis=max(reef*nearCoast,lagoon);
  float coral=.39*roll.g+.21*chopSea.b+.24*crossSea.g+.16*gust.b;
  float shallow=sat(basis*(.72+.58*coral));

  float phase=.123*barrier+6.44*(1.-exp(-barrier*.028))+1.17*waterClock.x;
  phase+=1.43*w.g+.74*roll.g;
  float width=min(3.141593,fwidth(phase));
  float visible=1.-smoothstep(.4,3.07,width);
  float pulse=cos(phase);
  float band=1.-smoothstep(33.,69.,abs(barrier-77.));
  float exposure=smoothstep(.315,.62,.39*gust.g+.29*trade.b+.32*crossSea.g);
  float energy=band*exposure*(.65+.61*breeze);
  float breaker=mix(.134,smoothstep(.811-.075*width,.986,pulse),visible)*energy;
  float remains=mix(.27,smoothstep(.095,.948,cos(phase-.869)),visible)*energy;
  float foamBody=smoothstep(.188,.782,.41*froth.r+.32*roll.g+.27*chopSea.a);
  float principal=.29+.64*foamBody+.23*froth.g;
  float lines=breaker*principal+remains*(.07+.42*foamBody);
  float tide=depth*1.42+1.71*waterClock.x+2.4*w.b+.72*roll.g;
  float washline=smoothstep(.24,.96,cos(tide));
  float fringe=sat(.72*rim.g+.87*beach+.51*exp(-depth*.82));
  float wash=(fringe+(.19+.49*washline)*shelf)*principal*nearCoast;
  float surge=(1.-smoothstep(3.,21.,range+8.*(w.g-.5)))*principal*charted;
  float crest=.64*w.g+.26*chopSea.g+.1*crossSea.b;
  float caps=smoothstep(.674,.856,crest)*smoothstep(.406,.727,chopSea.b+.24*froth.r);
  float foam=sat((.11+.51*breaking)*caps*broad+.72*wash+.84*surge+.92*lines);

  // Shade the lee of the front. Breaking foam scatters sunlight a little
  // into the nearby trough and the shallow bed focuses narrow moving rays.
  slope*=1.+.58*energy*visible*sin(phase);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 refl=reflect(-V,n);
  float horizonView=smoothstep(-.24,.17,refl.y);
  float offshore=smoothstep(.239,.78,.35*trade.g+.22*gust.b+.43*weather.a);
  vec3 water=mix(vec3(.001,.029,.081),vec3(.004,.126,.188),offshore);
  water*=.89+.22*roll.a+.087*(crossSea.b-.5);
  float vent=smoothstep(.286,.759,.32*roll.g+.31*crossSea.b+.22*trade.a+.15*froth.g);
  vec3 coralBed=mix(vec3(.008,.185,.218),vec3(.012,.328,.347),vent);
  vec3 brightBed=mix(vec3(.026,.378,.342),vec3(.209,.626,.511),vent);
  water=mix(water,coralBed,smoothstep(.027,.651,shallow));
  water=mix(water,brightBed,smoothstep(.389,1.,shallow));
  if(seaDetail>.5&&nearWater>0.){
    vec2 bedUV=mapped.xy+refract(-V,n,.75).xz*min(8.,under);
    vec4 sunFocus=polar(bedUV*.062+vec2(.013,-.019)*t);
    float clarity=nearWater*shallow*smoothstep(.049,.68,V.y);
    water+=vec3(.107,.26,.178)*sunFocus.b*clarity*(.41+.78*vent);
  }
  water*=light*(.807+.294*dot(n,sun))*(.84+.315*coral);
  water*=1.-.216*energy*visible*(.5+.5*sin(phase-.46));
  water+=vec3(.016,.112,.077)*light*remains;
  water*=mix(vec3(1.),vec3(.782,.534,.716),gold*(1.-.5*air));
  water*=mix(vec3(1.),vec3(.726,.718,.787),marine);
  float fresnel=.022+.356*pow(1.-sat(dot(n,V)),4.67);
  vec3 sky=min(skyBase(vec3(refl.x,abs(refl.y),refl.z)),vec3(1.47));
  sky=mix(vec3(.129,.192,.276),sky,.49+.51*horizonView);
  vec3 scattered=mix(vec3(.367,.476,.611),vec3(.948,1.1,1.16),skies);
  float incidence=smoothstep(.013,.411,refl.y);
  sky=mix(sky,scattered,(.096+.312*incidence)*(1.-.72*overcast));
  sky*=.91+.08*weather.g;
  vec3 sea=mix(water,sky*vec3(.472,.611,.791),fresnel*(.261+.739*light));
  vec3 halfway=normalize(V+sun);
  float facet=sat(dot(n,halfway));
  float glitter=.176*pow(facet,58.)+2.64*pow(facet,630.)+9.23*pow(facet,2260.);
  sea+=lightTint*glitter*smoothstep(.59,1.,sunlight)*(.18+.82*broad)*(1.-.92*marine);
  vec3 spray=mix(vec3(.244,.467,.491),vec3(1.1,1.28,1.39),.21+.71*foamBody);
  spray*=light*mix(vec3(1.),vec3(1.11,.716,.472),gold)*(1.-.37*marine);
  sea=mix(sea,spray,foam);
  vec3 offshoreAir=mix(sea,horizon*vec3(.41,.638,.913),1.-exp(-d*.000106));
  if(d>4750.)offshoreAir=mix(offshoreAir,skyBase(-V),.58*smoothstep(4750.,14100.,d));
  return offshoreAir;
}
`,Q2=Sc+`
uniform vec4 waterClock;
uniform float zTravel;
attribute float stepMetres;
uniform vec3 waterPhase;
// Project only waves the stretched ocean grid can resolve. Analytic
// derivatives keep their normals synchronised as the grid recentres.
vec3 swell(vec2 p,out vec3 normal){
  vec3 o=vec3(0.),tx=vec3(1.,0.,0.),tz=vec3(0.,0.,1.);
  for(int i=0;i<5;i++){
    float f=float(i);
    float a=f*1.73-.6;
    vec2 d=vec2(cos(a),sin(a));
    float k=.29*pow(1.79,f), w=sqrt(9.8*k);
    // Anchor wave angle to whole milliradians per metre and per second.
    vec2 wave=vec2(k*d.x,.001*round(1000.*k*d.y));
    float phase=dot(p,wave)+.001*round(w*1000.)*waterClock.x;
    float amp=.175*pow(.57,f)*(1.-smoothstep(.69,2.08,k*stepMetres));
    float c=cos(phase),s=sin(phase);
    o+=amp*vec3(c*d.x*.56,s,c*d.y*.56);
    vec3 slope=amp*vec3(-s*d.x*.56,c,-s*d.y*.56);
    tx+=slope*wave.x;
    tz+=slope*wave.y;
  }
  // Where the camera is low keep the board and shoreline contact on
  // the high-resolution strip. Long swells reappear beyond that strip.
  float range=distance(cameraPosition.xz,p-vec2(0.,waterPhase.x));
  if(stepMetres<21.){
    vec3 swell=crossSwell(p,waterClock.x,stepMetres)*smoothstep(27.,91.,range);
    o.y+=swell.x;
    tx.y+=swell.y;
    tz.y+=swell.z;
  }
  normal=normalize(cross(tz,tx));
  return o;
}
`,O2=As+`
varying vec3 at;
varying vec3 mapped;
uniform vec3 horizon;
varying vec3 oceanNormal;
uniform sampler2D waterMap;
${Cc}
${I2}
void main(){
  float d=length(cameraPosition-at);
  vec3 V=normalize(cameraPosition-at);
  vec3 water=vec3(0.);
  // Keep the distant reef and its shore break in the water chapter too.
  float chart=max(coastal,smoothstep(282.,537.,d));
  if(chart<1.)water=surfWater(mapped.xy,V,d,oceanNormal,at.y);
  if(chart>0.)water=mix(water,islandWater(mapped.xz,V,d),chart);
  gl_FragColor=vec4(water,1.);
}`;let en,Uc;async function jr(s){const e=new Uint8Array(await Jo("art/"+s+".bin"));if(e.length!==1024*1024*4)throw Error("Invalid ocean tile "+s);const t=new At(e,1024,1024,Vt);return t.wrapS=t.wrapT=_e,t.generateMipmaps=!0,t.minFilter=To,t.magFilter=lt,t.anisotropy=4,t.needsUpdate=!0,t}async function G2(){return en||([en,Uc]=await Promise.all([jr("swell"),jr("polarSea")])),en}class W2{constructor(e,t){this.phase=new be,this.clock=new Ho,this.detail={value:1};const o={...t,waterPhase:{value:this.phase},waterClock:{value:this.clock},polarMap:{value:Uc},seaDetail:this.detail,waterMap:{value:en},horizon:{value:e.fog.color}};this.bed=new N2,this.coastal={value:0};const a=new Ie({uniforms:{...o,bed:{value:this.bed.texture},coastal:this.coastal},side:he,vertexShader:Q2+`varying vec3 at,mapped,oceanNormal;
        void main(){
          vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
          vec2 uvw=pos.xz+vec2(0.,waterPhase.x);
          mapped=vec3(uvw.x,pos.z+waterPhase.y,pos.z+zTravel);
          at=pos+swell(uvw,oceanNormal);
          gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
        }`,fragmentShader:O2}),n=new es(2,2,232,268),i=n.attributes.position,r=new Float32Array(i.count);for(let f=0;f<i.count;f++){const l=i.getX(f),c=i.getY(f),h=Math.abs(c);i.setXYZ(f,l*(18+14400*l**6),-.23,-c*(24+14400*h**6)),r[f]=Math.max((18+100800*l**6)/116,(24+100800*h**6)/134)}n.setAttribute("stepMetres",new xe(r,1)),this.water=new Me(n,a),this.water.frustumCulled=!1,e.add(this.water),this.train=new e2(e,o,As+os)}prepare(e,t,o,a,n,i){this.detail.value=e.userData.low?0:1,G0(this.phase,a),W0(this.clock,n),this.train.update(e,t,o,a,n,i),this.water.position.set(Math.round(e.position.x/6)*6,-1.32*i.r.surf,Math.round(e.position.z/6)*6)}update(e,t,o,a,n,i){const r=i.r;this.coastal.value=D(1.33,3.2,r.y)*(1-D(0,.78,r.water))}breaker(){return null}}function Y2(s,e,t,o,a){if(!a||t<.54||o>.47)return null;const n=D(.54,.973,t)*(1-D(.026,.47,o));if(!n)return null;const i=.233*s-1.06+.18*S(.118*s),r=V(1.59+.967*S(i)+.158*S(.634*s+.29),.511,2.69),f=1-D(.45,1.51,e),l=4.95+.52*E(.49*s-1.9)+.638*E(.227*s+.82)+2.34*f,c=1.43+.426*S(.517*s-.93)+.219*E(.823*s+1.741);return{strength:n,arc:r,distance:l,height:c,fov:51.3+8*f+2.3*E(.429*s)}}const gs=7200,Ir=1800,On=225,No=gs*4,ut=2,Pe=No*ut,q2=[["ridge","cliff","park","spine","forest","canyon","ridge","slalom"],["forest","slalom","park","cedars","bridge","glade","cliff","park"],["spine","park","canyon","bridge","glade","park","ridge","slalom"],["slalom","cliff","forest","glade","bridge","park","cedars","spine"]],Qr={ridge:[1,.86,.19,1.74,.57,-.27,[105]],cliff:[-.86,1,.18,1.55,.7,-.242,[145]],park:[.08,.12,.27,2.38,.3,-.194,[46,122,197]],spine:[1,1,.106,1.47,.81,-.314,[77,164]],forest:[.32,-.19,1,1.66,.95,-.202,[85]],canyon:[-1,-.72,.22,1.87,.61,-.303,[128]],slalom:[.22,.19,.48,2.15,1,-.254,[55,160]],bridge:[.97,.89,.42,1.64,.46,-.19,[178]],glade:[-.18,.53,.44,2.11,.54,-.327,[133]],cedars:[.65,-.52,.88,1.61,.8,-.229,[57,154]]};function Or(s){s=oe(s,128);const e=Y(oe(s,32)/8),t=Y(s/32),o=oe(s,8);return q2[e][oe(o+t*3,8)]}const us=(s,e,t,o,a)=>D(s,e,a)*(1-D(t,o,a));function Ec(s){const e=oe(Y(s/On),128),t=oe(s,On),o=Or(e),a=Or(e-1),n=Qr[o],i=Qr[a],r=D(0,26,t),f=p=>B(i[p],n[p],r),l=ae(e+161)>.48?0:1,c=ae(oe(e-1,128)+161)>.48?0:1,h=p=>B(i[p^c],n[p^l],r);let u=t+On-i[6].at(-1);for(const p of n[6]){const m=t-p;J(m)<J(u)&&(u=m)}const d=o==="bridge"?us(26,54,128,151,t):0;return{kind:o,id:e,t,jump:u,suspension:d,exposureL:h(0),exposureR:h(1),forest:f(2),width:f(3),slalom:f(4),tilt:f(5),park:B(+(a==="park"),+(o==="park"),r),rock:B(+(a==="canyon"||a==="cliff"),+(o==="canyon"||o==="cliff"),r)}}let H2;function J2(){const s=new Float64Array((Pe+1)*3),e=new Float32Array(Pe),t=new Float32Array(Pe),o=new Float32Array(Pe),a=new Float32Array(Pe),n=new Float32Array(Pe),i=new Float32Array(Pe),r=new Float32Array(Pe);let f=0,l=0,c=0;const h=[],u=K/No;for(let p=0;p<Pe;p++){const m=p/ut,g=Ec(m),x=u*m,v=S(x*182+.78*S(x*47)+.48*S(x*107)+.32),w=S(x*337+.55*S(x*93)-.18),b=.45+.55*E(x*32),y=.43*S(x*66+.33)+.27*S(x*35+1.7),k=.62*v+.47*w+.12*S(x*556-.62),z=Math.tanh(v*2.24)*.86+.23*w;let M=B(k,z,b);M=y*.52+M*(.47+.78*g.slalom),M=1.26*Math.tanh(M*1.089);const C=g.jump;C===0&&h.push(m),M=B(M,.22,.94*g.suspension);let T=g.tilt+.109*E(x*112+.48)+.073*S(x*186-1.2)+.032*S(x*409+.27);T-=.178*D(.47,.93,E(x*74-.2)),T=V(T,-.621,-.037),T=B(T,-.117+.063*S((g.t-84)*.059),g.suspension);const A=ae(81+g.id)*.092+.092+g.park*.055;T=B(T,A,us(-11,-.56,.03,2.22,C)),T=B(T,-.422-A*.54,us(.03,2.21,10,22,C)),T=B(T,-.133,us(14.5,23,31,40,C)),T+=.0085*S(x*2481+1.3)+.005*S(x*3311);const P=Math.atan(T);e[p]=M,t[p]=P;const R=g.width+.17*E(x*72)+.082*S(x*215),N=B(R,Z(2.01,R),us(-16,-11,.5,5,C));n[p]=B(N,1.84,g.suspension),r[p]=C}const d=p=>.75*S(p*u*49)+.07*E(p*u*83);for(let p=0;p<h.length;p++){const m=h[p],g=h[p+1]??h[0]+No,x=m+47,v=g-5;for(let w=m*ut;w<g*ut;w++){const b=w/ut,y=w%Pe,k=D(x,v,b),z=B(d(m),d(g),k),M=us(x,x+23,v-23,v,b);e[y]=B(z,e[y],M)}}for(let p=0;p<4;p++){const m=e.slice();for(let g=0;g<Pe;g++)e[g]=.29*m[g]+.235*(m[(g+2)%Pe]+m[oe(g-2,Pe)])+.12*(m[(g+5)%Pe]+m[oe(g-5,Pe)])}for(let p=0;p<Pe;p++){const m=(p+1)%Pe,g=.5*(t[p]+t[m]),x=.5*(e[p]+e[m]),v=S(x)*E(g),w=-E(x)*E(g);s[p*3]=f,s[p*3+1]=l,s[p*3+2]=c,f+=v/ut,l+=S(g)/ut,c+=w/ut;const b=(e[(p+6)%Pe]-e[oe(p-6,Pe)])*ut/12;a[p]=b,i[p]=V(-b*4.8,-.349,.349);const y=9.8+12*J(i[p]),k=r[p]>-7&&r[p]<=0?21.1+.87*S(p/ut*u*109):28.65;o[p]=V(Math.sqrt(y/G(.001,J(b))),9,k)}s[3*Pe]=f,s[3*Pe+1]=l,s[3*Pe+2]=c;for(let p=Pe+180;p>=0;p--){const m=p%Pe;o[m]=Z(o[m],Math.sqrt(o[(m+1)%Pe]**2+8.5/ut))}return{xyz:s,bearing:e,pitch:t,turn:a,width:n,bank:i,limit:o,jump:r,delta:[f,l,c]}}class cr{constructor(e=!1){this._data=H2??=J2(),this.extreme=!0,this.snow=!!e,this.alpine=!1,this.seed=51,this.mode="freeride",this.length=gs,this.starts=[0,1800,3600,5400]}section(e){return Y(this.station(e)/Ir)}station(e){const t=oe(e,gs);return t===gs?0:t}coord(e,t){const{xyz:o,delta:a}=this._data,n=Y(e/No),i=(e-n*No)*ut,r=Z(Pe-1,Y(i)),f=3*r+t;return B(o[f],o[f+3],i-r)+n*a[t]}x(e){return this.coord(e,0)}y(e){return this.coord(e,1)}z(e){return this.coord(e,2)}altitude(e){return 3354+this.y(e)-this.y(e-this.station(e))}axis(e,t){return t===2?this.altitude(V(e,0,gs-.001)):t===1?-this.z(e):this.x(e)}sample(e){const t=this._data,o=Y(e/No),a=(e-o*No)*ut,n=Z(Pe-1,Y(a)),i=(n+1)%Pe,r=a-n,f=x=>B(t.xyz[n*3+x],t.xyz[n*3+3+x],r)+o*t.delta[x],l=x=>B(x[n],x[i],r),c=-l(t.bearing),h=l(t.pitch),u=this.station(e),d=f(1),p=E(c),m=-S(c),g=t.jump[n]+r/ut;return{s:e,p:u,x:f(0),y:d,z:f(2),dx:m,dn:p,dy:S(h),pitch:h,yaw:c,altitude:3354+d-this.y(e-u),grade:100*Math.tan(h),curvature:l(t.turn),limit:l(t.limit),bank:l(t.bank),width:l(t.width),extreme:!0,metric:1,snow:+this.snow,ch:Y(u/Ir),drop:g,ramp:g>=-9&&g<=.25,surf:0,air:0,trail:1,seaReach:0,water:0,gallery:0}}gate(e){const t=e*66+52,o=this.sample(t);return{...o,lane:V(o.curvature*7,-.58,.58),i:e}}}function _2(s,e,t){e>0&&(s.launched=!0);const{r:o,speed:a}=s;if(!s.launched)return 0;const n=o.limit*(s.route.snow?.982:1),i=(n-a)*2.4,r=e*.973/(83*G(.34,a)),f=.00254*(s.draft?.77:1)*a*a,l=(s.route.snow?.156:.126)*E(o.pitch);if(s.braking=!!t.brake||a>n+.1,s.flying>.01)return V(-f*.6,-1.6,0);if(t.brake)return-6;const c=-9.80665*S(o.pitch),h=e>0&&a<1.13?.48*V(e/80)*(1-D(.31,1.13,a)):-6;return V(G(h,Z(r+c-f-l,i)),-5.4,5.8)}function Gr(s,e,t,o,a){if(!e||t.s-e.s>1||t.s<e.s){s.flying=s.flyV=s.airTime=s.landing=0;return}const n=s.speed;s.landing=G(0,(s.landing??0)-o*3.84),e.drop<0&&t.drop>=0&&t.drop<1&&n>6&&!s.flying&&(s.flyV=S(e.pitch)*n+1.23+V((s.watts??0)/620)*1.29,s.airTime=0,s.flying=.001,s.launchPitch=e.pitch,s.popCrank=(s.crank||0)+(s.poseOffset||0),s.standCrank=Math.round(s.popCrank/_)*_,s.effort=V((s.watts??s.power??0)/580),a&&a.push(["jump"])),s.flying>0&&(s.airTime+=o,s.flying+=s.flyV*o-.5*9.80665*o*o+e.y-t.y,s.flyV-=9.80665*o,(s.flying<=0||s.airTime>4)&&(s.flying=s.flyV=0,s.poseOffset=((s.standCrank??0)-(s.crank||0))%K,s.landing=1,a&&a.push(["land"])))}function Z2(s,e,t){Gr(s,e,s.r,t,s.events);const o=s.guide;if(!o)return;const a=s.speed+Z(1.3,1.68*(5.15-(o.s-s.s)));o.speed<a&&(o.s+=t*(a-o.speed),o.speed=a);const n=s.route.sample(o.s);Gr(o,o.lastTrail,n,t),o.lastTrail=n,o.lean=Ne(o.lean||0,V(-n.curvature*o.speed*o.speed*.038,-.425,.425),7,t),o.lane=V(o.lane,-.49,.49)}let Ta;function Vc(){if(!Ta){const s=new Vs,e=async(t,o)=>{const a=await s.loadAsync(vt("art/"+t+".jpg"));return a.colorSpace=sr,a.wrapS=a.wrapT=_e,a.flipY=!1,a.anisotropy=o,a};Ta=Promise.all([e("snowV1",4),e("snowV1Plume",1)]).then(([t,o])=>({sastrugi:t,plume:o})).catch(t=>{throw Ta=null,t})}return Ta}function K2(s){const e=s.nx*16,t=s.nz*16,o=new Float32Array(e*t),a=new Uint8Array(e*t*4);for(let l=0;l<t;l++)for(let c=0;c<e;c++)o[l*e+c]=s.at(s.x0+16*c,s.z0+16*l);const n=[1,2,3,4,6,8,11,15,21,29,40,56,79,109],i=[1,3,9,27,71],r=[1,-1,e,-e,e+1,e-1,-e+1,-e-1];for(let l=0;l<t;l++)for(let c=0;c<e;c++){const h=l*e+c,u=o[h];let d=-1;for(let x=0;x<n.length;x++){const v=n[x];if(2*v>c||v>l)break;d=G(d,(o[h-(2+e)*v]-u)/(32*v))}let p=0,m=0;const g=Z(Z(c,e-c-1),Z(l,t-l-1));for(let x=0;x<8;x++){const v=r[x];let w=0;for(let b=0;b<i.length;b++){const y=i[b];if(y>g)break;const k=(o[h+v*y]-u)/(y*16);w=G(w,k),b<3&&(m-=k)}x>=4&&(w*=.707107),p+=w*w/(1+w*w)}a[h*4]=Math.round(255*(1-D(.61,.846,d))),a[h*4+1]=Math.round(255*V(1-p*.295)),a[h*4+2]=Math.round(255*V(.5+m*.128)),a[h*4+3]=Math.round(255*V(.44-.57*d))}const f=new At(a,e,t,Vt);return f.generateMipmaps=!0,f.magFilter=lt,f.minFilter=To,f.needsUpdate=!0,f}const En=`
  vec2 skyUV(vec2 point){
    return (point+vec2(4872.,7048.))/vec2(9728.,11776.);
  }
  vec2 localUV(vec2 point){
    return (point+vec2(2048.,1280.))/4096.;
  }
  // The same broad moving penumbrae travel over open snow and treetops.
  // Only the material response is modulated. The sky stays continuous.
  float cloudLight(vec3 p,float t){
    vec2 f=(p.xz+p.y*vec2(1.369863,.684932)+t*vec2(-3.4,1.38))*.0097;
    float a=sin(1.09*f.x+.91*f.y)+cos(1.6*f.y-.37*f.x);
    float w=.7*sin(2.82*f.x-2.74*f.y)+.358*cos(5.1*f.y+2.13*f.x);
    return smoothstep(-1.31,1.74,a+w);
  }
`;function Lc(s,e,t=!1){const o=new wi({map:s,side:he,alphaTest:.435,depthPacking:t0});return o.customProgramCacheKey=()=>t?"verbier-canopy-depth":"park-canopy-depth",o.onBeforeCompile=a=>{a.uniforms.canopyTime=e.now,a.vertexShader=`uniform float canopyTime;
`+a.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec3 rooted=instanceMatrix[3].xyz;
        float code=dot(rooted.xz,vec2(${t?".721,.263":".7321,.2183"}));
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(code)*4.);
      `),t&&(a.vertexShader=a.vertexShader.replace("#include <project_vertex>",`
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
      float treeHeight=length(instanceMatrix[1].xyz);
      float height=clamp((mvPosition.y-rooted.y)/treeHeight,0.,1.);
      float gust=sin(canopyTime*1.73+.140*rooted.x+.23*rooted.z);
      mvPosition.x+=(.026*gust+.013*sin(canopyTime*4.11+mvPosition.z))*height*height*treeHeight*.30;
      mvPosition=modelViewMatrix*mvPosition;
      gl_Position=projectionMatrix*mvPosition;
    `))},o}const Bc=`
  float valleyPath(vec3 p,vec3 eye,float time){
    vec3 ray=p-eye;
    float width=length(ray);
    if(width<134.)return 0.;
    vec3 n=vec3(.033,1.,-.137);
    float origin=dot(eye,n)+207.;
    float span=dot(ray,n);
    float t=clamp(-origin*span/(span*span+396.),.0,1.);
    vec3 point=eye+t*ray;
    vec2 f=(point.xz+time*vec2(-3.016,.934))*.0097;
    float puff=.463*sin(f.x+1.033*f.y)+.29*sin(f.y*1.88-.41*f.x)+.127*cos(f.x*3.12+.79*f.y);
    float axis=origin+span*t+62.*puff;
    float volume=1.-smoothstep(44.,217.,abs(axis));
    float swath=width*min(1.,261./max(1.,abs(span)));
    float density=smoothstep(-.731,.727,puff);
    return volume*smoothstep(134.,462.,width)*min(.321,swath*.000286)*(.156+.844*density);
  }
`,Nc=`
  vec3 groundCloud(vec3 c,float amount,float stormCover){
    vec3 colour=mix(vec3(.811,.917,1.087),vec3(.337,.367,.408),stormCover);
    return mix(c,colour,amount*(.164+.836*stormCover));
  }
`;function lr(s,e,t){s.uniforms.airClock=e.now,s.uniforms.airWeather=e.storm,s.vertexShader=Bc+`varying float airDepth;uniform float airClock;
`+s.vertexShader.replace("#include <worldpos_vertex>",`
      #include <worldpos_vertex>
      airDepth=valleyPath(${t},cameraPosition,airClock);
    `),s.fragmentShader=Nc+`varying float airDepth;uniform float airWeather;
`+s.fragmentShader.replace("#include <opaque_fragment>",`
      outgoingLight=groundCloud(outgoingLight,airDepth,airWeather);
      #include <opaque_fragment>
    `)}function fr(){return{value:Array.from({length:6},()=>new Ho(0,0,0,0))}}const jc=`
  uniform vec4 sprayCentres[6];
  float powderShade(vec2 receiver){
    float amount=0.;
    for(int i=0;i<6;i++){
      vec4 lamp=sprayCentres[i];
      vec2 d=receiver-lamp.xy;
      float edge=max(0.,1.-dot(d,d)*lamp.z);
      amount+=lamp.w*edge*edge;
    }
    return min(.214,amount);
  }
`;function X2(s,e,t,o,a,n){const i=t?{FINE_POWDER:1}:{},r={storm:e?.storm??{value:0},snow:s,height:{value:768},crust:{value:t},slip:{value:new Ho},sprayTime:e?.now??{value:0}};return o&&a&&(i.SURVEY=1,r.spraySky={value:o},r.sprayBank={value:a}),n&&(i.PARK=1,Object.assign(r,n.uniforms)),new Ie({defines:i,transparent:!0,depthWrite:!1,uniforms:r,vertexShader:`attribute vec4 state;
      attribute vec3 velocity;
      varying vec4 life,flight;
      uniform vec4 slip;
      uniform float sprayTime;
      #ifdef SURVEY
        uniform sampler2D spraySky,sprayBank;
        ${En}
      #endif
      #ifdef PARK
        uniform mat4 parkMatrix;
        uniform highp sampler2DShadow ridgeDepth;
      #endif
      #ifdef FINE_POWDER
        attribute vec4 clearance;
        varying vec4 floorLine;
      #endif
      uniform float height;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        // Exposure time is bounded in world seconds. Individual grains
        // streak along their motion relative to the moving lens.
        vec3 relative=mat3(viewMatrix)*(velocity-slip.xyz);
        vec2 drift=relative.xy+p.xy*relative.z/max(.26,-p.z);
        float tail=state.z>.5?0.:min(.118,length(drift)*slip.w);
        float extent=state.y+tail;
        float size=height*.5*projectionMatrix[1][1]*extent/max(.3,-p.z);
        float key=1.;
        #ifdef SURVEY
          vec3 sky=textureLod(spraySky,skyUV(position.xz),0.).rgb;
          float shade=textureLod(sprayBank,localUV(position.xz),0.).g;
          key=sky.r*(1.-.814*shade)*(.721+.379*cloudLight(position,sprayTime));
        #endif
        #ifdef PARK
          vec3 sunRay=(parkMatrix*vec4(position,1.)).xyz*.5+.5;
          key=texture(ridgeDepth,sunRay-vec3(.0,.0,.00059));
        #endif
        flight=vec4(normalize(drift*vec2(1.,-1.)+vec2(.001,-.017)),
          clamp(extent/max(state.y,.005),1.,4.16),key);
        float viewport=clamp(height/876.,.625,1.83);
        gl_PointSize=clamp(size,.57,min(252.,197.*viewport));
        #ifdef FINE_POWDER
          // Project the local snow plane onto the billboard. The contact
          // fades *before* the hardware depth test cuts off a straight edge.
          vec3 plane=mat3(viewMatrix)*vec3(-clearance.y,1.,-clearance.z);
          float span=state.y*gl_PointSize/max(size,.001);
          floorLine=vec4(plane.x,-plane.y,clearance.x/max(.009,span),clearance.w);
        #endif
        vec2 ndc=gl_Position.xy/max(.1,gl_Position.w);
        float veiling=mix(.47,1.,smoothstep(.08,.64,length(ndc)));
        #ifdef FINE_POWDER
          // Keep a sightline through the heart of a turn. Retain the
          // density of snow blowing across the bars and into the margins.
          veiling*=.782+.218*smoothstep(.105,.521,length(ndc));
        #endif
        float fade=smoothstep(.17,.93,-p.z);
        life=vec4(state.x*fade*veiling*inversesqrt(flight.z),state.zw,1.-smoothstep(124.,352.,size/viewport));
      }`,fragmentShader:`varying vec4 life,flight;
      uniform float snow,storm;
      #ifdef FINE_POWDER
        uniform sampler2D crust;
        varying vec4 floorLine;
      #endif
      void main(){
        vec2 p=gl_PointCoord-.5;
        if(life.y<.5){
          p=vec2(dot(p,flight.xy),flight.z*dot(p,vec2(-flight.y,flight.x)));
        }
        float d=length(p);
        float skirt=1.-smoothstep(.31,.49,d);
        if(d>.494)discard;
        #ifdef FINE_POWDER
          float lift=1.,dispersion=0.;
          float above=floorLine.z+dot(floorLine.xy,p);
          if(life.y>.5){
            // A puff expands with the air. Its density is carried along
            // by the parcel rather than scrolling across the screen.
            float age=floorLine.w;
            vec2 q=p*(.49+.18*age)+life.z*vec2(.239,.163);
            vec3 plume=texture2D(crust,q+age*vec2(.043,-.077)).rgb;
            float swirl=texture2D(crust,q.yx*2.367+plume.rg*.093).b;
            float core=mix(plume.r,plume.g,smoothstep(.02,1.14,age));
            dispersion=(core-.5)*.854+(swirl-.5)*.32;
            d*=1.-.537*dispersion+.079*sin(p.y*14.+life.z+age*1.8);
            lift=clamp(.969+1.34*dispersion,.19,1.83);
          }else{
            // Individual crystals are tiny. Their angular extent is
            // greatest on the first bounce close to the lens.
            d*=1.+.124*sin(life.z)*p.x*p.y/max(.001,d*d);
          }
        #endif
        float alpha=life.x*skirt*(1.-smoothstep(.035,.5,d))*life.w;
        vec3 lit=mix(vec3(.241,.353,.602),vec3(.986,1.155,1.339),flight.w);
        vec3 dust=vec3(.391,.253,.157)*(.41+.59*flight.w);
        vec3 color=mix(dust,lit,snow);
        color=mix(color,vec3(.696,.781,.917)*(.894+.116*flight.w),storm);
        if(life.y<.5)alpha*=1.-.48*storm;
        #ifdef FINE_POWDER
          if(life.y>.5){
            float nearSnow=smoothstep(.016,.207,above);
            alpha*=lift*nearSnow*(.772+.088*life.w);
            color*=.812+.241*smoothstep(.0,.516,above)+.138*dispersion;
            color=mix(color,vec3(.293,.411,.636),(.25-.18*storm)*(1.-nearSnow));
          }
        #endif
        gl_FragColor=vec4(color,alpha);
      }`})}class Wr{constructor(e,t,o,a,n,i,r){const f=new Ce;this.position=new xe(new Float32Array(o*3),3).setUsage(Da),this.state=new xe(new Float32Array(o*4),4).setUsage(Da),this.velocity=new xe(new Float32Array(o*3),3).setUsage(Da),this.centres=r.value.slice(a?3:0,a?6:3),f.setAttribute("velocity",this.velocity),f.setAttribute("position",this.position),f.setAttribute("state",this.state),this.field=n,i&&(this.clearance=new xe(new Float32Array(o*4),4).setUsage(Da),f.setAttribute("clearance",this.clearance));const l=this.obj=new Es(f,t);l.frustumCulled=!1,l.renderOrder=a?41:42;const c=new Ho;l.onBeforeRender=u=>{t.uniforms.height.value=u.getCurrentViewport(c).w},this.guide=a,this.last=null,e.add(l);const h=ye(a?8073:395);this.pool=Array.from({length:o},(u,d)=>{const p=d%6===0;return{mist:p,life:(a?.54:.3)+h()*(a?.36:.27),phase:h(),side:h()<.5?-1:1,size:p?.21+.26*h():.012+.044*h()**2.4,strength:.46+.83*h(),height:h(),curl:h()*6.28,spread:h(),pull:h(),x:0,y:0,z:0,vx:0,vy:0,vz:0,alpha:0,force:0,age:0,gx:0,gz:0}})}update(e,t,o,a,n,i){const{speed:r=0,lane:f=0,lean:l=0,flying:c=0,landing:h=0}=e,{dx:u,dn:d,dy:p}=t,m=D(1.5,15,r),g=V(l*2.1-(e.steer||0)*.088,-1,1),x=((t.powder?.535:.63)+(t.powder?.776:.65)*J(g)+h*.74)*(.56+.44*m)*i,v=m*(.177+.685*n+.21*h)*V(1-c*2.1),w=Math.sqrt(G(0,1-p*p)),b=.951+.146*Math.sin(.732*e.s)+.083*Math.cos(1.413*e.s+1),y=t.x+f*d-.46*u*w,k=t.z+f*u+.46*d*w,z=(this.field?this.field.at(y,k):t.y+f*t.bank-.46*p)+.064,M=this.last,C=M?a-M.time:0,T=!M||C<0||C>.4||Math.hypot(y-M.x,z-M.y,k-M.z)>G(4,C*(r+6)*1.7);let A=!1;for(const P of this.centres)P.set(0,0,0,0);for(let P=0;P<this.pool.length;P++){const R=this.pool[P];if(T||R.age+C>=R.life){const H=oe(T?a+R.phase*R.life:R.age+C,R.life),ee=(.15+.16*R.pull)*r-.9,ie=R.side*(.18+R.spread*4.25),le=R.mist&&R.pull<.341,me=(ie+(t.powder?3.87:2.77)*g)*x*(le?1.156:1),ge=C?V(H/C):0;R.x=(T?y-H*r*u*w:B(y,M.x,ge))+d*R.side*.038,R.y=T?z-H*r*p:B(z,M.y,ge),R.z=(T?k+H*r*d*w:B(k,M.z,ge))+u*R.side*.038,R.vx=u*w*ee+d*me,R.vy=p*ee+(1.184+4.186*R.height)*x*(le?.623:1)+t.bank*me*.41,R.vz=-d*w*ee+u*me,R.alpha=b*v*i*R.strength*(R.mist?this.guide?.352:.182:.834),R.gx=p*u/G(.22,w)+t.bank*d,R.gz=-p*d/G(.22,w)+t.bank*u,R.force=x,R.age=H}else R.age+=C;const N=R.age,j=N/R.life,I=R.alpha*(1-j*j)*D(0,.037,N),O=R.size*(t.powder?R.mist?1.68:.62:1)*(R.mist?i*(.69+j*(2.33+R.force)):.89+.28*j),q=R.mist?N*(1-.387*N):N,Q=R.mist?R.force*N*Math.sin(R.curl+4.8*j)*.394:0,X=R.x+R.vx*q+Q+.376*(N-q),$=R.y+N*(R.vy-(R.mist?4.152:4.905)*N)+Q*.53,se=R.z+R.vz*q-Q*.77;if(this.position.setXYZ(P,X-o.x,$-o.y,se-o.z),R.mist||this.velocity.setXYZ(P,R.vx,R.vy-9.81*N,R.vz),this.field&&R.mist&&I>1e-5){const H=this.field.at(X,se);this.clearance.setXYZW(P,$-H-.078,(this.field.at(X+.22,se)-H)/.22,(this.field.at(X,se+.22)-H)/.22,j)}else if(this.clearance&&R.mist&&I>1e-5){const H=R.y-.064+(X-R.x)*R.gx+(se-R.z)*R.gz;this.clearance.setXYZW(P,$-H,R.gx,R.gz,j)}if(R.mist&&I>1e-4&&N<.405&&this.clearance){const H=G(0,this.clearance.getX(P)),ee=this.centres[N<.101?0:N<.222?1:2],ie=I*O/(.43+H*H);ee.x+=(X-o.x+.72*H)*ie,ee.y+=(se-o.z+.36*H)*ie,ee.z+=O*ie,ee.w+=ie}this.state.setXYZW(P,I,O,+R.mist,R.curl),A||=I>.001}for(let P=0;P<this.centres.length;P++){const R=this.centres[P];if(R.w<1e-4){R.w=0;continue}const N=.575+.403*P+R.z/R.w;R.set(R.x/R.w,R.y/R.w,1/(N*N),Z(.132,.023*R.w)*n)}this.last={x:y,y:z,z:k,time:a},this.obj.visible=A,this.clearance&&(this.clearance.needsUpdate=!0),this.velocity.needsUpdate=this.position.needsUpdate=this.state.needsUpdate=!0}}class Ic{constructor(e,t,o,{depth:a=1,field:n=null,crust:i=null,sky:r=null,foot:f=null,park:l=null,centres:c=fr()}={}){this.season=t,this.depth=a;const h=X2(t,o,i,r,f,l);this.slip=h.uniforms.slip,this.main=new Wr(e,h,1384,!1,n,i,c),this.ahead=new Wr(e,h,1270,!0,n,i,c)}update(e,t,o,a,n,i,r=!0,f=!0){const{r:l,route:c,guide:h}=e,u=e.speed||0,d=Math.sqrt(G(0,1-l.dy*l.dy))*u;if(this.slip.value.set(l.dx*d,l.dy*u,-l.dn*d,f?.00346:0),this.main.update(e,l,t,a,this.season.value,this.depth),r&&h&&e.companion!==!1&&h.s>e.s+1.5&&h.s<e.s+99){const p=c.sample(h.s);this.ahead.update(h,p,t,a,this.season.value,this.depth)}else{this.ahead.obj.visible=!1;for(const p of this.ahead.centres)p.w=0;this.ahead.last=null}}}function $2(s,e,t){const o=new Ce,a=[],n=[],i=1536,r=9;for(let l=0;l<i;l++){const c=l*K/i,h=c+.083*S(7*c)+.034*S(14*c+.3),u=.5+.5*E(4*h+.61),d=1-J(S(c*11+1.17*S(c*5))),p=1-J(S(c*41+1.67*E(c*28)+S(c*21))),m=321+236*u+418*d+263*p+107*S(c*76+.5)+42*S(c*176)+31*S(c*303);for(let g=0;g<r;g++){const x=g/(r-1),v=c+.126*x,w=S(22*v+.412*E(26*c))+.371*S(49*v)+.184*E(c*79+1.17*x),b=8103+x*(1622+713*u)+222*w,y=m-(1-x)*(1861-375*w);if(a.push(S(c)*b,y,-E(c)*b),g<r-1){const k=l*r+g,z=(l+1)%i*r+g;n.push(k,z,k+1,k+1,z,z+1)}}}o.setAttribute("position",new Se(a,3)),o.setIndex(n),o.computeVertexNormals();const f=new Ie({side:he,uniforms:{rock:{value:s.crag},snow:e,sun:t.sun},vertexShader:`
      varying vec3 face,point;
      void main(){
        face=mat3(modelMatrix)*normal;point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      uniform sampler2D rock;
      uniform vec3 sun;
      uniform float snow;
      varying vec3 face,point;
      void main(){
        vec3 rockN=normalize(face);
        if(rockN.y<0.)rockN=-rockN;
        vec2 q=(point.xz+point.y*vec2(.7,-.36))*.00281;
        float flecks=texture2D(rock,q).r;
        float strata=texture2D(rock,q*2.74+flecks*.18).g;
        float ledge=smoothstep(.361,.765,rockN.y+.33*flecks+.18*strata);
        float key=max(.0,dot(rockN,sun));
        float ice=ledge*(.23+.77*smoothstep(345.,862.,point.y+.37*strata));
        vec3 wall=mix(vec3(.312,.49,.673),vec3(.318,.486,.731),snow);
        wall+=vec3(.263,.236,.178)*key*ice;
        wall+=vec3(.147,.193,.185)*(flecks-.27)*(.28+ice);
        float haze=1.-smoothstep(-371.,849.,point.y);
        gl_FragColor=vec4(mix(wall,vec3(.586,.738,.932),.17+.741*haze),1.);
      }`});return new Me(o,f)}function e3(){return new Ie({depthWrite:!1,transparent:!0,side:he,uniforms:{viewport:{value:new Fe}},vertexShader:`
      attribute vec3 path;
      attribute float edge;
      uniform vec2 viewport;
      varying vec3 coverage;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        vec4 clip=projectionMatrix*v;
        vec4 t=projectionMatrix*(modelViewMatrix*vec4(path,0.));
        vec2 axis=(t.xy*clip.w-clip.xy*t.w)*viewport;
        vec2 across=normalize(vec2(-axis.y,axis.x)+vec2(.0001,.0));
        float depth=max(.27,-v.z);
        float radius=clamp(.019*projectionMatrix[1][1]*viewport.y/depth,.028,6.);
        float offset=edge*(radius+.57);
        clip.xy+=across*(2.*offset*clip.w)/viewport;
        coverage=vec3(offset,radius,smoothstep(93.,513.,depth));
        gl_Position=clip;
      }`,fragmentShader:`
      varying vec3 coverage;
      void main(){
        float d=abs(coverage.x),width=coverage.y;
        float extent=clamp(.5+width-d,0.,1.)-clamp(.5-width-d,0.,1.);
        vec3 iron=mix(vec3(.039,.044,.053),vec3(.371,.466,.59),coverage.z);
        gl_FragColor=vec4(iron,extent*.882);
      }`})}function t3(s,e){const t=[],o=[],a=[],n=[];for(let l=0;l<s.length;l+=2){const c=s[l],h=s[l+1],u=h.clone().sub(c),d=t.length/3;for(const p of[c,h])t.push(p.x,p.y,p.z,p.x,p.y,p.z),o.push(u.x,u.y,u.z,u.x,u.y,u.z),a.push(-1,1);n.push(d,d+1,d+2,d+1,d+2,d+3)}const i=new Ce;i.setAttribute("position",new Se(t,3)),i.setAttribute("path",new Se(o,3)),i.setAttribute("edge",new Se(a,1)),i.setIndex(n);const r=new Me(i,e),f=new Ho;return r.onBeforeRender=l=>{l.getCurrentViewport(f),e.uniforms.viewport.value.set(f.z,f.w)},r}class o3{constructor(e,t){this.camera=new dc(-212,212,212,-212,2,812),this.axis=new be(-1,.73,-.5).normalize(),this.camera.position.copy(this.axis),this.camera.lookAt(0,0,0),this.camera.updateMatrixWorld(),this.grid=[new be().setFromMatrixColumn(this.camera.matrixWorld,0),new be().setFromMatrixColumn(this.camera.matrixWorld,1)],this.depth=new wi({side:he,colorWrite:!1}),this.crown=new wi({map:e.fir,alphaTest:.453,side:he,colorWrite:!1}),this.crown.onBeforeCompile=o=>{o.vertexShader=o.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec2 loc=instanceMatrix[3].xz;
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(loc.x*.7321+loc.y*.2183)*4.);
      `)},this.uniforms={parkMatrix:{value:new eo},ridgeDepth:{value:null},skyOrigin:{value:new be},parkNow:t.now,parkStep:{value:1/1024}},this.scene=new ar,this.scene.matrixWorldAutoUpdate=!1}bake(e,t,o,a){const n=[512,768,1024,1280][e.level],i=Y(o.s/90);if(this.last===i&&this.target?.width===n)return;if(!this.target||this.target.width!==n){this.target?.dispose();const g=new lc(n,n,hc);g.minFilter=g.magFilter=lt,g.compareFunction=o0,this.target=new Qo(n,n,{depthTexture:g,generateMipmaps:!1}),this.uniforms.ridgeDepth.value=g,this.uniforms.parkStep.value=1/n}const r=t.sample(o.s+66),f=new be(r.x,r.y,r.z),l=424/n;for(const g of this.grid){const x=f.dot(g);f.addScaledVector(g,Math.round(x/l)*l-x)}f.sub(o);const{camera:c,scene:h}=this,u=e.ren;c.position.copy(f).addScaledVector(this.axis,402),c.updateMatrixWorld(),this.uniforms.parkMatrix.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),this.uniforms.skyOrigin.value.set(oe(o.x+o.y/.73,6e3),oe(o.z+.5*o.y/.73,6e3),oe(o.y,4096));const d=u.getRenderTarget(),p=u.autoClear,m=[];try{for(const[g,{group:x}]of a)if(!(g<i-2||g>i+5)){x.updateMatrixWorld(!0);for(const v of x.children){if(!v.visible||!v.isMesh)continue;const w=v.userData.solar;w==="fir"?m.push(v):(w==="rock"||w==="slope")&&h.children.push(v)}}u.setRenderTarget(this.target),u.autoClear=!0,h.overrideMaterial=this.depth,u.render(h,c),u.autoClear=!1,h.children.length=0,h.children.push(...m),h.overrideMaterial=this.crown,u.render(h,c),this.last=i}finally{h.children.length=0,h.overrideMaterial=null,u.autoClear=p,u.setRenderTarget(d)}}}const s3=`
  uniform mat4 parkMatrix;
  uniform vec3 skyOrigin;
  uniform float parkNow;
  varying vec4 parkRay;
  // Wave numbers are integers over a 6 km wrap. A floating origin change
  // does not move the broad cloud shadows even after a long ride.
  float parkCloud(vec3 p){
    vec2 anchor=p.xz+p.y*vec2(1.369863,.684932)+skyOrigin.xy;
    vec2 q=(anchor+parkNow*vec2(-4.236,1.47))*.001047197551;
    float level=sin(dot(q,vec2(15.,8.)))+.88*cos(dot(q,vec2(-7.,18.)))+
      .65*sin(dot(q,vec2(29.,-24.)))+.386*cos(dot(q,vec2(-44.,-23.)));
    return smoothstep(-1.323,1.453,level);
  }
`,a3=`
  varying vec4 parkRay;
  uniform highp sampler2DShadow ridgeDepth;
  uniform float parkStep;
  float parkShelter(){
    vec2 box=abs(parkRay.xy-.5);
    float activeSun=1.-smoothstep(.404,.494,max(box.x,box.y));
    // Ignore near coplanar terrain. The high-resolution moving rider
    // map still supplies contact and fine branches under the lens.
    vec3 p=parkRay.xyz;
    p.z-=.000526+min(.0034,.251*fwidth(p.z));
    float t=texture(ridgeDepth,p+vec3(.59,.33,.0)*parkStep);
    t+=texture(ridgeDepth,p+vec3(-.515,.363,.0)*parkStep);
    t+=texture(ridgeDepth,p+vec3(.0,-.569,.0)*parkStep);
    return (1.-.333333*t)*activeSun;
  }
`;function Qc(s,e){Object.assign(s.uniforms,e.uniforms),s.vertexShader=s3+s.vertexShader.replace("#include <project_vertex>",`
    vec4 meadow=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      meadow=instanceMatrix*meadow;
    #endif
    meadow=modelMatrix*meadow;
    parkRay=vec4((parkMatrix*meadow).xyz*.5+.5,parkCloud(meadow.xyz));
    #include <project_vertex>
  `),s.fragmentShader=a3+s.fragmentShader.replace("#include <lights_fragment_end>",`
    #include <lights_fragment_end>
    float shadeW=parkShelter();
    float sunW=mix(.617,1.114,parkRay.w);
    float directW=sunW*(1.-.919*shadeW);
    reflectedLight.directDiffuse*=directW;
    reflectedLight.directSpecular*=directW;
    reflectedLight.indirectDiffuse*=mix(.884,1.061,parkRay.w)*(1.-.105*shadeW);
  `)}let Aa,ki;function Yr(){return ki}async function Fo(s,e=!1,t=!1){const o=await new Vs().loadAsync(vt(s));return e||(o.wrapS=o.wrapT=_e),t||(o.colorSpace=ft),o.flipY=!e,o.anisotropy=e?2:6,o}async function n3(){const s=await Jo("bernard/freeride.bin"),[e,t,o,a]=new Uint16Array(s,0,4),n=new Uint16Array(s,8);if(n.length!==e*t||e!==417||t!==667||o!==24||a!==16)throw Error("Invalid mountain data");const i=new Ce,r=new Float32Array(e*t*3),f=new Float32Array(e*t*2),l=new Uint32Array(6*(e-1)*(t-1));let c=0;for(let x=0;x<t;x++)for(let v=0;v<e;v++){const w=x*e+v,b=3*w,y=x*o-7370,k=v*o-4770,z=-y*.757-k*.18,M=-k*.757+y*.18,C=Math.hypot(z,M),T=n[w]/a,A=B(-1140,(T-2430)*.702,D(610,1410,C));r[b]=z,r[b+1]=A,r[b+2]=M,f[w*2]=v*o/1e4,f[w*2+1]=x*o/16e3,v<e-1&&x<t-1&&(l[c++]=w,l[c++]=w+e,l[c++]=w+1,l[c++]=w+1,l[c++]=w+e,l[c++]=w+e+1)}const h=new Uint8Array(e*t*3),u=[1,2,4,7,11,18,29,46,74,116];for(let x=0;x<t;x++)for(let v=0;v<e;v++){const w=x*e+v,b=w*3,y=r[b+1];let k=-1,z=0,M=0;for(let T=0;T<u.length;T++){const A=u[T],P=Math.round(A*.838);if(v+P>=e||x+A>=t)break;const R=(r[(w+e*A+P)*3+1]-y)/(A*24.41);T<3&&(M+=R),k=G(k,R)}const C=Z(Z(v,e-1-v),Z(x,t-1-x));for(let T=1;T<=16&&T<=C;T*=4){const A=T*3,P=A*e;z+=(4*y-r[b-A+1]-r[b+A+1]-r[b-P+1]-r[b+P+1])/(T*117)}h[b]=Math.round(255*(1-D(.487,.792,k))),h[b+1]=Math.round(255*V(.5+.887*z)),h[b+2]=Math.round(255*V(.5+.26*M))}i.setAttribute("shelter",new xe(h,3,!0)),i.setAttribute("position",new xe(r,3)),i.setAttribute("uv",new xe(f,2)),i.setIndex(new xe(l,1)),i.computeVertexNormals();const d=[],p=104,m=111,g=new be;for(let x=0;x<t-1;x+=m)for(let v=0;v<e-1;v+=p){const w=new Ce,b=new s0;for(const[k,z]of Object.entries(i.attributes))w.setAttribute(k,z);const y=new Uint32Array(p*m*6);for(let k=0;k<=m;k++){const z=((x+k)*(e-1)+v)*6;k<m&&y.set(l.subarray(z,z+p*6),k*p*6);for(let M=0;M<=p;M++)b.expandByPoint(g.fromArray(r,3*((x+k)*e+v+M)))}w.setIndex(new xe(y,1)),w.boundingSphere=b.getBoundingSphere(new mc),d.push(w)}return d}function zi(){return Aa||(Aa=Promise.all([n3(),Fo("bernard/albedo.jpg",!0),Fo("bernard/solar.jpg",!0,!0),Fo("art/snow_02_Diffuse.jpg"),Fo("art/snow_02_nor_gl.jpg",!1,!0),Fo("art/marble_cliff_06_Diffuse.jpg"),Fo("art/gray_rocks_Diffuse.jpg"),Vc(),Fo("art/snowV1Piste.jpg",!1,!0)]).then(([s,e,t,o,a,n,i,r,f])=>(f.flipY=!1,ki={ridges:s,albedo:e,solar:t,ice:o,frost:a,crag:n,gravel:i,...r,piste:f},ki)).catch(s=>{throw Aa=null,s})),Aa}function i3(s,e,t){return new Ie({uniforms:{base:{value:s.albedo},solar:{value:s.solar},crag:{value:s.crag},snow:e,sun:t.sun,tint:t.lightTint,now:t.now,windRelief:{value:s.sastrugi}},side:he,vertexShader:`
      attribute vec3 shelter;
      varying vec3 localN,point,fold;
      varying vec2 atlas;
      varying float viewDist;
      void main(){
        fold=shelter;
        localN=mat3(modelMatrix)*normal;
        atlas=uv;point=position;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        viewDist=length(mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,fragmentShader:`
      varying vec3 localN,point,fold;
      varying vec2 atlas;
      varying float viewDist;
      uniform sampler2D base,solar,crag,windRelief;
      uniform float snow,now;
      uniform vec3 sun,tint;
      void main(){
        vec3 photo=texture2D(base,atlas).rgb;
        vec3 terrain=texture2D(solar,atlas).rgb;
        vec2 n=(terrain.gb*255.-vec2(128.))/126.;
        vec3 N=normalize(vec3(.974*n.y-.232*n.x,.816*sqrt(max(.016,1.-dot(n,n))),-.974*n.x-.232*n.y));
        vec3 face=normalize(localN);
        if(face.y<0.)face=-face;
        N=normalize(mix(N,face,.186));
        vec2 q=point.xz+vec2(point.y*.76,-point.y*.54);
        vec3 fractal=texture2D(crag,.0049*q).rgb;
        vec3 cliff=texture2D(crag,.0193*q.yx+.21*fractal.r).rgb;
        vec3 scree=texture2D(windRelief,vec2(point.x*.00183,point.z*.00145)+fractal.rg*.055).rgb-.5;
        float ore=dot(cliff,vec3(.32,.49,.19));
        float lit=max(0.,dot(N,sun));
        float elevation=point.y+fractal.r*196.+scree.b*94.;
        float ridge=smoothstep(.15,.91,fold.g);
        float frost=clamp(.84*N.y+.18*fold.b-.143*ridge+.184*fractal.g+.356*ore+.31*scree.b,0.,1.);
        // Bedrock is scoured on the exposed faces. Sheltered gullies
        // retain white tongues even where the surrounding ridge is bare.
        float deposits=smoothstep(.431,.731,frost);
        float glacial=smoothstep(173.,548.,elevation+64.*fold.b);
        float summerIce=max(glacial,.38*smoothstep(364.,581.,elevation));
        vec3 stone=mix(vec3(ore*.528,ore*.536,ore*.566),cliff*.684,.53);
        float slope=1.-N.y;
        vec3 grass=photo*vec3(1.27,1.34,1.06);
        vec3 summer=mix(grass,stone,smoothstep(.09,.58,slope+.154*ore)*.86);
        float trees=(1.-smoothstep(.012,.079,photo.g))*(1.-smoothstep(-248.,-33.,point.y));
        vec3 ice=vec3(.826,.903,1.024)*(.83+.175*ridge+.16*scree.g+.23*ore);
        vec3 winter=mix(stone*.57,ice,deposits);
        winter=mix(winter,vec3(.053,.081,.118),trees*.719);
        vec3 raw=mix(summer,winter,max(summerIce,snow));
        vec2 weather=(q+now*vec2(-5.48,1.3))*.00157;
        float cloud=smoothstep(-1.,1.421,sin(weather.x*3.+weather.y)+cos(weather.y*2.-weather.x*1.72)+.49*sin(weather.y*5.9));
        float aperture=.63+.379*fold.g;
        float visibility=(.14+.86*fold.r)*(.802+.198*terrain.r)*(.656+.48*cloud);
        vec3 ambient=mix(vec3(.221,.29,.416),vec3(.128,.218,.396),snow);
        vec3 color=raw*(ambient*aperture+tint*1.384*visibility*lit);
        float haze=clamp(.027+pow(viewDist*.000151,1.46),.01,.921);
        haze*=1.-.341*smoothstep(146.,916.,point.y);
        vec3 blue=mix(vec3(.304,.512,.764),vec3(.197,.392,.746),snow);
        blue*=.82+.18*(1.-smoothstep(-580.,-30.,point.y));
        gl_FragColor=vec4(mix(color,blue,haze),1.);
      }`})}function r3(s,e,t){const o=new ct,a=i3(s,e,t);for(const n of s.ridges)o.add(new Me(n,a));return o.add($2(s,e,t)),o}const Gs=192;class c3{constructor(){this.bytes=new Uint8Array(Gs*4);const e=new At(this.bytes,Gs,1,Vt,fc);e.wrapS=_e,e.minFilter=e.magFilter=lt,this.texture={value:e},this.head={value:new Fe},this.previous=[null,null]}stamp(e,t){const o=e.s-.46,a=e.lane||0;this.head.value.setComponent(t,oe(o,gs));const n=Y(o*4),i=V(1-(e.flying||0)*5),r=this.previous[t],f=!r||o<r.s||o-r.s>4;if(f)for(let c=0;c<Gs;c++)this.bytes[c*4+2+t]=0;const l=f?n:r.index;for(let c=l;c<=n;c++){const h=l===n?1:(c-l)/(n-l),u=f?a:B(r.lane,a,h),d=f?i:B(r.weight,i,h),p=oe(c,Gs)*4+t;this.bytes[p]=Math.round(V(.5+u/5.6)*255),this.bytes[p+2]=Math.round(255*d)}this.previous[t]={s:o,lane:a,index:n,weight:i}}update(e){if(this.stamp(e,0),e.guide&&e.companion!==!1)this.stamp(e.guide,1);else if(this.previous[1]){this.previous[1]=null;for(let t=0;t<Gs;t++)this.bytes[t*4+3]=0}this.texture.value.needsUpdate=!0}}const l3=`
  float across=tr.x,s=tr.y;
  float edge=abs(across)-tr.z;
  float scale=max(fwidth(across),.0001);
  float depthScale=max(fwidth(s),.0001);
  float blur=smoothstep(.018,.186,scale);
  float range=length(vViewPosition);
  vec2 st=vec2(across,s);
  // All longitudinal frequencies close on the 7200 m ring.
  float phase=s*(TAU_T/7200.);
  vec2 b=st*vec2(.258,1267./7200.);
  vec3 grit=texture2D(gravel,st*vec2(.341,1661./7200.)).rgb;
  vec3 path=texture2D(dirt,b*vec2(.84,1.)).rgb;
  vec3 lawn=texture2D(map,st*vec2(.252,1237./7200.)).rgb;
  float field=texture2D(map,st*(187./7200.)).g;
  float smear=texture2D(map,st.yx*(439./7200.)).r;
  vec3 crust=texture2D(windRelief,st*.1).rgb-.5;
  vec3 streak=texture2D(windRelief,st.yx*vec2(167./7200.,.046)).rgb-.5;
  float shoulder=1.-smoothstep(-.392,.284,edge+grit.r*.368+smear*.45+.31*streak.z);
  float bank=tr.w;
  float scour=.142*cos(phase*131.+.644)+.323*sin(phase*64.)+.437*bank;
  float groove=clamp((across+scour)/4.8,-.477,.477);
  vec3 dry=texture2D(piste,vec2((2.5+groove)/3.,s/24.)).rgb-.5;
  float burn=abs(across+scour*.63+crust.z*.16);
  float wheel=(.54+.46*cos(s*TAU_T*9.5+across*.71))*(1.-smoothstep(.012,.058,depthScale));
  vec4 imprint=texture2D(contacts,vec2((4.*s+.5)/192.,.5));
  vec2 behind=mod(heads-s+3600.,7200.)-3600.;
  vec2 activeLine=smoothstep(vec2(-.11),vec2(.06),behind)*(1.-smoothstep(vec2(20.),vec2(33.),behind))*imprint.ba;
  vec2 gapFromTire=abs(vec2(across)-(imprint.rg-.5)*5.6);
  vec2 cut=1.-smoothstep(vec2(.024),vec2(.066+scale),gapFromTire);
  vec2 ridge=1.-smoothstep(vec2(.007),vec2(.022+scale),abs(gapFromTire-.071));
  float rut=min(1.,dot(cut,activeLine))*(1.-blur);
  float lip=min(1.,dot(ridge,activeLine))*(1.-blur);
  float rutFace=dot(sign(vec2(across)-(imprint.rg-.5)*5.6)*ridge,activeLine)*(1.-blur);
  float scourW=1.-smoothstep(-1.2,.022,edge+.264*burn);
  float trampling=clamp(-3.2*dry.b,0.,1.)*(1.-blur);
  vec3 gravelBed=mix(path*vec3(1.118,.817,.571),grit*vec3(.938,.811,.698),
    .096+.518*smoothstep(-1.07,.114,edge+.291*streak.b+.51*crust.b));
  gravelBed*=.596+smear*1.48+.235*smoothstep(.29,1.22,burn)+.476*streak.z+.287*crust.z;
  gravelBed=mix(gravelBed,vec3(.112,.066,.043),.161*scourW+.179*trampling);
  gravelBed*=1.-.396*trampling-rut*(.264+.138*wheel)+lip*.13;
  float stoneEdge=abs(groundInfo.z);
  vec2 cliffs=vec2(s+groundInfo.y*.5,groundInfo.y+across*.83);
  vec3 rock=texture2D(crag,cliffs*.125).rgb;
  float r=dot(rock,vec3(.31,.5,.19));
  vec3 stone=mix(vec3(r*.994,r*.966,r*1.02),rock,.28);
  stone*=.261+.71*texture2D(crag,cliffs*.03125).r;
  float crags=smoothstep(.105,.559,stoneEdge+earth*.105+smear*.51-.101+field*.245-.221*streak.z);
  // Dried blades on the windy edges, a deeper olive under the firs.
  float exposed=smoothstep(-.022,.371,field+.543*smear+.27*streak.b+.19*crust.b);
  vec3 meadow=lawn*mix(vec3(.463,.695,.363),vec3(1.437,1.076,.592),exposed);
  meadow*=.515+field*2.246+smear*.881+.394*crust.b;
  vec3 terrain=mix(meadow,stone,crags);
  vec3 summer=mix(terrain,gravelBed,shoulder);
  float wide=groundInfo.x;
  float skiSlope=1.-smoothstep(6.47+wide*4.,11.6+wide*7.,abs(across)+.621*sin(phase*81.)+.8*smear);
  float laneShift=.728*sin(phase*38.)+.59*cos(phase*71.)+.53*bank;
  vec2 oldSnow=vec2((.5+clamp((across+laneShift)/18.,-.481,.481))*2./3.,s/120.);
  vec3 lines=texture2D(piste,oldSnow).rgb-.5;
  float traffic=clamp(.883+.528*streak.z-.186*wide,.36,1.);
  lines*=skiSlope*traffic;
  float ripple=texture2D(ice,st*.185).r;
  float groom=clamp(.656+.445*wide+.882*streak.b+.381*crust.b,.19,1.)*skiSlope;
  float ridges=sin(across*149.+sin(phase*34.))*(1.-smoothstep(.007,.024,scale))*groom;
  float cuts=clamp(-2.467*lines.b+rut*(.704+.136*wheel),0.,1.);
  float relief=clamp(lines.b*1.34+.083*lip-.313*rut,-.397,.125);
  float coverage=1.-smoothstep(.436,.831,stoneEdge+.38*(.32-r)+.194*(.34-grit.r));
  float irregular=.964-.622*groom;
  float level=.617+ripple*.583+field*.075+relief+.029*ridges;
  level+=crust.z*(.121+.134*irregular)+.176*streak.z;
  vec3 powder=vec3(.807,.888,.974)*level;
  powder*=mix(vec3(1.),vec3(.61,.749,.923),cuts*(1.-blur));
  vec3 snowCol=mix(stone*.521,powder,max(coverage,skiSlope));
  vec3 finish=mix(summer,snowCol,snow);
  if(timber>.5){
    float plankRift=1.-smoothstep(.019,.066+depthScale,abs(fract(s*4.)-.5));
    float joint=1.-smoothstep(.008,.027+scale,length(vec2(abs(across)-1.42,(fract(s*4.)-.25)*.25)));
    vec3 board=texture2D(wood,vec2(across*.314,s*(761./7200.))).rgb;
    float boardId=fract(sin(floor(s*4.)*.624)*246.146);
    float boards=1.-smoothstep(.038,.134,depthScale);
    board*=vec3(1.463,1.248,1.153)*(.812+.396*boardId*boards);
    board*=1.-.554*plankRift*boards-.327*trampling+.235*crust.z;
    board=mix(board,vec3(.169,.177,.167),joint*(1.-blur));
    // Only bridge planks remain bare. Park kickers are packed snow
    // with icy shoulders and the scrape marks of previous landings.
    float sidePile=smoothstep(.664,1.63,abs(across)+crust.z+.143*streak.z);
    float whiteout=1.-landing.x*(.694-.658*sidePile);
    vec3 iceDeck=powder*mix(vec3(.946,1.,1.049),vec3(1.),sidePile);
    finish=mix(board,iceDeck,snow*whiteout);
  }
  finish*=1.-.082*abs(bank);
  if(snow>.01&&range<36.)finish*=1.-powderShade(receiver);
  diffuseColor.rgb*=finish*(.706+.356*groundInfo.w);
`;function qr(s,e,t,o=!1){const a=new ue({map:s.grass,side:he,roughness:.928});return a.customProgramCacheKey=()=>o?"freeride-deck":"freeride-field",a.onBeforeCompile=n=>{Qc(n,s.parkSun);for(const[i,r]of Object.entries({gravel:s.gravel,dirt:s.dirt,wood:s.bark,ice:s.ice,frost:s.frost,crag:s.crag,grain:s.normal,windRelief:s.sastrugi,piste:s.piste}))n.uniforms[i]={value:r};n.uniforms.snow=e,n.uniforms.sprayCentres=s.sprayCentres,n.uniforms.contacts=t.texture,n.uniforms.heads=t.head,n.vertexShader=`attribute vec4 profile;attribute vec4 fieldInfo; varying vec4 tr,groundInfo; varying vec2 landing,receiver;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      tr=profile;landing=fieldInfo.zw;receiver=position.xz+modelMatrix[3].xz;
      groundInfo=vec4(fieldInfo.x,position.y+modelMatrix[3].y+skyOrigin.z,1.-abs(normal.y),fieldInfo.y);`),n.fragmentShader=jc+`varying vec4 tr,groundInfo;
      varying vec2 landing,receiver;
      uniform float snow;
      uniform sampler2D dirt,gravel,ice,crag,wood,grain,frost,contacts,piste,windRelief;
      uniform vec2 heads;
      const float TAU_T=6.28318530718;
      const float timber=${o?"1.":"0."};
      const float earth=${o?"0.":"1."};
    `+n.fragmentShader.replace("#include <map_fragment>",l3).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.918-.413*trampling*shoulder,.883-.37*cuts,snow);
      `).replace("#include <normal_fragment_maps>",`
        vec2 snowN=texture2D(frost,st*.185).xy*2.-1.;
        vec2 dirtN=texture2D(grain,st*vec2(.119,583./7200.)).xy*2.-1.;
        vec2 packed=lines.xy*.895+crust.xy*(.256+.401*irregular)+ridges*vec2(.042,0.);
        vec2 stones=crust.xy*(.392-.214*scourW)+dry.xy*.804*shoulder;
        vec2 dent=mix(dirtN*.286+stones,snowN*.43+packed,snow);
        dent.x+=rutFace*.161;
        float dir=landing.y;
        vec2 dx=vec2(cos(dir),sin(dir));
        vec2 slope=dx*dent.x+vec2(dx.y,-dx.x)*dent.y;
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,.0,slope.y));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse*=mix(vec3(.886,.939,.923),vec3(1.154,1.106,1.038),snow);
        reflectedLight.indirectDiffuse*=.589+.417*smoothstep(.12,.78,groundInfo.w);
        float glint=smoothstep(.19,.374,crust.r)*smoothstep(.061,.298,crust.g);
        glint*=1.-smoothstep(.005,.042,depthScale);
        reflectedLight.directDiffuse*=1.+glint*snow*(1.-smoothstep(6.,16.,range))*1.292;
      `)},a}function mn(s,e,t=!1){const o=s.terrain,a=J(e),n=e<0?-1:1,i=n<0?o.exposureL:o.exposureR,r=G(0,a-s.width),f=s.s,l=a<s.width,c=i>0?1:0,u=Z(a,3.36)*n,d=s.x+e+(s.dn-1)*u,p=s.z+s.dx*u,m=s.bank*V(e,-s.width,s.width),g=D(.65,1.36,a/s.width)*(1-D(.26,2.35,r))*G(0,n*s.bank)*1.44;let x=m+g;const v=S(.207*f+e*.924)+.41*E(f*.613+e*2.91)+.161*S(f*1.213+e*4.72);if(!l&&!t){const w=D(.11,5.41,r),b=Z(r,145),y=i>0?1.12:.915,k=o.rock*.39+.21,z=.49*S(.021*f+.014*e)+.347*S(.059*f+.06*e);let M=i*b*y*(.6+.296*z+k*.25);M+=i*c*(11+19*i)*D(3,37,r);const C=6.17+8.61*o.rock+S(f*.079)*2.58+S(f*.243+a*.374)*1.36;M-=G(0,-i)*D(2.17,12.15,r)*C,M=B(M,38+.42*r,D(11,94,r));const T=S(f*.082+a*.124)+.51*S(f*.196+e*.227)+.32*E(f*.297+e*.547);x+=w*(-M+T*Z(.119*r,4.32)*(.82+k));const A=D(0,1.23,r),P=D(.03,.6,r)*(1-D(.61,2.8,r)),R=S(.063*f+e*.294)+.41*S(.134*f+e*.369);x+=A*(.184*v+.132+.157*R)+.27*D(.3,2.82,r),x+=(.104+.041*v)*P*(1-.68*o.park),x+=D(1.1,6.2,r)*(.282*R+.156*E(f*.387+e*1.37)),x-=D(124,282,r)*434}else t||(x+=.012*v*(.4+.6*D(.13,s.width,a)));return t||(x-=o.suspension*(36+Z(64,a*.46)),x-=f3(o.jump)*.138),[d,s.y+x,p]}const f3=s=>D(-11.36,-10.51,s)*(1-D(.31,.87,s));function h3(s,e,t){const o=s[0],a=(l,c,h=!1)=>{const u=c.length,d=u*l.length,p=new Float32Array(3*d),m=new Float32Array(2*d),g=new Float32Array(4*d),x=new Float32Array(4*d),v=new Uint16Array((u-1)*(l.length-1)*6);let w=0;for(let k=0;k<l.length;k++){const z=l[k],M=z.terrain,C=oe(e,7200)+(z.s-e);for(let T=0;T<u;T++){const A=k*u+T,P=c[T],[R,N,j]=mn(z,P,h);p[3*A]=R-o.x,p[3*A+1]=N-o.y,p[3*A+2]=j-o.z,m[2*A]=P,m[2*A+1]=C,g[4*A]=P,g[4*A+1]=C,g[4*A+2]=z.width,g[4*A+3]=z.bank,x[4*A]=M.park,x[4*A+1]=.892+.078*E(z.s*.29+P*.33)-.156*M.forest,x[4*A+2]=h&&M.kind==="bridge"&&M.t>=23&&M.t<=154?1:0,x[4*A+3]=-z.yaw,T&&k&&(v[w++]=A-u-1,v[w++]=A-u,v[w++]=A-1,v[w++]=A-u,v[w++]=A,v[w++]=A-1)}}const b=new Ce;b.setAttribute("position",new xe(p,3)),b.setAttribute("uv",new xe(m,2)),b.setAttribute("profile",new xe(g,4)),b.setAttribute("fieldInfo",new xe(x,4)),b.setIndex(new xe(v,1)),b.computeVertexNormals();const y=new Me(b,h?t.deck:t.field);return y.receiveShadow=!0,y.castShadow=h,y.userData.solar="slope",y},n=[.36,.72,1.03,1.32,1.55,1.81,2.09,2.42,2.84,3.46,4.23,5.3,6.63,8.54,11,14.5,19,25,33,44,58,76,109,166,210,288,356],i=n.slice().reverse().map(l=>-l).concat(0,n),r=[a(s,i)];let f=-1;for(let l=0;l<=s.length;l++){const c=s[l]?.terrain,h=c&&(c.suspension>0||c.kind==="bridge"&&c.t>=23&&c.t<=154),u=c&&(h||c.jump>=-11.5&&c.jump<=1);u&&f<0&&(f=l),!u&&f>=0&&(l-f>=2&&r.push(a(s.slice(f,l),[-1.94,-1.5,0,1.5,1.94],!0)),f=-1)}return r}function Oc(s,e){const t=s.sample(e);return t.terrain=Ec(e),t}const U=(...s)=>new be(...s),ze=s=>new $e(s);class Te{pieces=[];put(e,t,o,a=[0,0,0]){const n=e.index?e.toNonIndexed():e;n.rotateX(a[0]),n.rotateY(a[1]),n.rotateZ(a[2]),n.translate(...o);const i=ze(t),r=new Float32Array(n.attributes.position.count*3);for(let f=0;f<r.length;f+=3)i.toArray(r,f);n.setAttribute("color",new xe(r,3)),this.pieces.push(n)}box(e,t,o,a){this.put(new ts(...t),o,e,a)}cyl(e,t,o,a,n,i=12,r){this.put(new Mo(t,o,a,i),n,e,r)}ball(e,t,o,a){this.put(new ya(1,12,8).scale(...t),o,e,a)}line(e,t,o,a,n,i=6){const r=U(...t).sub(U(...e)),f=new Ts().setFromUnitVectors(U(0,1,0),r.clone().normalize());this.put(new Mo(a,o,r.length(),i).applyQuaternion(f),n,U(...e).lerp(U(...t),.5).toArray())}build(){return Rn(this.pieces)}}class mt{pos=[];uv=[];ix=[];rgb=[];add(e,t,o,a,n,i){return this.pos.push(e,t,o),this.uv.push(a,n),this.rgb.push(i.r,i.g,i.b),this.pos.length/3-1}quad(e,t,o,a){this.ix.push(e,t,o,o,t,a)}build(e){const t=new Ce;if(t.setAttribute("position",new Se(this.pos,3)),t.setAttribute("color",new Se(this.rgb,3)),t.setAttribute("uv",new Se(this.uv,2)),t.setIndex(this.ix),t.computeVertexNormals(),e){const o=t.attributes.normal;for(let a=0;a<o.count;a++){const n=U(o.getX(a)*.36,1,o.getZ(a)*.36).normalize();o.setXYZ(a,n.x,n.y,n.z)}}return t}}function d3(){const s=new Te,e=new mt,t=ye(311),o=c=>[.53*c*c+.18*S(c*5),8*c,-.4*c+.23*S(c*4)],a=new Mo(.138,.264,8,12,31,!0),n=a.attributes.position,i=a.attributes.uv;for(let c=0;c<n.count;c++){const h=n.getY(c)/8+.5,[u,d,p]=o(h),m=1+.24*Math.exp((h-1)*21)+.062*E(85*h);n.setXYZ(c,u+n.getX(c)*m,d,p+n.getZ(c)*m),i.setXY(c,i.getX(c),h*5)}a.computeVertexNormals();const[r,f,l]=o(1);for(let c=0;c<32;c++){const h=c*2.399,u=c/32;s.line([r,f-.89+u,l],[r+.27*E(h),f-.59+u,l+.27*S(h)],.105,.043,c%2?7889463:5850666,4)}for(let c=0;c<21;c++){const h=c*2.399+.22*t(),u=E(h),d=S(h),p=2.8+t()*1.47,m=B(4.93,.317,c/20)+t()*.78,g=B(2.52,3.02,c/20)+t()*.71,x=ze(c>=18?8942645:[6650430,7308348,5403701,7377724,5072942][c%5]),v=(t()-.5)*.497,w=(b,y,k)=>{const z=b*p*(1-c/80)+y;return k+=v*S(b*_)*b+S(b*5.4)*.053,[r+z*u-d*k,f+m*b-g*b*b-J(k)*.46,l+z*d+u*k]};for(let b=1;b<=6;b++)s.line(w((b-1)/6,0,0),w(b/6,0,0),.055*(1.16-(b-1)/6),.049*(1.1-b/6),8814905,4);for(let b=0;b<35;b++){const y=.055+.921*b/35,k=(.25+.5*S(y*_))*(1-y*.34);for(const z of[-1,1]){const M=k*(.69+.41*t())*z,C=.23+.27*t(),T=y+.026+t()*.017,A=x.clone().multiplyScalar(.65+t()*.64),P=e.add(...w(y,0,0),0,0,A.clone().multiplyScalar(.59));e.add(...w(T,0,0),1,0,A),e.add(...w(y,C*.49,M*.6),0,.5,A),e.add(...w(T,C*.45,M*.65),1,.5,A);const R=w(y+.03,C,M);R[1]-=.113+t()*.372,e.add(...R,.5,1,A.clone().multiplyScalar(1.26)),e.quad(P,P+1,P+2,P+3),e.ix.push(P+2,P+3,P+4)}}}return[a,Rn([s.build(),e.build(!0).toNonIndexed()])]}const{abs:u3,min:Hr,max:Jr,floor:Ra}=Math,_r=(s,e)=>s*4096+e,p3=({kind:s})=>s==="near"||s==="trees";function m3(s){const e=Array.from(s.values()).filter(p3),t=new Map;for(const{records:o}of e)for(const a of o){const n=_r(Ra(a[0]/16),Ra(a[2]/16));let i=t.get(n);i||t.set(n,i=[]),i.push(a)}for(const{records:o}of e)for(const a of o){const n=a[0],i=a[1],r=a[2],f=a[4],l=Ra(n/16),c=Ra(r/16);let h=0,u=0;for(let d=l-1;d<=l+1;d++)for(let p=c-1;p<=c+1;p++){const m=t.get(_r(d,p));if(m)for(let g=0;g<m.length;g++){const x=m[g];if(a===x)continue;const v=x[0]-n,w=x[2]-r,b=v*v+w*w;if(b>416)continue;const y=x[1]+x[4]-i;if(y<=0)continue;u+=Jr(0,1-b/124)*Hr(1,y/f);const k=-(v+.5*w)*.894427;if(k<.3)continue;const z=u3(.5*v-w)*.894427,M=.218*x[3]+1.74;z>=M||(h=Jr(h,(y-k*.8676-.73*x[4]*(z/M)**2)/f))}}a[10]=Hr(1.24,h),a[11]=u/(u+2.21)}}function g3(s){const e=s.onBeforeCompile;return s.customProgramCacheKey=()=>"pass-woodland",s.onBeforeCompile=t=>{e(t);const o=`varying vec3 canopy;
`;t.vertexShader=o+t.vertexShader.replace("#include <color_vertex>",`
      // The same tree colour is shared by all its branches. Taller trees
      // on the lit edge of a stand get warmer needles.
      vec2 p=instanceMatrix[3].xz;
      float warm=sin(p.x*.056+p.y*.031)*.23+cos(p.y*.036-p.x*.011)*.27+.5;
      float tint=fract(p.x*1.321+p.y*2.113)*.386+.744*warm;
      float larch=smoothstep(.647,.898,tint);
      canopy=vec3(position.y,instanceColor.gb);
      vec3 needles=mix(vec3(.87,.98,1.12),vec3(1.799,1.274,.709),tint);
      needles*=mix(vec3(1.),vec3(1.691,1.221,.814),larch*smoothstep(.04,.879,position.y));
      vColor.rgb=color*mix(needles,vec3(1.),snow)*instanceColor.r;
    `),t.fragmentShader=o+t.fragmentShader.replace("reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;",`
      float up=smoothstep(.096,1.,canopy.x);
      float gap=smoothstep(canopy.y-.13,canopy.y+.253,canopy.x);
      float crowd=canopy.z;
      float sky=(1.-crowd*.52)+crowd*.41*up;
      float sun=gap*(.477+.714*up)*(1.-.29*crowd);
      reflectedLight.directDiffuse*=.11+1.124*sun;
      reflectedLight.indirectDiffuse*=sky*(.643+.656*up);
      reflectedLight.directSpecular*=mix(.065,.373,snow)*sun*treeShade;
      reflectedLight.indirectSpecular*=mix(.356,.721,snow)*sky;
      // Integrated light at the tips. A little chromatic variation goes
      // a long way at the tree line, where several texels share a pixel.
      float tops=smoothstep(.336,.91,sunlight+.16*up);
      vec3 subsurface=mix(vec3(1.38,1.22,.56),vec3(.94,1.,1.06),snow);
      float backlit=smoothstep(-.23,.82,dot(normalize(vViewPosition),mat3(viewMatrix)*normalize(vec3(1.,-.97,.5))));
      float transmission=.48+.417*backlit*(1.-snow);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*sky*(.103+sun*tops*subsurface*transmission);
    `)},s}function v3(s,e,t=!1){const o=new Te,a=[6177845,6372906,7886406,4799027][s],n=[12891553,14799542,12889235,9996929][s],i=14542061,r=3614500,f=6508612,l=6.4+2.32*(s%3),c=11.6+s%2*2.22,h=14.8,u=[2041133,2700094,2634306,12683595],d=.357+(s===1?.059:0),p=c*.5+.94,m=Math.tan(d)*p;o.box([0,(l-8)*.5,0],[c,l+8,h],n),o.box([0,l-1.556,0],[c+.13,3.18,h+.18],a);const g=new Ce;g.setAttribute("position",new Se([-c/2,l-.014,h/2,c/2,l-.014,h/2,0,l+m,h/2,c/2,l-.014,-h/2,-c/2,l-.014,-h/2,0,l+m,-h/2],3)),g.setAttribute("uv",new Se(new Float32Array(12),2)),g.computeVertexNormals(),o.put(g,a,[0,0,0]);for(const y of[-1,1]){const k=[0,0,-y*d],z=p/E(d);if(o.box([y*(p*.5-.044),l+m*.5+.11,0],[z+.2,.49,h+2.52],i,k),e){o.box([y*p*.5,l+m*.5-.17,0],[z+.03,.28,h+2.37],r,k),o.box([0,l+.842,y*(h*.5+.046)],[1.01,.94,.09],3288362),o.box([y*(c*.5+.06),l-.23,0],[.21,.62,h+.2],r);const M=ye(s+1150);for(let C=l-1.724;C>-.82;C-=3.153){for(let T=-1;T<=1;T++){const A=u[M()>.967?3:Y(M()*3)],P=T*c*.281,R=h*.286*T,N=y*(h/2+.131);if(o.box([P,C,N],[1.87,1.655,.098],A),o.box([y*(c*.5+.101),C,R],[.11,1.642,2.01],A),e===2&&(o.box([P,C-.83,N+y*.11],[2.06,.11,.31],f),o.box([P,C,N+y*.067],[.094,1.68,.123],n),o.box([y*(c*.5+.174),C,R],[.11,1.65,.094],n),C<l-2))for(const j of[-1,1])o.box([P+j*1.18,C,N],[.411,1.72,.161],a)}if(s%2||C>l-2||t&&s===2&&C>l-5.57){const T=y*(h*.5+1.19);if(o.box([0,C-.71,T],[c*.939,.926,.17],a),o.box([0,C-.191,T],[c*.949,.128,.263],i),o.box([0,C-1.29,T-y*.527],[c*.964,.257,1.384],r),e===2)for(let A=-3;A<=3;A++)o.box([A*c*.147,C-.78,T+y*.115],[.115,1.163,.18],f)}}}else o.box([0,l-1.51,y*(h*.5+.18)],[c*.78,1.51,.21],2565160),o.box([y*(c*.5+.137),l-1.52,0],[.21,1.31,h*.79],2303530)}if(e&&(o.box([c*.29,l+1.42,h*-.31],[.97,3.17,.95],6774617),o.box([c*.29,l+3.04,h*-.31],[1.19,.18,1.16],i)),t&&e){if(s===0||s===2){const y=s===0?-1:1,k=c*.5+1.622,z=s===0?3.43:4.135;o.box([y*k,(z-5)*.5,-1.29],[3.676,z+5,8.583],a),o.box([y*k,z+.25,-1.29],[4.91,.31,9.42],i,[0,0,-y*.171]),o.box([y*k,1.13,3.054],[2.882,2.941,.126],r),o.box([y*k,2.042,3.149],[1.781,.567,.093],u[0]);for(let M=-1;M<=1;M++)o.box([y*(k+1.88),1.955,-1.29+M*2.33],[.124,1.317,1.46],u[1])}if(s===1||s===3)for(const y of[-1,1]){const k=y*(c*.5+.71),z=l-2.72;if(o.box([k,z,0],[1.43,.23,h*.941],r),o.box([k+.571*y,z+.532,0],[.151,.817,h*.941],a),o.box([k+.571*y,z+.974,0],[.213,.12,h*.952],i),e===2)for(let M=-2;M<=2;M++)o.box([k+.622*y,z+.506,M*h*.22],[.119,1.07,.187],r)}}if(t&&e===2){o.box([0,-1.85,0],[c+.18,4.46,h+.18],6709081);for(const y of[-1,1]){const k=y*(h*.5+1.16),z=y*(h*.5+.19),M=s%2?4600105:6768949;o.box([0,l-.096,z],[c+.067,.193,.228],r);for(let T=-2;T<=2;T++)o.box([T*c*.226,l-.046,k],[.166,.291,.542],M);if(s%2)for(let T=-1;T<=1;T++)o.box([T*c*.398,l*.5-1.539,k],[.235,l+.91,.239],a);const C=y*c*.169;o.box([C,1.26,z],[1.365,2.87,.237],r),o.box([C,1.981,z+y*.193],[.874,.62,.116],u[1]);for(const T of[-1,1])o.box([T*(c*.5+.032),2.09,y*(h*.5-.264)],[.247,7.78,.218],f)}}const x=o.build(),{color:v,position:w}=x.attributes,b=new Float32Array(w.count);for(let y=0;y<b.length;y++){const k=v.getZ(y)>.81&&v.getZ(y)>v.getX(y);b[y]=+k,w.getY(y)<.36&&v.setXYZ(y,v.getX(y)*.45,v.getY(y)*.45,v.getZ(y)*.45)}return x.setAttribute("roof",new xe(b,1)),x.computeBoundingSphere(),x}function x3(s,e){const t=new ue({roughness:.85,vertexColors:!0});return t.customProgramCacheKey=()=>e?"verbier-winter-lodge":"pass-alpine-lodge",t.onBeforeCompile=o=>{o.uniforms.cover=s;const a=`varying vec4 timberPos;
`;o.vertexShader=a+`attribute float roof;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
timberPos=vec4(position,roof);`),o.fragmentShader=a+`uniform float cover;
`+o.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 p=timberPos.xyz;
      float y=p.y*4.6;
      float face=p.z+p.x;
      float line=1.-smoothstep(.045,.111+fwidth(y),abs(fract(y)-.5));
      float small=1.-smoothstep(.24,.95,fwidth(y));
      float beam=sin(face*21.77+sin(y*5.)*.17)*.036;
      float knots=.055*sin(face*1.18+floor(y)*6.003);
      vec3 base=diffuseColor.rgb*(1.+small*(beam-.163*line+knots));
      vec3 slate=vec3(.097,.084,.081)*(.931+.186*sin(face*.5));
      diffuseColor.rgb=mix(base,mix(slate,diffuseColor.rgb,cover),timberPos.w);
      `),e&&(o.uniforms.reliefLight={value:e.art.reliefLight},o.uniforms.gables={value:e.art.sastrugi},o.vertexShader=`uniform sampler2D reliefLight;varying vec3 cabinShading;
`+o.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        vec3 site=instanceMatrix[3].xyz;
        vec3 sky=textureLod(reliefLight,(site.xz+vec2(4872.,7048.))/vec2(9728.,11776.),0.).rgb;
        float seed=fract(dot(site.xz,vec2(.713,.193)));
        cabinShading=vec3(sky.r,sky.g,seed);`),o.fragmentShader=`varying vec3 cabinShading;uniform sampler2D gables;
`+o.fragmentShader.replace("#include <alphamap_fragment>",`
          #include <alphamap_fragment>
          vec3 wall=timberPos.xyz;
          float height=wall.y;
          float range=length(vViewPosition);
          float phase=cabinShading.z;
          float u=abs(wall.z)>7.27?wall.x:wall.z;
          vec2 pane=vec2((u+1.682)/3.37,(height+.522)/3.19);
          vec2 dw=clamp(fwidth(pane),vec2(.003),vec2(.341));
          vec2 shutter=1.-smoothstep(vec2(.193)-.31*dw,vec2(.29)+.52*dw,abs(fract(pane)-.5));
          float glazing=shutter.x*shutter.y * smoothstep(180.,402.,range);
          float balcony=1.-smoothstep(.274,.48,abs(fract(pane.y+.168)-.5));
          float facing=mix(.822,1.042,phase);
          float lower=.287+.713*smoothstep(-2.35,3.28,height);
          float wallDark=lower*facing*(.924-.096*balcony-.685*glazing);
          vec3 roofIce=mix(vec3(.663,.713,.774),vec3(1.12,1.11,1.06),phase);
          diffuseColor.rgb*=mix(vec3(wallDark),roofIce,timberPos.w);
          diffuseColor.rgb*=.703+.282*cabinShading.y;
          vec3 grain=texture2D(gables,vec2(.139*u,.21*height)+phase).rgb-.5;
          float washed=mix(.703,1.19,phase)*(.974+.216*grain.b+.081*grain.r);
          float flakes=(1.-smoothstep(-.466,.642,height+grain.b*.67))*(1.-timberPos.w);
          float cap=timberPos.w;
          float panelling=step(base.b+.021,base.r)*(1.-cap);
          diffuseColor.rgb*=mix(vec3(1.),vec3(washed,washed*.987,washed*.968),panelling);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.358,.409,.463),flakes*.64);
          diffuseColor.rgb+=vec3(.012,.009,.006)*glazing*(1.-cap);
          // Sparse warm panes, only on dark window glass. Avoid a noisy
          // grid of pin lights on the opposite side of the village.
          float glass=step(.007,base.b-base.r)*step(base.r,.047)*(1.-cap);
          float lamp=smoothstep(.933,.961,fract(floor(pane.x)*.618+floor(pane.y)*.465+phase));
          lamp*=1.-smoothstep(128.,302.,range);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.862,.468,.183),glass*lamp*.774);
          diffuseColor.rgb*=1.+cap*grain.z*.181;
        `).replace("#include <lights_fragment_end>",`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=cabinShading.x;
        `),lr(o,e.light,"(instanceMatrix*vec4(position,1.)).xyz"))},t}class Gc{constructor(e,t,o,a=null){this.blocks=[],this.count=o.length;const n=new Map,i=new mo,r=x3(t,a),f=new Map,l=new Map;for(const c of o){const{x:h,y:u,z:d,kind:p,angle:m,width:g,height:x,depth:v}=c,w=Y(h/290)*500+Y(d/290)*5+p;n.has(w)||n.set(w,[]),i.position.set(h,u,d),i.rotation.y=m,i.scale.set(g,x,v),i.updateMatrix(),n.get(w).push([i.matrix.clone(),p,ae(Y(h*17+d*31))])}for(const c of n.values()){const h=c[0][1];f.has(h)||f.set(h,[0,1,2].map(m=>v3(h,m,!!a)));const u=f.get(h),d=new Lt(u[0],r,c.length);c.forEach(([m,g,x],v)=>{d.setMatrixAt(v,m),d.setColorAt(v,ze(16777215).multiplyScalar(.61+.51*x))}),d.receiveShadow=!0,d.computeBoundingSphere(),d.boundingSphere.radius+=5,e.add(d);const p={batch:d,lods:u};if(this.blocks.push(p),a){const m=d.boundingSphere.center,g=h+Y(m.x/960)*8+Y(m.z/960)*128;l.has(g)||l.set(g,{chunks:[],n:0,dirty:!0});const x=l.get(g);x.chunks.push(p),x.n+=c.length,p.page=x}}this.pages=Array.from(l.values());for(const c of this.pages){const h=new Lt(c.chunks[0].lods[0],r,c.n);h.instanceColor=new a0(new Float32Array(c.n*3),3),h.boundingSphere=new mc;for(const{batch:u}of c.chunks)h.boundingSphere.union(u.boundingSphere);h.visible=!1,c.mesh=h,e.add(h)}}update(e){for(const t of this.blocks){const{batch:o,lods:a,page:n}=t,i=o.boundingSphere,r=e.position.distanceTo(i.center)-i.radius;if(o.visible=r<3450,o.castShadow=r<85,o.geometry=a[r<72?2:r<301?1:0],!n)continue;const f=r>=301&&r<3230;t.far!==f&&(t.far=f,n.dirty=!0),o.visible=r<301}for(const t of this.pages){if(!t.dirty)continue;t.dirty=!1;const o=t.mesh;let a=0;for(const{far:n,batch:i}of t.chunks)n&&(o.instanceMatrix.array.set(i.instanceMatrix.array,a*16),o.instanceColor.array.set(i.instanceColor.array,a*3),a+=i.count);o.count=a,o.visible=a>0,o.instanceMatrix.needsUpdate=!0,o.instanceColor.needsUpdate=!0}}}function w3(s,e,t,o){const a=[[58,92,2],[2166,139,2],[3610,144,3],[4726,170,3],[6170,200,9],[6620,160,5],[11875,161,12],[12340,167,15],[13260,220,8],[13790,187,7],[14520,184,7],[15133,272,25],[15725,208,18]].map(([u,d,p])=>({r:d,n:p,p:o.sample(u,!0,!0),points:[]}));for(const u of s){const{position:d,attributesLand:p,normal:m}=u.geometry.attributes;u.geometry.computeBoundingSphere();const g=u.geometry.boundingSphere,x=a.filter(({r:v,p:w})=>Math.hypot(g.center.x-w.x,g.center.z-w.z)<g.radius+v);if(x.length)for(let v=0;v<d.count;v++){const w=p.getY(v),b=d.getY(v);if(w<23||w>198||m.getY(v)<.965||Math.abs(b+191.41)<1)continue;const y=d.getX(v),k=d.getZ(v);for(const z of x){const M=Math.hypot(y-z.p.x,k-z.p.z);M<z.r&&z.points.push({x:y,y:b,z:k,d:w,rank:M*(.91+.34*ae(v))+w*.28})}}}const n=[],i=ye(13458),r=26,f=(u,d)=>Math.floor(u/r)*4096+Math.floor(d/r),l=new Map;function c(u,d,p){const m=f(u,d);for(let g=-1;g<=1;g++)for(let x=-1;x<=1;x++){const v=l.get(m+g*4096+x);if(v&&(u-v.x)**2+(d-v.z)**2<(v.radius+p)**2)return!0}return!1}for(const{points:u,p:d,n:p}of a){let m=0;u.sort((g,x)=>g.rank-x.rank);for(const{x:g,y:x,z:v,d:w}of u){if(c(g,v,15)||l.has(f(g,v)))continue;const b=(.714+.564*i())*(d.s<4800?.831:1),y=d.yaw+Math.PI*.5+.303*(i()-.5),k={x:g,y:x,z:v,d:w,angle:y,kind:Y(i()*4),radius:11.3*b,width:b,height:b*(.841+.441*i()),depth:b};if(n.push(k),l.set(f(g,v),k),++m>=p)break}}const h=new Gc(e,t,n);return h.overlap=c,h}const Po=16,Zr=(s,e)=>s*4096+e;class b3{constructor(e,t){this.bins=new Map,this.rows=Array.from({length:t.length+1},(i,r)=>{const f=t.sample(r,!0,!0),l=Zr(Y(f.x/Po),Y(f.z/Po));return this.bins.has(l)||this.bins.set(l,[]),this.bins.get(l).push(f),f});const o=this.rows.length,a=new Float32Array(o*2),n=new Float32Array(o*2);for(const i of e){const{position:r,attributesLand:f}=i.geometry.attributes;for(let l=0;l<r.count;l++){const c=f.getY(l);if(c<6||c>16)continue;const h=r.getX(l),u=r.getZ(l),d=this.nearest(h,u);if(!d)continue;const p=(h-d.x)*d.dn+(u-d.z)*d.dx,m=G(0,1-.24*J(J(p)-11)),g=d.s*2+(p>0?1:0);a[g]+=m*(r.getY(l)-d.y),n[g]+=m}}this.sides=new Float32Array(o*2);for(let i=0;i<2*o;i++){let r=0,f=0;for(let l=-5;l<=5;l++){const c=i+2*l;if(c<0||c>=2*o)continue;const h=6-J(l);r+=a[c]*h,f+=n[c]*h}this.sides[i]=f?r/f:0}}grade(e,t){const o=V(Math.round(e),0,this.rows.length-1);return this.sides[2*o+(t>0?1:0)]}nearest(e,t){const o=Y(e/Po),a=Y(t/Po);let n=Po*Po,i=null;for(let r=o-1;r<=o+1;r++)for(let f=a-1;f<=a+1;f++){const l=this.bins.get(Zr(r,f));if(l)for(let c=0;c<l.length;c++){const h=l[c],u=h.x-e,d=h.z-t,p=u*u+d*d;p<n&&(i=h,n=p)}}return i}room(e,t){const o=this.nearest(e,t);if(!o)return Po-4.4;const a=o.gallery?2.13:0;return Math.hypot(e-o.x,t-o.z)-o.width-a-.08}}function Si(s,e){const t=new gc(1,Math.max(0,e-1)),o=t.attributes.position,a=ye(s),n=[];for(const i of[-1,1])n.push([U(i,.22,-.72).normalize(),.783+a()*.29]),n.push([U(i,.59,.62).normalize(),.861+a()*.21]),n.push([U(-.72,.92,i*.55).normalize(),.859+a()*.26]),n.push([U(i,-.58,.44).normalize(),.82+a()*.19]);for(let i=0;i<o.count;i++){const r=U().fromBufferAttribute(o,i);r.multiplyScalar((J(r.x)**3.67+J(r.y)**3.67+J(r.z)**3.67)**(-1/3.67));for(const[u,d]of n)r.addScaledVector(u,-G(0,r.dot(u)-d));const{x:f,y:l,z:c}=r,h=.063*E(12*l+.67*f-1.84*c);r.x+=.19*l+.069*S(6*c+8*f+s)+h,r.y+=-.26*f+.127*c+.073*E(5*f-4*c)-h,r.z+=-.172*l+.071*S(9*l-5*c+s)+h,o.setXYZ(i,r.x,r.y,r.z)}return or(t,.57)}function y3(s,e){const t=new ue({map:s.crag,roughness:.856,side:he});return t.customProgramCacheKey=()=>"pass-bedrock",t.onBeforeCompile=o=>{o.uniforms.snow=e,o.uniforms.grit={value:s.gravel},o.uniforms.fault={value:s.rock},o.uniforms.solar={value:s.solar},o.uniforms.slab={value:s.slab},o.uniforms.slabN={value:s.slabN},o.vertexShader=`varying vec3 stoneP,stoneN;varying float shade;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        stoneP=(instanceMatrix*vec4(position,1.)).xyz;
        mat3 basis=mat3(instanceMatrix);
        vec3 corr=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        stoneN=normalize(basis*(normal/corr));
        shade=.487+.632*smoothstep(-.647,.526,position.y);
      #else
        stoneP=position;stoneN=normal;shade=uv.x;
      #endif
    `),o.fragmentShader=`uniform float snow;uniform sampler2D grit,fault,solar,slab,slabN;varying vec3 stoneP,stoneN;varying float shade;
`+o.fragmentShader.replace("#include <map_fragment>",`
        vec3 n=normalize(stoneN);
        // Preserve a sharp break between adjacent slabs but keep the
        // silhouettes of the smaller chips smooth at a distance.
        vec3 flatFace=normalize(cross(dFdx(stoneP),dFdy(stoneP)));
        n=faceforward(n,-flatFace,n);
        n=normalize(mix(n,flatFace,.196+.448*smoothstep(.057,.284,1.-abs(dot(flatFace,n)))));
        vec3 weights=pow(abs(n),vec3(5.));
        weights/=max(.001,dot(weights,vec3(1.)));
        vec3 p=stoneP;
        p.y+=.287*p.z-.139*p.x;
        vec2 bedding=vec2(p.x-.583*p.z,p.y);
        vec3 fold=texture2D(fault,bedding*vec2(.047,.072)).rgb;
        vec3 a=p*vec3(.108,.162,.137);
        a+=.049*sin(.37*p.yzx+.08*p)+.012*fold;
        // Matched colour and normal samples keep the relief of weathered
        // fractures coherent as the camera moves across the cut.
        vec3 raw=texture2D(slab,a.zy).rgb*weights.x
             +texture2D(slab,a.xz).rgb*weights.y+texture2D(slab,a.xy).rgb*weights.z;
        vec2 rockX=texture2D(slabN,a.zy).rg*2.-1.;
        vec2 rockY=texture2D(slabN,a.xz).rg*2.-1.;
        vec2 rockZ=texture2D(slabN,a.xy).rg*2.-1.;
        vec3 wear=vec3(.0,rockX.y,rockX.x)*weights.x
             +vec3(rockY.x,.0,rockY.y)*weights.y+vec3(rockZ,.0)*weights.z;
        vec3 skin=texture2D(map,bedding*vec2(.214,.328)+.073*fold.rg).rgb;
        vec3 seam=texture2D(fault,bedding*vec2(.037,.161)+.011*raw.rg).rgb;
        float crack=texture2D(grit,bedding*.491+.023*raw.gb).g;
        vec3 chip=texture2D(grit,p.xz*.29+p.y*.41+.072*seam.rg).rgb;
        float sampleLight=dot(raw,vec3(.291,.563,.146));
        float l=dot(skin,vec3(.29,.56,.15));
        float upper=smoothstep(91.,419.,stoneP.y);
        float oxide=smoothstep(.082,.273,seam.g+.234*skin.r)*upper;
        float slope=smoothstep(-.51,.297,n.x+.41*n.z);
        float amber=upper*(.183+.656*slope);
        float polish=smoothstep(.059,.321,.69*l+.43*crack+.29*seam.g);
        float flake=smoothstep(.117,.396,chip.r+.348*fold.r);
        float mineral=.011+sampleLight*(.75+.29*polish)+.39*(l-.227)+.107*(crack-.163);
        vec3 fleck=mix(vec3(.821,.878,.968),vec3(1.057,.968,.843),.282+.48*upper+.223*oxide);
        vec3 stone=mix(fleck*max(.065,mineral),raw,.116+.173*oxide);
        stone=mix(stone,vec3(.141,.127,.101)+chip*.463,.081+.239*flake);
        float vein=smoothstep(.019,.189,sampleLight+.058*(flake-.34));
        float bottom=smoothstep(.438,.98,shade);
        float damp=smoothstep(.086,.363,fold.r+.492*seam.r+.243*chip.g+.147*n.y);
        float moss=smoothstep(.181,.741,n.y+.538*damp-.647*flake-.37*vein+.733*(1.-bottom));
        stone*=mix(vec3(.734,.752,.726),vec3(1.12,1.063,.98),bottom);
        stone=mix(stone,vec3(.153,.132,.063)*(.56+chip+crack),moss*.793);
        stone*=shade*(.383+.596*vein)*(.807+.153*polish+.279*seam.g);
        #ifdef USE_INSTANCING
          stone*=1.-.366*smoothstep(23.,111.,length(vViewPosition));
        #endif
        float cap=smoothstep(.163,.682,n.y+.517*crack+.39*l-.079+.238*wear.y);
        vec3 frost=vec3(.827,.924,1.11)*(.726+.346*l+.213*crack);
        float blanket=snow*cap;
        diffuseColor.rgb=mix(diffuseColor.rgb*stone,frost,blanket);
        vec2 world=(stoneP.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
        float sky=texture2D(solar,world).r;
        float ridge=.21*crack+.42*l+seam.g*.261+.191*sampleLight;
      `).replace("#include <normal_fragment_maps>",`
        vec3 facing=normalize(n+wear*mix(1.21,.317,blanket));
        normal=normalize(mat3(viewMatrix)*facing);
        vec3 u=dFdx(-vViewPosition),v=dFdy(-vViewPosition);
        vec3 east=cross(v,normal),north=cross(normal,u);
        float area=dot(u,east);
        vec3 relief=sign(area)*(east*dFdx(ridge)+north*dFdy(ridge));
        vec3 bump=mix(.116,.019,blanket)*relief/max(.000001,abs(area));
        if(snow<1.)bump*=mix(inversesqrt(1.+2.43*dot(bump,bump)),1.,snow);
        normal=normalize(normal-bump);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=sky*.957;
        vec3 bounce=mix(vec3(1.186,1.033,.768),vec3(.694,.842,.983),snow);
        float faceLight=clamp(dot(n,normalize(vec3(-1.,.97,-.5))),0.,1.);
        float capstone=smoothstep(338.,426.,stoneP.y);
        float skylight=(.032+.218*upper+.289*amber+.274*capstone)*(1.-.8*faceLight)+.043*sky;
        skylight*=clamp(.957+.301*facing.y+.229*wear.y,.451,1.286);
        reflectedLight.indirectDiffuse*=.683+.261*bottom+.188*facing.y;
        reflectedLight.indirectDiffuse+=bounce*diffuseColor.rgb*skylight*shade*mix(.72,1.,snow);
      `)},t}const Kr=[0,.108,.186,.264,.318,.382,.429,.506,.578,.621,.682,.783,.836,.917,.973,1,1,.873,.523,.118],k3=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,.76,1.94,3.29,4.66];function z3(s,e,t,o){const{rows:a}=s,n=Kr.length;for(const i of[-1,1])for(let r=0;r<a.length-1;r+=128){const f=[],l=[],c=[];let h=-1;for(let m=r;m<Z(a.length,r+129);m++){const g=a[m],x=s.grade(m,i),v=i<0?G(D(102,186,m)*(1-D(407,451,m)),D(428,464,m)*(1-D(686,708,m))):D(758,779,m)*(1-D(847,873,m));if(g.gallery||x+.714*v<1.76){h=-1;continue}const w=D(132,426,g.y),b=te(.054*m+i*24.4,191),y=D(2.14,5.58,x+w*.491+v*1.77),k=D(.13,.847,b+.45*y-.112),z=i<0?D(614,653,m)*(1-D(689,714,m)):0,M=i<0?D(458,484,m)*(1-D(519,549,m)):0,C=y*Z(14,x*(.438+.535*k+.263*v)+.517)*(1-.439*z-.233*M);if(C<.164){h=-1;continue}const T=g.width+1.496+1.54*(1-y)+.72*(1-k)-1.917*v,A=V(C*.25,.511,1.32),P=f.length/3;let R=!0;for(let N=0;N<n;N++){const j=Kr[N],I=(C+1.35)*j-1.35,O=I+.22*m+1.78*te(.12*m+.084*I,768),q=Y(O*.717),Q=Y(.299*m+.093*I+.436*te(m*.1,361)),X=ae(Q*31+q*1223)-.5,$=ae(307*Q)-.5,se=ae(q*13)-.5,H=te(m*.21+I*.33,817)-.5,ee=te(m*.879+I*1.73,347)-.5,ie=.29*H+.47*X+.232*ee+.28*$,le=.911*X+.913*H+.578*se+.238*ee+.473*$,me=T+(le+.677)*A+G(0,I)*.277+k3[N],Ve=(G(g.width+1.681-1.391*v,me)+.086*z)*i,Ze=g.x+Ve*g.dn+ie*g.dx,Ke=g.z+Ve*g.dx-ie*g.dn,nt=I+(.293*se+.506*H+.31*ee+.256*X)*A;s.room(Ze,Ke)<1.511-1.389*v&&(R=!1),f.push(Ze,g.y+nt,Ke);const Ge=V(.936-.309*le+.091*ee,.514,1.09);l.push((.612+.419*D(-.221,1.316,nt))*Ge,j)}if(!R){h=-1;continue}if(h!==-1)for(let N=1;N<n;N++){const j=h+N-1,I=P+N-1;i<0?c.push(j,I,j+1,I,I+1,j+1):c.push(j,j+1,I,I,j+1,I+1)}h=P}if(!c.length)continue;const u=new Ce;u.setAttribute("position",new Se(f,3)),u.setAttribute("uv",new Se(l,2)),u.setIndex(c),u.computeVertexNormals(),u.computeBoundingSphere();const d=new Me(or(u,.882),e),p=u.boundingSphere;d.receiveShadow=!0,d.name="Pass rock cut",o.push({mesh:d,sphere:p,range:(844+p.radius)**2,shadow:(102+p.radius)**2}),t.add(d)}}function S3(s){const a=new Float32Array(39407),n=new Uint16Array(39407),i=new Float32Array(39407),r=c=>(c+4e3)/64,f=c=>(2e3-c)/64;for(const{geometry:c}of s){const h=c.attributes.position;for(let u=0;u<h.count;u++){const d=Y(r(h.getX(u)))+Y(f(h.getZ(u)))*157;n[d]++,a[d]+=h.getY(u)}}for(let c=0;c<39407;c++)a[c]/=G(1,n[c]);const l=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];for(let c=0;c<251;c++)for(let h=0;h<157;h++){const u=c*157+h;let d=0;for(const[p,m]of l){const g=p*m?90.51:64;let x=0;for(let v=1;v<=32;v*=2){const w=h+p*v,b=c+m*v;if(w<0||b<0||w>=157||b>=251)break;x=G(x,(a[w+b*157]-a[u])/(v*g))}d+=1/(1+x*x)}i[u]=V(1-(1-d*.125)*1.86,.27,1)}for(const{geometry:c}of s){const{position:h,attributesLand:u}=c.attributes;for(let d=0;d<h.count;d++){const p=V(r(h.getX(d))-.5,0,155.999),m=V(f(h.getZ(d))-.5,0,251-1.001),g=Y(p),x=Y(m),v=x*157+g;u.setZ(d,B(B(i[v],i[v+1],p-g),B(i[v+157],i[v+157+1],p-g),m-x))}}}const It=1152,bt=768,Fa=144,is=It/bt;class M3{constructor(e,t){this.rocks=e.filter(({mesh:a})=>a.name==="Pass outcrop"||a.name==="Pass scree"),this.canopy=e.filter(({mesh:a})=>a.name==="Pass near"||a.name==="Pass trees"),this.lodges=t.blocks,this.centre=new Fe(1/0,1/0),this.data=new Uint8Array(It*It*2);const o=this.map=new At(this.data,It,It,pc);o.magFilter=lt,o.minFilter=To,o.generateMipmaps=!0,this.origin=new be(0,0,1/bt)}update(e){if(J(e.position.x-this.centre.x)<89&&J(e.position.z-this.centre.y)<89)return;const t=Fa*Math.round(e.position.x/Fa),o=Fa*Math.round(e.position.z/Fa);this.centre.set(t,o);const a=t-bt*.5,n=o-bt*.5;this.origin.set(a,n,1/bt),this.data.fill(0);for(const{mesh:i,sphere:r}of this.rocks){const f=bt*.5+r.radius+14;if(J(r.center.x-t)>f||J(r.center.z-o)>f)continue;const l=i.instanceMatrix.array;for(let c=0;c<i.count;c++){const h=c*16,u=l[h+12]-a,d=l[h+14]-n;if(u<-12||u>bt+12||d<-12||d>bt+12)continue;const p=Math.hypot(l[h],l[h+1],l[h+2]),m=Math.hypot(l[h+8],l[h+9],l[h+10]),g=Math.hypot(l[h+4],l[h+5],l[h+6]),x=(p+m)*.5;if(x<.38)continue;const v=(u+.29*g)*is-.5,w=(d+.145*g)*is-.5,b=(x*1.62+.33*g+.27)*is,y=b**-2,k=V(x*.43+.35)*239,z=G(0,Math.ceil(v-b)),M=Z(It-1,Y(v+b)),C=G(0,Math.ceil(w-b)),T=Z(It-1,Y(w+b));for(let A=C;A<=T;A++){const P=(w-A)**2;for(let R=z;R<=M;R++){const N=1-((v-R)**2+P)*y;if(N<=0)continue;const j=2*(A*It+R);this.data[j]=G(this.data[j],k*N*N)}}}}for(const{mesh:i,sphere:r}of this.canopy){const f=bt*.5+r.radius+40;if(J(r.center.x-t)>f||J(r.center.z-o)>f)continue;const l=i.instanceMatrix.array;for(let c=0;c<i.count;c++){const h=c*16,u=l[h+12]-a,d=l[h+14]-n;if(u<-36||u>bt+8||d<-24||d>bt+8)continue;const p=Math.hypot(l[h],l[h+1],l[h+2]),m=Math.hypot(l[h+4],l[h+5],l[h+6]);this.spot(u,d,p*.229+.45,218);for(let g=1;g<6;g++){const x=.196*g;this.spot(u+m*x,d+m*.5*x,p*(.286-.192*x)+.58,221-72*x)}}}for(const{batch:i}of this.lodges){const r=i.instanceMatrix.array;for(let f=0;f<i.count;f++){const l=f*16,c=r[l+12]-a,h=r[l+14]-n;if(c<-32||c>bt+30||h<-22||h>bt+30)continue;const u=Math.hypot(r[l],r[l+1],r[l+2]);this.spot(c,h,u*11.84,234),this.spot(c+r[l+5]*7.2,h+r[l+5]*3.6,u*9.61,217)}}this.map.needsUpdate=!0}spot(e,t,o,a){const n=e*is-.5,i=t*is-.5,r=o*is,f=G(0,Math.ceil(i-r)),l=Z(It-1,Y(i+r)),c=G(0,Math.ceil(n-r)),h=Z(It-1,Y(n+r)),u=1/(r*r);for(let d=f;d<=l;d++){const p=1-(d-i)**2*u;for(let m=c;m<=h;m++){const g=p-(m-n)**2*u;if(g<=0)continue;const x=2*(d*It+m)+1;this.data[x]=G(this.data[x],a*Z(1,g*1.55))}}}}function Gn(s,e,t=null,o=!1){const a=new ue({map:s,vertexColors:!0,roughness:1,side:he,alphaTest:.335});return a.customProgramCacheKey=()=>o?"alpine_grass":"fir",a.onBeforeCompile=n=>{n.uniforms.snow=e,n.uniforms.weather={value:t},n.uniforms.useWeather={value:+!!t},n.vertexShader=`varying float treeShade;uniform sampler2D weather;uniform float useWeather,snow;
`+n.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec3 location=instanceMatrix[3].xyz;
        vec2 area=(location.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
        treeShade=useWeather>.5?texture2D(weather,area).r:1.;
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(location.x*.7321+location.z*.2183)*4.);
      `),o&&(n.vertexShader=n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 transformed.y*=1.-snow*.82;`)),n.fragmentShader=`uniform float snow;varying float treeShade;
`+n.fragmentShader.replace("#include <map_fragment>",`
        vec4 texel=texture2D(map,vMapUv);
        float sunlight=texel.r;
        vec3 pine=vec3(.067,.158,.091)*(.129+1.22*sunlight*sunlight);
        vec3 twig=vec3(.138,.082,.054)*(.46+.51*sunlight);
        vec3 leaves=mix(pine,twig,texel.b);
        vec3 drift=vec3(.74,.84,1.)*(.345+.89*sunlight);
        vec3 winter=mix(leaves*.55,drift,smoothstep(.081,.61,texel.g*1.16));
        vec3 blade=vec3(.537,.427,.182)*(.096+1.16*sunlight);
        diffuseColor*=vec4(${o?"mix(blade,drift*.78,snow)":"mix(leaves,winter,snow)"},texel.a);
      `).replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=treeShade*.85;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;
      `)},a}const ua=ze(16777215);function ys(s,e,t,o,a,n,i,r,f,l,c,h,u=0){const d=h.clone().multiplyScalar(.51),p=s.add(e-a,t,o-n,r,f,d);s.add(e+a,t,o+n,r+l,f,d),s.add(e-a,t+i+u,o-n,r,f+c,h),s.add(e+a,t+i-u,o+n,r+l,f+c,h),s.quad(p,p+1,p+2,p+3)}function Rs(s=!1,e=!1){const t=new mt;for(let i=0;i<3;i++){const r=i*_/3;ys(t,0,0,0,E(r)*.246,S(r)*.246,1,.002,.003,.196,.994,ua)}if(s){const i=ye(518),r=e?75:42;for(let f=0;f<r;f++){const l=(f+i()*.6)/r,c=f*2.399,h=E(c),u=S(c),d=(e?.296:.249)*(.83+.27*i())*(1-l)**.74,p=.13+.793*l+(e?.023*S(79*l):0),m=ua.clone().multiplyScalar((e?.784:.7)+l*.29);ys(t,h*d*.41,p-d*.45,u*d*.41,h*d*.57,u*d*.57,d,.801,.513,.198,.483,m,d*(.29-l*.25)),e&&f%3===0&&ys(t,h*d*.66,p-.43*d,u*d*.66,(h-u)*d*.32,(u+h)*d*.32,d*.69,.801,.513,.198,.483,m,.061*d)}}const o=t.build(!1),a=o.attributes.position,n=o.attributes.normal;for(let i=0;i<n.count;i++){const r=U(a.getX(i),.105+.084*a.getY(i),a.getZ(i)).normalize();n.setXYZ(i,r.x,r.y,r.z)}return o}function C3(){const s=new mt;for(let e=0;e<3;e++){const t=e*_/3;ys(s,0,0,0,.57*E(t),.57*S(t),1,.802,.006,.196,.483,ua),ys(s,.55*E(t*2),-.034,.55*S(t*2),.426*S(t),.427*E(t),.736,.802,.006,.196,.483,ua)}return s.build(!0)}function D3(s=0,e=2){const t=new n0(1,e);t.deleteAttribute("normal"),t.deleteAttribute("uv");const o=Xl(t,1e-4),a=o.attributes.position;for(let n=0;n<a.count;n++){let i=a.getX(n),r=a.getY(n),f=a.getZ(n);const l=.975+.105*S(i*4+f*4-r*5+s)+.081*S(i*6+r*5+f*2-s*.91);r*=l,i=i*l+.22*r,f=f*l-.13*r,r>.37&&(r=.37+(r-.37)*.76+.06*i),i=V(i,-.96,.91),f=V(f,-.91,.96),a.setXYZ(n,i,r,f)}return o.computeVertexNormals(),o}function T3(){const s=new mt,e=ye(671);for(let t=0;t<14;t++){const o=t*2.39996,a=E(o),n=S(o),i=.49*Math.sqrt(t/14),r=.23+.124*e(),f=.903+.247*e()-.74*i;ys(s,a*i,-.056,n*i,n*r,-a*r,f,.802,.514,.196,.481,ua,r*.16)}return s.build(!0)}function A3(){const s=[],e=ye(106);for(let t=0;t<6;t++){const o=t*2.39996,a=.91*Math.sqrt(t/6),n=(.268+e()*.276)*(1-a*.78),i=Si(t+31,1);i.scale(n,n*(.51+e()*.68),n*(.59+e()*.55)),i.rotateY(e()*K),i.translate(a*E(o),.047,a*S(o)),s.push(i)}return Rn(s)}class R3{constructor(e,t,o,a,n){this.sets=[],S3(e);const i=this.survey=new b3(e,n);this.villages=w3(e,t,a,n);const r=Gn(o.fir,a,o.solar),f=g3(Gn(o.fir,a,o.solar)),l=y3(o,a);z3(i,l,t,this.sets);const c={trees:[Rs(),f,1690,0,510],near:[Rs(!0,!0),f,392,110,144],shrub:[T3(),r,241,72,110],outcrop:[Si(217,3),l,506,101,132],scree:[Si(451,2),l,288,79,126],debris:[A3(),l,81,37,72],tuft:[C3(),Gn(o.fir,a,o.solar,!0),137,0,84]},h=new Map,u=ye(9271),d=(g,x,v,w,b,y,k,z,M=0,C=0,T=u()*K,A=0,P=0)=>{if(this.villages.overlap(x,w,Math.min(b*.32,5.2)))return;const R=c[g][4],N=g+Y(x/R)+":"+Y(w/R);h.has(N)||h.set(N,{kind:g,records:[]}),h.get(N).records.push([x,v,w,b,y,k,z,M,T,C,0,0,A,P])};for(const g of e){const{position:x,normal:v,attributesLand:w}=g.geometry.attributes;for(let b=0;b<x.count;b++){const y=x.getX(b),k=x.getY(b),z=x.getZ(b),M=w.getY(b),C=v.getY(b);if(M<3||J(k+191.41)<.21||C<.398)continue;let T=M<17?i.room(y,z):M-5.93;if(M<19){const H=i.nearest(y,z);H&&!H.gallery&&(n.roadside[G(H.s-12,0)]||n.roadside[Z(H.s+12,n.length)])&&(T-=2.15)}if(T<1.58)continue;const A=V(-v.getX(b)/C,-.95,.95),P=V(-v.getZ(b)/C,-.95,.95),R=.67*te(.019*y+.012*z)+.33*te(.052*z-.036*y+10),N=te(y*.0061+te(z*.0093)*4.3)+.68*te(.026*z+te(.042*y)),j=D(73,408,k),I=116+R*112+61*te(z*.016+.0133*y,747),O=D(.329,.866,N)*D(I,I-128,k)*D(.54,.881,C),q=M<15?4:M<69?16:M<240?64:134;if(M>=8&&(M<220||k<116)&&u()<Z(.861,.033*q)*O){const H=Z((T-.975)*1.996,(6.1+6.9*R+u()*9.2)*(1-.43*D(0,I,k))),ee=H*(.68+.699*u()),ie=Math.floor(37*y+71*z),le=ae(ie),me=ee*(.826+.274*le);if(d(M<32?"near":"trees",y,k-.083*H,z,ee,H,me,.747+u()*.629,(u()-.5)*.132,u()*.343),le<.493&&M>19&&M<173)for(let ge=0;ge<(le<.173?2:1);ge++){const Ve=K*ae(ie+63+ge),Ze=H*(.193+.178*ae(ie+42+ge)),Ke=E(Ve)*Ze,nt=S(Ve)*Ze,Ge=H*(.191+.474*ae(ie+31+ge)),dt=.924+.393*ae(ie+17+ge);T-Ze<Ge*.72+1||d("trees",y+Ke,k+Ke*A+nt*P-.142*Ge,z+nt,Ge*dt,Ge,Ge*.89,1.02+le,.109*(le-.34),.1,Ve)}continue}if(M>228)continue;const Q=.64*te(y*.071+z*.084,99)+.36*te(y*.343-z*.161,121),X=V(.59*D(.94,.52,C)+.62*Q+.216*j,0,1.29);if(u()<(M<98?.413:.137)*X){const H=Z((T-1.52)*.436,(.14+u()**2.26*(.712+5.1*X))*(M>14?1.13:.726));if(H>.094){const ee=H*(.731+u()*.398),ie=H*(.54+u()*.735),le=(u()-.5)*.386,me=.229*S(y*.037+z*.015)+u()*.691,ge=D(20,88,M),Ve=(.556+u()*.38)*(.387+.667*w.getZ(b))*(.44+.563*w.getX(b))*(1-.41*ge);d(H>1.45?"outcrop":"scree",y,k-(.452+.301*ge+.367*(1-C))*ie,z,ee,ie,H,Ve,le,u()*.127,me)}}if(M<26&&C>.51&&Q>.246&&u()<.378+.351*j){const H=Z((T-1.558)*.614,.294+u()**1.741*1.35);H>.089&&d("debris",y,k-.081*H,z,H,.727*H,H,.456+u()*.479,(u()-.5)*.29,0,u()*K,A,P)}const $=1-D(5,13,M),se=(D(.247,.816,Q+.238*R)+.587*$)*D(286,116,k);if(M<80&&C>.535&&u()<se*(M<23?.864:.423)){const H=Z((T-1.01)*.763,.852+u()**1.37*2.146);d("shrub",y,k-.114*H,z,H*1.324,H*.912,H,1.44+u()*.939,(u()-.5)*.21,.523+.652*u(),u()*K,A*.71,P*.71)}if(M<24&&C>.53){const H=.61*R+.22*Q+.17*u(),ee=Z((T-.843)*.415,(.28+u()**1.633*.693)*(.351+.926*H));H>.174&&ee>.126&&d("tuft",y,k-.122*ee-.057,z,ee*2.14,ee,ee*1.946,.468+u()*.682,(u()-.5)*.137,-.559+.832*j,u()*K,A,P)}}}m3(h);const p=new mo,m=new $e;for(const{kind:g,records:x}of h.values()){const[v,w,b,y]=c[g],k=new Lt(v,w,x.length);let z=0;for(const[C,T,A,P,R,N,j,I,O,q,Q,X,$,se]of x){p.position.set(C,T,A),p.scale.set(P,R,N),p.rotation.set(0,O,I,"YXZ"),p.updateMatrix();const H=p.matrix.elements;H[1]+=H[0]*$+H[2]*se,H[9]+=H[8]*$+H[10]*se,k.setMatrixAt(z,p.matrix),k.setColorAt(z,w===f?m.setRGB(j,Q,X):m.setRGB(j*(1+q*.64),j*(1+q*.077),j*(1-q*.351))),z++}k.computeBoundingSphere();const M=k.boundingSphere;k.name="Pass "+g,k.receiveShadow=g!=="trees",this.sets.push({mesh:k,sphere:M,range:(b+M.radius)**2,shadow:y?(y+M.radius)**2:0}),t.add(k)}}update(e){for(const{mesh:t,sphere:o,range:a,shadow:n}of this.sets){const i=e.position.distanceToSquared(o.center);t.visible=i<a,t.castShadow=i<n}}}const Mi=ze(16777215);function Ci(s,e,t,o,a,n,i,r,f,l,c=0){const h=E(o)*a,u=S(o)*a,d=l.clone().multiplyScalar(.383),p=s.add(e-h,-.124,t-u,i,r,d);s.add(e+h,-.124,t+u,i+.193,r,d),s.add(e-h+.04,n+c,t-u,i,r+f,l),s.add(e+h+.04,n-c,t+u,i+.193,r+f,l),s.quad(p,p+1,p+2,p+3)}function F3(){const s=new mt,e=ye(219);for(let t=0;t<4;t++){const o=t*2.39996,a=.284*Math.sqrt(t/4),n=a*E(o),i=a*S(o),r=.277+.146*e(),f=.912-a*1.12+.164*e();for(let l=0;l<3;l++)Ci(s,n,i,o+l*_/3,r,f,.002,.003,.992,Mi,.053*e())}return s.build(!0)}function P3(s){const e=new mt,t=ye(s);for(let o=0;o<3;o++){const a=o*_/3;Ci(e,.116*E(a),.106*S(a),a,.814,.638+.246*t(),.804,.006,.481,Mi,.093*t()),Ci(e,.45*S(a*2),.45*E(a*2),a+1.4,.476,.466+.129*t(),.804,.006,.481,Mi)}if(s!==0){const o=ze([0,15129811,14919994,9601219][s]),a=ze(10644505),n=ze(6122279);for(let i=0;i<6;i++){const r=i*2.4,f=.39*Math.sqrt(t()),l=E(r)*f,c=S(r)*f,h=.543+t()*.42,u=e.add(l-.061,-.04,c-.032,0,0,n);e.add(l-.039,-.04,c-.032,0,0,n),e.add(l-.003,h,c,0,0,n),e.add(l+.006,h,c,0,0,n),e.quad(u,u+1,u+2,u+3);const d=.038+.03*t(),p=S(r)*.821,m=e.add(l,h,c,0,0,a);for(let g=0;g<10;g++){const x=K*g/10,v=d*(g%2?.51:1);e.add(l+E(x)*v,h+v*(.241+p*S(x)),c+S(x)*v,0,0,o),e.ix.push(m,m+1+g,m+1+(g+1)%10)}}}return e.build(!0)}function Xr(s,e,t,o=!1){const a=new ue({map:s,vertexColors:!0,roughness:.972,side:he,alphaTest:o?.274:.345});return a.customProgramCacheKey=()=>o?"park-pasture":"park-fir",a.onBeforeCompile=n=>{n.uniforms.snow=e,n.uniforms.groveTime=t.now,n.vertexShader=`varying vec3 habitat;uniform float snow,groveTime;
`+n.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec2 a=instanceMatrix[3].xz;
        float variation=fract(a.x*.42135+a.y*.7294);
        habitat=vec3(clamp(position.y,0.,1.),variation,uv.x);
        ${o?"":"if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(a.x*.7321+a.y*.2183)*4.);"}
      `),o&&(n.vertexShader=n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float wind=.037*sin(groveTime*2.1+a.y*.661)+.022*sin(groveTime*4.7+a.x*.614);
      transformed.x+=wind*habitat.x*habitat.x;
      transformed.y=transformed.y*(1.-snow*.93)-snow*.36;
    `));const i=`
      float t=step(.79,habitat.z);
      vec3 straw=mix(vec3(.136,.18,.052),vec3(.441,.319,.123),habitat.y);
      straw*=.213+1.076*sampled.r;
      straw*=1.06-.331*snow;
      diffuseColor*=mix(vec4(1.),vec4(straw,sampled.a),t);
    `,r=`
      float age=habitat.y,h=habitat.x;
      float light=sampled.r;
      float bark=sampled.b;
      vec3 pine=mix(vec3(.031,.088,.058),vec3(.104,.162,.067),age);
      pine*=.11+1.47*light*light;
      vec3 trunk=vec3(.123,.073,.052)*(.462+.73*light);
      vec3 base=mix(pine,trunk,bark);
      // Powder sheds from lower sheltered branches. A neighbouring
      // younger crown retains more snow on its upward-facing tips.
      float frost=sampled.g*(.651+.531*age)*(.683+.437*h);
      float catchment=smoothstep(.116,.624,frost)*(1.-bark*.61);
      vec3 laden=vec3(.794,.873,.962)*(.264+.973*light)*(.717+.32*h);
      vec3 colour=mix(base,laden,snow*catchment);
      colour*=.529+.527*smoothstep(.0,.536,h);
      diffuseColor*=vec4(colour,sampled.a);
    `;n.fragmentShader=`varying vec3 habitat;uniform float snow;
`+n.fragmentShader.replace("#include <map_fragment>",`
        vec4 sampled=texture2D(map,vMapUv);
        ${o?i:r}
      `).replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=.914;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.092+.072*habitat.x);
      `)},a}function U3(s,e){const{profile:t,fieldInfo:o}=e.geometry.attributes,a=t.count/s.length,n=t.array,i=o.array,r=s[0].s,f=a-1>>1;return(l,c,h,u)=>{if(Math.abs(c)>31)return;const d=(l.s-r)*2,p=Math.ceil(2*h),m=1/(h*h);let g=f,x=f;for(c<=0&&(g=0),c>=0&&(x=a-1);g<x&&n[4*g]<c-h;)g++;for(;x>g&&n[4*x]>c+h;)x--;for(let v=G(0,d-p);v<=Z(s.length-1,d+p);v++){const w=D(0,4,Z(v,s.length-1-v)),b=(v-d)*.5,y=b*b*m;if(!(y>=1))for(let k=g;k<=x;k++){const z=4*(v*a+k),M=n[k*4]-c,C=G(0,1-y-M*M*m);i[z+1]=G(.111,i[z+1]*(1-u*C*C*w))}}}}const zt=5397345,Ot=15856879,yo=14107684,Wc=2386566,sa=6832937,tn=13011275,Dt=1384234;function E3(){const s=new Te;s.box([0,-1.1,0],[8.9,5.06,6.11],8684416),s.box([0,2.79,0],[8.51,3.82,5.97],9656626),s.box([0,.9,0],[9.44,.26,7.03],sa);for(let e of[-1,1]){s.box([0,5.48,e*1.92],[10,.35,4.47],3949641,[e*.438,0,0]);for(let t=0;t<9;t++)s.box([0,4.57+t*.18,0],[8.51,.199,6*(1-t/9)],t%2?sa:8475185);for(let t=-2;t<=2;t++)s.box([1.65*t,2.79,e*3.016],[1.14,1.64,.081],797495),s.box([1.65*t,2.79,e*3.086],[.071,1.64,.076],tn),s.box([1.65*t,2.57,e*3.086],[1.2,.062,.076],tn),s.box([1.65*t,1.886,e*3.06],[1.36,.116,.18],Ot);for(const t of[-1.4,0,1.4])s.box([e*4.28,2.65,t],[.103,1.51,1.01],1781817),s.box([e*4.34,2.65,t],[.11,.083,1.02],tn);s.box([e*4.16,2.7,e*2.98],[.264,4.1,.21],sa)}return s.box([2.96,5.84,-1.61],[.79,3.54,.79],11050385),s.box([2.96,7.61,-1.61],[1.182,.127,1.11],Dt),s.build()}function V3(){const s=new Te;s.box([0,-2.236,0],[2.06,.69,1.96],yo),s.box([0,-1.569,0],[2.05,.968,1.97],1522507),s.box([0,-1.05,0],[2.109,.156,2.013],Dt),s.box([0,-2.596,0],[1.728,.147,1.72],Dt);for(const e of[-1,1]){for(const t of[-.97,0,.97])s.box([t,-1.574,e*.99],[.086,1.01,.097],zt);for(const t of[-.93,0,.93])s.box([e*1.018,-1.574,t],[.093,1.07,.086],zt);s.box([e*1.037,-2.313,0],[.055,.105,1.82],Ot)}s.box([0,-.63,0],[.114,.871,.138],zt),s.box([0,-.121,0],[.916,.126,.164],zt);for(const e of[-.373,.373])s.cyl([e,-.054,0],.093,.093,.244,Dt,7,[_*.5,0,0]);return s.build()}function L3(){const s=new Te;for(let e of[-1,1]){const t=2.91*e;s.box([t,1.78,0],[.22,5.93,.27],Dt),s.box([t,1.02,0],[.36,2.06,.42],yo),s.box([t,2.32,0],[.257,.199,.29],Ot),s.box([t,2.67,0],[.257,.136,.29],Ot),s.line([t,3.476,0],[t*.637,4.68,0],.076,.076,zt)}s.box([0,4.68,0],[6.016,.34,.21],Dt),s.box([0,4.53,0],[5.91,.09,.237],yo);for(let e=-2;e<=2;e++)s.box([e*.207,4.687,.119],[.103,.219,.018],Ot,[0,0,-.373]);return s.build()}function $r(s){const e=new Te,t=s?yo:Wc;e.cyl([0,.89,0],.024,.036,2.76,10658987,7),e.cyl([0,.11,0],.072,.099,.76,t,9),e.cyl([0,2.274,0],.043,.044,.081,Dt,8);const o=s?-1:1;e.cyl([o*.67,.91,0],.021,.029,2.69,t,7);const a=new es(.66,.723,9,7);e.put(a,t,[o*.339,1.82,0]);for(const n of[0,o*.67])e.cyl([n,1.451,0],.044,.043,.051,Dt,7),e.cyl([n,2.175,0],.042,.041,.045,Dt,7);return e.build()}function Wn(s,e,t,o="paint"){const a=o==="metal",n=o==="cloth",i=new ue({vertexColors:!a,roughness:.81,side:he});return i.customProgramCacheKey=()=>"park-"+o,i.onBeforeCompile=r=>{r.uniforms.snow=e,r.uniforms.wear={value:s.sastrugi},r.uniforms.wood={value:s.bark},r.uniforms.breeze=t.now,r.vertexShader=`uniform float breeze;varying vec4 plank;
`+r.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float faceUp=normalize(mat3(instanceMatrix)*normal).y;
        plank=vec4(${a?"(instanceMatrix*vec4(position,1.)).xyz":"position"},faceUp);
        ${n?`
          float edge=sin(3.141593*clamp((abs(position.x)-.009)/.66,0.,1.));
          float flutter=sin(position.x*9.+position.y*5.3+3.6*breeze+instanceMatrix[3].x);
          transformed.z+=edge*(.036*flutter-.068);
          transformed.y-=.027*edge;
        `:""}
      `),r.fragmentShader=`uniform float snow;uniform sampler2D wear,wood;varying vec4 plank;
`+r.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 wall=vec2(plank.x+.83*plank.z,plank.y-.067*plank.x);
        vec3 scars=texture2D(wear,wall*.681).rgb-.5;
        float frost=smoothstep(.517,.829,plank.w+.133*scars.g);
        vec3 base=diffuseColor.rgb;
        float glaze=.0;
        ${n?`
          float x=abs(plank.x),y=plank.y;
          float fabric=step(.041,x)*step(x,.628)*step(1.445,y);
          float slash=abs(x-.313-.277*(y-1.798));
          float design=(1.-smoothstep(.029,.055,abs(slash-.082)))*(1.-smoothstep(.162,.191,abs(y-1.82)));
          float stitch=1.-smoothstep(.021,.04,abs(abs(y-1.819)-.314));
          float fold=sin(x*21.+9.4*y)*.065+cos(x*13.+5.6*y)*.053;
          base=mix(base,vec3(.781,.808,.847),fabric*max(design,.415*stitch));
          base*=1.+fold*fabric+.091*scars.b;
        `:`
          float grain=texture2D(wood,wall*.46).r;
          float timber=smoothstep(.037,.148,base.r)*smoothstep(.03,.158,base.g-base.b);
          glaze=step(.023,base.b-base.r)*step(base.r,.052);
          vec3 glass=mix(vec3(.014,.033,.048),vec3(.181,.274,.359),
            .283+.207*sin(wall.y*2.831+scars.g*.073)+.183*scars.b);
          base*=.94+.158*scars.z+.062*scars.g;
          base*=mix(1.,.644+grain*1.416,timber);
          base=mix(base,glass,glaze);
        `}
        diffuseColor.rgb=mix(base,vec3(.861,.912,1.)*(.96+.15*scars.b),frost*snow);
      `).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(${a?".47":".815"},.219,glaze);
      `)},i}function e1(s,e){const t=new ts(2,2,2,e,e,e),o=t.attributes.position,a=ye(s),n=[];for(const i of[-1,1])n.push([U(i,a()*.61,-.56).normalize(),.88+a()*.19]),n.push([U(i,a()*.76,.77).normalize(),.915+a()*.15]),n.push([U(-.62,.81,i*.57).normalize(),1.022+a()*.19]);for(let i=0;i<o.count;i++){const r=U().fromBufferAttribute(o,i);for(const[h,u]of n)r.addScaledVector(h,-G(0,r.dot(h)-u));const{x:f,y:l,z:c}=r;r.x+=.212*l+.103*S(5.3*c+8.71*f+s)+.041*E(8*l-2*c),r.y+=-.271*f+.139*c+.077*E(5*f-4*c)+.061*S(8*c+3*l),r.z+=-.231*l+.082*S(9.41*l-5.17*c+s),o.setXYZ(i,r.x,r.y,r.z)}return or(t,.628)}function B3(s,e){const t=new ue({map:s.crag,roughness:.917});return t.onBeforeCompile=o=>{o.uniforms.snow=e,o.uniforms.gravel={value:s.gravel},o.vertexShader=`varying vec3 rockN,rockP;varying float altitude;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      rockP=(instanceMatrix*vec4(position,1.)).xyz;
      mat3 basis=mat3(instanceMatrix);
      vec3 correction=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
      rockN=normalize(basis*(normal/correction));
      altitude=position.y;
    `),o.fragmentShader=`uniform float snow;uniform sampler2D gravel;varying vec3 rockN,rockP;varying float altitude;
`+o.fragmentShader.replace("#include <map_fragment>",`
        vec3 weights=pow(abs(rockN),vec3(4.));
        weights/=dot(weights,vec3(1.));
        vec3 v=rockP;
        v.y+=v.z*.34-v.x*.17;
        vec3 q=v*vec3(.126,.209,.126);
        vec3 t=texture2D(map,q.zy).rgb*weights.x+texture2D(map,q.xz).rgb*weights.y+texture2D(map,q.xy).rgb*weights.z;
        float l=dot(t,vec3(.271,.537,.192));
        vec2 slab=vec2(v.x+v.z*.64,v.y+v.z*.15);
        vec3 cracks=texture2D(gravel,.291*slab).rgb;
        vec3 flecks=texture2D(map,vec2(slab.x-.72*v.z,v.y)*.079).rgb;
        float vein=smoothstep(.29,.68,cracks.g+.347*flecks.r);
        float dent=.36*cracks.r+l*.78+flecks.g*.38;
        vec3 granite=mix(t,vec3(.968*l,.94*l,.913*l),.68);
        granite*=vec3(.713,.771,.832)*(.45+vein*.32+l*.81+flecks.g*.41);
        float cap=smoothstep(.232,.48,rockN.y+.51*cracks.g+.31*l-.121);
        float cover=snow*cap;
        vec3 drift=vec3(.782,.938,1.09)*(.83+l*.34);
        float shade=.49+.67*smoothstep(-.81,.258,altitude);
        diffuseColor.rgb=mix(granite*diffuseColor.rgb,drift,cover)*shade;
      `).replace("#include <normal_fragment_maps>",`
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 left=cross(b,normal),right=cross(normal,a);
        float det=dot(a,left);
        vec3 relief=sign(det)*(left*dFdx(dent)+right*dFdy(dent));
        normal=normalize(normal-mix(.112,.012,cover)*relief/max(.000001,abs(det)));
      `)},t}function N3(){const s=document.createElement("canvas");s.width=512,s.height=128;const e=s.getContext("2d");e.fillStyle="#e65e28";for(let o=0;o<512;o+=12)e.fillRect(o,0,3,128);for(let o=0;o<128;o+=14)e.fillRect(0,o,512,4);e.fillStyle="#ee7429",e.fillRect(0,0,512,9),e.fillRect(0,119,512,9);const t=new qt(s);return t.colorSpace=ft,t.anisotropy=6,new ue({map:t,alphaTest:.29,roughness:1,side:he})}function j3(s,e,t){const o=new Map,a=new mo;return{spread:(l,c,h,u,d,p=16777215,m=0,g=0,x=0)=>{a.position.copy(c),a.rotation.set(g,m,x,"YXZ"),a.scale.set(h,u,d),a.updateMatrix(),o.has(l)||o.set(l,[]),o.get(l).push([a.matrix.clone(),typeof p=="number"?ze(p):p])},between:(l,c,h,u,d,p=u)=>{const m=h.clone().sub(c),g=new Ts().setFromUnitVectors(U(0,1,0),m.clone().normalize()),x=new eo().compose(c.clone().lerp(h,.5),g,U(u,m.length(),p));o.has(l)||o.set(l,[]),o.get(l).push([x,ze(d)])},finish:()=>{for(const[l,c]of o){const{geometry:h,material:u,limit:d,cast:p,receive:m}=e[l],g=new Lt(h,u,c.length);for(let x=0;x<c.length;x++)g.setMatrixAt(x,c[x][0]),g.setColorAt(x,c[x][1]);g.userData.caster=p,g.userData.limit=d,(l==="fir"||l==="spruce")&&(g.userData.solar="fir"),(l==="lodge"||l==="outcrop"||l==="rocks")&&(g.userData.solar="rock"),g.userData.buried=l==="gravel"||l.startsWith("grass"),g.castShadow=p,g.receiveShadow=m,p&&l==="spruce"&&(g.customDepthMaterial=u.userData.crownDepth),g.computeBoundingSphere(),s.add(g)}},at:(l,c,h=0,u=!1)=>{const[d,p,m]=mn(l,c,u);return U(d-t.x,p-t.y+h,m-t.z)}}}class I3{constructor(e,t,o){const a=Wn(e,t,o,"metal"),n=Wn(e,t,o),i=Wn(e,t,o,"cloth"),r=B3(e,t),f=Xr(e.fir,t,o),l=Xr(e.fir,t,o,!0);for(const h of[a,n,i,r,f,l]){const u=h.onBeforeCompile;h.onBeforeCompile=d=>{u(d),Qc(d,e.parkSun)}}f.userData.crownDepth=Lc(e.fir,o),r.customProgramCacheKey=()=>"park-rock",this.net=N3(),this.cable=e3(),this.shapes={},this.cars=new Set;const c=(h,u,d=n,p=7,m=!0,g=!0)=>{u.userData.shared=!0,this.shapes[h]={geometry:u,material:d,limit:p,cast:m,receive:g}};c("fir",Rs(!1),f,9,!1,!1),c("spruce",Rs(!0),f,5),c("outcrop",e1(17,4),r,6),c("rocks",e1(4,3),r,4),c("gravel",D3(1,0),r,2,!1,!0),c("bush",F3(),f,2,!1);for(let h=0;h<4;h++)c("grass"+h,P3(h),l,1,!1);c("cube",new ts,a,8),c("pole",new Mo(.51,.5,1,8),a,7),c("wire",new Mo(.5,.5,1,5),a,9,!1,!1),c("gate",L3(),n,8),c("flagL",$r(!0),i,5),c("flagR",$r(!1),i,5),c("lodge",E3(),n,8),this.car=V3(),this.car.userData.shared=!0,this.carMat=n}dress(e,t,o,a,n){const{at:i,spread:r,between:f,finish:l}=j3(e,this.shapes,t[0]),c=ye(a*1463+596341|0),h=ye(a*15361+7418659|0),u=U3(t,n),d=w=>new $e(w,w,w),p=new mt,m=(w,b,y,k,z=zt,M=!1)=>f("pole",i(w,b,-.397,M),i(w,b,y,M),k,z),g=(w,b,y,k,z,M=Ot,C=!1)=>f("wire",i(w,y,k,C),i(b,y,k,C),z,M),x=(w,b,y,k)=>{const z=y*(w.width+.82),M=y*(b.width+.82),C=i(w,z,.095),T=i(b,M,.095),A=p.add(C.x,C.y,C.z,.001,.011,ze(Ot));p.add(T.x,T.y,T.z,.999,.011,ze(Ot)),p.add(C.x,C.y+k,C.z,.001,.991,ze(Ot)),p.add(T.x,T.y+k,T.z,.999,.991,ze(Ot)),p.quad(A,A+1,A+2,A+3),m(w,z,k+.245,.066,yo)},v=(w,b)=>t[w+b*2]??Oc(o,a+w*.5+b);for(let w=0;w<t.length-1;w+=2){const b=t[w],y=b.terrain,k=b.s,z=y.park,M=y.kind==="bridge"&&y.t>=23&&y.t<=154;if(k%1800===9&&r("gate",i(b,0),1,1,1,16777215,b.yaw,b.pitch*.16),M){if((y.t===24||y.t===151)&&r("gate",i(b,0,0,!0),.798,.94,.81,16777215,b.yaw),k%3===0){for(const C of[-1,1]){const T=C*1.87,A=v(w,3);m(b,T,1.17,.126,sa,!0),g(b,A,T,.31,.063,Dt,!0),g(b,A,T,.68,.067,Dt,!0),g(b,A,T,1.03,.095,tn,!0);const P=j=>1.5+8.31*((j.terrain.t-88)/63)**2,R=i(b,T,P(b),!0),N=i(A,T,P(A),!0);f("wire",R,N,.078,zt),f("wire",i(b,T,1.13,!0),R,.041,zt),(y.t<29||y.t>148)&&m(b,T,P(b)+.253,.238,Dt,!0)}f("cube",i(b,-2.2,-.22,!0),i(b,2.2,-.22,!0),.23,sa,.346)}continue}if(y.kind==="slalom"&&k%21===0&&J(y.jump)>14){const C=k%42===0;r(C?"flagL":"flagR",i(b,(C?-1:1)*(b.width+.026)),1.06,1.064,1.04,16777215,b.yaw)}if(y.jump===-10)for(const C of[-1,1]){r(C<0?"flagL":"flagR",i(b,C*2.083,.04,!0),.74,.786,.74,16777215,b.yaw);const T=v(w,10),A=C*1.927;f("cube",i(b,A,.026,!0),i(T,A,.026,!0),.147,yo,.087),m(T,A,1.17,.064,yo,!0)}if(z>.94&&y.jump===-17){const T=(ae(k*1291)>.54?1:-1)*4.24;let A=b;for(let P=0;P<=8;P+=2){const R=v(w,P+2);g(A,R,T,.76,.143,Wc),m(A,T,.78,.107,zt),A=R}}if(k%4===0&&J(y.jump)>14&&y.kind!=="slalom"){if((z>.81||y.forest>.73)&&y.t>42&&y.t<121){const C=ae(y.id*11+1619)>.47?1:-1;x(b,v(w,4),C,.87)}else if(k%44===0){const C=b.curvature>0?-1:1,T=C*(b.width+.52);m(b,T,1.11,.064,yo),r("cube",i(b,T,.937),.084,.171,.085,Ot,b.yaw)}}(y.kind==="glade"&&y.t===69||y.kind==="park"&&y.t===75||y.kind==="ridge"&&y.t===163)&&this.lift(e,b,i,r,f);for(const C of[-1,1]){const T=C<0?y.exposureL:y.exposureR,A=J(T),P=.47+.52*te(k*.061+C*10.3),R=(.16+y.forest*.94)*P*(1-.91*z),N=Math.max(0,R*(1-y.rock*.73));if(c()<N*.66&&J(y.jump)>14){const I=(b.width+2.18+c()*8.6)*C,O=(5.25+c()*9.25)*(.55+.67*y.forest),q=O*(.79+c()*.39);u(b,I,.58+.249*O,.657),r("spruce",i(b,I,-O*.105),q,O,q,d(.78+c()*.419),c()*K,0,(c()-.5)*.106)}for(let I=0;I<4;I++){if(c()>N*.86+.046)continue;const O=C*(14+c()**1.49*83),q=(6.71+c()*12.34)*(.736+.573*y.forest),Q=q*(.764+.325*c());u(b,O,.58+.221*q,.512),r("fir",i(b,O,-q*.156),Q,q,Q,d(.56+.64*c()),c()*K,0,(c()-.5)*.087)}if(c()<(.12+.59*A+.194*y.rock)*(1-z*.82)){const I=1.19+c()**1.3*21,O=C*(b.width+I),q=Z(I*.56,.244+c()**2.5*(.86+3.8*A));u(b,O,.324+1.895*q,.563),r("rocks",i(b,O,-.517*q),q*1.171,q*(.61+c()*.634),q,d(.36+.51*c()),c()*K,0,(c()-.5)*.51)}if(T<-.4&&c()<.51||y.rock>.73&&c()<.205){const I=3.18+c()*24.14,O=C*(b.width+I),q=Z(I*.532,1.63+c()**1.58*6.52),Q=.14*S(k*.114)+.24*S(k*.027),X=C*(.066+c()*.17);u(b,O,.285+1.66*q,.619),r("outcrop",i(b,O,-q*.343),q*.86,q*(1.08+c()*.752),q*1.141,d(.43+.481*c()),Q+c()*.65,X,C*.205)}(y.kind==="glade"&&y.t===86&&C===-1||y.kind==="park"&&y.t===108&&C===1)&&(u(b,16.48*C,7.16,.723),r("lodge",i(b,16.48*C,-.16),1,1,1,16777215,b.yaw+C*.523));const j=(.147+y.forest*.561+G(0,-T)*.392)*P*(1-.94*z);if(h()<j&&J(y.jump)>10){const I=1.02+h()**1.7*6.9,O=.647+h()*1.69,q=1+Y(h()*3);for(let Q=0;Q<q;Q++){const X=C*(b.width+I+Q*.557),$=O*(.683+h()*.431),se=i(b,X,-.159*O);u(b,X,.311+.797*O,.498),r("bush",se,$,O*(.611+h()*.674),$,d(.62+h()*.48),h()*K)}}for(let I=0;I<5;I++){const O=C*(b.width+.18+c()**2.51*6.02),q=y.jump>=-12&&y.jump<=1,Q=(.216+c()*.424)*(.821+.485*P),X=I===4&&ae(Y(k*.14)+25*C)>.47?1+Y(3*c()):0,$=q?C*G(J(O),2.067+Q):O,se=i(b,$,-.057);se.z-=(c()-.5)*.16;const H=d(.86+c()*.48),ee=b.yaw+(c()-.5)*.324,ie=(mn(b,$+.31)[1]-mn(b,$-.31)[1])/.62;if(J(ie)>1.03)continue;const le=Math.atan(ie);u(b,$,.21+.74*Q,.16),r("grass"+X,se,Q*1.531,Q,Q*1.326,H,ee,b.pitch*.71,le*.82)}for(let I=0;I<3;I++){const O=C*(b.width-.31+c()**1.31*1.15),q=.026+c()**2*.137;r("gravel",i(b,O,-.026),q*.82,q*.63,q*1.12,d(.43+c()*.482),c()*K)}}}if(p.pos.length){const w=new Me(p.build(!1),this.net);w.userData.limit=5,w.receiveShadow=!0,e.add(w)}l()}lift(e,t,o,a,n){const i=o(t,0,0,!0),r=-t.yaw,f=U(E(r),0,S(r)),l=U(S(r),0,-E(r)),c=ae(t.s+95)>.5?1:-1,h=164,u=(g,x)=>i.clone().addScaledVector(f,g).addScaledVector(l,x*1.72).add(U(0,14.8+.156*g*c+Math.pow(g/h,2)*23.4,0)),d=[];for(const g of[-1,1]){for(let k=-h;k<h;k+=8){const z=u(k,g),M=u(k+8,g);d.push(z,M)}const x=12.27*g,v=u(x,0),w=o(t,x),b=U(v.x,w.y,v.z);n("pole",b.clone().add(U(0,-6.17,0)),v,.491,zt),a("cube",b.clone().add(U(0,-1.017,0)),1.248,4.65,1.239,6579559,t.yaw),a("pole",v.clone().add(U(0,-.346,0)),.732,.421,.732,3752264,t.yaw),n("cube",u(x,-1.48),u(x,1.48),.241,zt,.309);const y=v.clone().add(U(0,-2.14,0));for(const k of[-1,1])n("pole",y,u(x,1.26*k),.113,zt);for(const k of[-1,1]){const z=u(x,k);for(const M of[-1,1]){const C=z.clone().addScaledVector(f,M*.428);C.y-=.139,n("pole",C.clone().addScaledVector(l,-.124),C.clone().addScaledVector(l,.124),.326,Dt)}n("cube",z.clone().addScaledVector(f,-.874),z.clone().addScaledVector(f,.874),.127,zt,.216)}a("cube",b.clone().add(U(0,1.212,0)),.898,2.594,.856,12273189,t.yaw)}const p=t3(d,this.cable);p.userData.limit=8,e.add(p);const m=new Lt(this.car,this.carMat,12);m.frustumCulled=!1,m.userData.limit=8,m.userData.caster=!0,e.add(m),e.userData.lift={cars:m,path:u,yaw:r,span:h}}update(e){const t=new mo;for(const o of this.cars){const{cars:a,path:n,yaw:i,span:r}=o;if(a.visible){for(let f=0;f<12;f++){const l=f%2===0?-1:1,c=l*(oe(Y(f/2)*r/3+e*4,2*r)-r);t.position.copy(n(c,l)),t.rotation.set(.048*S(e*1.24+f),-i,.041*E(e*.84+f),"YXZ"),t.updateMatrix(),a.setMatrixAt(f,t.matrix)}a.instanceMatrix.needsUpdate=!0}}}}const Yc=(...s)=>new be(...s),Uo=90,Pa=(s,e,t)=>Yc(s.x+e*s.dn,s.y+s.bank*e+t,s.z+s.dx*e),rs=(s,e)=>({...s,x:s.x-e.x,z:s.z-e.z,y:s.y-e.y});class Q3{constructor(e,t,o,a){this.root=e,this.light=t,this.art=o,this.route=a,this.parts=new Map,this.season={value:+a.snow},this.ready=!1,Yr()?this.install(Yr()):this.loading=zi().then(n=>this.install(n))}install(e){const t={...this.art,...e};t.parkSun=this.sunMap=new o3(t,this.light),t.sprayCentres=fr(),this.tracks=new c3,this.mats={field:qr(t,this.season,this.tracks),deck:qr(t,this.season,this.tracks,!0)},this.horizon=r3(t,this.season,this.light),this.root.add(this.horizon),this.props=new I3(t,this.season,this.light),this.particles=new Ic(this.root,this.season,this.light,{crust:t.plume,park:t.parkSun,centres:t.sprayCentres}),this.ready=!0}stage(e,t){if(!this.ready)return;const o=Y(t/Uo);this.queue.plan("park",o-2,o+14,a=>this.parts.has(a)?null:this.make(a,e))}make(e,t){const o=e*Uo,a=Array.from({length:Uo*2+1},(r,f)=>Oc(t,o+.5*f)),n=new ct,i=h3(a,o,this.mats);return n.add(...i),this.props.dress(n,a,t,o,i[0]),{group:n,first:a[0],land:i}}build(e,t){const o=this.queue?.take("park",e)??this.make(e,t);return this.root.add(o.group),o.group.userData.lift&&this.props.cars.add(o.group.userData.lift),this.parts.set(e,o),o}drop(e,t){this.root.remove(t.group),t.group.userData.lift&&this.props.cars.delete(t.group.userData.lift),t.group.traverse(o=>{o.isInstancedMesh&&o.dispose(),o.geometry&&!o.geometry.userData.shared&&o.geometry.dispose()}),this.parts.delete(e)}update(e,t,o,a,n,i=!0,r=!0){if(!this.ready)return;const{route:f,r:l,s:c}=e,h=Y(c/Uo);this.route=f,this.season.value=n||!a?+f.snow:Ne(this.season.value,+f.snow,2.6,a);const u=this.origin=f.sample(h*Uo),d=h-2,p=h+14;for(const[b,y]of this.parts)(b<d||b>p)&&this.drop(b,y);for(let b=d;b<=p;b++){const y=this.parts.get(b)??this.build(b,f),{group:k,first:z}=y;k.position.set(z.x-u.x,z.y-u.y,z.z-u.z);for(const M of k.children){const C=M.userData.limit;C&&(M.visible=J(b-h)<=C&&!(M.userData.buried&&this.season.value>.94)),M.userData.caster&&(M.castShadow=J(b-h)<2)}}const m=f.sample(c-103),g=f.sample(c+103),x=f.sample(c-51),v=f.sample(c+51),w=b=>.21*(m[b]+g[b])+.29*(x[b]+v[b])-u[b];this.horizon.position.set(w("x")-141*S(c*86e-5),w("y")+37*S(c*.0026),w("z")+113*E(c*79e-5)),this.horizon.rotation.y=-.12+.18*S(c*63e-5),this.tracks.update(e),this.particles.update(e,u,t,o,a,n,i,r),this.props.update(o,c)}cyclist(e,t,o,a,n,i=!1){const r=rs(o,a),f=t.flying||0,l=Math.atan2(t.flyV||0,G(3,t.speed)),c=D(.01,.52,f),h=t.airTime||0,u=c*S(Z(1,h*.55)*Math.PI),d=S((t.landing||0)*Math.PI);if(f){const b=B(t.launchPitch??r.pitch,V(l*.79+.048,-.416,.327),D(0,.27,h)),y=t.flyV>0?1:D(0,3.62,f);r.pitch=B(r.pitch,b,y)}r.pitch-=d*.063;const p=u*(i?.096:.218+.218*(t.effort||0))*S(.013*o.s);r.yaw+=p,r.bank=r.bank*(1-c*.85)+p*.518;const m=V((t.lean||0)*.738,-.413,.413);r.y-=.063*d;const g=t.crank+(t.poseOffset||0),x=f?B(t.popCrank??g,t.standCrank??g,D(0,.21,h)):g,v=2.19*D(4,21,t.speed)+.46*d+.26*u,w=e.pose(r,{...t,lean:m,crank:x,boost:v,flyV:0},n,0,i);return w.position.z=r.z+t.lane*o.dx,w}camera(e,t,o,a,n){const{cam:i,reduced:r}=e,{speed:f,route:l,s:c,lane:h,r:u}=t,d=e.pov===1&&!o,p=e.pov===2||o,m=t.flying||0,g=D(1,22,f),x=D(.02,1.68,m),v=r?.18:1,w=(.016*S(c*.88)+.009*S(c*3.41)+.006*S(c*4.62))*v*g*(1-x),b=v*S((t.landing||0)*Math.PI),y=V(.75*t.lean+u.bank,-.71,.71),k=rs(u,a);if(d){const z=e.hero.root;i.position.set(.011*S(t.crank)*v,1.414+.52*w-.053*b,-.076).applyQuaternion(z.quaternion).add(z.position);const M=l.sample(c+1.13+f*.104),C=B(z.rotation.y,M.yaw,.48)-.013*t.steer;i.rotation.set(z.rotation.x-.151-.018*b,C,y*v*.407,"YXZ"),i.fov=75+v*(g*11+x*3.7)}else{const z=(o?3.93:p?3.72:4.05)+x*.94,M=rs(l.sample(c-z),a),C=o?i.aspect<1?-.71:-1.36:p?1.18*S(n*.278):V(5*u.curvature,-.38,.38),A=(p?1.37+S(n*.52)*.078:1.85+.143*g+.098*x)+m+w-.096*b,P=S(.023*c+1.2);if(i.position.copy(Pa(M,h+C+P*.62*v*x,A)),m){const N=D(.014,1.06,t.airTime||0),j=-S(t.launchPitch||0)*z,I=B(j,2.12-.72*V(t.flyV/8,-1,1),N),O=t.flyV>0?1:D(0,4.02,m),q=k.y+I+A+u.bank*h;i.position.y=B(i.position.y,q,O)}const R=Pa(k,h,(p?1.29:1.789)+m);if(p){const N=rs(l.sample(c+4.1),a),j=Pa(N,h*.56,.83+m*.92);R.lerp(j,o?.313:.236),o&&(i.position.y=G(M.y+.57,k.y+A+V(M.y-k.y,-.18,.487)),R.y=k.y+1.311+m,R.addScaledVector(Yc(u.dn,0,u.dx),-.76))}else{const N=rs(l.sample(c+4),a);R.lerp(Pa(N,.74*h,1.88+m*.84),.184)}i.lookAt(R),i.rotateZ((p?.135:.29)*y*v),i.fov=p?i.aspect<1?56:o?46:43:58+v*(g*10.7+x*2.8)}e.compose(o)}render(e,t,o,a){const{route:n,s:i,guide:r,speed:f,r:l}=t,{clock:c,cam:h,hero:u,friend:d,light:p,scene:m}=e,g=n.sample(Y(i/Uo)*Uo);this.cyclist(u,t,l,g,c,e.pov===1&&!a),d.root.visible=e.companion!==!1&&r.s>i+2.4&&r.s<i+99,this.cyclist(d,r,n.sample(r.s),g,c),this.camera(e,t,a,g,c),this.update(t,h,c,o,a,d.root.visible,!e.reduced);const x={...rs(l,g),snow:this.season.value};pn(p,e.sun,e.sky,m,h,x,c,0,this.season.value),p.drift.value.x+=g.x,p.drift.value.y+=g.z,this.sunMap?.bake(e,n,g,this.parts),e.optics.render(f,0,!e.reduced,g)}}const cs=0,Js=1,Mt=2,ks=3,Di=4;function gn(s,e,t){if(e.gallery)return cs;const o=Y(e.s/24)*24+12,a=i=>s.grade(o+i,t),n=-(a(0)*.46+(a(-8)+a(8))*.2+(a(-19)+a(19))*.07);if(e.s<974){if(t===1){if(e.s>=239&&e.s<406||e.s>=457&&e.s<539||e.s>=587&&e.s<641||e.s>=940)return Mt;if(e.s>=406&&e.s<451)return ks;if(e.s>=171&&e.s<239||e.s>=544&&e.s<587||e.s>=641&&e.s<661)return Js}if(t===-1){if(e.s>=704&&e.s<823)return Mt;if(e.s>=823&&e.s<878)return Js;if(e.s>=884&&e.s<941)return ks}return cs}return n<-3.91&&te(o*.00811+t*12)>.47?Di:n<.71?cs:o<3220?n>5.23?ae(Y(o/288)+3)>.52?Mt:ks:n>2.43?Js:cs:o<5270?n>4.91?Mt:n>1.71?Js:cs:n>.93?Mt:cs}function O3(s,e){const t=new ue({map:s.cement,roughness:.91}),o=new rc(1,1,1,1,.064);return t.userData.shape=o,t.onBeforeCompile=a=>{a.uniforms.snow=e;const n=`varying vec3 rockPoint;uniform float snow;
`;a.vertexShader=n+a.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 p=instanceMatrix[3].xyz;
      vec2 seed=fract(p.xz*.313);
      rockPoint=position;
      rockPoint.xz+=seed;
      transformed.xz*=.951-.143*position.y;
      transformed.xz+=.021*cos(p.zx+13.3*position.xy+15.6*position.zy);
      transformed.y+=position.x*(seed.y-.5)*.093+.057*snow*smoothstep(.38,.498,position.y);
    `),a.fragmentShader=n+a.fragmentShader.replace("#include <map_fragment>",`
      vec3 fleck=texture2D(map,rockPoint.xy*.731+rockPoint.zy*.517).rgb;
      vec3 salt=texture2D(map,rockPoint.xz*.396+rockPoint.yy*.263).rgb;
      float damp=smoothstep(-.183,.224,rockPoint.y+.36*(salt.g-.19));
      float spall=smoothstep(.04,.25,fleck.r+.34*(salt.g-.18));
      vec3 cement=vec3(.063,.058,.052)+fleck*.638+salt*.363;
      vec3 chalk=vec3(.271,.267,.246)+.613*fleck;
      vec3 patina=mix(cement,chalk,(.24+.64*spall)*damp);
      patina*=mix(vec3(.406,.422,.313),vec3(1.),damp);
      diffuseColor.rgb*=mix(patina,vec3(.745,.817,.926),snow*smoothstep(.401,.535,rockPoint.y+.23*salt.r));
    `)},t}function G3(s,e,t){const o=ae(e.s*37+t),a=.374+o*.17,n=(e.width+.297)*t,i=.27+.094*ae(4*e.s-1);s.add("granite",e,n,(a-.253)*.5,i,a+.253,i*1.14,o<.17?13089963:15460575,(o-.5)*.152)}const W3=`
  vec3 grain=texture2D(map,vMapUv*vec2(1.6,2.51)).rgb;
  float streak=texture2D(map,vMapUv*vec2(.73,.17)).r;
  float rib=landInfo.x;
  float rust=smoothstep(.218,.491,grain.r+.271*streak)*(1.-rib);
  vec3 zinc=vec3(.383,.431,.476)*(.437+.842*rib)*(.706+.792*grain+.451*streak);
  zinc=mix(zinc,zinc*vec3(.743,.569,.371),rust*.61);
  float cover=snow*smoothstep(.77,.974,landInfo.y+.053*streak);
  diffuseColor.rgb*=mix(zinc,vec3(.847,.917,1.),cover);
  vec3 eye=normalize(pGeo-cameraPosition);
  float reflected=reflect(eye,normalize(localN)).y;
  float glancing=pow(1.-clamp(abs(dot(eye,normalize(localN))),0.,1.),4.);
  vec3 sky=mix(vec3(.093,.093,.076),vec3(.324,.477,.671),smoothstep(-.043,.31,reflected));
  totalEmissiveRadiance+=sky*(.111+glancing*(.224+.18*rib))*(1.-.89*cover);
`,Y3=`
  float height=landInfo.x;
  float stone=landInfo.z;
  float foot=smoothstep(-.063,.113,height);
  float phase=landInfo.y*mix(.328,1.194,stone)+.17;
  vec3 chip=texture2D(map,vMapUv).rgb;
  float streak=texture2D(map,vMapUv*vec2(2.1,.19)).g;
  float bed=texture2D(talus,vMapUv*.47).g;
  float face=abs(localN.y);
  float seamDistance=abs(fract(phase+.046*stone*(chip.g-.178))-.5);
  float joint=(1.-smoothstep(.002,.008+.017*stone,seamDistance))
              *(1.-smoothstep(.009,.227,fwidth(phase)));
  float moss=(1.-foot)*(.66+bed)+stone*smoothstep(.173,.453,bed)*.291;
  vec3 concrete=vec3(.352,.349,.322)*(.484+1.92*chip+.577*streak+bed*.49);
  vec3 lime=vec3(.317,.307,.262)*(.613+1.113*chip+.713*bed);
  vec3 blocks=mix(concrete,lime,stone);
  blocks*=1.-joint*.612;
  blocks*=mix(vec3(1.),vec3(.443,.429,.277),moss)*(.74+.294*foot);
  float snowLine=smoothstep(.134,.472,face+.166*bed)*snow;
  diffuseColor.rgb*=mix(blocks,vec3(.689,.759,.849)*(.831+chip),snowLine);
`,q3=[[.291,.518,.5],[.194,.567,.92],[.195,.588,.77],[.263,.642,.24],[.263,.673,.28],[.197,.731,.79],[.194,.752,1],[.279,.811,.94],[.318,.812,.76]];function H3(s,e,t,o,a,n,i){const r=n.rows.length-1,f=e.map(h=>{const u=d=>gn(n,n.rows[Z(r,G(0,h.s+d))],t);return u(0)!==Mt||u(-1)!==Mt?1:u(1)!==Mt||u(-2)!==Mt?.29:0}),l=e[0].s,c=q3.map(([h,u,d])=>p=>{const m=f[p.s-l];return[(p.width+h+.319*m)*t,u-.372*m,p.s/2.61,u*.73,d,(u-.51)/.31]});i(s,e,t<0?c.reverse():c,a.rail,!0);for(let h=0;h<e.length-1;h++){const u=e[h],d=u.width;u.s%4===0&&f[h]===0&&(o.add("steel",u,(d+.356)*t,.403,.116,.752,.097,7567220),o.add("steel",u,(d+.354)*t,.154,.221,.036,.245,7039332),o.add("steel",u,(d+.258)*t,.661,.063,.05,.051,7434605)),u.s%12===0&&f[h]===0&&(o.add("steel",u,(d+.193)*t,.657,.073,.114,.129,2565667),o.add("lamp",u,(d+.19)*t,.661,.054,.069,.134,t>0?16739623:15136511))}}function J3(s,e,t,o,a,n,i,r){if(o===Mt&&H3(s,e,t,a,n,i,r),o===Mt||o===ks||o===Di){const f=o===ks,l=f?.49:o===Mt?.126:.092,c=f?.124:.022,h=o===Di?.266:.546,d=[[c,-.431,-.458],[c,l-.036,l-.036],[c+.024,l,l],[h-.032,l,l+h-c],[h,l-.038,l+h],[h,-.368,l*2+h+.334]].map(([p,m,g])=>x=>{const v=D(-.35,.047,m),w=f?(te(x.s*.483)-.5)*.073:0;return[(x.width+p+w*.31)*t,m+w*v,x.s*.413,g*.474,m,x.s,+f]});r(s,e,t<0?d.reverse():d,n.curb,f,!0)}for(let f=0;f<e.length-1;f++){const l=e[f],c=l.width;if(o===Js&&l.s%8===3+Y(ae(Y(l.s/8))*2)&&G3(a,l,t),l.s%(l.s<3220?72:36)===0&&i.grade(l.s,t)<2.75){const h=(c+(o===Mt?.486:o===ks?.698:.426))*t;a.add("structure",l,h,.313,.111,1.316,.093,15000538),a.add("structure",l,h,.911,.118,.258,.102,1316377),a.add("structure",l,h,1.095,.112,.116,.096,14934747),a.add("lamp",l,h,.917,.064,.143,.106,t>0?16741932:15857644)}}}class _3{constructor(e,t=!1){if(this.data=e,this.alpine=!0,this.starts=[0,2850,6620,11740],this.length=e.length/4-1,this.mode="bernard",this.snow=t,this.seed=0,this.length<15e3||this.length>17e3||!Number.isInteger(this.length))throw Error("Invalid descent track");this.bends=new Float32Array(this.length+1),this.limits=new Float32Array(this.length+1),this.winterLimits=new Float32Array(this.length+1),this.roadside=new Float32Array(this.length+1);for(let a=0;a<=this.length;a++){const n=G(a-4,0),i=Z(a+4,this.length),r=this.bearing(n),f=this.bearing(i),l=Math.atan2(S(f-r),E(f-r))/(i-n);this.bends[a]=l;const c=1/G(1e-4,J(l));this.limits[a]=V(Math.sqrt(8.21*c),6.75,29),this.winterLimits[a]=V(Math.sqrt(4.95*c),6.75,29),this.roadside[a]=this.data[a*4+3]}this.cover=new Float32Array(this.length+1),this.bore=new Float32Array(this.length+1),this.opening=new Float32Array(this.length+1);let o=this.length;for(let a=this.length;a>=0;a--){this.roadside[a]||(o=a),this.opening[a]=o-a;for(let n=-9;n<=9;n++){const i=this.roadside[V(a+n,0,this.length)];if(i){const r=(10-J(n))*.01;this.cover[a]+=r,i>1&&(this.bore[a]+=r)}}}this.spacing=new Float32Array(this.length+1);for(let a=0;a<=this.length;a++){const n=Math.max(this.bends[a],this.bends[Math.min(a+3,this.length)]);this.spacing[a]=V(2.62/(1-Math.min(.55,2.45*n)),3.05,5.82),a&&(this.spacing[a]=G(this.spacing[a],this.spacing[a-1]-.103))}for(let a=this.length-1;a>=0;a--)this.spacing[a]=G(this.spacing[a],this.spacing[a+1]-.084);for(let a=this.length-1;a>=0;a--)this.limits[a]=Z(this.limits[a],Math.sqrt(this.limits[a+1]**2+5.9)),this.winterLimits[a]=Z(this.winterLimits[a],Math.sqrt(this.winterLimits[a+1]**2+5.9))}axis(e,t){e=V(e,0,this.length);const o=Z(Y(e),this.length-1),a=o*4+t;return B(this.data[a],this.data[a+4],e-o)}bearing(e){return Math.atan2(this.axis(e+2,0)-this.axis(e-2,0),this.axis(e+2,1)-this.axis(e-2,1))}station(e){return oe(e,this.length)}x(e){return this.axis(this.station(e),0)}y(e){return this.axis(this.station(e),2)-2e3}section(e){return e<this.starts[1]?0:e<this.starts[2]?1:e<this.starts[3]?2:3}sample(e,t=!0,o=!1){const a=o?V(e,0,this.length):this.station(e),n=Z(this.length-1,Y(a)),i=a-n,r=this.bearing(a),f=S(r),l=E(r),c=(this.axis(a+4,2)-this.axis(a-4,2))/(Z(a+4,this.length)-G(a-4,0)),h=B(this.bends[n],this.bends[n+1],i),u=V(100*c/Math.sqrt(G(.4,1-c*c)),-14,6),d=this.roadside[n],p=this.snow?this.winterLimits:this.limits,m=3.15+1.05*D(6200,6598,a)-.58*D(11650,11890,a);return{alpine:!0,snow:+this.snow,s:e,p:a,x:this.axis(a,0),z:-this.axis(a,1),y:this.axis(a,2)-2e3,dx:f,dy:c,dn:l,yaw:-r,pitch:Math.asin(V(c,-.3,.3)),curvature:h,bank:V(-h*1.1,-.046,.046),metric:1,grade:u,width:m,cover:B(this.cover[n],this.cover[n+1],i),bore:B(this.bore[n],this.bore[n+1],i),opening:B(this.opening[n],this.opening[n+1],i),gallery:d,spacing:B(this.spacing[n],this.spacing[n+1],i),limit:B(p[n],p[n+1],i),ch:this.section(a),surf:0,air:0,trail:0,seaReach:0,water:0}}gate(e){const t=e*66+52,o=this.sample(t);return{...o,lane:.86+V(o.curvature*7,-.68,.65),i:e}}}function Z3(s,e,t){const{r:o,speed:a,route:n,draft:i}=s;if(e>0&&(s.launched=!0),!s.launched)return 0;const r=83,f=9.80665,l=1.225*Math.exp(-(o.altitude??2e3+o.y)/9e3),c=D(8,19,a),h=.5*l*B(.387,.275,c)*(i?.69:1)*a*a,u=r*f*(n.snow?.009:.0045)*E(o.pitch),p=(Z(327,.965*e/G(.78,a))-h-u)/r-f*S(o.pitch),m=o.limit*(n.snow?.9:1);return s.braking=t.brake||a>m+.24,t.brake?-5.2:V(Z(p,(m-a)*3),-4.4,3.8)}function So(s,e=0,t=0,o=0){return[s.x+e*(s.dn??1),s.y+t+s.bank*e,s.alpine?s.z+s.dx*e:o-s.s]}const Ti=1152;function K3(){const s=document.createElement("canvas");s.width=1024,s.height=Ti;const e=s.getContext("2d");function t(r,f,l,c,h,u=0){e.fillStyle=h,e.beginPath(),e.roundRect(r,f,l,c,u),e.fill()}function o(r,f,l,c,h="Arial"){e.font="bold "+c+"px "+h,e.fillStyle="white",e.textAlign="center",e.fillText(r,f,l)}const a="#f8f9ee",n="#104881";for(let r=0;r<7;r++){const f=r*144;t(0,f,768,144,"#313b46"),t(3,f+3,762,138,a,10),t(8,f+8,752,128,r===0?"#754c33":n,7);const l=["Col du Grand-St-Bernard","Bourg-St-Pierre","Lac des Toules","Tunnel du Grand-St-Bernard","Les Toules","Orsières","Val d’Entremont"],c=["2 469 m     ·     SUISSE","VALAIS     /     21","BARRAGE     /     1 810 m","GALERIE      /      21","GALERIE      /      21","MARTIGNY      /      21","VALAIS      /      21"];o(l[r],384,f+70,47),o(c[r],384,f+111,24),t(778,f,232,140,a),t(784,f+5,220,130,r===0?"#bc291e":"#1d8558"),r===0?(t(841,f+54,110,32,a),t(880,f+15,32,110,a)):o(r%2?"SOS":"EXIT",896,f+94,64)}for(let r=0;r<2;r++){const f=144+r*231;t(776,f,244,226,"#5d5d5a"),t(779,f+3,238,220,a),e.save(),e.translate(898,f+113),e.scale(r?-1:1,1),e.fillStyle="#11161c",e.beginPath(),e.moveTo(-101,-110),e.lineTo(5,-110),e.lineTo(110,0),e.lineTo(5,110),e.lineTo(-101,110),e.lineTo(3,0),e.closePath(),e.fill(),e.restore();for(const l of[786,1009])for(const c of[10,215])e.fillStyle="#797a76",e.beginPath(),e.arc(l,f+c,2.75,0,2*_),e.fill()}for(let r=0;r<2;r++){const f=615+r*199;t(776,f,244,191,a),t(782,f+5,232,181,r?"#0d7d4f":"#b92319"),o(r?"SOS":"!",899,f+143,90)}t(0,1024,335,125,"#e57118",3),e.fillStyle="#ecede1",e.beginPath(),e.moveTo(13,1135),e.lineTo(63,1037),e.lineTo(113,1135),e.closePath(),e.fill(),e.strokeStyle="#ac2f21",e.lineWidth=7,e.stroke(),e.fillStyle="#18181b",e.font="bold 53px Arial",e.fillText("!",63,1120),e.font="bold 34px Arial",e.fillText("TRAVAUX",222,1084),e.font="bold 24px Arial",e.fillText("200 m",219,1117),t(343,1024,389,125,"#eeeee8",6),t(347,1028,381,117,"#11468a",4),o("Bourg-St-Pierre",537,1080,38),o("Martigny",537,1121,31);const i=new qt(s);return i.colorSpace=ft,i.anisotropy=8,new ue({map:i,roughness:.49,metalness:.02,side:he})}const t1=new Map([[27,0],[1974,1],[6030,2],[6484,3],[9132,4],[11907,1],[13659,6],[15552,5]]),Ua=ze(16777215);function X3(s,e,t,o){const a=new mt;function n(f,l,c,h,u,d,p,m,g,x=0){let[v,w,b]=So(f,l,c);v-=f.dx*.142,b+=f.dn*.142;const y=-f.yaw+x,k=E(y)*h*.5,z=S(y)*h*.5,M=(d+1)/1024,C=(d+m-1)/1024,T=1-(p+g-1)/Ti,A=1-(p+1)/Ti,P=a.add(v-k,w,b-z,M,T,Ua);a.add(v+k,w,b+z,C,T,Ua),a.add(v-k,w+u,b-z,M,A,Ua),a.add(v+k,w+u,b+z,C,A,Ua),a.quad(P,P+1,P+2,P+3)}const i=(f,l,c,h=.07,u=8488845)=>{t.add("steel",f,l,(c-1)*.5,h,c+1,h,u)};for(let f=0;f+1<e.length;f++){const l=e[f],c=l.s;if(t1.has(c)&&!l.gallery){const h=t1.get(c),u=l.width+2.44;for(const d of[-1.37,1.37])i(l,u+d,2.3,.093);n(l,u,1.64,4.17,.782,0,h*144,768,144),h===0&&n(l,u,2.476,1.2,.72,778,0,232,140)}if(l.gallery){c%180===0&&(n(l,l.width+.13,1.83,.65,.55,776,814,244,191,-.32),t.add("structure",l,l.width+.38,1.17,.29,.72,.51,14434332));continue}if(c===109||c===1341){const h=l.width+1.371;for(const u of[-1,1]){const d=h+u*.488;i(l,d,.873,.047,7171170),t.add("structure",l,d,-.324,.217,.226,.543,3749425)}n(l,h,.389,1.372,.516,0,1024,335,125),c===109&&(i(l,h,2.604,.067),n(l,h,1.793,2.137,.708,343,1024,389,125))}if(c%7===0&&J(l.curvature)>.046){const h=l.curvature>0,u=h?-1:1,d=u*(l.width+.68);i(l,d,1.588),t.add("steel",l,d,1.488,.871,.824,.043,6776933,-u*.401),n(l,d,1.074,.872,.828,776,h?144:375,244,226,u*.401)}if(c%63===0&&(c<431||c>819)){const h=c%126===0?1:-1,u=(l.width+.728)*h;i(l,u,2.31,.046,13337136);for(let d=0;d<3;d++)t.add("structure",l,u,2.23-d*.267,.056,.123,.056,1778993)}}if(!a.pos.length)return;o.signs??=K3();const r=new Me(a.build(!1),o.signs);r.castShadow=r.receiveShadow=!0,s.add(r)}const qc=`
  if(gl_Position.w>2000.){
    float band=log(gl_Position.w*.0005)*.302;
    float start=projectionMatrix[3][2]/2000.-projectionMatrix[2][2];
    gl_Position.z=gl_Position.w*mix(start,.99999958,min(1.,band));
  }
`,Hc=`
vec3 aerialPass(vec3 surface,vec3 p,float cold){
  vec3 ray=p-cameraPosition;
  float d=length(ray);
  vec3 view=ray/max(.01,d);
  float sun=max(0.,dot(view,normalize(vec3(-1.,.97,-.5))));
  float atmosphere=exp(-max(-.71,(cameraPosition.y+p.y)*.000295));
  float optical=max(0.,d-41.)*.0001025*atmosphere;
  float aureole=sun*sun*sun*sun;
  optical*=1.+.28*aureole+.35*cold;
  vec3 beta=vec3(.857,1.03,1.268);
  vec3 transmission=exp(-beta*optical);
  float dense=smoothstep(.3,3.25,optical);
  vec3 tint=mix(vec3(.176,.281,.454),vec3(.422,.605,.826),dense);
  tint+=vec3(.269,.229,.157)*aureole;
  tint=mix(tint,vec3(.495,.668,.936),cold*.455);
  vec3 color=mix(tint,surface,transmission);
  return color;
}
float cloudDeck(vec3 p){
  // Project the cloud footprint along the same sun vector as the relief.
  vec2 q=(p.xz+(p.y-380.)*vec2(1.031,.5155))*.001;
  float mask=.91*sin(1.172*q.x-.356*q.y-1.16)
            +.612*cos(.705*q.x+2.143*q.y-.37)
            +.281*sin(3.417*q.x+3.759*q.y-.284)
            +.147*cos(7.574*q.x-5.831*q.y+1.734);
  mask+=.083*sin(13.17*q.y+11.45*q.x)+.043*sin(27.4*q.y-19.8*q.x);
  return smoothstep(-.058,.269,mask);
}
vec3 rangeTone(vec3 p,vec3 data,float cold){
  float altitude=smoothstep(-390.,364.,p.y);
  float stone=smoothstep(.192,.646,data.b+.323*altitude);
  float frost=smoothstep(970.,1490.,p.y-466.*data.b+151.*(data.g-.5));
  float powder=max(frost,cold)*(1.-smoothstep(.65,1.,data.b));
  vec3 meadow=mix(vec3(.065,.099,.046),vec3(.268,.207,.112),altitude);
  vec3 albedo=mix(meadow,vec3(.183,.171,.151),stone);
  albedo=mix(albedo,vec3(.793,.868,.996),powder);
  float direct=max(.0,data.r*1.2-.163*data.g);
  float shade=cloudDeck(p);
  vec3 bounced=vec3(.184,.223,.296)*(.474+.71*data.g)
      *mix(1.,.812,shade);
  vec3 light=vec3(1.23,1.088,.897)*direct*(1.-.876*shade);
  return albedo*(bounced+light)*(.49+.826*data.g);
}
`,$3=`
varying vec3 mountain;
void main(){
  mountain=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  ${qc}
}`,ef=Hc+`
uniform sampler2D ridgeLight;
uniform float snow;
varying vec3 mountain;
void main(){
  vec2 uv=(mountain.xz+vec2(25000.,44000.))/vec2(60000.,70000.);
  vec3 irradiance=texture2D(ridgeLight,uv).rgb;
  vec3 land=rangeTone(mountain,irradiance,snow);
  gl_FragColor=vec4(aerialPass(land,mountain,snow),1.);
}`,on=751,Yn=876,Pt=125;function tf(s){const e=new Uint8Array(s);if(e.length!==on*Yn*2)throw Error("Unexpected alpine horizon dimensions");const t=new Int16Array(on*Yn);for(let o=0,a=0;o<Yn;o++)for(let n=0,i=0;n<on;n++,a++){const r=e[a]|e[a+t.length]<<8;if(i+=r>>1^-(r&1),i<0||i>5e3)throw Error("Invalid alpine horizon height");t[a]=i-2e3}return t}function o1(s){const e=[],t=Pt+1;for(let o=0;o<Pt;o+=s)for(let a=0;a<Pt;a+=s){const n=o*t+a,i=n+s*t,r=i+s,f=n+s;if(s===1||a*o*(Pt-a-s)*(Pt-o-s)!==0){e.push(n,i,f,i,r,f);continue}const l=n+(t+1)*Math.floor(s*.5),c=(h,u,d)=>{const p=(u-h)/d;for(let m=0;m<d;m++)e.push(l,h+p*m,h+p*(m+1))};c(n,i,a===0?s:1),c(i,r,o+s===Pt?s:1),c(r,f,a+s===Pt?s:1),c(f,n,o===0?s:1)}return new vc(e,1)}class of{constructor(e,t,o,a){const n=tf(t),i=o1(1),r=o1(5),f=new Ie({uniforms:{ridgeLight:{value:o},snow:a},vertexShader:$3,fragmentShader:ef});this.tiles=[],this.view=new i0,this.vp=new eo;for(let l=0;l<6;l++)for(let c=0;c<7;c++){const h=new Float32Array((Pt+1)**2*3);for(let g=0,x=0;g<=Pt;g++)for(let v=0;v<=Pt;v++){const w=l*Pt+v,b=c*Pt+g,y=-24995+w*80,k=-43995+b*80,z=Z(4e3+y,6e3-y,2e3-k,14e3+k);h[x++]=y,h[x++]=n[b*on+w]+41-334*D(-55,245,z),h[x++]=k}const u=new Ce;u.setAttribute("position",new xe(h,3));const d=G(0,14-10*l,10*l-30),p=G(0,20-10*c,10*c-45);u.setIndex(Math.hypot(d,p)>=9?r:i),u.computeBoundingSphere();const m=new Me(u,f);m.name="Pass distant skyline",m.frustumCulled=!1,m.renderOrder=2,e.add(m),this.tiles.push(m)}}update(e){e.updateMatrixWorld(),this.vp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this.view.setFromProjectionMatrix(this.vp),this.view.planes[4].constant+=6e4;for(const t of this.tiles)t.visible=this.view.intersectsSphere(t.geometry.boundingSphere)}}function sf(){const s=document.createElement("canvas");s.width=512,s.height=4096;const e=s.getContext("2d",{alpha:!1}),t=ye(831285),o=(f,l)=>f+(l-f)*t();e.setTransform(512/9,0,0,4096/119,256,0),e.lineCap="round",e.lineJoin="round",e.globalCompositeOperation="lighter";function a(f,l,c,h,u){const d=c-f,p=h-l,m=Math.hypot(d,p);if(m<.092){e.lineTo(c,h);return}const g=o(.34,.66),x=o(-1,1)*u/Math.max(1,m*.91),v=f+g*d+x*p,w=l+g*p-x*d;a(f,l,v,w,u),a(v,w,c,h,u)}function n(f,l,c){e.lineWidth=l,e.strokeStyle=f,e.globalAlpha=c,e.stroke()}function i(f,l,c,h,u,d){e.beginPath(),e.moveTo(f,l),a(f,l,c,h,d?.109:.24),d&&n("#f00",u*1.73,.24),n(d?"#f00":"#00f",u,o(.49,.93)),d&&n("#00f",u*.39,.45)}for(let f=0;f<17;f++){const l=o(-2.88,2.88),c=o(1,106),h=c+o(1,11);i(l,c,l+o(-.21,.21),h,o(.012,.041),t()<.43)}for(let f=0;f<6;f++){const l=3+19*f+o(0,12),c=t()<.54,h=t()<.5?1:-1;i(3.7*h,l,o(-3.9,.55)*h,l+o(-.41,.41),o(.022,.075),c),c||i(2.19*h,l,1.02*h,l+o(-.95,.94),.013,!1)}for(let f=0;f<7;f++){const l=o(.22,1.74),c=o(-2.98,2.99-l),h=o(3,113),u=o(.43,4.29);e.beginPath(),e.moveTo(c,h),a(c,h,c+l,h+.036,.024),a(c+l,h+.036,c+l,h+u,.032),a(c+l,h+u,c,h+u,.03),a(c,h+u,c,h,.027),e.closePath(),e.globalAlpha=o(.32,.95),e.fillStyle="#0f0",e.fill(),n("#00f",.026,.67)}for(const f of[-1,1])for(let l=0;l<32;l++){const c=f*o(2.64,3.13),h=o(1,116);for(let u=0;u<4;u++)i(c,h,c+f*o(-.16,.37),h+o(-.55,.55),.021,!1)}const r=new qt(s);return r.flipY=!1,r.wrapT=_e,r.anisotropy=6,r}const af=`
uniform sampler2D repairMap;
// Analytically integrate the stripe across the pixel footprint. A centre
// stripe must stay the same physical width at 2 m and 70 m.
float coverage(float d,float width,float footprint){
  float radius=.5*(width+footprint);
  return clamp((radius-abs(d))/footprint,0.,min(1.,width/footprint));
}
`,sn=`
  vec2 st=vMapUv;
  float along=landInfo.y,lateral=landInfo.x;
  float a=abs(lateral),edge=landInfo.z-a;
  float wear=a-landInfo.z*.5;
  vec3 asphalt=texture2D(map,st).rgb;
  float luminance=dot(asphalt,vec3(.257,.636,.107));
  float dust=texture2D(talus,st*.74).g;
  float stone=texture2D(talus,st*2.64).r;
  float mottling=texture2D(talus,st.yx*vec2(.139,.37)).r;
  float pale=texture2D(map,st.yx*.149).r;
  float drift=texture2D(talus,st*.047).g;
  float tireWander=.042*sin(.094*along)+.081*sin(.018*along+1.69);
  tireWander+=snow*(.139*sin(.071*along+.227*a)+.193*(drift-.17));
  float track=abs(abs(wear+tireWander)-.71);
  float rolling=1.-smoothstep(.087,.47,track);
  float fineRoll=texture2D(map,vec2(1.56*(a+tireWander)+.133,st.y*.157)).r;
  float roadAge=.5+.28*sin(.031*along+.9)+.22*sin(.0097*along-.13);
  float station=along+3.1*sin(.046*along)+.149*sin(.374*along);
  vec3 repair=texture2D(repairMap,vec2(.5+(lateral+.11*sin(.12*along))/9.,station/119.)).rgb;
  float touch=texture2D(repairMap,vec2(.5-lateral/9.,(station*.793+46.)/119.)).b;
  float abrasion=clamp((.097-luminance)*10.+(dust-.146)*1.1+(mottling-.17)*1.69,0.,1.);
  float freshSeal=smoothstep(170.,327.,along)*(1.-smoothstep(1161.,1674.,along));
  float repairs=mix(.57,1.,roadAge)*(1.-vCover*.65)*(1.-.51*freshSeal);
  float tar=repair.r*repairs;
  float joint=coverage(lateral+.11+.04*sin(.1*along)+.223*(dust-.16),.023,max(.01,fwidth(lateral)));
  float seam=clamp(.47*(repair.b+.67*touch)+.29*joint,.0,.71)*repairs;
  // Aged granitic asphalt. Subtle warm fines at the edge give way to
  // cooler polished wheel paths; cross-road patches retain darker binder.
  vec3 mineral=mix(vec3(1.087,1.043,.911),vec3(.714,.778,.856),vCover);
  float binder=.113+1.281*luminance+.22*(pale-.101)+.086*(mottling-.172)+.11*(stone-.2);
  vec3 pavement=mineral*max(.042,binder);
  pavement*=1.+.112*(roadAge-.5)+.051*(drift-.17);
  pavement*=mix(vec3(1.),vec3(.966,.978,.992),rolling);
  pavement*=1.+rolling*clamp((fineRoll-.113)*1.53,-.114,.1);
  pavement*=1.-.32*repair.g*repairs;
  float shoulder=1.-smoothstep(.03,.81,edge+.314*(mottling-.19));
  pavement*=mix(vec3(1.),vec3(.844,.822,.768),shoulder);
  pavement=mix(pavement,vec3(.039,.039,.042),tar*.87);
  float aa=max(.005,fwidth(lateral));
  float sway=.012*sin(.55*along)+.009*sin(.23*along+1.4);
  float flake=.016*abrasion+.077*(dust-.164);
  float stripe=coverage(edge-.194+sway,.132-flake,aa);
  float lane=coverage(lateral+.61*sway,.146-flake,aa);
  float dash=coverage(mod(along+2.,8.)-4.,3.08,max(.022,fwidth(along)));
  float closed=max(smoothstep(5230.,5550.,along),smoothstep(.88,.98,sin(.0059*along+1.12)));
  float marking=max(stripe,lane*mix(dash,1.,closed));
  float chips=max(.0,.891-.329*abrasion+.414*(stone-.131));
  chips*=1.-.33*roadAge*abrasion-.41*repair.g*repairs;
  vec3 paint=vec3(.777,.771,.704)*clamp(.846+1.45*luminance+.46*(dust-.16),.34,1.32);
  pavement=mix(pavement,paint,marking*min(1.,chips));
  pavement*=1.-seam;
  // Chipped, uneven finish. The outer aggregate continues into the
  // three-dimensional gravel embankment.
  float lip=edge+.194*(stone-.177)+.492*(mottling-.176)+.063*(drift-.18);
  float edgeLoss=1.-smoothstep(.001,.114,lip);
  pavement=mix(pavement,vec3(.144,.122,.096)*(.22+2.26*dust+1.56*stone),edgeLoss);
  float cover=snow*(1.-.974*vCover);
  float rime=texture2D(ice,st*.721).r;
  float packed=texture2D(ice,vec2((a+tireWander)*1.53,st.y*.284)).g;
  float clearFilm=smoothstep(.018,.64,drift+.34*stone+.19*sin(.143*along+.84*lateral));
  float runnels=texture2D(map,vec2(2.77*(wear+tireWander),st.y*.341)).g;
  float width=.082+.105*packed+.052*clearFilm;
  float ragged=track+.218*(pale-.087)+.118*(dust-.161)+.174*(runnels-.091);
  float grooves=1.-smoothstep(.042,width+.107,ragged);
  float scuff=1.-smoothstep(.018,.115,abs(ragged-.269-.147*sin(along*.053+.71*wear)));
  float tracks=clamp(grooves*(.11+clearFilm*.51+fineRoll*1.83)+.137*rolling+.157*scuff,.0,.961);
  float ruts=clamp((1.-smoothstep(.017,.125,abs(ragged-width-.098)))*(.61+.59*packed),0.,1.);
  vec3 slush=vec3(.544,.614,.688)*(.574+.987*rime+.324*(packed-.34)+.291*stone);
  slush*=1.+.143*shoulder+.127*ruts-.221*rolling-.334*edgeLoss;
  slush*=mix(vec3(1.),vec3(.814,.791,.736),shoulder*smoothstep(.09,.359,mottling));
  float rutDepth=cover*(.021*ruts-.037*tracks+.013*rime+.019*runnels);
  vec3 glaze=mix(pavement,vec3(.228,.256,.266)*(.48+packed),.44);
  float melt=smoothstep(.366,.784,mottling*.37+drift+.127*sin(along*.183)+.091*sin(lateral*2.31));
  melt=max(melt,.71*(1.-smoothstep(.62,3.58,abs(along-748.07))));
  float damp=melt*(1.-smoothstep(.03,.68,.123*(dust-.14)+edge))*(1.-vCover);
  pavement=mix(pavement,mix(pavement*.39,vec3(.33,.469,.616),.24),damp);
  // Meltwater follows the depressed wheel tracks and accumulates by the
  // gutter. Keep the slowly varying source separate from aggregate detail.
  float thaw=smoothstep(.32,.89,.52+.341*cos(.032*along)+.22*cos(.064*along+1.26));
  float basin=.54*drift+.86*mottling+.37*pale+.038*sin(along*.361+2.28*a);
  basin+=.13*rolling+.042*roadAge+.062*shoulder+.461*(stone-.156);
  float lensWet=smoothstep(.369,.512,basin)*(.24+.73*thaw)*(.73+.27*rolling);
  lensWet=clamp(lensWet+.56*damp,0.,1.)*(1.-smoothstep(.01,.17,vCover));
  lensWet*=mix(1.,.099+.45*tracks,cover)*(1.-.63*marking);
  pavement*=1.-.537*lensWet;
  float bitumen=clamp(tar+.92*damp+cover*tracks*.68+rolling*.139+.83*lensWet,0.,1.);
  diffuseColor.rgb*=mix(pavement,mix(slush,glaze,tracks),cover);
`,nf=`
  #include <normal_fragment_maps>
  if(snow>0.){
    // The ruts are height differences in compacted snow. Perturb about
    // the local up vector without changing the bicycle contact plane.
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 hx=cross(dy,normal),hy=cross(normal,dx);
    float area=dot(dx,hx);
    vec3 displacement=sign(area)*(hx*dFdx(rutDepth)+hy*dFdy(rutDepth))/max(.000001,abs(area));
    normal=normalize(normal-displacement*inversesqrt(1.+10.3*dot(displacement,displacement)));
  }
`,rf=[[7104,6,.147,.42,0,1],[7632,8,.21,.56,2,1],[8304,6,.17,.503,1,1],[8832,8,.26,.437,0,1],[9216,6,1.87,.62,0,0],[9756,6,3.36,.79,0,0],[10464,8,.34,.543,1,1],[11016,6,.218,.391,1,1],[11544,8,.149,.472,0,1],[11784,6,.81,.582,2,0],[13944,6,.54,.507,0,1],[14280,4,2.16,.51,0,0],[1/0,6,1.13,.617,0,0]].map(([s,e,t,o,a,n])=>({end:s,pitch:e,sill:t,pier:o,vent:a,rail:n})),cf={pitch:6,sill:5.01,pier:.81,bore:!0};function Ai(s){return s.gallery?s.gallery===2?cf:rf.find(e=>e.end>s.s):null}function lf(s,e){if(s.gallery!==2)return 0;for(let t=1;t<=19;t++)if(e.rows[s.s-t]?.gallery!==2||e.rows[s.s+t]?.gallery!==2)return t;return 20}function ff(s,e,t,o,a,n,i){const{sill:r,pitch:f,pier:l,vent:c,rail:h,bore:u}=t,d=x=>i(s,e,x.map(([v,w,b])=>y=>{const k=(y.width+Math.abs(v))*Math.sign(v);return[k,w,y.s*.341,b*.394,w,y.s,k]}),a.cement,!0),p=[[.66,4.31,4.31],[.091,4.94,5.16],[-.721,4.94,14.77],[-.721,5.614,15.41],[1.546,5.614,26.43]],m=c===1?1.486:3.338;if(u){const x=[[.496,-.81,-.81],[.496,.28,.28],[.603,1.07,1.07]];for(let v=0;v<=16;v++){const w=v*Math.PI/16,b=e[0].width+.603,y=Math.cos(w)*b,k=2.304+3.386*Math.sin(w);x.push([y,k,2.302+w*.5*(b+3.386)])}x.push([-.603,1.07,16.36],[-.496,.28,17.15],[-.496,-.81,18.24]),i(s,e,x.map(([v,w,b],y)=>k=>{let z=v,M=w;if(y<=2||y>=20)z=(k.width+Math.abs(v))*Math.sign(v);else{const C=Math.max(0,Math.min(1,(k.portal-1)/6)),T=z/(e[0].width+.603),A=(w-2.304)/3.386,P=1/Math.max(Math.abs(T),Math.abs(A));z=T*(k.width+.603)*(C+(1-C)*P),M=2.304+A*(3.386*C+2.636*P*(1-C))}return[z,M,k.s*.341,b*.394,M,k.s,z]}),a.cement,!0)}else c?(d([[.493,-.7,-.7],[.493,.311,.311],[.66,1,1],[.66,m,m],[1.546,m,m+.86],[1.546,-.7,2*m+1.52]]),d([[1.546,4.213,3.31],[.66,4.213,4.213],...p]),d([[1.991,m-.13,m-.13],[2.164,3.24,3.24],[1.978,4.731,4.731]])):d([[.493,-.7,-.7],[.493,.311,.311],[.66,1,1],...p,[1.546,-.7,32.61]]),d([[-.256,-.73,-.73],[-.256,r-.057,r-.057],[-.302,r,r],[-.932,r,r+.63],[-.932,-.73,2*r+1.36]]);for(const x of[-1,1]){const v=x>0?.39:.21;d([[.025*x,-.18,-.18],[.025*x,.116,.116],[.063*x,.145,.16],[(v+.165)*x,.145,v+.28],[(v+.165)*x,-.24,v+.62]])}const g=(x,v,w,b,y,k=0)=>{const z=[[x-w,v],[x-w,v+b],[x+w,v+b],[x+w,v]];i(s,e,z.map(([M,C])=>T=>[k*T.width+M,C,T.s*.38,M]),y)};u?(g(.518,2.33,.069,.059,a.wire,1),g(-.534,2.33,.069,.059,a.wire,-1),g(0,5.532,.107,.143,a.wire)):(g(.493,4.412,.042,.047,a.wire,1),g(.488,4.467,.036,.023,a.steel,1),h&&(g(-.421,r+.369,.044,.106,a.wire,-1),g(-.421,r+.866,.052,.114,a.wire,-1)));for(const x of e.slice(0,-1)){const v=x.s,w=x.width;if(!n.rows[v-1]?.gallery||!n.rows[v+1]?.gallery){o.add("support",x,.24,5.238,2*w+2.41,.862,.83,14144195);for(const y of[-1,1]){o.add("support",x,y*(w+.582),2.33,.822,5.17,.986,13025719);for(let k=0;k<6;k++)o.add("structure",x,y*(w+.292),.268+k*.209,.233,.21,1.018,k%2?15854560:1382168)}}if(u&&x.portal===1){o.add("support",x,0,5.174,2*w+2.163,.862,1.721,10460305);for(const y of[-1,1])o.add("support",x,y*(w+.577),2.391,.784,5.115,1.713,11710374)}if(!u&&v%f===0&&(o.add("support",x,-w-.512,2.67,.513,5.108,l,15262937),o.add("support",x,-w-.352,4.611,.924,.549,l+.084,13815231),c&&o.add("support",x,w+1.081,(4.24+m)*.5,.853,4.324-m,c===1?.68:1.944,15328730),r>1.22&&o.add("support",x,0,4.734,2*w+.763,.473,.258,14078142),o.add("wire",x,w+.524,4.427,.153,.141,.041,12959151)),!u&&r<1.22&&o.add("support",x,0,4.897,2*w+.818,.217,.159,ae(v)<.32?13223355:13881538),h&&v%3===0&&o.add("wire",x,-w-.418,r+.448,.066,.978,.075,14540251),v%24===0&&(o.add("structure",x,w+.518,.662,.171,.143,.127,3683893),o.add("lamp",x,w+.482,.664,.084,.064,.135,15174209),o.add("lamp",x,-w-.245,.173,.103,.049,.106,13160655)),!c&&!u&&v%126===80&&(o.add("wire",x,w+.472,1.227,.197,2.172,1.095,4670528),o.add("structure",x,w+.373,1.202,.024,2.052,.928,7434084),o.add("steel",x,w+.34,1.167,.056,.038,.22,10394500)),v%24===9){o.add("wire",x,w+.201,.151,.289,.027,.633,9209727);for(let y=-2;y<=2;y++)o.add("steel",x,w+.21+y*.058,.169,.018,.015,.583,8289135)}const b=u?12:r>1.52?24:72;if(v%b===0){const y=u?16763510:14078908,k=u?5.455:4.684;o.add("wire",x,0,k,.317,.146,1.321,14867151),o.add("lamp",x,0,k-.081,.241,.047,1.136,y)}}}function hf(s){const e=new ue({map:s.cement,roughness:.93}),t=`varying vec3 pier;
`;return e.onBeforeCompile=o=>{o.vertexShader=t+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      pier=(instanceMatrix*vec4(position,1.)).xyz;
    `),o.fragmentShader=t+o.fragmentShader.replace("#include <map_fragment>",`
      vec2 samplePoint=vec2(pier.x+.713*pier.z,pier.y-.36*pier.z);
      vec3 chips=texture2D(map,samplePoint*.353).rgb;
      float streak=texture2D(map,samplePoint*vec2(.741,.116)).g;
      vec3 form=vec3(.168,.154,.124)+chips*.791+streak*.311;
      diffuseColor.rgb*=form;
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.189,.223,.214);
    `)},e}const df=`
varying vec4 vShed;
float barrier(float x,float width){
  float pixel=max(.002,fwidth(x));
  return clamp((.5*(width+pixel)-abs(x))/pixel,.0,min(1.,width/pixel));
}
float apertures(float s,float spacing,float feather){
  float d=abs(mod(s+spacing*.5,spacing)-.5*spacing);
  return smoothstep(.34-feather,.441+feather,d);
}
float hallLamp(float s,float sill,float tunnel){
  float pitch=tunnel>.5?12.:sill>1.52?24.:72.;
  float distanceToLight=abs(mod(s+pitch*.5,pitch)-.5*pitch);
  return 1./(1.+distanceToLight*distanceToLight*.138);
}
`,uf=`
  if(vCover>0.){
  float entrance=clamp(vCover,0.,1.);
  float sill=vShed.x;
  float spacing=vShed.y;
  float openRoof=1.-smoothstep(.58,4.62,sill);
  float d=length(vViewPosition);
  float lateralSun=max(.002,vShed.z+.5*vShed.w);
  float beamTravel=(landInfo.z+landInfo.x+.421)/lateralSun;
  float beamHeight=beamTravel*.97;
  float hitAlong=landInfo.y+beamTravel*(.5*vShed.z-vShed.w);
  float clear=smoothstep(sill-.14,sill+.096,beamHeight)
              *(1.-smoothstep(4.451,4.91,beamHeight));
  float bar=apertures(hitAlong,spacing,.064+.016*beamTravel);
  float sunGate=(1.-vBore)*mix(1.,.019+.981*clear*bar,smoothstep(21.,43.,d))*(.397-.198*openRoof);
  float ambientPath=1.-smoothstep(-4.6,3.9,landInfo.x);
  float lintel=apertures(landInfo.y,spacing,1.22);
  float pool=hallLamp(landInfo.y,sill,vBore);
  float diffuseSky=(.247+.617*openRoof)*(.625+.767*ambientPath)*(.841+.173*lintel);
  vec3 bounce=diffuseSky*vec3(.126,.163,.191)+vec3(.131,.117,.083)*(1.-vBore);
  vec3 glow=mix(vec3(.052,.051,.043),vec3(.144,.104,.039),vBore);
  reflectedLight.directDiffuse*=mix(1.,sunGate,entrance);
  reflectedLight.directSpecular*=mix(1.,sunGate*.61,entrance);
  reflectedLight.indirectDiffuse*=mix(vec3(1.),mix(vec3(diffuseSky),vec3(.072,.079,.093),vBore),entrance);
  reflectedLight.indirectDiffuse+=entrance*diffuseColor.rgb*(bounce+glow*pool);
  }
`,Jc=`
  float s=landInfo.y,h=landInfo.x,x=landInfo.z;
  float sill=vShed.x,spacing=vShed.y;
  float wall=mix(step(0.,x),1.,vBore)*(1.-smoothstep(4.211,5.35,h));
  float floorSlab=1.-smoothstep(.176,.293,h);
  float inner=1.-smoothstep(4.885,5.609,h);
  float roof=smoothstep(4.231,4.921,h)*inner;
  float batchTone=smoothstep(.28,.82,.41+.32*sin(.031*s)+.26*sin(.15*s+.37));
  vec3 plaster=texture2D(map,vMapUv).rgb;
  vec3 grit=texture2D(talus,vMapUv.yx*1.83).rgb;
  float bleed=texture2D(map,vMapUv*vec2(1.63,.174)).g;
  float rain=texture2D(meadow,vMapUv*vec2(.813,.106)).r;
  float lift=smoothstep(.043,1.361,h);
  float line=barrier(mod(s+.037,spacing)-.037,.048);
  float panels=barrier(mod(s+.046,2.0)-.046,.019);
  float vertical=vMapUv.y/.394;
  float courses=barrier(mod(vertical+.051,.934)-.051,.016);
  float liftJoint=barrier(mod(vertical+.057,.224)-.057,.007);
  vec2 tie=vec2(mod(s+.23,1.)-.5,mod(vertical+.57,.934)-.467);
  float hole=1.-smoothstep(.019,.035+max(.0,fwidth(h)*.49),length(tie));
  hole*=1.-smoothstep(.031,.15,fwidth(s));
  float soot=smoothstep(3.16,4.88,h+bleed)*.281;
  float runoff=smoothstep(.161,.301,bleed+.617*rain+.274*plaster.r);
  float leak=runoff*smoothstep(1.173,4.61,h+1.132*sin(.713*s)+1.714*(grit.r-.178));
  float paint=smoothstep(.097,.261,h)*(1.-smoothstep(1.017,1.089,h+.177*grit.r));
  vec3 coarse=vec3(.197,.205,.181)+plaster*.846+grit*.187;
  coarse*=mix(vec3(.824,.746,.614),vec3(1.116,1.091,1.044),batchTone);
  float stainField=smoothstep(.079,.219,texture2D(meadow,vMapUv*.493+.055*grit.rg).g);
  float drain=smoothstep(.55,.83,.68*runoff+.261*sin(s*.231)+.167*stainField);
  float age=clamp(.55+.26*sin(.023*s)+.19*cos(.056*s),0.,1.);
  coarse*=1.-.184*runoff-.198*leak-.271*(1.-lift)-soot;
  coarse*=1.+age*(.156-.377*stainField-.256*drain-.119*leak);
  coarse*=1.-.358*roof*smoothstep(.34,.67,bleed+rain+stainField*.246);
  vec3 pigment=mix(coarse,vec3(.496,.494,.473)*(.701+plaster),paint*wall*.117);
  pigment*=1.-.367*line-.29*panels-.36*courses-.096*liftJoint-.521*hole;
  pigment=mix(pigment,vec3(.161,.138,.123)+plaster*.415,floorSlab);
  float recess=smoothstep(5.81,6.16,x);
  vec3 slate=texture2D(crag,vMapUv*.634+.107*grit.rg).rgb;
  vec3 wetRock=(.065+.481*slate+.326*grit)*vec3(.56,.584,.449);
  pigment=mix(pigment,wetRock,recess);
  diffuseColor.rgb*=max(vec3(.018),pigment);
  float pool=hallLamp(s,sill,vBore);
  float openRoof=1.-smoothstep(.58,4.62,sill);
  float reflected=apertures(s+.489,spacing,1.64);
  float light=.191+.686*openRoof*(.643+.389*reflected);
  light*=1.-.153*roof-.317*floorSlab;
  vec3 castLight=mix(vec3(.387,.491,.527),vec3(.831,.768,.603),wall);
  castLight*=light*(.759+.241*lift)*(1.-.93*vBore);
  vec3 lampColor=mix(vec3(.084,.082,.061),vec3(.273,.213,.079),vBore);
  vec3 bounce=castLight+lampColor*pool*(1.-.68*floorSlab);
  bounce*=1.-recess*smoothstep(1.45,4.089,h)*.859;
  float sunMask=mix(1.,1.-wall*.927-roof*.38,inner)*(1.-vBore)*(1.-recess);
`,pf=`
  reflectedLight.directDiffuse*=max(.0,sunMask);
  reflectedLight.directSpecular*=.26*max(.0,sunMask);
  reflectedLight.indirectDiffuse*=mix(vec3(.526,.479,.394),vec3(.071,.068,.058),vBore);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce;
`,_c=[-.037,.022,.113,.237,.393,.604,.839,1.18,1.68,2.26,2.96,4.14],hr=400.313;function mf(s,e,t){const o=e.s,a=s.grade(o,t),n=D(.46,5.56,a),i=te(.217*o+11*t),r=.61*te(.048*o+94*t)+.39*i,f=.171+.429*te(o*.121+31*t)+.124*te(o*.461-17*t),l=n*(.246+.715*r)*(.394+.633*D(6.4,3.33,a)),c=1-D(1,3.54,a),h=t>0?D(679,711,o)*(1-D(758,788,o)):0,u=.226+.1*r+.29*te(.136*o+t)-.28*h;return _c.map((p,m)=>{const g=D(.297,2.817,p),x=D(2.1,4.14,p),v=ae((m+1)*17354+2*o+t)-.5,w=D(.014,1.51,p),b=v*(.036+.318*n)*w,y=(.084*(i-.53)+.061*(r-.48)+b)*D(.018,.4,p),k=B(-.044,l,g)+y-B(1.56,1.11,n)*x,z=-.041-.041*p-B(.266,.046,h)*p*p+y;let M=e.gallery?z:B(k,z,c);if(h&&o>741&&o<756){const A=((o-748.08)/2.55)**2+((p-1.34)/1.139)**2,P=D(.106,.46,p)*(1-D(1.12,2.72,A)),R=hr+.143*(A-.686)+.073*v;M=B(M,R-e.y-e.bank*(e.width+p),P)}const C=D(.012,.418,p+.022*v)*(1-D(.571,1.953,p)),T=e.gallery?0:(f+v*.056)*C;return[t*(e.width+p),M,p*.428,o*.419,T,p,u]})}const Ri=`
  float w=landInfo.y;
  float fresh=texture2D(map,vMapUv*.894).r;
  vec3 chips=texture2D(talus,vMapUv*1.096).rgb;
  vec3 grit=texture2D(talus,vMapUv.yx*4.367).rgb;
  vec3 sod=texture2D(meadow,pGeo.xz*.53).rgb;
  float ground=texture2D(meadow,vMapUv*vec2(.426,.179)).g;
  float high=smoothstep(102.,439.,pGeo.y);
  float grass=smoothstep(.00,.42,w-landInfo.z+ground*.81+chips.g*.59);
  vec2 q=vec2(pGeo.x-.382*pGeo.z,.57*pGeo.x+pGeo.z);
  vec2 dip=vec2(.039*pGeo.y,.86*pGeo.y);
  vec3 match=texture2D(talus,(q+dip*.34)*.278).rgb;
  vec3 bed=texture2D(crag,(q+dip)*.171).rgb;
  float fracture=smoothstep(.11,.349,.318*match.g+.57*bed.g+.87*ground);
  vec3 yellow=mix(vec3(.084,.112,.041),vec3(.231,.181,.082),high);
  vec3 field=mix(yellow*(.368+2.23*sod.g+1.72*ground),
    mix(match*.813,bed*vec3(.72,.801,.822),.38),fracture*.916);
  field*=clamp(.513+1.13*match.r+.77*bed.r+1.29*(ground-.077),.581,1.276);
  vec3 gravel=vec3(.393,.373,.341)*(.27+1.16*chips.r+.647*grit.g)*(.32+chips+1.26*grit);
  vec3 verge=mix(gravel,field,grass)*(.699+.308*smoothstep(.08,.31,w));
  vec3 granular=mix(match*.77,field,.455);
  verge=mix(verge,granular,smoothstep(.74,1.94,w));
  vec2 groundUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
  float footing=texture2D(contactMap,groundUV).r*(1.-smoothstep(122.,180.,length(vViewPosition)));
  verge*=1.-.41*footing;
  float spring=1.-smoothstep(1.74,4.36,distance(pGeo.xz,vec2(-213.91,-41.04)));
  float wet=1.-smoothstep(.027,.114,abs(pGeo.y-400.313));
  vec3 herb=mix(vec3(.147,.136,.049),vec3(.273,.218,.067),smoothstep(.07,.29,ground+chips.r*.39));
  verge=mix(verge,herb*(.6+match+2.6*sod.g),spring*smoothstep(.24,.681,w));
  verge*=1.-spring*.252*wet;
  float plough=smoothstep(.03,.437,w);
  float stain=1.-smoothstep(.03,.31,w+chips.g*.213);
  vec3 snowbank=vec3(.657,.747,.884)*(.487+.879*fresh+.739*grit.r);
  snowbank*=.679+.318*plough-.301*stain;
  snowbank=mix(snowbank,vec3(.266,.262,.242),.423*stain);
  diffuseColor.rgb*=mix(verge,snowbank,snow);
`,gf=`
  transformed.y+=landInfo.x*snow;
  pGeo=transformed;
`,vf=`
  vec3 facet=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 h=cross(dy,normal),v=cross(normal,dx);
  float area=dot(dx,h);
  float elevation=mix(.023*chips.r+.012*grit.g,.021*fresh,snow);
  vec3 grad=sign(area)*(h*dFdx(elevation)+v*dFdy(elevation))/max(.00001,abs(area));
  grad*=inversesqrt(1.+dot(grad,grad)*3.2);
  normal=normalize(mix(normal,facet,.38+.269*snow)-grad);
`;function s1(s){const e=ye(s?73523:16337),t=[],o=[],a=(i,r,f,l)=>{t.push(i,r,f),o.push(l,l,l)};if(s)for(let i=0;i<16;i++){const r=i*2.399,f=.422*Math.sqrt(i/16),l=f*E(r),c=f*S(r),h=.017+e()*.025,u=.056+e()*.171,d=(.657+e()*.395)*(1-.66*f),p=S(r)*h,m=E(r)*h,g=.782+e()*.736;a(l-p,-.153,c+m,.313),a(l+p,-.153,c-m,.36),a(l+E(r)*u+.109,d,c+S(r)*u,g)}else for(let i=0;i<2;i++){const r=i*2.399,f=.332*Math.sqrt(i/2),l=f*E(r),c=f*S(r),h=.099+e()*.104,u=(.049+e()*.077)*(1-f),d=.749+e()*.384,p=[],m=[];for(let g=0;g<5;g++){const x=r+K*g/5,v=h*E(x),w=h*.784*S(x);m.push([l+v,-.063,c+w,.476*d]),p.push([l+v*.63+.019,u*(.76+.4*e()),c+w*.63-.016,.917*d])}for(let g=0;g<5;g++){const x=(g+1)%5;a(...m[g]),a(...p[g]),a(...m[x]),a(...m[x]),a(...p[g]),a(...p[x]),g>0&&g<4&&(a(...p[0]),a(...p[x]),a(...p[g]))}}const n=new Ce;return n.setAttribute("position",new Se(t,3)),n.setAttribute("color",new Se(o,3)),n.computeVertexNormals(),n}function xf(s,e){const t=new ue({side:he,roughness:.968,vertexColors:!0});return t.onBeforeCompile=o=>{o.uniforms.snow=e,o.uniforms.solar={value:s.solar},o.vertexShader=`uniform float snow;varying vec2 geo;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 origin=instanceMatrix[3].xyz;
      float vanish=smoothstep(41.,79.,distance(cameraPosition,origin));
      transformed*=1.-max(vanish,smoothstep(.0,.761,snow));
      transformed.y-=snow*.28;
      geo=(origin.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
    `),o.fragmentShader=`uniform sampler2D solar;varying vec2 geo;
`+o.fragmentShader.replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=texture2D(solar,geo).r;
      `)},{material:t,pebbles:s1(!1),tufts:s1(!0),pool:yf(s,e)}}function wf(s,e,t,o,a,n,i){const r=ye(937188+t[0].s*37313+717*o),f=new mo,l=new $e,c=[],h=[];for(let u=0;u<t.length-1;u++){const d=t[u],p=t[u+1];if(d.gallery||p.gallery)continue;const m=gn(a,d,o),g=m===2||m===3||m===4,x=D(63,398,d.y),v=V(te(.12*d.s+o*77)+.41*te(.44*d.s+o*19)-.221),w=1+Math.floor(v*7);for(let b=0;b<w;b++){const y=b>=1,k=g?6:y?3:2,z=k+Math.floor(r()*(y?9-k:7-k)),M=r(),C=r(),T=O=>{const q=i[O][z],Q=i[O][z+1];return So(t[O],B(q[0],Q[0],C),B(q[1],Q[1],C))},A=T(u),P=T(u+1),R=y?.071+.315*v*r():.083+.23*r(),N=x*.72+.28*r(),j=.639+.561*r();f.position.set(B(A[0],P[0],M),B(A[1],P[1],M)-.005,B(A[2],P[2],M)),f.rotation.set(0,r()*K,(r()-.5)*.277),f.scale.set(R*1.422,R,R*.91),f.updateMatrix(),y?l.setRGB(.119+.243*N,.153+.119*N,.044+.064*N):l.setRGB(.242,.212,.18),l.multiplyScalar(j),(y?c:h).push(f.matrix.clone(),l.clone())}}for(const[u,d]of[[c,n.tufts],[h,n.pebbles]]){if(!u.length)continue;const p=new Lt(d,n.material,u.length/2);for(let g=0;g<p.count;g++)p.setMatrixAt(g,u[2*g]),p.setColorAt(g,u[2*g+1]);p.name="Pass loose verge",p.receiveShadow=!0,p.computeBoundingSphere();const m=p.boundingSphere;s.push({mesh:p,sphere:m,range:(82+m.radius)**2,shadow:0}),e.add(p)}}function bf(s,e,t,o,a){for(const n of[-1,1]){const i=e.map(f=>mf(o.survey,f,n)),r=_c.map((f,l)=>c=>i[c.s-e[0].s][l]);a(s,e,n<0?r.reverse():r,t.bank);for(let f=0;f<e.length-1;f+=80)wf(o.sets,s,e.slice(f,f+81),n,o.survey,t.verge,i.slice(f,f+81));if(n===1&&e[0].s<=745&&e.at(-1).s>=751){const f=o.survey.rows.slice(745,752),l=[.195,2.73].map(c=>h=>{const u=h.width+c,d=hr-h.y-h.bank*u;return[u,d,(h.s-748.08)/2.55,(c-1.34)/1.139]});a(s,f,l,t.verge.pool,!1).name="Pass spring pool"}}}function yf(s,e){return new Ie({uniforms:{waterSkin:{value:s.normal},bedMap:{value:s.gravel},clouds:{value:s.ice},crest:{value:null},clock:{value:0},snow:e},vertexShader:`
      varying vec2 basin;
      varying vec3 site;
      uniform float snow;
      void main(){
        site=position;
        site.y-=snow*.53;
        basin=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(site,1.);
      }
    `,fragmentShader:`
      varying vec2 basin;
      varying vec3 site;
      uniform sampler2D waterSkin,bedMap,clouds,crest;
      uniform float clock;
      void main(){
        float margin=dot(basin,basin);
        if(margin>1.13)discard;
        vec2 p=site.xz;
        vec2 wind=vec2(.014,-.047)*clock;
        vec2 ripple=texture2D(waterSkin,p*vec2(.148,.436)+wind).rg-.5;
        vec2 capillary=texture2D(waterSkin,p.yx*vec2(.862,.46)-wind*.76).rg-.5;
        vec3 n=normalize(vec3(.183*ripple.x+.086*capillary.x,1.,.236*ripple.y+.063*capillary.y));
        vec3 v=normalize(cameraPosition-site);
        vec3 sky=reflect(-v,n);
        float grazing=pow(1.-clamp(dot(n,v),.0,1.),3.588);
        float azimuth=atan(sky.z,sky.x)*.1591549431+.5;
        float slope=texture2D(crest,vec2(azimuth,.5)).r;
        float altitude=sky.y/max(.13,length(sky.xz));
        float clearSky=smoothstep(slope-.019,slope+.031,altitude);
        float cloud=smoothstep(.36,.511,texture2D(clouds,sky.xz*1.348+.517*sky.y).r);
        vec3 highlight=mix(vec3(.198,.342,.528),vec3(.849,.903,.973),cloud*.77);
        vec3 relief=texture2D(bedMap,vec2(azimuth*4.1,altitude*1.4)).rgb;
        vec3 image=mix(vec3(.089,.114,.113)*(.48+relief*2.11),highlight,clearSky);
        vec3 gravel=texture2D(bedMap,p*.882).rgb;
        float edge=smoothstep(.267,.719,margin+.71*(gravel.g-.14));
        vec3 bed=mix(vec3(.055,.071,.062),gravel*vec3(.741,.622,.346),edge);
        gl_FragColor=vec4(mix(bed,image,(.173+.84*grazing)*(1.-.79*edge)),1.);
      }
    `})}function kf(s,e){const t=So(e,e.width+1.34),o=512,a=new Uint8Array(o);for(const i of s){i.geometry.boundingSphere||i.geometry.computeBoundingSphere();const r=i.geometry.boundingSphere;if(Math.hypot(r.center.x-t[0],r.center.z-t[2])>r.radius+3100)continue;const{position:f,attributesLand:l}=i.geometry.attributes;for(let c=0;c<f.count;c++){const h=f.getY(c)-hr;if(h<.02)continue;const u=f.getX(c)-t[0],d=f.getZ(c)-t[2],p=Math.hypot(u,d);if(p<9||p>3100)continue;const m=Math.floor((.5+Math.atan2(d,u)/K)*o),g=Z(9,1+Math.floor(89*V(l.getY(c)*.063,1,12)/p)),x=Z(255,Math.round(255*h/p));for(let v=-g;v<=g;v++){const w=(m+v+o)%o;a[w]=G(a[w],x)}}}const n=new At(a,o,1,uc);return n.wrapS=_e,n.magFilter=n.minFilter=lt,n.needsUpdate=!0,n}const qn=s=>Jo("bernard/"+s);async function Nt(s,e=!1,t=!1){const o=await new Vs().loadAsync(vt((e?"bernard/":"art/")+s));return e?o.flipY=!1:o.wrapS=o.wrapT=_e,t||(o.colorSpace=ft),o.anisotropy=e?2:6,o}async function zf(s,e){const[t,o,a,n,i,r,f,l,c,h,u,d,p,m]=await Promise.all([qn("road.bin"),qn("relief.bin"),Nt("albedo.jpg",!0),Nt("solar.jpg",!0,!0),Nt("snow_02_Diffuse.jpg"),Nt("snow_02_nor_gl.jpg",!1,!0),Nt("marble_cliff_06_Diffuse.jpg"),Nt("concrete_wall_004_Diffuse.jpg"),Nt("gray_rocks_Diffuse.jpg"),qn("passV1Range.bin"),Nt("passV1Light.jpg",!0,!0),Nt("passV1Soil.jpg",!0,!0),Nt("passV1Stone.jpg"),Nt("passV1StoneNormal.jpg",!1,!0)]);return new Vf(s,new _3(new Float32Array(t)),o,{...e,albedo:a,solar:n,ice:i,frost:r,crag:f,cement:l,gravel:c,range:h,ridgeLight:u,soil:d,slab:p,slabN:m})}const Fi=`
  vec2 coord=vMapUv;
  vec3 photo=texture2D(map,coord).rgb;
  vec3 lightmap=texture2D(solar,coord).rgb;
  vec2 slope=(lightmap.gb*255.-128.)/126.;
  vec3 geomN=normalize(localN);
  vec3 bakedN=normalize(vec3(slope.x,sqrt(max(.018,1.-dot(slope,slope))),slope.y));
  vec3 n=normalize(mix(geomN,bakedN,.94*smoothstep(6.,95.,landInfo.y)));
  float horizon=length(vViewPosition);
  float distant=smoothstep(380.,2400.,horizon);
  float closeRange=1.-smoothstep(12.,162.,horizon);
  float rise=1.-n.y;
  float altitude=smoothstep(49.,396.,pGeo.y);
  float cavity=smoothstep(.732,.987,landInfo.x);
  float openness=landInfo.z;
  float shadow=smoothstep(.44,.97,openness);
  float luma=dot(photo,vec3(.28,.54,.18));
  vec2 q=vec2(pGeo.x-.382*pGeo.z,.57*pGeo.x+pGeo.z);
  vec2 dip=vec2(.039*pGeo.y,.86*pGeo.y);
  vec3 bands=texture2D(crag,(q+dip)*.00281).rgb;
  vec3 seam=texture2D(crag,vec2(q.x+.38*q.y,pGeo.y-.21*q.x)*.0143+.23*bands.gb).rgb;
  vec3 weight=pow(abs(n),vec3(4.));
  weight/=max(.001,dot(weight,vec3(1.)));
  vec3 a=pGeo*.087;
  a.y+=.293*a.z+.127*a.x;
  a+=vec3(seam.r,bands.b,seam.g)*.37;
  vec3 mineral=texture2D(crag,a.zy).rgb*weight.x
        +texture2D(crag,a.xz).rgb*weight.y+texture2D(crag,a.xy).rgb*weight.z;
  vec3 sod=texture2D(meadow,pGeo.xz*.237).rgb;
  vec3 gravel=texture2D(talus,(q+dip*.34)*.278).rgb;
  float grain=dot(mineral,vec3(.29,.54,.17));
  float wash=texture2D(meadow,q.yx*.029+bands.rg*.33).g;
  float organic=smoothstep(.011,.119,photo.g-photo.b+.047*wash);
  float crack=clamp(1.37*bands.r+.891*seam.r+.53*grain-.264,0.,1.);
  float textureGrain=smoothstep(.065,.391,grain+.35*gravel.g);
  float grassLum=.48*sod.r+.34*sod.g+.18*sod.b;
  vec3 stone=mix(mineral,vec3(grain*.888,grain*.927,grain*.968),.773);
  stone*=.355+.661*bands.g+.49*seam.r+.42*textureGrain;
  vec3 granite=mix(vec3(luma*.849,luma*.865,luma*.921),photo,.273);
  stone=mix(stone,granite*.861,(1.-closeRange)*.633);
  float exposed=rise+.113*(1.-organic)+.093*altitude+.196*(.52-crack)+.093*(.51-textureGrain);
  float bedrock=smoothstep(.212,.427,exposed);
  float haze=smoothstep(35.,360.,horizon);
  // Sub-four-metre structure from the 2023 SWISSIMAGE survey. The
  // main road survey is authoritative inside its transformed verges.
  vec2 location=pGeo.xz+vec2(960.,2800.);
  vec2 boundary=min(location,vec2(2400.,3200.)-location);
  float surveyBlend=smoothstep(12.,136.,min(boundary.x,boundary.y))
    *smoothstep(5.,14.,landInfo.y);
  vec3 measure=texture2D(passSoil,location/vec2(2400.,3200.)).rgb;
  float residual=(measure.g-.50)*surveyBlend;
  float gritClass=clamp((measure.b-measure.g)*2.704+.29,.0,1.);
  float rockClass=clamp((measure.r-measure.g)*2.78+.5,.0,1.);
  vec3 land=vec3(0.);
  float contactFace=.0;
  float exposure=0.,face=0.,sunlit=0.,cliff=0.,contact=0.;
  if(snow<1.){
    // The orthophoto already contains strong cast shadows. Recover a local
    // reflectance estimate from a 25 m neighbourhood, then apply the DEM
    // horizon and sunlight once. Leave sharp changes in actual cover intact.
    vec3 region=textureLod(map,coord,2.64).rgb;
    float avg=dot(region,vec3(.28,.54,.18));
    float photoDetail=clamp((luma+.068)/(avg+.068),.53,1.64);
    exposure=smoothstep(.012,.257,avg);
    float plant=smoothstep(.063,.411,(photo.g-photo.b)/(.039+luma));
    float treeline=smoothstep(-59.,249.,pGeo.y);
    face=smoothstep(-.53,.72,n.x-.48*n.z);
    sunlit=clamp(dot(n,normalize(vec3(-1.,.97,-.5))),0.,1.);

    // Project the mountain and the road cut onto the same dipping plane
    // so the inclination of the strata continues through each cliff.
    vec2 strike=vec2(pGeo.x-.583*pGeo.z,pGeo.y+.287*pGeo.z-.139*pGeo.x);
    vec3 fault=passSample(passFault,strike*vec2(.00226,.0094)+.089*bands.rg);
    vec3 fracture=passSample(crag,strike*vec2(.0112,.034)+.047*fault.rb+.084*seam.rg);
    vec2 hillside=vec2(pGeo.x+.37*pGeo.z-.19*pGeo.y,pGeo.z-.31*pGeo.x+.52*pGeo.y);
    vec3 tufts=passSample(passGroves,hillside*.00326+bands.rg*.078);
    vec3 brush=passSample(passGroves,vec2(hillside.y,-hillside.x)*.01157+seam.rg*.133);
    vec3 grit=passSample(talus,hillside*.02641+.19*tufts.gb);
    float gritValue=dot(grit,vec3(.28,.54,.18));
    float fold=clamp((fault.g-.14)*3.7+(fracture.g-.228)*1.27+(seam.r-.32)*.83,-.74,.86);
    float clump=clamp((brush.r-.46)*1.15+(tufts.r-.46)*.81,-.59,.54);
    float soil=clamp(.51+(tufts.g-.398)*.67+(wash-.131)*.97+.51*(brush.b-.418),0.,1.);
    float hummock=clamp(.78*clump+1.25*(gritValue-.181)+.39*(grain-.243),-.55,.62);
    float bareSlope=rise+.048*altitude+.072*(1.-plant)+.108*(.51-soil)+.07*(.56-cavity)-.128*fold;
    cliff=smoothstep(.177,.454,bareSlope);
    float scree=smoothstep(.16,.363,bareSlope+.42*(gritValue-.176)+.119*(.48-tufts.r));
    // Smooth crops, rocky gullies, and narrow veins of bedrock are
    // distinguished even on a shallow slope, where normal alone fails.
    float flake=smoothstep(.29,.82,rockClass+.47*gritClass+.13*residual);
    scree=mix(scree,max(scree*.51,flake),.88*surveyBlend);
    cliff=mix(cliff,max(cliff*.55,smoothstep(.42,.92,rockClass+.39*rise)),.64*surveyBlend);
    scree*=.117+.883*smoothstep(-48.,402.,pGeo.y);

    // Late-season grass bleaches first on open shoulders. Moist gullies
    // and the woodland below the tree line keep scattered cool greens.
    float dry=smoothstep(.137,.976,.505*altitude+.177*treeline+.129*cavity+.147*face
                    +.47*(soil-.5)+.324*(tufts.b-.42)-.17*plant);
    vec3 field=mix(vec3(.112,.147,.047),vec3(.29,.218,.073),dry);
    field=mix(field,vec3(.401,.323,.161),.57*dry*smoothstep(.48,.862,tufts.b+.27*gritValue));
    float timber=(1.-treeline)*smoothstep(.32,.82,plant*.49+tufts.g*.73+(1.-exposure)*.39);
    field=mix(field,vec3(.041,.077,.032),timber*.873);
    field*=clamp(.608+grassLum*2.13+wash*.79+.55*(soil-.5)+.72*hummock,.35,1.63);
    float drains=smoothstep(.18,.61,tufts.g+.26*brush.b-.71*rise+.33*(n.z-.25*n.x));
    field*=mix(vec3(.773,.883,.676),vec3(1.013,.984,1.043),drains*.72+.28*soil);
    field*=mix(vec3(.71,.86,.62),vec3(1.062,1.026,1.01),.54*shadow+.46*cavity);
    field*=1.+.143*sunlit*treeline*closeRange;

    // Mip-filtered talus, bedding and fractures read at different ranges.
    float warm=clamp(.454*altitude+.306*face+.31*fold+.26*(tufts.b-.4),.0,1.);
    vec3 quartz=mix(vec3(.218,.222,.232),vec3(.284,.248,.189),warm);
    quartz*=clamp(.781+.878*grain+.649*fold+.206*hummock,.362,1.628);
    vec3 shingle=mix(vec3(.174,.173,.169),vec3(.245,.205,.141),dry);
    shingle*=clamp(.613+.93*gravel.r+1.12*gritValue+.42*clump+.23*fold,.327,1.61);
    land=mix(field,shingle,scree*.82);
    land=mix(land,quartz,cliff);
    float verge=1.-smoothstep(3.48,4.214+wash*3.32,landInfo.y);
    land=mix(land,mix(gravel*.748,field,.367),verge*smoothstep(.64,.917,n.y));
    land*=mix(.628,1.067,cavity)*mix(.721,1.061,shadow);
    float coarse=smoothstep(17.,164.,horizon);
    float reliefTint=.378+.76*exposure;
    // Preserve broad valley shadows separately from the small-scale cuts.
    float valley=smoothstep(.026,.219,avg*(.73+.27*shadow));
    float basin=coarse*(1.-valley)*.226;
    float bank=(1.-coarse)*(1.-sunlit)*(.048+.169*smoothstep(.034,.251,rise));
    vec3 tint=mix(photo,vec3(1.18,1.036,.75)*luma,dry*.757);
    tint=mix(tint,luma*vec3(.944,.972,1.),cliff*.588);
    land=mix(land,tint,.392*haze);
    land*=mix(1.,reliefTint*(.274+.726*photoDetail),.885*coarse);
    land*=mix(1.,.754+.267*sunlit+.118*shadow,coarse)*(1.-basin-bank);
    // Local ridges in the 4 m DEM retain their directional light at range.
    vec2 wideN=(textureLod(solar,coord,3.).gb*255.-128.)/126.;
    vec2 detailN=slope-wideN;
    float facets=clamp(dot(detailN,vec2(-1.21,-.603)),-.34,.34);
    // Sample a 23 m cross-section in the sun direction. Normal divergence
    // distinguishes a protruding spur from the adjacent shaded gully.
    vec2 stepUV=vec2(.00102,-.000319);
    vec2 lee=textureLod(solar,coord+stepUV,1.22).gb;
    vec2 windward=textureLod(solar,coord-stepUV,1.22).gb;
    float ridge=clamp(dot(lee-windward,vec2(2.16,1.08)),-.47,.36);
    float detail=(facets*(.53+.68*cliff)+ridge*(.414+.54*cliff))*coarse;
    land*=1.+clamp(detail,-.58,.76);
    float pockets=smoothstep(.402,.744,.42*tufts.b+.58*brush.g-.39*fold-.16*clump);
    land*=1.-.472*pockets*(.51+.49*cliff);
    float slabs=smoothstep(.243,.633,.23+fold*.538+.51*tufts.r);
    float joint=1.-smoothstep(.259,.552,.96*fracture.g+.82*fault.r+.36*seam.g);
    float stratum=smoothstep(.07,.289,rise+.031*altitude-.18*soil);
    land*=1.+stratum*(.193+.807*coarse)*(.413*slabs-.316*joint);
    // Fine grain on the cut must stay put at grazing incidence.
    float closeWall=(1.-coarse)*smoothstep(.26,.691,rise);
    vec3 brokenFace=vec3(.169,.176,.185)+vec3(.07,.042,.003)*altitude;
    brokenFace*=clamp(.113+2.071*grain+.881*gravel.g+.773*gritValue+.431*fold,.272,1.69);
    land=mix(land,brokenFace,closeWall*.614);
    vec2 groundUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
    float footing=texture2D(contactMap,groundUV).r*(1.-smoothstep(122.,180.,horizon));
    land*=1.-footing*(.58+.32*smoothstep(14.,49.,horizon));
    land*=mix(1.,clamp(1.+residual*(2.54+.62*cliff),.16,1.97),.81);
    contact=.47*gritValue+.29*brush.r+.21*fracture.r+.19*seam.r+.51*residual;
    contactFace=smoothstep(.089,.344,rise)*(1.-smoothstep(8.,24.,landInfo.y));
    if(horizon<156.){
      // Keep the near-vertical road cut in register with adjacent exposed
      // sections of the DEM, where a top-down survey stretches badly.
      vec3 rockPoint=pGeo;
      rockPoint.y+=.287*pGeo.z-.139*pGeo.x;
      vec3 sheet=rockPoint*vec3(.108,.162,.137)+.049*sin(.37*rockPoint.yzx+.08*rockPoint);
      vec3 wall=texture2D(passSlab,sheet.zy).rgb*weight.x
               +texture2D(passSlab,sheet.xz).rgb*weight.y
               +texture2D(passSlab,sheet.xy).rgb*weight.z;
      float white=dot(wall,vec3(.291,.563,.146));
      vec3 bankStone=mix(vec3(1.045,.954,.869)*white,wall,.21);
      bankStone*=clamp(.431+.991*grain+.838*gritValue,.39,1.18);
      contactFace*=1.-smoothstep(81.,151.,horizon);
      land=mix(land,bankStone,contactFace*.792);
    }else contactFace=.0;
  }
  float cloud=.37*sin(.0047*pGeo.x-.0028*pGeo.z)+.484*cos(.0031*pGeo.z+.0062*pGeo.y)
    +.276*sin(.007*pGeo.z+.0057*pGeo.x)+.13*cos(.016*pGeo.x-.0049*pGeo.y);
  float shaft=smoothstep(-.34,.43,cloud+.053*crack);
  float windward=cloudDeck(pGeo)*smoothstep(110.,469.,horizon);
  float sunPatch=mix(1.,.693+.423*shaft,haze)*(1.-windward*.917);
  // Wind-scoured faces stay bare in winter. Vary deposition along gullies
  // instead of fading the entire mountainside to a flat sheet of white.
  float winter=max(snow,smoothstep(795.,1260.,pGeo.y-180.*bands.r));
  float thick=1.-smoothstep(.186,.474,rise+.341*(.32-grain)+.297*(.32-bands.r)+.193*(.29-seam.r));
  float grainIce=texture2D(ice,pGeo.xz*.196).r;
  thick=smoothstep(.01,.99,thick+residual*.87-.63*gritClass*surveyBlend*smoothstep(.089,.354,rise));
  vec3 drift=vec3(.746,.862,1.063)*(.57+.611*grainIce);
  drift*=mix(.661,1.038,cavity)*(.76+.179*crack+.241*grain+.21*luma);
  vec3 bare=mix(stone*.453,vec3(luma*.43),.24);
  vec3 finish=mix(land,mix(bare,drift,thick)*clamp(1.+residual*(1.51-1.18*thick),.39,1.75),winter);
  diffuseColor.rgb*=finish;

`,Sf=`
varying vec3 pGeo;
varying vec3 localN;
varying vec3 landInfo;
uniform float snow;
attribute vec3 attributesLand;
`,Mf=`
varying vec3 pGeo;
varying vec3 localN;
varying vec3 landInfo;
uniform float snow;
uniform sampler2D crag,ice,meadow,talus,solar,frostMap;
`,Cf=`
uniform sampler2D passGroves,passFault,contactMap,passSoil,passSlab;
uniform vec3 contactOrigin;
// The detail layers are already warped by larger features. Estimate the
// visible footprint after that warp so tiny grains neither crawl in motion
// nor need the full anisotropic filtering used on the survey itself.
vec3 passSample(sampler2D imageMap,vec2 uv){
  vec2 size=vec2(textureSize(imageMap,0));
  vec2 u=dFdx(uv)*size,v=dFdy(uv)*size;
  float lod=.5*log2(max(1.,.813*(dot(u,u)+dot(v,v))));
  return textureLod(imageMap,uv,lod).rgb;
}
`,Df=`
  float eyeDistance=length(vViewPosition);
  vec2 localLightUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
  float treeShadow=texture2D(contactMap,localLightUV).g*(1.-smoothstep(198.,279.,eyeDistance));
  float projected=smoothstep(21.,52.,eyeDistance);
  reflectedLight.directDiffuse*=1.-treeShadow*(.14+.858*projected);
  reflectedLight.directSpecular*=1.-treeShadow*projected;
  reflectedLight.indirectDiffuse*=1.-treeShadow*.256;
`,Tf=`
  float directSun=texture2D(solar,(pGeo.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.)).r;
  reflectedLight.directDiffuse*=directSun;
  reflectedLight.directSpecular*=directSun;
  reflectedLight.indirectDiffuse*=.88+.12*directSun;
`;function ps(s,e,t,o,a="",n="",i=""){const r=new ue({roughness:.93,...t});return r.customProgramCacheKey=()=>o,r.userData.gallery=o===sn||o===Jc,r.onBeforeCompile=f=>{for(const[l,c]of Object.entries({crag:s.crag,ice:s.ice,meadow:s.grass,talus:s.gravel,solar:s.solar,frostMap:s.frost}))f.uniforms[l]={value:c};if((o===Ri||o===sn)&&(f.uniforms.contactMap={value:s.rockContact.map},f.uniforms.contactOrigin={value:s.rockContact.origin},f.fragmentShader=`uniform sampler2D contactMap;uniform vec3 contactOrigin;
`+f.fragmentShader),o===Fi&&(f.uniforms.passGroves={value:s.groves},f.uniforms.passSoil={value:s.soil},f.uniforms.passSlab={value:s.slab},f.uniforms.passFault={value:s.rock},f.uniforms.contactMap={value:s.rockContact.map},f.uniforms.contactOrigin={value:s.rockContact.origin},f.uniforms.ridgeLight={value:s.ridgeLight},f.vertexShader=f.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
`+qc),f.fragmentShader=`uniform sampler2D ridgeLight;
`+Hc+Cf+f.fragmentShader.replace("#include <fog_fragment>",`
          float border=min(min(4000.+pGeo.x,6000.-pGeo.x),min(2000.-pGeo.z,14000.+pGeo.z));
          vec3 regional=texture2D(ridgeLight,(pGeo.xz+vec2(25000.,44000.))/vec2(60000.,70000.)).rgb;
          float blend=1.-smoothstep(50.,337.,border);
          vec3 mountains=mix(gl_FragColor.rgb,rangeTone(pGeo,regional,snow),blend);
          gl_FragColor.rgb=aerialPass(mountains,pGeo,snow);
        `)),f.uniforms.snow=e,f.vertexShader=Sf+f.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      landInfo=attributesLand;
      localN=normal;
      pGeo=position;
      ${n}`),f.fragmentShader=Mf+f.fragmentShader.replace("#include <map_fragment>",o).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+Tf+a+(o===Fi||o===Ri||o===sn?Df:"")),r.userData.gallery){const l=`varying float vCover,vBore;
`;f.vertexShader=l+`varying vec4 vShed;attribute vec4 shed;attribute vec2 shelter;
`+f.vertexShader.replace("pGeo=position;","pGeo=position;vCover=shelter.x;vBore=shelter.y;vShed=shed;"),f.fragmentShader=l+df+f.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
 gl_FragColor.a=1.-clamp(vCover,0.,1.);`)}i&&(f.fragmentShader=f.fragmentShader.replace("#include <normal_fragment_maps>",i))},r}const no=(s,e)=>new xe(s instanceof Float32Array?s:new Float32Array(s),e);function Zc(s,e,t,o=!1,a=!0){const n=new Me(e,t);return s.add(n),n.castShadow=o,n.receiveShadow=a,n}function Af(s,e,t){const o=new DataView(e),a=[];let n=0;for(;n<e.byteLength;){const i=b=>o.getUint32(n+4*b,!0),r=i(0),f=i(1),l=i(2),c=i(3);if(l>65535||!l||c>l*3)throw Error("Bad terrain tile");n+=16;const h=new Float32Array(l*3),u=new Float32Array(l*3),d=new Float32Array(l*2),p=new Float32Array(l*3),m=new Uint16Array(e,n,l*3),g=new Uint8Array(e,n+l*6,l*4);n+=l*10;const x=new Uint16Array(e,n,c*3);n+=c*6;for(let b=0;b<l;b++){const y=b*3,k=b*4,z=r+m[y],M=f+m[y+1];h[y]=z*2-3999,h[y+1]=m[y+2]/16-2e3,h[y+2]=1999-2*M,d[b*2]=(z+.5)*2e-4,d[b*2+1]=(M+.5)*125e-6;const C=(g[k]-128)/54,T=(g[k+1]-128)/54,A=1/Math.sqrt(1+C*C+T*T);u[y]=C*A,u[y+1]=A,u[y+2]=T*A,p[y]=g[k+2]/255,p[y+1]=g[k+3]}const v=new Ce;v.setAttribute("position",no(h,3)),v.setAttribute("normal",no(u,3)),v.setAttribute("uv",no(d,2)),v.setAttribute("attributesLand",no(p,3)),v.setIndex(new xe(x,1));const w=Zc(s,v,t);a.push(w)}return a}function Rf(s,e){const t=ps(s,e,{map:s.pavement,normalMap:s.normal,normalScale:new Fe(.24,.24),roughness:.8,side:he},sn,uf,"",nf),o=t.onBeforeCompile,a=sf();return t.onBeforeCompile=n=>{o(n),n.uniforms.repairMap={value:a},n.fragmentShader=af+n.fragmentShader.replace("gl_FragColor.a=1.-clamp(vCover,0.,1.);","gl_FragColor.a=lensWet>.024&&vCover<.015?-lensWet:1.-clamp(vCover,0.,1.);").replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(.846,.294,bitumen);`)},t}function vn(s,e,t,o,a=!1,n=!1){const i=[],r=[],f=[],l=[],c=[],h=[],u=t.length;for(let p=0;p<e.length;p++){const m=e[p],g=m.s,x=o.userData.gallery?Ai(m):null;for(let v=0;v<u;v++){const[w,b,y,k,z=0,M=g,C=m.width]=t[v](m);if(i.push(...So(m,w,b)),r.push(y,k),f.push(z,M,C),o.userData.gallery){const T=m.gallery>1?.192+.808*D(0,20,m.portal):0;c.push(+!!m.gallery,T),h.push(x?.sill??.63,x?.pitch??6,m.dn,m.dx)}if(v&&p){const T=p*u+v;l.push(T-u-1,T-u,T-1,T-1,T-u,T)}}}if(n){const p=(e.length-1)*u;for(let m=1;m<u-1;m++)l.push(0,m+1,m,p,p+m,p+m+1)}const d=new Ce;return d.setAttribute("position",no(i,3)),d.setAttribute("uv",no(r,2)),d.setAttribute("attributesLand",no(f,3)),o.userData.gallery&&(d.setAttribute("shelter",no(c,2)),d.setAttribute("shed",no(h,4))),d.setIndex(l),d.computeVertexNormals(),Zc(s,d,o,a)}function Ff(s,e,t,o){const a=[-1,-.96,0,.96,1].map(n=>i=>{const r=n*i.width;return[r,-.032*n*n,r/3.2,i.s/3.2,r]});vn(s,e,a,t.road),bf(s,e,t,o,vn)}class Pf{constructor(e,t){this.parent=e,this.mats=t,this.batches=new Map}add(e,t,o,a,n,i,r,f,l=0){const c=new mo;c.position.fromArray(So(t,o,a)),c.rotation.set(t.pitch,t.yaw+l,0,"YXZ"),c.scale.set(n,i,r),c.updateMatrix(),this.batches.has(e)||this.batches.set(e,[]),this.batches.get(e).push([c.matrix,f])}finish(){for(const[e,t]of this.batches){const o=new Lt(this.mats[e].userData.shape||this.mats.cube,this.mats[e],t.length);t.forEach(([a,n],i)=>{o.setMatrixAt(i,a),o.setColorAt(i,ze(n))}),o.castShadow=e!=="lamp",o.receiveShadow=!0,o.computeBoundingSphere(),this.parent.add(o)}}}function Uf(s,e,t,o){const a=new Pf(s,t);let n=0;for(let i=1;i<e.length;i++){const r=e[i],f=Ai(e[i-1]);if(i+1<e.length&&f===Ai(r))continue;const l=e.slice(n,i+1),c=!!f;if(n=i,c)ff(s,l,f,a,t,o,vn);else for(const h of[-1,1]){let u=0;for(let d=0;d<l.length-1;){const p=gn(o,l[d],h);u=d;do d++;while(d<l.length-1&&gn(o,l[d],h)===p);const m=l.slice(u,d+1);J3(s,m,h,p,a,t,o,vn)}}}X3(s,e,a,t),a.finish()}function Ef(s,e){const t=new ue({side:he,roughness:.61,metalness:.14});return{cube:new ts,steel:t,granite:O3(s,e),structure:new ue({roughness:.85}),lamp:new bi({color:new $e(1.48,1.42,1.29)}),earth:ps(s,e,{map:s.albedo,side:he},Fi,`
      vec3 bounced=mix(vec3(.995,.958,.872),vec3(.759,.894,1.062),winter);
      reflectedLight.indirectDiffuse*=bounced*(.533+.574*openness+.089*altitude);
      reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.572,.729,.855),windward);
      float grazing=smoothstep(-.047,.278,dot(n,normalize(vec3(-1.,.97,-.5))));
      reflectedLight.directDiffuse*=sunPatch*(1.023-.164*winter+.13*distant)*(.126+.874*grazing);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.376,.296,.212)*contactFace*(1.-winter);
      vec3 bounce=mix(vec3(1.126,1.033,.894),vec3(.726,.829,1.07),1.-openness);
      float skylight=(.026+.061*altitude+.044*face+.05*exposure)*(1.-.84*sunlit*directSun);
      skylight*=.832+.168*exposure;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce*skylight*(1.-winter);
    `,"",`
      vec3 grainN=texture2D(frostMap,pGeo.xz*.18).xyz*2.-1.;
      vec3 bumpN=normalize(n+vec3(grainN.x,0.,grainN.y)*(.061+.187*thick*winter));
      normal=normalize(mat3(viewMatrix)*bumpN);
      float depth=(.44*grain+.35*gravel.r+.21*grassLum)*(1.-thick*winter);
      vec3 aX=dFdx(-vViewPosition),aY=dFdy(-vViewPosition);
      vec3 aU=cross(aY,normal),aV=cross(normal,aX);
      float area=dot(aX,aU);
      vec3 gradient=sign(area)*(aU*dFdx(depth)+aV*dFdy(depth));
      vec3 terrainBump=(.036+.126*bedrock)*gradient/max(.000001,abs(area));
      terrainBump*=inversesqrt(1.+13.2*dot(terrainBump,terrainBump));
      normal=normalize(normal-terrainBump*(1.-haze));
      if(snow<1.){
        vec3 slopeDetail=sign(area)*(aU*dFdx(contact)+aV*dFdy(contact))/max(.000001,abs(area));
        float relief=(.246+.516*cliff)*smoothstep(5.,37.,horizon);
        slopeDetail*=inversesqrt(1.+17.*dot(slopeDetail,slopeDetail));
        normal=normalize(normal-slopeDetail*relief*(1.-winter));
      }
    `),road:Rf(s,e),bank:ps(s,e,{map:s.ice,side:he},Ri,"",gf,vf),verge:xf(s,e),cement:ps(s,e,{map:s.cement,side:he},Jc,pf),support:hf(s),wire:new ue({color:3552049,roughness:.674,side:he}),curb:ps(s,e,{map:s.cement,side:he},Y3),rail:ps(s,e,{map:s.cement,side:he,roughness:.382,metalness:.28},W3)}}class Vf{constructor(e,t,o,a){this.route=t,this.parent=e,this.season={value:0},this.art=a;const n=this.mats=Ef(a,this.season);this.tiles=Af(e,o,n.earth),this.horizon=new of(e,a.range,a.ridgeLight,this.season),this.forest=new R3(this.tiles,e,a,this.season,t),n.verge.pool.uniforms.crest.value=kf(this.tiles,t.sample(748)),a.rockContact=new M3(this.forest.sets,this.forest.villages),this.blocks=[];for(let i=0;i<t.length;i+=240){const r=Array.from({length:Z(240,t.length-i)+1},(c,h)=>t.sample(i+h,!0,!0));for(const c of r)c.portal=lf(c,this.forest.survey);const f=new ct;e.add(f),Ff(f,r,n,this.forest),Uf(f,r,n,this.forest.survey);const l=r[Y(r.length*.5)];this.blocks.push({block:f,mid:l,centre:U(l.x,l.y,l.z)})}}update(e,t,o,a,n){const i=+e.route.snow;this.mats.verge.pool.uniforms.clock.value=o,this.horizon.update(t),this.art.rockContact.update(t),this.forest.update(t),this.forest.villages.update(t),this.season.value=n||a===0?i:Ne(this.season.value,i,2,a);for(const{block:r,centre:f}of this.blocks)r.visible=f.distanceToSquared(t.position)<1340*1340}}function Lf(s,e,t){const o=s.length/3-1,a=(h,u)=>s[3*V(h,0,o)+u],n=(h,u,d)=>a(h+u,d)-a(h-u,d),i=new Float32Array(o+1),r=i.slice(),f=i.slice(),l=i.slice(),c=i.slice();for(let h=0;h<=o;h++){const u=n(h,3,1)/(Z(o,h+3)-G(0,h-3));r[h]=Math.asin(V(u,-.868,.27)),i[h]=Math.atan2(-n(h,2,0),-n(h,2,2));const d=-S(i[h]),p=E(i[h]),m=a(h,0),g=a(h,2);t&&(c[h]=V((t(m+p*1.67,g+d*1.67)-t(m-p*1.67,g-d*1.67))/3.34,-.67,.67))}for(let h=o;h>=0;h--){const u=G(h-3,0),d=Z(h+3,o);f[h]=(i[u]-i[d])/(d-u);const p=Math.sqrt(8.1/G(8e-5,J(f[h])));l[h]=V(Z(p,h<o?Math.sqrt(l[h+1]**2+8.6):15),9.8,26.15)}return{start:e,size:o,xyz:s,yaw:i,pitch:r,turn:f,limit:l,bank:c}}class Bf{constructor(e,t=null){this.extreme=!0,this.powder=!0,this.snow=!0,this.mode="powder",this.storm=!0,this.seed=511,this.starts=[],this.arcs=[];const o=new DataView(e);if(o.getUint32(0,!0)!==3)throw Error("Invalid powder data");let a=4,n=0;for(let i=0;i<3;i++){const r=o.getUint32(a,!0);if(a+=4,r<3e3||r>4e3)throw Error("Invalid fall line");const f=Lf(new Float32Array(e,a,r*3),n,t);this.starts.push(n,n+Math.round(f.size*.271),n+Math.round(f.size*.488),n+Math.round(f.size*.749)),this.arcs.push(f),n+=f.size,a+=r*12}this.length=n}section(e){let t=0;for(;t<11&&e>=this.starts[t+1];)t++;return t}axis(e,t){const o=this.sample(V(e,0,this.length-.001));return t===2?o.altitude:t===0?o.x:-o.z}sample(e){const t=oe(e,this.length),o=this.section(t),a=Y(o/4),n=this.arcs[a],i=t-n.start,r=Z(n.size-1,Y(i)),f=i-r,l=r*3,c=w=>B(w[r],w[r+1],f),h=w=>B(n.xyz[l+w],n.xyz[l+3+w],f),u=h(0),d=h(1),p=h(2),m=c(n.pitch),g=c(n.yaw),x=-S(g),v=E(g);return{s:e,p:t,ch:o,x:u,y:d,z:p,yaw:g,pitch:m,dx:x,dn:v,dy:S(m),bank:c(n.bank),curvature:c(n.turn),metric:1,width:4.1,grade:100*Math.tan(m),altitude:d+2e3,limit:c(n.limit),line:a,progress:i,remaining:n.size-i,powder:!0,extreme:!0,snow:1,trail:1,surf:0,air:0,water:0,seaReach:0,gallery:0}}gate(e){return{s:e*66+52,lane:0,i:e}}}function Nf(s,e,t){const{speed:o,r:a}=s;if(!s.launched)return 0;const n=-9.80665*S(a.pitch),i=(.00312-63e-5*D(70,270,e))*(s.draft?.84:1)*o*o,r=.32*E(a.pitch)+.018*o+.116*J(a.curvature)*o*o,f=.95*e/(83*G(3.4,o)),l=a.limit*B(.96,1.048,D(30,370,e));return s.braking=!!t.brake||o>l+.25,t.brake?-6.8:V(Z(f+n-i-r,(l-o)*2.4),-5.55,5.5)}function jf(s,e){const{guide:t,s:o,speed:a,route:n}=s,i=7.1+1.5*S(.014*o)+.81*S(.051*o),r=t.s-o;t.s=o+V(Ne(r,i,.92,e),4.4,11);const f=n.sample(t.s);t.lean=Ne(t.lean,V(-f.curvature*a*a*.056,-.613,.613),6.2,e),t.speed=a,t.lane=Ne(t.lane,1.25*S(.082*t.s+.71*S(.019*t.s))+.76*E(.031*t.s),2.83,e)}const a1=new Map,If=256,vs=[147,247,409,619];function Qf(s){let e=a1.get(s);if(e)return e;const t=s+1,o=[];for(const a of[1,2,4]){const n=new Uint16Array(t*t),i=l=>Math.max(a,l-l%a);for(let l=0;l<=s;l++)for(let c=0;c<=s;c++){const h=l*t+c;n[h]=l&&c&&l!==s&&c!==s?i(l)*t+i(c):h}const r=[],f=(l,c,h)=>{l!==c&&l!==h&&c!==h&&r.push(l,c,h)};for(let l=0;l<s;l++)for(let c=0;c<s;c++){const h=l*t+c,u=n[h],d=n[h+1],p=n[h+t],m=n[h+t+1];f(u,d,p),f(p,d,m)}o.push({cells:n,index:new vc(r,1)})}return a1.set(s,o),o}function Of(s,e){const{n:t,y:o}=s,a=new Int16Array(o.length*3);for(let n=1;n<t;n++)for(let i=1;i<t;i++){const r=n*(t+1)+i;a[3*r]=o[e[1].cells[r]]-o[r],a[3*r+1]=o[e[2].cells[r]]-o[r],a[3*r+2]=If/t}return new xe(a,3)}function Gf(s,e){const{x:t,z:o,zones:a}=s.userData.survey,n=Math.max(0,Math.abs(e.position.x-t-128)-128),i=Math.max(0,Math.abs(e.position.z-o-128)-128),r=n*n+i*i,f=r>vs[3]**2?2:r>vs[1]**2?1:0;s.geometry.index!==a[f].index&&s.geometry.setIndex(a[f].index)}const Wf=`
  #include <begin_vertex>
  if(meshShift.z>0.){
    vec2 local=mod(position.xz,256.);
    float d=length(position.xz-cameraPosition.xz);
    float first=smoothstep(${vs[0]}.,${vs[1]}.,d);
    float last=smoothstep(${vs[2]}.,${vs[3]}.,d);
    vec2 cell=meshShift.z*vec2(2.,4.);
    vec2 stepA=max(-mod(local,cell.x),cell.x-local);
    vec2 stepB=max(-mod(local,cell.y),cell.y-local);
    transformed.xz+=mix(stepA*first,stepB,last);
    transformed.y+=mix(meshShift.x*first,meshShift.y,last)/24.;
  }
  snowPoint=transformed;
  landNormal=normal;
`;class Yf{constructor(e){const t=new DataView(e);if(this.x0=t.getInt32(8,!0),this.z0=t.getInt32(12,!0),this.nx=t.getInt32(0,!0),this.nz=t.getInt32(4,!0),this.nx!==38||this.nz!==46)throw Error("Bad relief bounds");this.tiles=[];let o=16;for(let a=0;a<this.nx;a++)for(let n=0;n<this.nz;n++){const i=t.getUint16(o,!0);if(i<8||i>128||i&i-1)throw Error("Bad relief block");const r=new Uint16Array(e,o+2,(i+1)**2);this.tiles.push({x:this.x0+a*256,z:this.z0+n*256,n:i,y:r}),o+=2+r.byteLength}this.trees=new Int16Array(e,o+4,t.getUint32(o,!0)*3)}at(e,t){const o=Y((e-this.x0)/256),a=Y((t-this.z0)/256),n=this.tiles[this.nz*o+a];if(!n)return-1500;const i=(e-n.x)*n.n/256,r=(t-n.z)*n.n/256,f=Y(i),l=Y(r),c=f*(n.n+1)+l,h=i-f,u=r-l,d=n.y;return(h+u<1?d[c]*(1-h-u)+d[c+1]*u+d[c+n.n+1]*h:d[c+n.n+2]*(h+u-1)+d[c+1]*(1-h)+d[c+n.n+1]*(1-u))/24-1600}build(e,t){const o=new Map;for(const a of this.tiles){const n=a.n>=64?a:Y(a.x/1024)+"/"+Y(a.z/1024);o.has(n)||o.set(n,[]),o.get(n).push(a)}this.meshes=[];for(const a of o.values()){const n=a.reduce((p,m)=>p+m.y.length,0),i=new Ce,r=new Float32Array(n*3),f=a.reduce((p,m)=>p+m.n*m.n,0),l=a[0].n>=64?Qf(a[0].n):null,c=l?null:n>65535?new Uint32Array(f*6):new Uint16Array(f*6);let h=0,u=0;for(const p of a){p.geo=i,p.first=h;const m=p.n+1,g=256/p.n;for(let x=0;x<m;x++)for(let v=0;v<m;v++)r[3*h]=p.x+x*g,r[3*h+1]=p.y[x*m+v]/24-1600,r[3*h+2]=p.z+v*g,!l&&x<p.n&&v<p.n&&(c[u++]=h,c[u++]=h+1,c[u++]=h+m,c[u++]=h+m,c[u++]=h+1,c[u++]=h+m+1),h++}i.setIndex(l?l[0].index:new xe(c,1)),i.setAttribute("position",new xe(r,3)),i.setAttribute("meshShift",l?Of(a[0],l):new xe(new Int16Array(3*n),3)),i.computeVertexNormals(),i.computeBoundingSphere();const d=new Me(i,t);d.receiveShadow=!0,l&&(d.userData.survey={x:a[0].x,z:a[0].z,zones:l}),e.add(d),this.meshes.push(d)}}powder(e,t,o,a){const n=new Fe(1/0,1/0),i=new At(new Float32Array(324),9,9,Vt,Fn);a.snowGrid={value:i},a.snowCentre={value:n};const r=new es(16,16,192,192).rotateX(-Math.PI*.5),f=new Me(r,Xc(t,o,a,!0));f.receiveShadow=!0,f.frustumCulled=!1,f.renderOrder=-2,e.add(f),this.patch={mesh:f,centre:n,grid:i}}updateGrid(e){const{mesh:t,centre:o,grid:a}=this.patch,n=2*Math.round(e.position.x*.5),i=2*Math.round(e.position.z*.5)-4;if(o.x===n&&o.y===i)return;o.set(n,i);const r=a.image.data;for(let f=0;f<9;f++)for(let l=0;l<9;l++){const c=n-8+2*f,h=i-8+2*l,u=this.tiles[Y((c-this.x0)/256)*this.nz+Y((h-this.z0)/256)];if(!u||u.n!==128){t.visible=!1;return}const d=((c-u.x)*(u.n+1)+h-u.z)*.5,p=(f+9*l)*4,m=u.geo.attributes.normal.array,g=3*(u.first+d);r[p]=m[g],r[p+1]=m[g+1],r[p+2]=m[g+2],r[p+3]=u.y[d]/24-1600}a.needsUpdate=!0,t.visible=!0}range(e){this.patch&&this.updateGrid(e);for(const t of this.meshes)t.userData.survey&&Gf(t,e)}}function qf(s){const e=new Float32Array(16384);let t=0;for(let a=4095;a>=0;a--){const n=a-512;for(;t<s.size-1&&s.xyz[3*(t+1)+2]>n;)t++;const i=V((n-s.xyz[3*t+2])/(s.xyz[3*t+5]-s.xyz[3*t+2]),-5,6),r=V(i);e[a*4]=B(s.xyz[t*3],s.xyz[t*3+3],i),e[a*4+1]=s.start+t+i,e[a*4+2]=Math.cos(B(s.yaw[t],s.yaw[t+1],r)),e[a*4+3]=B(s.turn[t],s.turn[t+1],r)}const o=new At(e,4096,1,Vt,Fn);return o.needsUpdate=!0,o}const Kc=`
  float invSlope=min((q.y-p.y)*ref.z,-.02);
  float skew=clamp(1.+invSlope*ref.w*off,.53,1.68);
  float ds=clamp(off*(q.x-p.x)*invSlope/skew,-8.,8.);
  s+=ds;
  off+=.5*ref.w*ds*ds/invSlope;
`,Hf=`
  vec2 local=position.xz;
  vec2 grid=local*.5+4.;
  ivec2 ij=ivec2(clamp(floor(grid),vec2(0.),vec2(7.)));
  vec2 f=grid-vec2(ij);
  vec4 a=texelFetch(snowGrid,ij,0);
  vec4 b=texelFetch(snowGrid,ij+ivec2(0,1),0);
  vec4 c=texelFetch(snowGrid,ij+ivec2(1,0),0);
  vec4 d=texelFetch(snowGrid,ij+ivec2(1,1),0);
  // Same two triangles and interpolated normals as the source DEM.
  vec4 raw=f.x+f.y<1.?a*(1.-f.x-f.y)+b*f.y+c*f.x:
    d*(f.x+f.y-1.)+b*(1.-f.x)+c*(1.-f.y);
  vec2 st=local+snowCentre;
  vec2 clip=abs(st-cameraPosition.xz+vec2(.0,4.));
  float blend=1.-smoothstep(4.4,6.96,max(clip.x,clip.y));
  float col=clamp(st.y+512.,0.,4094.999);
  int j=int(col);
  vec4 p=texelFetch(track,ivec2(j,0),0),q=texelFetch(track,ivec2(j+1,0),0);
  vec4 ref=mix(p,q,fract(col));
  float off=(st.x-ref.x)*ref.z;
  float s=ref.y;
  ${Kc}
  vec4 path=contactAt(s-station.x);
  vec2 load=path.ga*(1.-smoothstep(vec2(-.66),vec2(.31),s-station));
  // Round off the narrow trough and push the displaced snow into two
  // uneven ridges. Overlapping passes compress only once.
  vec2 churn=textureLod(snowBump,st*.267,5.).xy-.5;
  vec2 wind=textureLod(snowBump,st*.053,2.8).yx-.5;
  // Seed clumps at fixed survey coordinates, never in camera space.
  vec3 grain=fract(floor(st.xyx*12.+.5)*vec3(.1031,.103,.0973));
  grain+=dot(grain,grain.yzx+33.33);
  vec2 chunks=fract((grain.xx+grain.yz)*grain.zy)-.5;
  vec2 trackSide=off-path.rb+.121*churn+.15*wind+.037*chunks;
  vec2 edge=abs(trackSide)-vec2(.117,.146)-abs(ref.w)*1.15;
  vec2 side=sign(trackSide);
  vec2 steering=path.rb-contactAt(s-station.x-.65).rb;
  vec2 pressure=.78-.38*side*clamp(29.*ref.w+steering*2.63,-1.,1.);
  vec2 cut=clamp((edge+.113)/.196,0.,1.);
  vec2 rim=clamp((abs(edge-.109)-.009)/.168,0.,1.);
  vec2 peak=load*pressure*clamp(.082+.23*churn.y-.13*wind+.074*chunks.yx,.035,.139);
  vec2 valley=load*clamp(.071+.069*churn+.042*wind.x+.015*chunks,.052,.086);
  vec2 lift=peak*(1.-smoothstep(vec2(0.),vec2(1.),rim));
  vec2 depth=valley*(1.-smoothstep(vec2(0.),vec2(1.),cut));
  vec3 eroded=textureLod(windRelief,st*.09765,2.83).rgb-.5;
  vec2 scallop=textureLod(windRelief,st.yx*.29,3.73).xy-.5;
  float rimHeight=max(lift.x,lift.y);
  float packed=max(depth.x,depth.y);
  float exposed=1.-smoothstep(.003,.077,packed);
  float height=.086+.064*wind.x+.034*churn.x+rimHeight-packed;
  height+=exposed*(.116*eroded.z+.033*scallop.x);
  float top=raw.w+blend*max(.003,height)-.003*(1.-blend);
  vec3 transformed=vec3(st.x,top,st.y);
  vec2 gradient=6.*(valley*cut*(1.-cut)/.196-peak*rim*(1.-rim)*sign(edge-.109)/.168);
  float slope=clamp(dot(gradient,side)*.45,-.47,.47);
  vec3 across=vec3(1.,.0,p.x-q.x)*ref.z;
  snowPoint=transformed;landNormal=normalize(raw.xyz-across*slope*blend);
`,Jf=`
  vec3 worldP=snowPoint;
  vec2 st=worldP.xz;
  vec2 geoUV=(st.yx+vec2(7200.,5000.))/vec2(12000.,10000.);
  vec3 coeff=texture2D(silva,geoUV).rgb;
  float dist=length(worldP-cameraPosition);
  float viewNear=1.-smoothstep(15.,79.,dist);
  float closeFade=1.-smoothstep(7.,31.,dist);
  vec2 ns=(coeff.yz*255.-128.)/125.;
  vec3 nBaked=normalize(vec3(ns.x,sqrt(max(.006,1.-dot(ns,ns))),ns.y));
  vec3 n=mix(nBaked,normalize(landNormal),viewNear*.912);
  vec2 drift=texture2D(snowBump,st*.014).rg-.5;
  vec3 bulk=texture2D(granite,st*.013+drift*.091).rgb;
  float shape=texture2D(granite,st*.043+bulk.xy*.15).r;
  float crust=texture2D(granite,st*.00115).g;
  float wind=texture2D(ice,vec2(st.x*.034,st.y*.018)+bulk.yx*.276).g;
  vec3 detail=texture2D(snowBump,st*.212+drift*.124).xyz*2.-1.;
  vec3 crystals=texture2D(snowBump,st.yx*1.242).xyz*2.-1.;
  float frost=texture2D(ice,st*.92).r;
  vec2 dents=(detail.xy*.208+crystals.yx*.166)*viewNear;
  vec3 brown=texture2D(granite,vec2(st.x*.081+st.y*.03,worldP.y*.086)).rgb;
  float slope=1.-n.y;
  float shale=smoothstep(.221,.476,slope+.28*(.31-bulk.g)+.267*(.258-shape)+.18*drift.y);
  shale*=1.-viewNear;
  float rock=mix(.79,.054+.358*shape+.25*bulk.b+.174*brown.r,shale);
  float wood=smoothstep(.07,.812,coeff.x*1.12+.12*drift.x);
  wood*=.43+.57*smoothstep(24.,440.,dist);
  float shadow=1.-wood*clamp(.83+.19*drift.y-.25*shape,0.,1.);
  // Separate overcast contact, cast silhouettes, tracks in the village
  // and snow cover below the houses. Do not tint the snow under a roof
  // with the tree survey colour.
  vec4 foothold=texture2D(footing,localUV(st));
  vec4 skyLight=texture2D(reliefLight,skyUV(st));
  shadow=mix(shadow,1.,foothold.a*.93);
  shadow*=1.-.602*foothold.r;
  float valleyLane=foothold.b*(.74+.32*wind);
  shadow*=1.-.27*valleyLane;
  float highSun=skyLight.r*(1.-.789*foothold.g);
  float overcast=mix(.626,1.16,skyLight.g)*mix(.728,1.197,skyLight.b);
  float dapple=mix(.73,1.095,broadLight);
  float distant=smoothstep(55.,693.,dist);
  shadow*=mix(1.,overcast,.353+.57*distant);
  shadow*=mix(1.,dapple,.683-.06*storm);
  float weathering=.856+.114*crust+.116*bulk.g+.085*wind+.096*shape;
  float textureFine=1.+viewNear*(.18*(frost-.54)+.161*(wind-.56)+.106*detail.r+.076*drift.y);
  // Wind-formed ridges at 1 cm spacing and a coarser layer turned
  // across the slope. The derivatives and height are filtered together.
  vec3 packedFine=texture2D(windRelief,st*.09765).rgb-.5;
  vec3 cornice=texture2D(windRelief,st.yx*.0213+bulk.xy*.097).rgb-.5;
  float exposure=.6+.57*skyLight.a+.34*shape;
  float cover=1.-smoothstep(76.,227.,dist);
  vec2 facets=packedFine.rg*(.592+.19*exposure)+cornice.gr*.326*exposure;
  dents+=facets*cover;
  float driftHeight=(packedFine.b*viewNear+.916*cornice.b)*cover;
  float freshet=dot(facets,vec2(-.94,-.519))*cover;
  float trailTone=1.+.183*driftHeight+.195*freshet*storm;
  // Layer wind-packed snow, choppy ridges, and finer ripples. Preserve
  // crests in soft light where a diffuse response alone would wash out.
  float sastrugi=texture2D(granite,st*.217+drift*.217).g;
  vec2 flake=(texture2D(snowBump,st*.059+bulk.gb*.223).xy-.5)*2.;
  float rough=smoothstep(.09,.45,shape+.11*drift.x);
  float pocket=smoothstep(.03,.39,sastrugi-.16*detail.x);
  trailTone*=1.-(.258-.16*wind)*rough*viewNear*(.78+.51*flake.x);
  trailTone+=viewNear*(.156*(sastrugi-.24)+.135*(pocket-.56)+.048*flake.y);
  // Raised, irregular snow on the outside of old ski tracks. A fresh, deeper
  // trench is cut only as far as the front rider has actually travelled.
  if(dist<118.){
    float col=clamp(st.y+512.,0.,4094.999);
    int j=int(col);
    vec4 p=texelFetch(track,ivec2(j,0),0),q=texelFetch(track,ivec2(j+1,0),0);
    vec4 ref=mix(p,q,fract(col));
    float off=(st.x-ref.x)*ref.z;
    float s=ref.y;
    vec2 old=vec2(off-3.7*sin(.062*s+1.7*sin(.019*s))-3.7,
                  off-5.4*sin(.052*s+.716*sin(.031*s))+.8);
    old+=.094*drift+.091*detail.xy+.178*flake+.06*packedFine.rg;
    vec2 split=vec2(.225,.218)+.043*sin(s*vec2(.172,.14)+vec2(.48,4.17));
    float pairs=min(abs(abs(old.x)-split.x),abs(abs(old.y)-split.y));
    float mottle=smoothstep(-.61,.187,sin(.027*s)-.27);
    float aa=min(.132,length(fwidth(st))*.34);
    float rut=(1.-smoothstep(.031,.137+aa,pairs))*mix(.18,.579,mottle);
    float oldRim=1.-smoothstep(.011,.061+aa*.63,abs(pairs-.162));
    float fading=1.-smoothstep(54.,115.,dist);
    trailTone+=(-.338*rut+.088*oldRim)*fading*(1.-.61*smoothstep(.03,.131,aa));
    // Wide powder turns compress the soft layer. Side lobes catch the
    // sky around a track and persist through several short turns.
    vec2 line=vec2(off+1.45+3.86*sin(.0601*s+.46*sin(.019*s)),
                   off-2.81-2.82*cos(.049*s+.31*cos(.029*s)));
    line+=.084*detail.xy+.113*flake;
    vec2 fresnel=smoothstep(vec2(.01),vec2(.37),abs(line));
    vec2 crestShape=1.-smoothstep(vec2(.047),vec2(.29),abs(abs(line)-.49));
    vec2 compacted=(1.-fresnel)*(.92+.21*pocket);
    vec2 age=.13+.87*smoothstep(vec2(-.7),vec2(.89),sin(.022*s+vec2(1.6,4.6))+.134*flake);
    vec2 across=2.*smoothstep(vec2(-.14),vec2(.14),line)-1.;
    vec2 heel=across*crestShape;
    trailTone+=dot(age,-.201*compacted+.096*crestShape+.103*heel)*fading;
    // A partial, swept edge collects jagged bits of older snow.
    trailTone+=viewNear*dot(age,crestShape)*(.142*packedFine.g+.158*cornice.b);
    dents.x+=dot(age,across*(.301*compacted+.14*crestShape))*viewNear;
    if(dist<34.){
      // A lateral offset also moves the rider along the z-axis. Project
      // back onto the slope before reading quarter-metre contact history.
      ${Kc}
      vec4 trail=contactAt(s-station.x);
      vec2 along=s-station;
      vec2 under=1.-smoothstep(vec2(.048),vec2(1.),along*along*.661+(off-lane)*(off-lane)*3.19);
      shadow*=1.-max(under.x,under.y)*.239;
      shadow*=1.-powderShade(st)*(1.-.27*storm);
      vec2 delta=off-trail.rb+drift*.117+.105*detail.xy+flake*.095;
      vec2 cut=trail.ga*(vec2(1.)-smoothstep(vec2(-.53),vec2(.16),s-station));
      vec2 halfWidth=vec2(.111,.138)+.08*abs(crystals.xy)+abs(ref.w)*1.21;
      vec2 edge=abs(delta)-halfWidth;
      vec2 trough=1.-smoothstep(vec2(-.113),vec2(.068),edge);
      vec2 crest=1.-smoothstep(vec2(.006),vec2(.127),abs(edge-.106));
      vec2 sunward=(2.*smoothstep(vec2(-.071),vec2(.071),delta)-1.)*exp(-abs(edge)*8.);
      // Crossed trenches compress once. The cut remains blue-grey under
      // diffuse skylight while the displaced crystals catch both rims.
      vec2 groove=cut*trough,bead=cut*crest;
      float compressed=max(groove.x,groove.y);
      float churned=max(bead.x,bead.y);
      trailTone+=(-.215*compressed+(.172+.158*packedFine.r)*churned+.101*dot(cut,sunward))*closeFade;
      dents-=facets*compressed*.64;
      dents+=vec2(1.,p.x-q.x)*ref.z*dot(sunward,cut)*.124*closeFade;
      // Leave faint staggered tread blocks in the compressed base. Drop
      // the relief before it can flicker below the sampling interval.
      vec2 tread=s*10.9+abs(delta)*5.2;
      vec2 visible=1.-smoothstep(vec2(.128),vec2(.371),fwidth(tread));
      vec2 pressed=visible*cut*(1.-smoothstep(vec2(.039),vec2(.081),abs(delta)));
      vec2 prints=pressed*(smoothstep(vec2(-.181),vec2(.48),cos(tread*6.2832))-.41);
      trailTone-=(.083+.079*pocket)*dot(prints,vec2(1.));
    }
  }
  n=normalize(n+vec3(dents.x,0.,dents.y));
  vec3 iceTone=mix(vec3(.867,.921,1.023),vec3(.895,.948,1.043),storm);
  float occl=clamp(1.+.485*(n.y-.849)+.156*n.x+.128*n.z,.66,1.09);
  diffuseColor.rgb=iceTone*weathering*textureFine*rock*shadow*max(.25,trailTone)*occl;
`;function Xc(s,e,t,o=!1){const a=new ue({roughness:.882,metalness:0});return a.onBeforeCompile=n=>{Object.assign(n.uniforms,t,{silva:{value:s.silva},granite:{value:s.rock},ice:{value:s.ice},snowBump:{value:s.frost},storm:e.storm,reliefLight:{value:s.reliefLight},windRelief:{value:s.sastrugi},windClock:e.now});const i=`varying vec3 snowPoint,landNormal; varying float broadLight;
`+En,r=o?dn+`uniform sampler2D snowGrid,track,snowBump,windRelief;
      uniform vec2 station,snowCentre;
    `:`attribute vec3 meshShift;
`;n.vertexShader=i+`uniform float windClock;
`+r+n.vertexShader.replace("#include <begin_vertex>",(o?Hf:Wf)+`
broadLight=cloudLight(snowPoint,windClock);`),n.fragmentShader=i+dn+jc+`uniform sampler2D silva,ice,granite,snowBump,track,footing,windRelief,reliefLight;
      uniform float storm; uniform vec2 station,lane;
    `+n.fragmentShader.replace("#include <map_fragment>",Jf).replace("#include <normal_fragment_maps>","normal=normalize(mat3(viewMatrix)*n);").replace("#include <fog_fragment>",`
        #include <fog_fragment>
        #ifdef USE_FOG
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(4060.,6570.,dist));
        #endif
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float direct=highSun*mix(.712,1.121,broadLight);
        reflectedLight.directDiffuse*=mix(.087,1.,direct);
        reflectedLight.directSpecular*=direct*.651;
        reflectedLight.indirectDiffuse*=.767+.262*skyLight.g-.125*foothold.g;
        reflectedLight.indirectDiffuse*=mix(vec3(1.201,1.138,1.027),vec3(1.),storm);
      `),o||lr(n,e,"snowPoint")},a.customProgramCacheKey=()=>o?"verbier-powder":"verbier-snow",a}function _f(){const s=ye(371),e=[],t=[],o=10,a=[[-2.2,.703],[-.398,1.027],[.221,.946],[.519,.811],[.658,.897],[.831,.771],[.986,.415],[1.05,.074]],n=Array.from({length:o},(f,l)=>{const c=(l+s()*.39)*K/o;return[E(c),S(c),.848+.262*s(),s()-.5]});for(let f=0;f<a.length;f++){const[l,c]=a[f];for(let h=0;h<o;h++){const[u,d,p,m]=n[h],g=D(.455,.903,l),x=c*p*(1+(.14*s()-.068)*(1-g)),v=l+m*.253*(1-g)+.089*u+.054*d;if(e.push(u*x+.119*v,v,d*x-.14*v),f>0){const w=f*o+h,b=f*o+(h+1)%o;t.push(w-o,w,b-o,b-o,w,b)}}}const i=o*(a.length-1);for(let f=1;f<o-1;f++)t.push(i,i+f+1,i+f,0,f,f+1);const r=new Ce;return r.setAttribute("position",new Se(e,3)),r.setIndex(t),r.computeVertexNormals(),r}function Zf(s,e){const t=new ue({map:s.rock,roughness:.936});return t.customProgramCacheKey=()=>"verbier-ledge",t.onBeforeCompile=o=>{o.uniforms.reliefLight={value:s.reliefLight},o.uniforms.sastrugi={value:s.sastrugi},o.uniforms.windClock=e.now,o.uniforms.storm=e.storm;const a=`varying vec3 bed,top; varying vec3 crevice; varying float diffuseSky;
`;o.vertexShader=a+En+`
      uniform sampler2D reliefLight;
      uniform float windClock;
    `+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 base=instanceMatrix[3].xyz;
      float dist=distance(base,cameraPosition);
      transformed.y-=1.911*smoothstep(375.,677.,dist);
      bed=(instanceMatrix*vec4(transformed,1.)).xyz;
      top=position;
      vec3 horizon=textureLod(reliefLight,skyUV(base.xz),0.).rgb;
      crevice=instanceColor;
      diffuseSky=.44+.38*horizon.y+.083*horizon.x+.21*cloudLight(base,windClock);
    `),o.fragmentShader=a+`
      uniform sampler2D sastrugi;
      uniform float storm;
    `+o.fragmentShader.replace("#include <map_fragment>",`
      vec3 slopes=normalize(cross(dFdx(bed),dFdy(bed)));
      vec3 weights=slopes*slopes;
      vec3 pos=bed*vec3(.149,.224,.116);
      pos.y+=.165*pos.x+.227*pos.z;
      vec3 t=texture2D(map,pos.zy).rgb*weights.x+
             texture2D(map,pos.xz).rgb*weights.y+
             texture2D(map,pos.xy).rgb*weights.z;
      float mineral=dot(t,vec3(.261,.526,.213));
      vec3 grains=texture2D(sastrugi,bed.xz*.24+top.y*.036).rgb-.5;
      float basket=top.y-.066*top.x+.022*top.z;
      float bedHeight=basket+grains.b*.196+.22*mineral+.241*max(.0,slopes.y);
      float snow=smoothstep(.526,.794,bedHeight+crevice.g);
      float occlusion=mix(.27,1.,smoothstep(-.57,.61,basket));
      vec3 stone=mix(t,vec3(.808,.832,.904)*mineral,.646)*(.72+.59*crevice.x);
      stone*=1.-.374*smoothstep(.21,.55,basket);
      vec3 ice=vec3(.578,.64,.724)*(.87+.263*grains.z-.204*grains.x+.121*crevice.b);
      diffuseColor.rgb=mix(stone,ice,snow)*diffuseSky*occlusion;
    `).replace("#include <color_fragment>","").replace("#include <normal_fragment_maps>",`
        vec3 exposed=mat3(viewMatrix)*slopes;
        vec3 powder=normal+mat3(viewMatrix)*vec3(grains.x*.426,.0,grains.y*.412);
        normal=normalize(mix(exposed,powder,.173+.827*snow));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse+=vec3(.008,.012,.016)*snow*storm;
      `),lr(o,e,"bed")},t}class Kf{constructor(e,t,o,a,n,i,r){const f=_f(),l=Zf(i,r),c=new Map,h=ye(47212),u=new mo,d=(p,m,g,x,v)=>{const w=t.at(p,m),b=g*(.934+.192*h()),y=g*(.66+.418*h()),k=g*(.713+.672*h());if(n.onPath(p,m,7.2+1.76*G(b,y))||n.inside(p,m))return;const z=(t.at(p+g,m)-t.at(p-g,m))/(g*2),M=(t.at(p,m+g)-t.at(p,m-g))/(g*2),C=Math.min(Math.hypot(z,M),1.71),T=Z(.826,.532+.24*h()+.107*C);u.position.set(p,w-T*k,m),u.rotation.set(.126*V(M,-1,1),x,-.047+.107*V(z,-1,1)),u.scale.set(b,k,y),u.updateMatrix();const A=Y(p/178)*1024+Y(m/178);c.has(A)||c.set(A,[]);const P=v?.07+.173*h():-.581+.401*h();c.get(A).push([u.matrix.clone(),new $e(h(),P,h())]),a.patch(p,m,2.01*g+1.54,168),k>2&&a.cast(p,m,w,k*(1-T),g*.83)};for(const p of o.arcs)for(let m=8;m<p.size;m+=9){const g=o.sample(p.start+m),x=D(133,456,g.y),v=.5+.5*S(.069*g.x-.019*g.z+1.49*E(.029*g.x+.044*g.z));if(h()>.051+x*(.272+.569*v))continue;const w=h()<.5?-1:1,b=8.31+h()**1.32*(23+71*x),y=g.x+w*g.dn*b,k=g.z+w*g.dx*b,z=Z((b-6)*.343,1.28+h()**1.41*(1.41+x*7.1)),M=.8*S(.02*y-.01*k)+.48,C=b<17||h()>.613*x,T=3+Y(6*h());for(let A=0;A<T;A++){const P=((A-2)*.581+h()-.5)*z,R=(h()-.5)*z*2.83,N=z*(1-.707*A/T)*(.368+.84*h());d(y+P*E(M)-R*S(M),k+P*S(M)+R*E(M),N,M+.94*h(),C&&h()>.182)}}this.meshes=[];for(const p of c.values()){const m=new Lt(f,l,p.length);p.forEach(([g,x],v)=>{m.setMatrixAt(v,g),m.setColorAt(v,x)}),m.computeBoundingSphere(),m.receiveShadow=!0,this.meshes.push(m),e.add(m)}}update(e){for(const t of this.meshes){const o=t.boundingSphere,a=o.center.distanceTo(e.position)-o.radius;t.visible=a<684,t.castShadow=a<72}}}const Xf=new be(0,1,0);function $f(s,e,t,o,a,n,i){const r=[],f=[],l=new Map,c=ye(7316),h=new mo,u=new be,d=(x,v)=>new be(x,e.at(x,v),v);for(const x of o){const{x:v,z:w,width:b,height:y,angle:k,depth:z,kind:M,y:C}=x,T=E(k),A=S(k),P=(H,ee)=>d(v+T*H+A*ee,w+T*ee-A*H),R=H=>!t.inside(H.x,H.z)&&!t.onPath(H.x,H.z,15);if(c()<.65){const H=1+Y(3.1*c()),ee=(c()>.5?1:-1)*(13.7+c()*8.71),ie=(c()-.5)*23;for(let le=0;le<H;le++){const me=P(ee*b+(c()-.5)*8,ie+(c()-.5)*13);R(me)&&r.push([me,2.9+c()**.93*8.87])}}if(!t.onPath(v,w,221))continue;if(c()<.346){const H=11.6+M%2*2.22,ee=6.4+2.32*(M%3),ie=P(H*.29*b,-14.8*.31*z);ie.y=C+(ee+2.96)*y,f.push(ie)}const N=c()>.5?-1:1,j=13.9*b,I=N*(9.7*z+5.8),O=P(-j,I),q=P(j,I);if(!R(O)||!R(q))continue;for(let H=-7;H<=7;H++){const ee=P(j*H/7,I+.96*N+.51*E(.43*H));a.patch(ee.x,ee.z,4.8,144,2),a.patch(ee.x,ee.z,11.7,235,3)}if(c()<.317)continue;const Q=Y(v/412)*64+Y(w/412);l.has(Q)||l.set(Q,[]);const X=l.get(Q),$=(H,ee,ie,le,me)=>{u.subVectors(ee,H),h.scale.set(ie,u.length(),le),h.quaternion.setFromUnitVectors(Xf,u.normalize()),h.position.lerpVectors(H,ee,.5),h.updateMatrix(),X.push([h.matrix.clone(),new $e(me)])};let se;for(let H=-4;H<=4;H++){const ee=P(j*H/4,I);if(!R(ee)||H===0){se=void 0;continue}const ie=ee.clone();ie.y+=1.16+c()*.31;const le=ee.clone();if(le.y-=.43,$(le,ie,.149,.136,5391161),a.patch(ee.x,ee.z,2.57,133),se&&se.distanceTo(ee)<5.8){const me=se.clone(),ge=ee.clone();me.y+=.531,ge.y+=.531,$(me,ge,.121,.119,6836029),me.y+=.46,ge.y+=.46,$(me,ge,.159,.188,5850680),me.y+=.109,ge.y+=.109,$(me,ge,.183,.088,15134197)}se=ee}}const p=new ue({roughness:.972}),m=new ts,g=[];for(const x of l.values()){if(!x.length)continue;const v=new Lt(m,p,x.length);x.forEach(([w,b],y)=>{v.setMatrixAt(y,w),v.setColorAt(y,b)}),v.computeBoundingSphere(),v.receiveShadow=!0,v.visible=!1,s.add(v),g.push(v)}return f.length&&s.add(eh(f,n,i)),{trees:r,update(x){for(const v of g){const w=v.boundingSphere,b=x.position.distanceTo(w.center)-w.radius;v.visible=b<246,v.castShadow=b<57}}}}function eh(s,e,t){const o=new es(1,1,2,8),a=new Ie({transparent:!0,depthWrite:!1,side:he,uniforms:{plume:{value:e.plume},now:t.now,storm:t.storm},vertexShader:`
      uniform float now,storm;
      varying vec4 stream;
      void main(){
        vec3 root=instanceMatrix[3].xyz;
        float seed=fract(dot(root.xz,vec2(.187,.372)));
        float h=uv.y;
        float lift=4.7+5.3*seed;
        vec3 p=root+vec3(.294+.24*h,1.,.12)*lift*h;
        p.x+=h*sin(h*7.-now*.78+seed*17.73)*.7;
        vec4 v=viewMatrix*vec4(p,1.);
        v.x+=(uv.x-.5)*(.85+h*6.77);
        float fade=1.-smoothstep(155.,263.,length(v.xyz));
        stream=vec4(uv,seed,fade*(.156+.136*storm));
        gl_Position=projectionMatrix*v;
      }`,fragmentShader:`
      uniform sampler2D plume;
      uniform float now;
      varying vec4 stream;
      void main(){
        float y=stream.y;
        vec2 uv=stream.xy*vec2(.381,.824)+vec2(stream.z,-.174*now);
        vec3 ash=texture2D(plume,uv).rgb;
        float x=abs(stream.x-.5+(ash.g-.5)*.372);
        float density=(1.-smoothstep(.067,.48,x))*smoothstep(.0,.12,y)*(1.-smoothstep(.2,1.,y));
        gl_FragColor=vec4(.623,.697,.787,density*stream.w*(.39+ash.r));
      }`}),n=new Lt(o,a,s.length),i=new eo;return s.forEach((r,f)=>n.setMatrixAt(f,i.makeTranslation(r.x,r.y,r.z))),n.renderOrder=34,n.computeBoundingSphere(),n.boundingSphere.radius+=19,n}function th(s,e){return new Ie({uniforms:{map:{value:s.fir},storm:e.storm,now:e.now,sun:e.sun,reliefLight:{value:s.reliefLight},msaa:{value:1}},side:he,vertexColors:!0,alphaToCoverage:!0,vertexShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform float now;
      uniform vec3 sun;
      uniform sampler2D reliefLight;
      varying vec3 woodLight;
      ${En}
      ${Bc}
      varying float airDepth;
      void main(){
        vec3 base=instanceMatrix[3].xyz;
        float seed=fract(base.x*.721+base.z*.263);
        tex=uv;
        if(tex.x<.21)tex.x+=.2*floor(seed*4.);
        vec3 local=(instanceMatrix*vec4(position,1.)).xyz;
        float sizeY=length(instanceMatrix[1].xyz);
        float h=clamp((local.y-base.y)/sizeY,0.,1.);
        float wind=sin(now*1.73+.140*base.x+.23*base.z);
        local.x+=(.026*wind+.013*sin(now*4.11+local.z))*(h*h)*sizeY*.30;
        vec3 direction=normalize(mat3(instanceMatrix)*normal);
        float key=max(0.,dot(direction,sun));
        float twig=step(.8,uv.x);
        vec3 aperture=textureLod(reliefLight,skyUV(base.xz),0.).rgb;
        float cloud=cloudLight(base,now);
        float drift=.5+.5*sin(.048*base.x+.062*base.z+wind*.017);
        float ao=mix(.32,1.,h)*mix(.716,1.113,seed);
        float sunlit=key*mix(.63,1.13,cloud)*aperture.r;
        woodLight=vec3(aperture.g*.67+.33*aperture.b,cloud,drift);
        shade=vec4(ao,sunlit,twig,seed);
        vec4 eye=viewMatrix*vec4(local,1.);
        range=length(eye.xyz);
        airDepth=valleyPath(local,cameraPosition,now);
        farTree=smoothstep(366.,977.,range);
        gl_Position=projectionMatrix*eye;
      }`,fragmentShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform sampler2D map;
      uniform float storm,msaa;
      ${Nc}
      varying float airDepth;
      varying vec3 woodLight;
      void main(){
        vec4 m=texture2D(map,tex);
        // Dissolve the close branch cards before their instance group
        // changes LOD. MSAA resolves fractional coverage on thin needles.
        float threshold=.295+farTree*.681+shade.z*.83*smoothstep(29.,54.,range);
        float margin=clamp(fwidth(m.a)*.68,.023,.225)*msaa;
        float coverage=smoothstep(threshold-margin-.001,threshold+margin+.001,m.a);
        if(coverage<.084)discard;
        // The texture stores premultiplied snow density. Restore part of
        // the lost light on thin branch tips and allow canopy variation.
        float detail=mix(1.,inversesqrt(max(.36,m.a)),.39);
        float b=m.r*detail;
        float deposit=.587*shade.w+.413*woodLight.z;
        float ice=m.g*detail*1.15+.255*deposit+.041*storm;
        float snow=smoothstep(.437,.852,ice)*(.153+.823*shade.x+.068*storm);
        vec3 leaves=mix(vec3(.016,.032,.035),vec3(.077,.049,.036),m.b);
        vec3 pine=leaves*(.314+b*b*1.17);
        vec3 drift=vec3(.424,.507,.634)*(.326+b*.71);
        vec3 coat=mix(pine,drift,snow);
        vec3 overcast=coat*(.412+.397*shade.x+.216*shade.y+.078*shade.z);
        vec3 clear=coat*vec3(.78,.902,1.16)*(.61+.31*shade.x)+
          mix(pine,vec3(1.21,1.095,.997)*(.49+b*.63),snow)*shade.y;
        vec3 c=mix(clear,overcast,storm);
        c*=mix(.55,1.18,woodLight.x)*mix(.842,1.117,woodLight.y);
        c+=vec3(.013,.019,.024)*shade.x*(.42+.82*woodLight.z);
        // Let distant crowns join the survey canopy before culling.
        c=mix(c,vec3(.075,.096,.137),farTree*.527);
        vec3 fog=mix(vec3(.682,.84,1.08),vec3(.216,.24,.302),storm);
        float f=1.-exp(-range*range*mix(.00000007,.00000027,storm)-storm*range*.000088);
        c=groundCloud(c,airDepth,storm);
        gl_FragColor=vec4(mix(c,fog,f),coverage);
      }`})}function oh(s){const o=new Uint8Array(9437184);function a(r,f,l,c,h=0){const u=(r+2048)*.375-.5,d=(f+1280)*.375-.5,p=l*.375;if(!(u<p||u>=1536-p||d<p||d>=1536-p))for(let m=Math.ceil(d-p);m<=d+p;m++)for(let g=Math.ceil(u-p);g<=u+p;g++){const x=1-((m-d)**2+(g-u)**2)/(p*p);if(x>0){const v=(m*1536+g)*4+h;o[v]=G(o[v],x*x*c)}}}function n(r,f,l,c,h,u=!1){const d=V(c/(.73+V((s.at(r+10,f+5)-l)*.1,-.428,1)),1,57),p=Math.ceil(d/(u?5.2:2.79));for(let m=0;m<=p;m++){const g=m/p,x=u?h:h*(1-.63*g)+1.6;a(r+g*d,f+.5*g*d,x,(u?251:237)*(1-.28*g*g),1)}}const i=new At(o,1536,1536,Vt);return i.generateMipmaps=!0,i.minFilter=To,i.magFilter=lt,i.needsUpdate=!0,{patch:a,cast:n,texture:i}}const Ws=(s,e)=>s*4096+e;function sh(s,e,t,o,a,n){const i=new Map,r=new Set,f=[],l=(g,x)=>Ws(Y(g/44),Y(x/44));for(const{xyz:g}of t.arcs)for(let x=0;x<g.length;x+=12){const v=g[x],w=g[x+2],b=l(v,w);i.has(b)||i.set(b,[]),i.get(b).push([v,w])}function c(g,x,v=44){const w=l(g,x),b=Math.ceil(v/44);for(let y=-b;y<=b;y++)for(let k=-b;k<=b;k++)if(i.get(w+Ws(y,k))?.some(([M,C])=>(M-g)**2+(C-x)**2<v*v))return!0;return!1}const h=new Map;for(let g=0;g<e.trees.length;g+=3){const x=l(e.trees[g]*.1,e.trees[g+1]*.1);h.set(x,(h.get(x)||0)+1)}const u=ye(78531);function d(g,x,v,w,b){const y=e.at(g,x);if(y>-128&&h.get(l(g,x))>14||c(g,x)||J(e.at(g+10*w,x)-y)>6.14*w||J(e.at(g,x+10*w)-y)>6.24*w)return;for(let A=-1;A<=1;A+=2)for(let P=-1;P<=1;P+=2){const R=(7*A*E(v)+8*P*S(v))*w,N=(-7*A*S(v)+8*P*E(v))*w,j=e.at(g+R,x+N)-y;if(j<-7.3*b||j>5.55*b)return}const k=Math.ceil(10.24*w/5),z=Y(g/5),M=Y(x/5);for(let A=-k;A<=k;A++)for(let P=-k;P<=k;P++)if(r.has(Ws(z+A,M+P)))return;for(let A=-k;A<=k;A++)for(let P=-k;P<=k;P++)r.add(Ws(z+A,M+P));let C=Y(u()*4);C===2&&f.some(A=>A.kind===C&&(g-A.x)**2+(x-A.z)**2<49**2)&&(C=ae(g+x)>.5?0:3);const T=C===2?.821*b:b;f.push({x:g,y,z:x,kind:C,angle:v,width:w,height:T,depth:w*(.83+.36*u())})}for(let g=-34;g<=39;g++)for(let x=-30;x<=29;x++){const v=g*28+16*(u()-.5),w=x*36-570+42*S(g*.18)+12*(u()-.5),b=e.at(v,w),y=Math.hypot((v-170)*.79,w+617),k=S(.057*v+.828*S(.0087*w))+.711*E(.061*w-.019*v);if(b<-695||b>-132||k<-.92||y>1040||w>332||u()>.881-.284*V(y/873))continue;const z=.764+.63*u();d(v,w,.24*S(g*.17)-.125+.31*(u()-.5),z,z*(.772+.593*u()))}const p=[[44,920,6,3,-.28],[317,758,5,3,.46],[-237,644,5,4,.16],[-75,517,3,4,-.28],[612,1350,3,2,.61],[-471,1320,4,3,-.67],[182,1490,3,1,.48],[64,1190,2,2,-.415],[-512,812,3,1,.29]];for(const[g,x,v,w,b]of p)for(let y=-v;y<=v;y++)for(let k=-w;k<=w;k++){if((y/v)**2+(k/w)**2>1.24||u()<.242)continue;const z=(y+.35*u())*32,M=(k+.27*u())*38+18*S(.41*y),C=g+z*E(b)+M*S(b),T=x-z*S(b)+M*E(b),A=.654+.501*u();d(C,T,b+.38*(u()-.5),A,A*(.741+.416*u()))}for(let g=-4;g<=6;g++)for(let x=-791;x<1091;x+=2){const v=g*108-557+42*S(.18*x/28)+7*S(.0082*x+g);Math.hypot((x-170)*.79,v+617)>903||c(x,v)||(o.patch(x,v,9.6,222,2),o.patch(x,v,24,205,3))}for(const{x:g,y:x,z:v,width:w,height:b}of f)o.patch(g,v,21.6*w,245),o.patch(g,v,38.4*w,255,3),o.cast(g,v,x,b*9.85,17*w,!0);const m=new Gc(s,{value:1},f,{art:a,light:n});return m.onPath=c,m.inside=(g,x)=>r.has(Ws(Y(g/5),Y(x/5))),m.yards=$f(s,e,m,f,o,a,n),m}class ah{constructor(e,t,o,a,n){const i=t.trees,r=new Map,f=144,l=th(o,a),c=Rs(),h=Rs(!0),u=new mo;this.groups=[];const d=Lc(o.fir,a,!0);l.map=o.fir,this.contact=oh(t),this.town=sh(e,t,n,this.contact,o,a);const p=ye(91984);for(let g=0;g<i.length;g+=3){const x=i[g]*.1,v=i[g+1]*.1,w=t.at(x,v);if(w<-448&&v<108||this.town.inside(x,v))continue;const b=Y(x/f)*100+Y(v/f);r.has(b)||r.set(b,[]);const y=.475+.62*(1-D(-322,384,w)),k=(9.5+p()**.744*18.73)*y*(.689+.39*i[g+2]/255);this.contact.patch(x+k*.046,v+k*.022,2.3+k*.43,206),this.contact.cast(x,v,w,k*.91,k*.313),u.position.set(x,w-.05*k-.36,v),u.rotation.set((p()-.5)*.091,p()*K,(p()-.5)*.134);const z=k*(.766+.586*p());u.scale.set(z,k,z),u.updateMatrix(),r.get(b).push(u.matrix.clone())}const m=ye(14987);for(const g of n.arcs){const x=g.xyz;for(let v=0;v<g.size;v+=3){const w=x[v*3],b=x[v*3+2],y=x[v*3+1],k=m()>.5?1:-1,z=.4*E(.049*w+.111*b)+.6*S(.067*w-.027*b);if(y>355||m()>.159+z*.432)continue;const M=9.55+m()**1.2*24,C=w+M*k*E(g.yaw[v]),T=b-M*k*S(g.yaw[v]),A=2+Y(m()*4);for(let P=0;P<A;P++){const R=C+11*(m()-.5),N=T+13*(m()-.5);if(this.town.onPath(R,N,8)||this.town.inside(R,N))continue;const j=t.at(R,N),I=(1.74+m()**1.66*6.17)*(.65+.406*D(301,51,j)),O=I*(.84+m()*.71);u.position.set(R,j-.138*I-.22,N),u.rotation.set((m()-.5)*.14,m()*K,(m()-.5)*.205),u.scale.set(O,I,O),u.updateMatrix();const q=Y(R/f)*100+Y(N/f);r.has(q)||r.set(q,[]),r.get(q).push(u.matrix.clone()),this.contact.patch(R,N,1.9+I*.5,153),this.contact.cast(R,N,j,I*.865,O*.364)}}}for(const[g,x]of this.town.yards.trees){const{x:v,y:w,z:b}=g,y=Y(v/f)*100+Y(b/f),k=x*(.818+.427*m());u.position.set(v,w-.109*x,b),u.rotation.set(.031*m(),m()*K,.087*(m()-.5)),u.scale.set(k,x,k),u.updateMatrix(),r.has(y)||r.set(y,[]),r.get(y).push(u.matrix.clone()),this.contact.patch(v,b,2.1+x*.427,171),this.contact.cast(v,b,w,x*.886,k*.314)}this.town.yards.trees.length=0;for(const g of r.values()){const x=new Lt(c,l,g.length);g.forEach((v,w)=>x.setMatrixAt(w,v)),x.computeBoundingSphere(),x.receiveShadow=!1,x.customDepthMaterial=d,x.visible=!1,e.add(x),this.groups.push(x)}this.ledges=new Kf(e,t,n,this.contact,this.town,o,a),this.planes=c,this.full=h,this.msaa=l.uniforms.msaa}update(e,t,o=3){this.msaa.value=+(t>0),this.town.update(e),this.town.yards.update(e),this.ledges.update(e);for(const a of this.groups){const n=a.boundingSphere,i=n.center.distanceTo(e.position)-n.radius;a.visible=i<942,a.visible&&(a.geometry=i<58?this.full:this.planes,a.castShadow=i<67&&o>0)}}}async function Hn(s,e=!1,t=!1){const o=await new Vs().loadAsync(vt(s));return e||(o.colorSpace=ft),t?o.flipY=!1:o.wrapS=o.wrapT=_e,o.anisotropy=t?2:6,o}const n1=s=>Jo("verbier/"+s);async function nh(s,e,t){const[o,a,n,i,r,f]=await Promise.all([n1("arcs.bin"),n1("valley.bin"),Hn("verbier/silva.jpg",!0,!0),Hn("art/snow_02_Diffuse.jpg"),Hn("art/snow_02_nor_gl.jpg",!0),Vc()]),l=new Yf(a),c=new Bf(o,(h,u)=>l.at(h,u));return new lh(s,c,l,{...e,silva:n,ice:i,frost:r,...f,reliefLight:K2(l)},t)}function ih(s){const e=new Ce,t=new Float32Array(18900),o=ye(48);for(let i=0;i<t.length;i++)t[i]=o();e.setAttribute("position",new xe(t,3));const a=new Ie({uniforms:{storm:s.storm,now:s.now,height:{value:1024},speed:{value:0},tangent:s.tangent},depthWrite:!1,transparent:!0,vertexShader:`
      uniform float now,storm,height,speed;
      uniform vec3 tangent;
      varying float alpha;
      varying vec3 flutter;
      void main(){
        float gust=sin(now*.8+position.y*14.);
        float fall=1.19+1.37*position.z;
        vec3 p=position*42.+vec3(now*.766+.38*gust,-fall*now,.32*now+.5*gust);
        p=mod(p-cameraPosition+21.,42.)-21.;
        vec4 mv=viewMatrix*vec4(cameraPosition+p,1.);
        gl_Position=projectionMatrix*mv;
        float dist=length(p);
        // Resolve the relative motion into the lens plane. Snow moving
        // past the helmet stretches outwards, even through a fast lean.
        vec3 wind=vec3(.766+gust*.26,-fall,.32)-tangent*speed;
        vec3 drift=mat3(viewMatrix)*wind;
        vec2 travel=drift.xy+mv.xy*drift.z/max(.2,-mv.z);
        float blur=min(.131,length(travel)*.0057);
        float size=.006+.024*position.x*position.z;
        float live=size+.69*blur;
        gl_PointSize=clamp(height*.5*projectionMatrix[1][1]*live/max(.25,-mv.z),1.,43.);
        alpha=storm*(1.-smoothstep(9.,20.,dist))*smoothstep(.4,1.63,dist);
        alpha*=(.341+.414*position.x)*sqrt(size/live);
        flutter=vec3(normalize(travel*vec2(1.,-1.)+vec2(.001,.021)),min(5.1,live/size));
      }`,fragmentShader:`
      varying float alpha;
      varying vec3 flutter;
      void main(){
        vec2 p=gl_PointCoord-.5;
        vec2 v=vec2(dot(p,flutter.xy),dot(p,vec2(-flutter.y,flutter.x))*flutter.z);
        gl_FragColor=vec4(.817,.881,.964,alpha*(1.-smoothstep(.071,.496,length(v))));
      }`}),n=new Es(e,a);return n.frustumCulled=!1,n.renderOrder=46,n.onBeforeRender=i=>{a.uniforms.height.value=i.domElement.height},n}function rh(s,e,t,o){const a=ye(2846),n=[],i=[];for(const c of s.arcs)for(let h=4;h<c.size;h+=6){const u=s.sample(c.start+h);if(a()>.21+.76*D(-64,322,u.y))continue;const d=(a()<.5?-1:1)*(3.87+a()**1.4*26),p=u.x+d*u.dn,m=u.z+d*u.dx,g=e.at(p,m),x=(e.at(p+2,m)-e.at(p-2,m))*.25,v=(e.at(p,m+2)-e.at(p,m-2))*.25,w=9.4+a()*17.4;n.push(p,g+.117*w,m),i.push(x,v,a(),w)}const r=new Ce;r.setAttribute("position",new Se(n,3)),r.setAttribute("flurry",new Se(i,4));const f=new Ie({transparent:!0,depthWrite:!1,uniforms:{snowMist:{value:t},now:o.now,storm:o.storm,height:{value:1}},vertexShader:`
      attribute vec4 flurry;
      uniform float now,height,storm;
      varying vec4 veil;
      varying vec2 flow;
      void main(){
        float phase=flurry.z;
        float loop=fract(phase+now*(.064+.031*phase));
        float gust=sin(3.14159265*loop);
        float span=flurry.w;
        vec2 shift=(loop-.5)*vec2(.58,-.17)*span;
        vec3 centre=position+vec3(shift.x,dot(flurry.xy,shift),shift.y);
        vec4 eye=viewMatrix*vec4(centre,1.);
        vec3 slope=mat3(viewMatrix)*vec3(-flurry.x,1.,-flurry.y);
        float d=length(eye.xyz);
        float t=gust*gust*smoothstep(14.,39.,d)*(1.-smoothstep(98.,211.,d));
        float density=t*(.46+.54*storm)*(.076+.126*phase);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(.5*height*projectionMatrix[1][1]*span/max(.5,-eye.z),2.,284.);
        if(density<.002)gl_Position=vec4(2.,2.,2.,1.);
        veil=vec4(slope.x,-slope.y,.117,density);
        flow=vec2(phase*6.2-loop*.38,loop*.17+phase);
      }`,fragmentShader:`
      uniform sampler2D snowMist;
      varying vec4 veil;
      varying vec2 flow;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float h=dot(veil.xy,p)+veil.z;
        vec3 fine=texture2D(snowMist,flow+vec2(p.x*.432,h*.586)).rgb;
        float roll=(fine.g-.43)*.087;
        float skirt=(1.-smoothstep(.154,.491,length(p)))*smoothstep(.061,.117,h);
        float edge=1.-smoothstep(.103,.279,h+roll);
        float plume=skirt*edge*(.27+.92*fine.r+.26*fine.b);
        gl_FragColor=vec4(.827,.908,1.056,veil.w*plume);
      }`}),l=new Es(r,f);return l.frustumCulled=!1,l.renderOrder=37,l.onBeforeRender=c=>{f.uniforms.height.value=c.domElement.height},l}const ch={x:0,y:0,z:0},$c=(...s)=>new be(...s),Jn=(s,e,t)=>$c(s.x+s.dn*e,s.y+e*s.bank+t,s.z+s.dx*e);class lh{constructor(e,t,o,a,n){this.route=t,this.field=o,this.storm=1,this.track=t.arcs.map(qf),this.contacts=new kc,this.uniforms={...this.contacts.uniforms,track:{value:this.track[0]},station:{value:new Fe},lane:{value:new Fe}},this.valley=new ah(e,o,a,n,t),this.uniforms.footing={value:this.valley.contact.texture},this.uniforms.sprayCentres=fr(),o.build(e,Xc(a,n,this.uniforms)),o.powder(e,a,n,this.uniforms),this.spray=new Ic(e,{value:1},n,{depth:1.26,field:o,crust:a.plume,sky:a.reliefLight,foot:this.valley.contact.texture,centres:this.uniforms.sprayCentres}),this.flakes=ih(n),e.add(this.flakes,rh(t,o,a.plume,n))}cyclist(e,t,o,a,n){const i=t.lane,r=o.yaw,f=V(.46*Math.atan(o.bank),-.233,.233),l={...o,yaw:r,bank:f},c=o.x+i*o.dn,h=o.z+i*o.dx;return l.y=this.field.at(c,h)-i*f-.076,this.pose(e,t,l,a,n,h)}pose(e,t,o,a,n,i){const r=e.pose(o,{...t,lean:.82*t.lean},a,0,n);return r.position.z=i,r}render(e,t,o,a){const{s:n,r:i,speed:r,lane:f,guide:l,route:c}=t,{hero:h,friend:u,clock:d,light:p,cam:m,reduced:g}=e,x=e.pov===1&&!a,v=e.pov===2||a,w=c.sample(l.s),b=this.cyclist(h,t,i,d,x);u.root.visible=e.companion!==!1&&l.s-n>1.1&&w.line===i.line,this.cyclist(u,l,w,d,!1),this.storm=!o||a?+c.storm:Ne(this.storm,+c.storm,2.1,o);const y=D(1,22,r),k=g?.105:1,z=k*V(t.lean+i.bank*.25,-.67,.67),M=(.018*S(.84*n)+.009*S(2.03*n)+.025*S(.4*n))*y*k,C=R=>c.sample(n+V(R,-i.progress,i.remaining-.006)),T=C(4.62+r*.205);if(x){m.position.set(.017*S(t.crank)*k,1.426+M*.69,.079).applyQuaternion(b.quaternion).add(b.position);const R=B(i.yaw,T.yaw,.49)-t.steer*.013,N=B(i.pitch,T.pitch,.39)-.116+M*.131;m.rotation.set(N,R,z*.321,"YXZ"),m.fov=(m.aspect>1.26?62.7:68.3)+9.6*y*k}else{const R=v?3.42:4.41+y*.57,N=C(-R),j=v?a?m.aspect<1?-.91:-1.64:1.87*E(d*.375):-z*.76,I=v?1.58+.119*S(d*.53):2.21+.29*y+M;if(m.position.copy(Jn(N,f+j,I)),i.progress<R){const q=E(i.pitch);m.position.addScaledVector($c(i.dx*q,i.dy,-i.dn*q),i.progress-R)}m.position.y=G(m.position.y,this.field.at(m.position.x,m.position.z)+.93);const O=Jn(i,f+(a?-.93:0),v?1.046:1.45);a||O.lerp(Jn(T,f*.41,v?1.42:1.96),v?.086:.23),m.lookAt(O),m.rotateZ(z*(v?.099:.237)),m.fov=v?m.aspect<1?56:44:60+y*k*10.6}e.compose(a),this.lastLine!==i.line&&(this.contacts.last.fill(null),this.lastLine=i.line),this.contacts.update(t);const A=this.uniforms;A.track.value=this.track[i.line],A.station.value.set(i.p,u.root.visible?w.p:-100),A.lane.value.set(f,l.lane),this.flakes.visible=this.storm>.002,this.flakes.material.uniforms.speed.value=g?0:r,this.field.range(m),this.valley.update(m,e.optics.main.samples,e.level),this.spray.update(t,ch,m,d,o,a,u.root.visible,!g);const P=a?0:t.lift;pn(p,e.sun,e.sky,e.scene,m,{...i,storm:this.storm,liftFade:P},d,0,1),e.optics.render(r,0,!g)}}const Pi={transparent:!0,depthWrite:!1,blending:r0};function fh(){const s=new ct,e=new bi({...Pi,color:new $e(3.1,1.63,.36)}),t=new bi({...Pi,color:new $e(.29,.106,.013)}),o=(n,i=e)=>{const r=new Me(n,i);return s.add(r),r};o(new to(1.47,.019,6,96,_*1.46)).rotation.z=-.23*_,o(new to(1.47,.072,6,88,_*1.46),t).rotation.z=-.23*_;for(let n of[-1,1]){const i=o(new to(1.54,.011,5,18,.47));i.rotation.z=n<0?_-.64:.17;const r=o(new ts(.096,.096,.096));r.position.set(1.47*n,0,0),r.rotation.z=.785}const a=o(new gc(.097));return a.scale.y=1.74,a.position.y=-.14,{root:s,mat:e,shell:t,core:a}}function i1(s,e=1){const t=new Ce,o=new xe(new Float32Array(s*3),3);t.setAttribute("position",o);const a=new xe(new Float32Array(s),1);t.setAttribute("gain",a);const n=new Ie({...Pi,uniforms:{tint:{value:new $e(1,.7,.35)},size:{value:17},strength:{value:e}},vertexShader:`attribute float gain; varying float intensity;
      uniform float size;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v; intensity=gain;
        gl_PointSize=clamp(size*gain/max(.34,-v.z),1.,40.);
      }`,fragmentShader:`uniform vec3 tint; varying float intensity; uniform float strength;
      void main(){float radius=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,(1.-smoothstep(.0,.5,radius))*intensity*strength);}`}),i=new Es(t,n);return i.frustumCulled=!1,{pts:i,mat:n,pos:o,a,count:s}}function hh(){const s=new Ce;s.setAttribute("position",new Se([0,.02,-.17,.56,.11,-.16,.53,.07,.06,0,0,.21,1.06,-.04,.31,.82,.016,.092],3)),s.setIndex([0,1,2,2,3,0,1,5,2,5,4,2]),s.computeVertexNormals();const e=new ue({color:16250347,side:he}),t=new ya(1,10,6).scale(.079,.079,.292);return Array.from({length:13},()=>{const o=new ct;for(let a of[-1,1]){const n=new Me(s,e);n.scale.x=a,o.add(n)}return o.add(new Me(t,e)),o})}class dh{constructor(e){this.gates=Array.from({length:4},fh),this.shine=i1(117,.98),this.flock=hh(),this.crumbs=i1(92,.83),e.add(...this.gates.map(t=>t.root),this.shine.pts,...this.flock,this.crumbs.pts)}update(e,t,o,a,n,i){const{s:r,r:f,route:l,pulse:c,speed:h,boost:u,lane:d}=e;for(let x=0;x<this.gates.length;x++){const{root:v,mat:w,shell:b,core:y}=this.gates[x],k=l.gate(e.nextGate+x),z=Go(k,o,k.lane);v.position.set(z.x+z.lane,z.y+1.01+z.lane*z.bank,t-z.s),v.rotation.set(z.pitch,z.yaw,z.bank,"YXZ"),v.visible=!a&&this.collect!==!1;const M=1-D(93,214,z.s-r);w.opacity=(.73+.15*E(o*2))*M,b.opacity=.96*M,y.rotation.y=o*3,y.position.y=-.18+.16*S(o*3)}const p=n/980,{shine:m,crumbs:g}=this;if(m.pts.visible=(c>0||u>0)&&!a,m.pts.visible){const x=G(c,u*.15);m.mat.uniforms.size.value=44*p;for(let v=0;v<m.count;v++){const w=K*ae(v+220),b=oe(ae(113+v)+o*(.69+.29*ae(v)),1),y=(.36+1.36*b)*(.72+.71*ae(v+104));m.pos.setXYZ(v,f.x+d+E(w)*y,i.height+1.11+S(w)*y,t-r+4.1*b-.76),m.a.setX(v,(1-b)*x*2)}}if(g.pts.visible=f.air>.01,g.pts.visible){g.mat.uniforms.size.value=15*p;for(let x=0;x<g.count;x++){const v=oe(x*4.91-r,72)-4,w=l.sample(r+v,!1);g.pos.setXYZ(x,w.x+(ae(x+7)-.5)*8,w.y-1+S(x+o)*1.22,t-r-v),g.a.setX(x,f.air*D(.9,3.2,v)*(.19+ae(x+24)*.67))}}for(let x of[m,g])x.pts.visible&&(x.pos.needsUpdate=x.a.needsUpdate=!0);for(let x=0;x<this.flock.length;x++){const v=this.flock[x],w=oe(ae(x+142)*198-r+o*3.84,198)-22,b=r+w,y=l.sample(b,!1),k=o*3+x;v.position.set(y.x+24+S(x*3.41+k*.16)*22,y.y+7+S(x*2.9+k*.29)*5,t-b),v.rotation.set(.07*S(k),.48*E(k*.27),.37*S(k*.26)),v.children[1].rotation.z=S(k*2)*(.17+.25*E(k*.3)),v.children[0].rotation.z=-v.children[1].rotation.z,v.scale.setScalar(.81+ae(x+8)*.74)}}}const uh=s=>el(s,"grove.bin"),ph=s=>el(s,"pali.bin");function el(s,e){const t=ArrayBuffer.isView(s)?new DataView(s.buffer,s.byteOffset,s.byteLength):new DataView(s);let o=0;const a=()=>{throw Error("Invalid "+e+" at byte "+o)},n=u=>{o+u>t.byteLength&&a()},i=()=>{n(4);const u=t.getUint32(o,!0);return o+=4,u},r=()=>{const u=t.getInt16(o,!0);return o+=2,u};function f(u,d=!1){const p=i(),m=i();(!p||p>=65535||!m||m%3||m>3e5)&&a(),n(18*p+m*2);const g=new Float32Array(p*3),x=new Float32Array(p*3),v=new Float32Array(p*2),w=new Float32Array(p*3);for(let k=0;k<p;k++){for(let M=0;M<3;M++)g[k*3+M]=r()*u/4096;for(let M=0;M<3;M++)x[k*3+M]=r()/32767;v[k*2]=r()/32767,v[k*2+1]=r()/32767;const z=r()/32767;z<0&&a(),w[k*3]=z*(d?.89:.74),w[k*3+1]=z*(d?.822:.834),w[k*3+2]=z*(d?.734:.88)}const b=new Uint16Array(m);for(let k=0;k<m;k++)b[k]=t.getUint16(o,!0),o+=2,b[k]>=p&&a();const y=new Ce;for(const[k,z,M]of[["position",g,3],["normal",x,3],["uv",v,2],["color",w,3]])y.setAttribute(k,new xe(z,M));return y.setIndex(new xe(b,1)),y}function l(u){const d=Rn([f(u,!0),f(u,!0)]),p=i();(!p||p>8192)&&a(),n(p*20);const m=new Float32Array(p*5);for(let g=0;g<m.length;g++){const x=t.getFloat32(o,!0);o+=4,(!Number.isFinite(x)||Math.abs(x)>8)&&a(),m[g]=g%5===3?x:x*u}return{wood:d,canopy:m}}if(e==="pali.bin"){i()!==826692434&&a();const u=[f(1),f(1),f(1)];return o!==t.byteLength&&a(),{stones:u}}i()!==827609680&&a();const c=[l(1.81),l(2.44)],h=[f(1),f(1),f(1),f(1)];return o!==t.byteLength&&a(),{trees:c,plants:h}}const tl=s=>Jo("art/"+s);async function mh(s){const[e,...t]=await Promise.all([tl("grove.bin"),...["fern_02","shrub_02"].map(o=>s.loadAsync(vt("art/"+o+".png")))]);for(const o of t)o.flipY=!1,o.colorSpace=ft,o.anisotropy=4;return{...uh(e),textures:t}}async function gh(s){const[e,t,o,a,n]=await Promise.all([tl("pali.bin"),...["pali-diff","pali-nor_gl","strata","strata-slope"].map(i=>s.loadAsync(vt("art/"+i+".jpg")))]);for(const i of[t,o,a,n])i.flipY=!1,i.anisotropy=4,i.wrapS=i.wrapT=_e;return t.colorSpace=a.colorSpace=ft,{...ph(e),diffuse:t,normal:o,face:a,relief:n}}const vh=`
  float cliffMask=archipelago*(1.-.68*blend)*smoothstep(.769,.928,bare+.12*slope+.06*cliff);
  vec2 skew=vec2(leaf.g-.5,canopy.b-.52);
  vec2 warp=vec2((folds.b-.5)*.91+(billow-.136)*3.2,.51*(leaf.b-.47)+.47*(field.g-.48));
  float horizontal=p.x*.26+p.z*.125+warp.x;
  vec2 zFace=(vec2(p.x,-p.y+horizontal)+warp*1.43)/vec2(64.,32.);
  vec2 xFace=(vec2(p.z,-p.y-horizontal*.5625)+warp.yx*1.26)/vec2(64.,32.)+vec2(.293,.46);
  vec2 sides=pow(abs(n.zx),vec2(4.));
  sides/=max(.00015,sides.x+sides.y);
  vec3 broken=texture2D(strataColor,zFace).rgb*sides.x+texture2D(strataColor,xFace).rgb*sides.y;
  vec3 cutZ=texture2D(strataSlope,zFace).rgb-vec3(.5);
  vec3 cutX=texture2D(strataSlope,xFace).rgb-vec3(.5);
  float bulge=cutZ.b*sides.x+cutX.b*sides.y;
  vec3 chipped=vec3(cutZ.r,cutZ.g,0.)*sides.x+vec3(0.,cutX.g,-cutX.r)*sides.y;
  float seep=.286*leaf.r+.19*field.g+.356*canopy.g+.38*(scar.b-.6)
    +.27*(1.-slope)-.435*bulge+.071*chipped.y;
  float vines=smoothstep(.433,.649,seep);
  vec3 lichen=mix(vec3(.051,.074,.027),vec3(.101,.147,.039),field.b);
  float detail=dot(broken,vec3(.31,.58,.11));
  vec3 coarse=mix(broken,vec3(detail),.42)*vec3(.808,1.026,.983);
  vec3 shingle=clamp((.467+3.31*l)*(.794+.858*leaf.r)*(.934+.503*bulge),.31,1.72)*coarse;
  vec3 wetrock=mix(shingle,lichen*(.384+2.15*detail+1.29*leaf.r),.79*vines);
  // Oxides collected under runoff give the otherwise uniform grey rock a
  // warm edge where the face is exposed.
  wetrock*=mix(vec3(.723,.899,.897),vec3(1.144,.963,.771),smoothstep(.17,.77,field.g+.56*skew.x));
  n=normalize(n+cliffMask*(chipped*1.582+.19*spur));
  float rugged=archipelago*(1.-blend)*smoothstep(.34,.89,bare+.246*slope-.091);
  stone=mix(stone,wetrock,.932*rugged);
  shade*=1.+rugged*(.73*bulge+.315*chipped.y);
`,F={stone:1,cement:2,steel:3,enamel:4,wire:5,bolt:6,wood:7,plank:8,stripe:9,reflector:10,slate:11,wall:12,tile:13,paint:14,shutter:15,glass:16,awning:17,lamp:18,leaf:19,trim:20,canvas:21,port:22,facade:23,sign:24,pavers:25},r1=new Map;function c1(s){if(s.isColor)return s;let e=r1.get(s);return e||(e=new $e(s),r1.set(s,e)),e}const l1=U(0,1,0),f1=U(0,0,1);class go{pos=[];uv=[];rgb=[];type=[];index=[];shells=[];quad(e,t,o,a,n,i,r=1,f=0,l=0,c=e.distanceTo(t),h=e.distanceTo(o)){const u=this.pos.length/3;this.pos.push(e.x,e.y,e.z,t.x,t.y,t.z,o.x,o.y,o.z,a.x,a.y,a.z),this.uv.push(f,l,f+c,l,f,l+h,f+c,l+h),this.type.push(i,i,i,i);const d=c1(n),p=d.r*r,m=d.g*r,g=d.b*r;this.rgb.push(p,m,g,p,m,g,p,m,g,p,m,g),this.index.push(u,u+1,u+2,u+1,u+3,u+2)}triangle(e,t,o,a,n,i=1){const r=this.pos.length/3;this.pos.push(e.x,e.y,e.z,t.x,t.y,t.z,o.x,o.y,o.z),this.uv.push(0,0,e.distanceTo(t),0,0,e.distanceTo(o)),this.type.push(n,n,n);const f=c1(a),l=f.r*i,c=f.g*i,h=f.b*i;this.rgb.push(l,c,h,l,c,h,l,c,h),this.index.push(r,r+1,r+2)}connect(e,t,o,a,n=1,i=3,r=null){const f=r===null?e[0].distanceTo(t[0]):1;for(let l=0;l<4;l++){const c=l+1&3;this.quad(e[l],t[l],e[c],t[c],o,a,n*(l===0?.67:l===2?1:.934),r??0,0,f)}i&1&&this.quad(e[0],e[1],e[3],e[2],o,a,n*.815),i&2&&this.quad(t[1],t[0],t[2],t[3],o,a,n*.815)}beam(e,t,o,a,n,i,r=1,f=3){const l=t.clone().sub(e),c=l.length();if(c<1e-4)return;l.divideScalar(c);const h=U().crossVectors(l,Math.abs(l.y)>.94?f1:l1).normalize(),u=U().crossVectors(h,l).normalize().multiplyScalar(a*.5);h.multiplyScalar(o*.5);const d=p=>[p.clone().sub(h).sub(u),p.clone().add(h).sub(u),p.clone().add(h).add(u),p.clone().sub(h).add(u)];this.connect(d(e),d(t),n,i,r,f)}box(e,t,o,a,n,i,r,f,l=1){const c=h=>[U(e-a/2,t-n/2,h),U(e+a/2,t-n/2,h),U(e+a/2,t+n/2,h),U(e-a/2,t+n/2,h)];this.connect(c(o+i*.5),c(o-i*.5),r,f,l)}rod(e,t,o,a,n,i=6,r=1,f=o){const l=t.clone().sub(e).normalize(),c=U().crossVectors(l,Math.abs(l.y)>.94?f1:l1).normalize(),h=U().crossVectors(c,l).normalize();let u,d;for(let p=0;p<=i;p++){const m=p*Math.PI*2/i,g=c.clone().multiplyScalar(Math.cos(m)).addScaledVector(h,Math.sin(m)),x=e.clone().addScaledVector(g,o),v=t.clone().addScaledVector(g,f);p&&this.quad(u,d,x,v,a,n,r),u=x,d=v}}fitPosts(e,t,o,a){for(let n=e;n<this.pos.length;n+=3){const i=o-this.pos[n+2];this.pos[n+1]+=i*t.dy+(this.pos[n]-t.x-a)*t.bank,this.pos[n]+=i*t.dx}}round(e,t,o,a,n){this.shells.push({first:e,end:this.pos.length,centre:t,w:o,h:a,d:n})}build(){if(!this.index.length)return;const e=new Ce;e.setAttribute("position",new Se(this.pos,3)),e.setAttribute("uv",new Se(this.uv,2)),e.setAttribute("color",new Se(this.rgb,3)),e.setAttribute("part",new c0(this.type,1)),e.setIndex(this.index),e.computeVertexNormals();const t=e.attributes.normal,o=U();for(const{first:a,end:n,centre:i,w:r,h:f,d:l}of this.shells)for(let c=a;c<n;c+=3)o.set((this.pos[c]-i.x)/(r*r),(this.pos[c+1]-i.y)/(f*f),(this.pos[c+2]-i.z)/(l*l)).normalize(),t.setXYZ(c/3,o.x,o.y,o.z);return e}}const xh=Object.entries(F).map(([s,e])=>"const int MAT_"+s.toUpperCase()+"="+e+";").join(`
`),h1=`
  varying vec2 metre;
  varying vec3 site;
  varying vec3 localSite;
  flat varying int substance;
`,wh=`
  uniform sampler2D mineral,granite,grit,weathering;
  uniform float nowTime,forwardZ,evening,marine;
  uniform vec3 sun;
  float sat(float x){return clamp(x,0.,1.);}
  float pitting(vec2 p){
    return fract(52.982*p.x*fract(.048713*p.y+.01249*p.x)+.137*p.y);
  }
  // The integrated mortar width avoids hard, aliased black lines at speed.
  float joint(float x,float radius,float aa){
    return (1.-smoothstep(radius-aa,radius+aa,abs(x)))*min(1.,radius/aa);
  }
  float laidStone(vec2 p,vec2 footprint,inout float rise){
    vec2 cell=p*vec2(1.36,3.18);
    vec2 w=max(vec2(.004),footprint*vec2(1.36,3.18));
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 tile=floor(cell);
    float variation=pitting(tile+93.);
    vec2 q=fract(cell)-.5;
    float mortar=max(joint(.5-abs(q.x),.016,w.x),joint(.5-abs(q.y),.036,w.y));
    float relief=1.-smoothstep(.277,.87,max(w.x,w.y));
    rise+=relief*(.004*variation-.009*mortar);
    return 1.+relief*(.451*(variation-.5)-.41*mortar);
  }
`,bh=`
  vec2 p=metre;
  vec2 footprint=max(fwidth(p),vec2(.0002));
  float pixelSpan=length(fwidth(site));
  vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
  vec2 global=vec2(site.x+(site.z+forwardZ)*.6875,site.y+(site.z+forwardZ)*.0625);
  vec3 film=texture2D(weathering,global*.015625).rgb;
  float stain=texture2D(granite,vec2(global.x,site.y*.181)*.25).g;
  vec3 sand=texture2D(mineral,p*.62+film.r*.028).rgb;
  float gritL=texture2D(grit,p*.876).r;
  float scuff=texture2D(granite,p*.334).g;
  float wash=sat(.237+film.r*.688+film.b*.45);
  float heightRelief=(scuff-.183)*.0037+(sand.g-.169)*.0025;
  float shininess=.89,metal=0.,reflectance=0.;
  vec3 scatter=vec3(0.);
  if(substance==MAT_STONE||substance==MAT_CEMENT||substance==MAT_SLATE){
    float skin=.713+scuff*1.12+.767*sand.g+.273*gritL;
    float bloom=smoothstep(.13,.697,2.17*stain+.47*film.g);
    skin*=.742+.259*bloom+.16*(wash-.74);
    if(substance==MAT_STONE){
      skin*=laidStone(p,footprint,heightRelief);
      skin*=.637+1.711*scuff;
    }
    if(substance==MAT_SLATE){
      float seam=joint(.5-abs(fract(p.x*1.11)-.5),.016,footprint.x);
      skin*=.954+.112*pitting(vec2(floor(1.11*p.x)+364.,1.))-.612*seam;
      heightRelief-=.007*seam;
    }
    vec3 coat=diffuseColor.rgb*skin;
    diffuseColor.rgb=mix(coat,coat*vec3(.626,.662,.493),.64*(1.-bloom)*film.g);
  }else if(substance>=MAT_STEEL&&substance<=MAT_BOLT){
    bool coat=substance==MAT_ENAMEL||substance==MAT_BOLT;
    float scrape=smoothstep(.412,.642,film.r*.37+gritL*.664+stain*.741+sand.g*.884);
    float rough=1.-smoothstep(.111,.267,scuff+.079*film.g);
    float oxide=rough*scrape*(coat?.732:.924);
    float salt=texture2D(granite,vec2(p.x*.631,p.y*.079)).g;
    float paintWash=.397+1.084*scuff+.943*sand.g+.282*film.r+.78*salt;
    vec3 base=diffuseColor.rgb*clamp(paintWash,.413,1.471);
    heightRelief+=.004*salt+.002*scuff;
    float fade=smoothstep(46.,161.,length(vViewPosition));
    if(substance==MAT_WIRE){
      float thread=sin(p.x*392.)*(1.-smoothstep(.002,.011,footprint.x));
      base*=1.+.145*thread;
    }
    if(substance==MAT_BOLT){
      vec2 q=vec2(fract(max(p.x,p.y)*5.4)-.5,(min(p.x,p.y)-.042)*5.4);
      float hole=length(q);
      float detail=1.-smoothstep(.013,.076,max(footprint.x,footprint.y));
      float shank=(1.-smoothstep(.063,.094,hole))*detail;
      base*=1.-.638*(1.-smoothstep(.091,.117,hole))*detail+.783*shank;
      heightRelief+=shank*.012;
    }
    diffuseColor.rgb=mix(base,vec3(.103,.046,.023),oxide);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.103,.097,.089),.157*fade);
    shininess=(coat?.526:.478)+.193*rough-.086*marine;
    metal=coat?.138:.369;
    reflectance=(coat?.214:.487)*(1.-.73*oxide);
  }else if(substance==MAT_WOOD||substance==MAT_PLANK){
    bool deck=substance==MAT_PLANK;
    float board=deck?floor(p.y):0.;
    vec2 timber=deck?vec2(p.x,fract(p.y)*.252+board*.064):p;
    float seep=texture2D(weathering,timber*vec2(.181,.474)).r;
    float check=texture2D(granite,timber*vec2(.427,3.261)+.237*seep).g;
    float split=(1.-smoothstep(.061,.119,check))*.682;
    float ring=smoothstep(.317,.721,seep);
    float sanded=smoothstep(.285,.794,.437*film.g+.332*seep+.42*ring);
    vec2 oblong=vec2(timber.x*.191,timber.y*2.092);
    float knot=texture2D(weathering,oblong*.301).g;
    float grain=texture2D(granite,oblong*.942+vec2(0.,.317*knot)).g;
    float pulp=texture2D(mineral,vec2(.417,7.736)*timber+grain*.2).r;
    float flow=timber.y*598.+grain*22.+knot*68.;
    float fibre=cos(flow)*(1.-smoothstep(.72,2.,abs(dFdy(flow))+abs(dFdx(flow))));
    float patina=smoothstep(.124,.746,.583*film.r+.646*grain+.377*sand.g);
    vec3 timberBase=diffuseColor.rgb*(.283+1.361*grain+.91*pulp+.475*knot+.148*fibre+.573*check+.189*seep);
    timberBase*=1.-split;
    vec3 silver=vec3(.217,.2,.166)*(.61+1.53*scuff+.78*sand.r);
    timberBase=mix(timberBase,silver,sat(patina*.429+sanded*.31)*(deck?.927:.719));
    if(deck){
      float end=abs(fract(p.y)-.5);
      float bevel=smoothstep(.425,.496,end)*(1.-smoothstep(.11,.79,footprint.y));
      float across=abs(p.x);
      float travelled=1.-smoothstep(.08,.721,abs(across-.417));
      timberBase*=.784+.277*travelled-.437*bevel;
      // Countersunk pairs at the outer stringers. They follow each plank
      // and disappear into its mip-filtered grain when subpixel.
      vec2 bolt=vec2((across-1.125),(.25-abs(.5-fract(p.y)))*.251);
      float vis=1.-smoothstep(.015,.042,pixelSpan);
      float socket=vis*(1.-smoothstep(.014,.021,length(bolt)));
      float cap=vis*(1.-smoothstep(.01,.014,length(bolt)));
      timberBase=mix(timberBase,vec3(.017,.015,.015),socket);
      timberBase+=cap*vec3(.121,.126,.113);
      heightRelief-=.005*bevel+.003*socket;
    }
    diffuseColor.rgb=timberBase;
    heightRelief+=.006*grain+.00075*fibre+.003*pulp-.005*split;
    shininess=.734-.168*marine;
    reflectance=.057+.153*marine;
  }else if(substance==MAT_PAVERS){
    float stones=laidStone(p*vec2(1.57,1.24),footprint,heightRelief);
    float contact=exp(-dot(p-vec2(0.,1.041),(p-vec2(0.,1.041))*vec2(1.189,11.311)));
    float runoff=smoothstep(.013,.596,p.y);
    diffuseColor.rgb*=stones*(1.-contact*.621)*(.792+.209*runoff)*(.626+.736*scuff+.381*film.r);
  }else if(substance==MAT_STRIPE){
    float flange=1.-smoothstep(.014,.077,abs(abs(p.y-.5)-.281));
    float bolt=length(vec2(fract(p.x*5.2)-.5,abs(p.y-.5)-.281));
    float recess=(1.-smoothstep(.053,.104,bolt))*(1.-smoothstep(.018,.052,pixelSpan));
    diffuseColor.rgb*=.224+flange*.872+.912*scuff+.356*sand.g-.311*recess;
    shininess=.511;
    metal=.18;
    heightRelief+=.004*flange-.003*recess;
  }else if(substance==MAT_REFLECTOR){
    vec3 eye=normalize(vViewPosition);
    scatter=diffuseColor.rgb*(.044+.196*pow(abs(dot(normalize(vNormal),eye)),5.));
    shininess=.27;
  }
`,yh=`
  // Gradient of a height in metres on the projected surface. Clamp
  // silhouettes and distant subpixel features before they can sparkle.
  vec3 ex=dFdx(-vViewPosition),ey=dFdy(-vViewPosition);
  vec3 tx=cross(ey,normal),ty=cross(normal,ex);
  float det=dot(ex,tx);
  vec3 slope=(tx*dFdx(heightRelief)+ty*dFdy(heightRelief))*sign(det)/max(abs(det),.0000001);
  normal=normalize(normal-slope*(1.-smoothstep(.018,.157,pixelSpan))*.773/max(1.,3.5*length(slope)));
  roughnessFactor=clamp(shininess,.128,1.);
  metalnessFactor=metal;
`,kh=`
  reflectedLight.directDiffuse*=cloudShade(site,nowTime,forwardZ);
  if(reflectance>.001){
    vec3 incoming=normalize(vViewPosition);
    vec3 ray=inverseTransformDirection(reflect(-incoming,normal),viewMatrix);
    float grazing=pow(sat(1.-dot(normal,incoming)),4.);
    vec3 skyShine=mix(vec3(.17,.298,.433),vec3(.535,.349,.249),evening);
    vec3 surface=mix(vec3(.028,.037,.035),skyShine,smoothstep(-.24,.57,ray.y));
    reflectedLight.indirectSpecular+=surface*reflectance*(.153+.849*grazing);
  }
  totalEmissiveRadiance+=scatter;
`;function ol(s,e,t){const o=new ue({vertexColors:!0,roughness:.84,side:he});return o.customProgramCacheKey=()=>t?"village-weather-1":"bridge-weather-1",o.onBeforeCompile=a=>{Object.assign(a.uniforms,{mineral:{value:s.sand},granite:{value:s.rock},grit:{value:s.pavement},weathering:{value:s.groves},nowTime:e.now,forwardZ:e.zTravel,evening:e.evening,marine:e.marine,sun:e.sun},t?.uniforms),a.vertexShader=h1+`attribute float part;
`+(t?.vertex??"")+a.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        substance=int(part+.5);
        metre=uv;
        localSite=position;
        site=(modelMatrix*${t?"instanceMatrix*":""}vec4(position,1.)).xyz;
        ${t?.placement??""}
      `),a.fragmentShader=h1+xh+`
`+os+wh+(t?.functions??"")+a.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+bh+(t?.paint??"")).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+yh).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+kh).replace("#include <fog_fragment>",`
        #ifdef USE_FOG
          float vDist=length(vViewPosition)*(.000384+.139*fogDensity);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(.354,.572,.684),.84*(1.-exp(-vDist*vDist)));
        #endif
      `)},o}const co=[-1,1],Je=3356725,kt=9476251,zh=9463884,Ui=14931378,d1=11107410;function Sh(){if(typeof document>"u")return null;const s=document.createElement("canvas");s.width=768,s.height=1536;const e=s.getContext("2d");["PORTO","LAGOA","FAROL","VILA","COSTA","PRAIA","CAFÉ","MARÉ"].forEach((a,n)=>{const i=n*192,r=n<6?"#f2eee3":"#e6d39e";e.fillStyle=n<6?"#295c75":n===6?"#345449":"#834138",e.fillRect(0,i,768,192),e.strokeStyle=r,e.lineWidth=n<6?8:5,e.strokeRect(16,i+15,736,162),e.font=n<6?"bold 119px sans-serif":"bold 124px serif",e.fillStyle=r,e.textAlign="center",e.textBaseline="middle",e.fillText(a,n<6?331:384,i+104,490),n<6&&(e.beginPath(),e.lineWidth=19,e.moveTo(646,i+148),e.lineTo(646,i+51),e.moveTo(602,i+89),e.lineTo(646,i+45),e.lineTo(690,i+89),e.stroke())});const o=new qt(s);return o.colorSpace=ft,o.anisotropy=4,o}function sl(s,e,t,o,a,n){s.quad(e,t,o,a,16777215,F.sign,1,.003,1-(n+1)/8+.001,.994,.123)}function Mh(s,e,t,o){s.box(e,2.866,t+.588,.065,.081,1.227,Je,F.steel),s.beam(U(e,2.866+.168,t),U(e,2.866+.012,t+.691),.042,.042,Je,F.steel),s.box(e,2.524,t+.638,.092,.401,1.134,Je,F.enamel);for(const i of co){s.box(e,2.866-.087,t+.645+i*.381,.023,.162,.026,Je,F.steel);const r=(f,l)=>U(e+i*.049,2.524+l*.174,t+.638-f*i*.537);sl(s,r(-1,-1),r(1,-1),r(-1,1),r(1,1),o)}}function Ch(s){const e=new go,t=.736,o=2.093;e.rod(U(0,-.476,0),U(0,2.27,0),.052,kt,F.steel,8),e.box(0,.079,0,.216,.168,.214,Je,F.steel),e.box(0,o,.016,2*t+.057,.492,.088,Je,F.steel);const a=(n,i)=>U(n*t,o+i*.216,.064);sl(e,a(-1,-1),a(1,-1),a(-1,1),a(1,1),s);for(const n of co)e.box(0,o+n*.146,-.056,1.329,.032,.083,kt,F.steel);return e.build()}function Dh(){const s=new go;for(const e of co){for(const t of co)s.beam(U(e*.793,.015,t*.249),U(e*.758,.432,t*.196),.062,.079,Je,F.steel);s.beam(U(e*.758,.417,-.194),U(e*.759,.948,-.371),.042,.077,Je,F.steel),s.box(e*.757,.417,0,.077,.069,.547,Je,F.steel)}for(let e=0;e<5;e++)s.box(0,.47,-.208+e*.105,2.047,.047,.092,d1,F.wood,.893+.171*ae(e+21));for(let e=0;e<3;e++)s.box(0,.617+e*.117,-.226-e*.039,2.046,.108,.052,d1,F.wood);return s.build()}function Th(){const s=new go;for(const[e,t,o,a]of[[-.362,.249,.121,.121],[.249,.868,.094,.066],[.868,3.94,.061,.044],[3.94,4.146,.072,.161],[4.146,4.584,.172,.214],[4.584,4.839,.308,.044],[4.839,4.981,.047,.014]])s.rod(U(0,e,0),U(0,t,0),o,e===4.146?16110747:Je,e===4.146?F.lamp:F.steel,8,1,a);for(const e of[.23,.826,.91,3.911,4.13,4.58])s.rod(U(0,e-.024,0),U(0,e+.024,0),e>4?.21:e<.3?.127:.089,zh,F.steel,8);for(let e=0;e<8;e++){const t=e*_/4;s.rod(U(.172*E(t),4.132,.172*S(t)),U(.216*E(t),4.586,.216*S(t)),.016,Je,F.steel,4)}return s.build()}function u1(s){const e=new go,t=s?9978423:9874590,o=2237479,a=(i,r,f,l,c,h=16)=>{const u=(d,p)=>i.clone().add(U(r*E(K*d/h),r*S(K*d/h),p*f*.5));for(let d=0;d<h;d++){e.quad(u(d,-1),u(d+1,-1),u(d,1),u(d+1,1),l,c);for(const p of co)e.triangle(i.clone().add(U(0,0,p*f*.5)),u(d,p),u(d+1,p),l,c)}},n=(i,r,f,l,c,h,u,d)=>{const p=e.pos.length,m=(g,x)=>{const v=x*_/6,w=g*K/12;return U(i+E(w)*S(v)*l,r+E(v)*c,f+S(w)*S(v)*h)};for(let g=0;g<6;g++)for(let x=0;x<12;x++)g===0?e.triangle(m(x,0),m(x,1),m(x+1,1),u,d):g===5?e.triangle(m(x,6),m(x,5),m(x+1,5),u,d):e.quad(m(x,g),m(x+1,g),m(x,g+1),m(x+1,g+1),u,d);e.round(p,U(i,r,f),l,c,h)};for(const i of co){const r=U(i*.601,.232,0),f=[[.153,-.049],[.201,-.059],[.225,-.037],[.232,0],[.225,.037],[.201,.059],[.153,.049]],l=(c,[h,u])=>r.clone().add(U(h*E(K*c/24),h*S(K*c/24),u));for(let c=0;c<24;c++)for(let h=0;h<f.length-1;h++)e.quad(l(c,f[h]),l(c+1,f[h]),l(c,f[h+1]),l(c+1,f[h+1]),o,F.paint);a(r,.159,.138,kt,F.steel),a(r,.114,.148,Je,F.steel),a(r,.084,.171,kt,F.steel,10),a(r,.026,.204,Je,F.steel,7)}n(-.431,.512,0,.431,.263,.253,t,F.enamel),n(-.436,.716,0,.407,.047,.231,kt,F.steel),n(-.42,.757,0,.427,.097,.229,3681577,F.paint),n(.611,.436,0,.248,.087,.094,t,F.enamel),n(.414,.629,0,.117,.296,.231,t,F.enamel),n(.432,.964,0,.151,.098,.124,t,F.enamel),n(.533,.964,0,.092,.091,.097,kt,F.steel),n(.559,.964,0,.084,.083,.089,Ui,F.reflector),e.box(.538,.628,0,.038,.307,.038,kt,F.steel);for(let i=0;i<3;i++)e.box(.567,.609-i*.036,0,.026,.021,.095,Je,F.steel);n(-.831,.587,0,.053,.048,.092,11939874,F.reflector),e.box(.009,.243,0,.781,.079,.332,t,F.enamel),e.box(.009,.293,0,.786,.034,.346,o,F.paint),e.box(-.823,.483,0,.024,.111,.21,Ui,F.enamel),e.rod(U(.392,.993,-.383),U(.392,.993,.383),.021,kt,F.steel);for(const i of co)e.rod(U(.601,.231,.078*i),U(.391,.961,.078*i),.029,kt,F.steel),e.rod(U(.391,.991,.231*i),U(.471,1.18,.303*i),.008,kt,F.steel,4),a(U(.472,1.187,.307*i),.052,.029,Je,F.steel,10),a(U(.472,1.187,.307*i),.041,.037,kt,F.steel,10),e.rod(U(-.789,.615,.185*i),U(-.252,.597,.209*i),.011,kt,F.steel,6),e.rod(U(.393,.992,.229*i),U(.393,.992,.393*i),.031,o,F.paint,6),e.rod(U(-.861,.296,.154*i),U(-.312,.293,.162*i),.051,kt,F.steel,7);return e.rod(U(-.123,.236,0),U(-.254,.022,.217),.019,Je,F.steel,5),e.build()}function Ah(s,e){s("bench",Dh(),e,!0,461),s("scooter",u1(!0),e,!0,416),s("scooterBlue",u1(!1),e,!0,416),s("lantern",Th(),e,!0,461);for(let t=0;t<6;t++)s("enamel"+t,Ch(t),e,!0,461)}const p1=["bench","scooter","lamp","bench","scooterBlue","lamp","bench","lamp"];function al(s){return Math.round((s-1289)/1471)}function Vn(s,e){const t=al(s.s),o=s.s-(1289+1471*t),a=Math.round((o+e*13)/42),n=o+13*e-42*a,i=e===1&&a===-2?"sign":p1[oe(a+(e>0?0:3)+t*3,p1.length)];return{d:n,id:t,use:i}}function xn(s,e){const{d:t,use:o}=Vn(s,e);return .964+(o==="lamp"?.17:.94)*D(6.98,2.63,J(t))}function Rh(s,e,t){for(const o of co){const{d:a,id:n,use:i}=Vn(s,o);if(a!==0||s.town<.493)continue;const r=o*(s.width+(i==="lamp"?.619:1.131)),f=s.x+r,l=s.y+o*s.bank*s.width+.093,c=s.yaw-o*_/2;if(i==="lamp")t("lantern",f,l,-e,1,1,1,s.yaw);else if(i==="sign"){const h=1.182*Math.hypot(s.dx,1);t("enamel"+oe(n,6),s.x+s.width+h,l,-e,1,1,1,s.yaw)}else{const h=Math.atan(s.dy/Math.hypot(1,s.dx)),u=i==="bench"?1.084:.987;t(i,f,l,-e,u,u,u,c,1,o<0?h:-h)}}}function Fh(s,e){const t=a=>a&&a.town>.461&&!a.span,o=(a,n,i,r=0)=>U(a.x-a.width-G(1.148,xn(a,-1)+.184)+r,a.y-a.bank*a.width+i,-n);for(let a=0;a+1<e.length;a++){const n=e[a];if(!t(n)||oe(n.s,24))continue;const i=(l,c=0)=>o(n,a,l,c);s.rod(i(-1.32),i(6.891),.107,7494213,F.wood,7,1,.072),s.beam(i(6.271,-.528),i(6.271,.529),.091,.103,Je,F.steel);for(const l of[-.429,.419])s.rod(i(6.328,l),i(6.478,l),.063,Ui,F.trim,6);const r=i(2.898);s.box(r.x,r.y,r.z+.173,.291,.442,.221,7764336,F.steel);const f=e[a+24];if(t(f))for(const[l,c]of[[6.436,-.429],[6.436,.419],[5.845,.061]]){const h=i(l,c),u=o(f,a+24,l,c),d=m=>{const g=h.clone().lerp(u,m);return g.y-=4*m*(1-m)*(l>6?.439:.58),g};let p=!0;for(let m=1;m<24;m++)d(m/24).y<e[a+m].y+4.71&&(p=!1);if(p)for(let m=0;m<6;m++)s.rod(d(m/6),d((m+1)/6),l>6?.012:.021,Je,F.wire,4)}}}const zs=new WeakMap;function Ph(s,e,t,o,a,n,i,r,f){const l=t+n*(e.x*E(r)+e.z*S(r)),c=o+i*e.y,h=-a+n*(e.z*E(r)-e.x*S(r)),u=g=>{const x=l+g*S(r),v=h+g*E(r),w=Math.floor(-v),b=-v-w,y=s[w],k=s[w+1];if(!y||!k||Math.min(y.town,k.town)<.49||y.span||k.span)return;const z=T=>T.x+f*(T.width+xn(T,f)),M=T=>T.y+f*T.bank*T.width+.11;return{gap:f*(x-(z(y)*(1-b)+z(k)*b)),foot:U(x,M(y)*(1-b)+M(k)*b,v),at:y,t:g}};let d=u(0);if(!d||d.gap<1.018)return;for(let g=.12;g<7.4&&d?.gap>.141;g+=.12)d=u(g);if(!d||d.gap>.15||d.t<.811||J(Vn(d.at,f).d)<3)return;const p=G(1,Math.round(J(c-d.foot.y)/.17));if(d.t/p<.219||d.t/p>4.93)return;const m={from:U(l,c,h),to:d.foot,side:f,n:p,station:s[0].s-d.foot.z};zs.has(s)||zs.set(s,[]),zs.get(s).push(m)}function Uh(s,e){const t=zs.get(s);t?.length&&(e.onSteps=(o,a,n=0)=>{for(const{from:i,to:r}of t){const f=r.x-i.x,l=r.z-i.z,c=V(((o-i.x)*f+(a-i.z)*l)/(f*f+l*l)),h=o-i.x-c*f,u=a-i.z-c*l;if(h*h+u*u<(.748+Math.min(2.16,n))**2)return!0}return!1})}function Eh(s,e,t){return zs.get(s)?.some(o=>o.side===t&&J(e+.5-o.station)<1.214)}function Vh(s,e){for(const{from:t,to:o,n:a}of zs.get(e)??[]){const n=o.clone().sub(t);n.y=0,n.normalize();const i=U(n.z,0,-n.x),r=(c,h,u)=>{const d=t.clone().lerp(o,c).addScaledVector(i,h);return d.y=u,d},f=12629669;for(let c=0;c<a;c++){const h=c/a,u=(c+1)/a,d=t.y+(o.y-t.y)*(c+1)/a,p=m=>[r(m,-.696,d-.368),r(m,.696,d-.368),r(m,.696,d),r(m,-.696,d)];s.connect(p(h),p(u),f,F.slate,.916+.131*ae(39+c))}const l=a>=4;for(const c of co){const h=c*.764;if(s.beam(r(0,h,t.y-.105),r(1,h,o.y-.105),.192,.512,11707535,F.stone),!!l){s.beam(r(0,h,t.y+.866),r(1,h,o.y+.866),.046,.047,Je,F.steel);for(const u of[.023,.5,.977]){const d=t.y+(o.y-t.y)*u;s.beam(r(u,h,d+.123),r(u,h,d+.875),.046,.047,Je,F.steel)}}}}}const ht=[-1,1],Lh=3489858,Xt=12105129,aa=4738638,Bh=[10634546,6910851,13026747,4351593,6976876],dr=new WeakMap;function Nh(s,e){const{centre:t,half:o,narrow:a,suspension:n}=s,i=Math.round((t-(a?1733:845))/(a?1772:2420)),r=a?-1:n?[0,4,2,3,4][oe(i,5)]:1,f=["suspension","causeway","stays","bow","truss"][r]||"timber",l=Array.from({length:2*o+1},(k,z)=>e.sample(t-o+z)),c=k=>l[k-t+o],h={kind:f,at:c,index:i,paint:Bh[r],start:t-o,end:t+o};if(dr.set(s,h),a||r===1||r===4)return h;function u(k,z){let M=0;for(let C=k;C<=z;C++){const T=c(C),A=B(c(k).x,c(z).x,(C-k)/(z-k));M=G(M,T.width+J(T.x-A))}return M}let d=1/0;for(let k=s.tower+2;k>=15;k-=3)for(let z=-18;z<=18;z+=3){const M=t+z-k,C=t+z+k,T=t+z,A=r===2?T:M,P=r===2?T:C,R=r===2?k+7:Math.round(k*(r===0?.986:.72)),N=A-R,j=P+R;if(N<t-o+1||j>=t+o)continue;let I=r===2?0:u(M,C);r!==3&&(I=G(I,u(N,A),u(P,j)));for(const q of r===0?[M,C,N,j]:[A,P]){const Q=c(q);I=G(I,Q.width+.061+1.34*J(Q.dx))}const O=I+J(z)*.033-k*(r===0?.21:.131);I>6.01||d<O||(d=O,Object.assign(h,{l:A,r:P,a:N,b:j,wing:I+1.069}))}if(!Number.isFinite(d))return h.kind="truss",h;const{a:p,b:m,l:g,r:x,wing:v}=h,w=r===2?23.64:r===3?13.754:11.161+.057*(x-g),b=k=>c(k).y+w;if(h.high=w,r===2){h.fan=[];for(const k of ht)for(const z of ht)for(let M=9;M<=g-p;M+=4){const C=g+z*M,T=c(C),A=w-6.91+M*.165;let P=T.width+.694;for(let R=1;R<M;R++){const N=R/M,j=c(g+z*R),I=B(c(g).x+k*v,T.x,N);P=G(P,(j.width+.41-k*(I-j.x))/N)}P<T.width+2.25&&h.fan.push({station:C,side:k,foot:P,y:A})}return h}if(r===3)return h.arc=k=>{const z=(k-g)/(x-g);return B(c(g).y,c(x).y,z)+.926+4*z*(1-z)*w},h;let y=Z(w-3.82,(x-g)*.162);for(let k=g+1;k<x;k++){const z=(k-g)/(x-g);y=Z(y,(B(b(g),b(x),z)-c(k).y-2.417)/(4*z*(1-z)))}return h.arc=k=>{if(k<g)return B(c(p).y+1.021,b(g),(k-p)/(g-p));if(k>x)return B(b(x),c(m).y+1.021,(k-x)/(m-x));const z=(k-g)/(x-g);return B(b(g),b(x),z)-4*z*(1-z)*y},h}function jh(s,e,t,o){const{wing:a,high:n,kind:i,paint:r}=t,f=i==="stays",l=f?15788761:r,c=e.x,h=e.y,u=(x,v,w=0)=>U(c+x,h+v,o+w),d=(x,v,w,b,y,k,z,M,C=1)=>s.box(c+x,h+v,o+w,b,y,k,z,M,C),p=G(24,.39*h)+6;d(0,-1.88,0,2*a+2.01,1.44,2.53,Xt,F.cement),d(0,-1.204,0,2*a+2.18,.193,2.719,9012601,F.cement);for(const x of ht){const v=a*x;d(v,-p*.5-1.4,0,1.853,p,2.22,Xt,F.cement);const w=e.bridge*G(21,.36*e.y);d(v,-w-.92,0,2.81,5.38,3.139,9604741,F.stone),d(v,.074,0,1.77,2.774,2.037,Xt,F.cement),d(v,1.416,0,1.93,.224,2.164,13946301,F.slate),d(v,1.611,0,1.578,.192,1.879,aa,F.steel),d(v,n*.5+1.18,0,1.069,n-.43,1.226,l,f?F.cement:F.enamel);for(const b of ht){for(const y of ht)d(v+y*.519,n*.5+1.259,b*.637,.097,n-.67,.093,l,F.bolt,1.17);d(v+.563*b,n*.5+1.27,0,.071,n-.65,.286,l,F.enamel,.83);for(const y of[1.843,4.86,8.97,n-3.42,n-.761])d(v,y,b*.626,1.056,.114,.083,l,F.bolt,.81)}if(d(v,n+.772,0,1.332,1.62,1.553,l,F.enamel),d(v,n+1.612,0,1.51,.157,1.754,aa,F.steel),d(v,n+1.806,0,.261,.296,.257,14378808,F.reflector),d(v,n+1.917,0,.316,.072,.309,Lh,F.steel),!f){d(v,n+.147,0,.783,.617,2.317,6176053,F.steel),d(v,2.557,.706,.421,1.379,.065,3421746,F.enamel);for(let b=0;b<3;b++){const y=2.077+b*.442;d(v,y,.747,.354,.192,.027,15320681,F.reflector)}for(const b of[1.954,3.097])for(const y of[-.152,.152])d(v+y,b,.771,.039,.039,.022,9342333,F.steel)}s.beam(u(v,-5.89),u(.21*v,-2.11),.983,.868,Xt,F.cement)}const m=n+.33,g=n-(f?6.91:4.17);for(const x of[g,m]){d(0,x,0,a*2,.628,.721,l,F.enamel,.864);for(const v of ht)d(0,x+v*.348,0,a*2,.108,.939,l,F.bolt)}for(const x of ht){const v=x*(a-.538),w=f?3.17:2.43;s.beam(u(v,g-w),u(v*.571,g-.21),.545,.343,l,F.enamel),s.beam(u(v,m-.317),u(0,g+.29),.234,.215,l,F.enamel),s.beam(u(v,g+.317),u(0,m-.29),.224,.214,l,F.enamel),d(v*.489,m-.032,0,.209,1.104,1.035,l,F.enamel);for(let b=0;b<3;b++)d(v*.489,m-.278+b*.263,.554,.082,.082,.069,7826014,F.steel)}d(0,.5*(m+g),0,.241,m-g,.284,l,F.enamel);for(let x=-2;x<=2;x++){const v=x*(a-.925)*.45;d(v,g-.077,.412,.124,.563,.102,l,F.bolt)}if(!f){const x=e.s===t.l?-1:1;for(const v of ht)d(x*(a+.772),n*.5+.942,v*.231,.073,n+.294,.051,6702647,F.steel);for(let v=2;v<n+1;v+=.361)d(x*(a+.772),v,0,.055,.036,.519,10720381,F.steel);for(let v=2.6;v<n+.71;v+=2.8)d(x*(a+.612),v,0,.361,.089,.571,6969416,F.steel)}}function Ih(s,e,t,o){const{at:a,a:n,b:i,l:r,r:f,wing:l,paint:c,arc:h}=o,u=e.s,d=t-u,p=e.x,m=e.y;(u===r||u===f)&&jh(s,e,o,d);const g=(v,w)=>{const b=(e.width+.171)*Math.sign(v);s.beam(U(p+b,m+e.bank*b-.644,d),U(p+v,m-.644,d),.424,.487,w,F.enamel),s.beam(U(p+b,m+e.bank*b-1.17,d),U(p+v,m-.65,d),.225,.195,w,F.enamel)};if(o.kind==="stays"){if(u!==r)return;for(const{station:v,side:w,foot:b,y}of o.fan){const k=a(v),z=w*b,M=U(k.x+z,k.y+.431+k.bank*w*k.width,t-v),C=U(p+w*l,m+y,d);s.rod(M,C,.071,13881537,F.wire,6),s.rod(M,M.clone().lerp(C,.057),.116,9408909,F.steel),s.beam(M.clone().sub(U(0,1.163,0)),M,.443,.52,aa,F.steel),s.beam(U(k.x+w*k.width,M.y-1.112,M.z),U(M.x,M.y-1.112,M.z),.48,.49,c,F.enamel)}return}if(u<n||u>i)return;const x=(v,w)=>{const b=v<r?n:v>f?f:r,y=v<r?r:v>f?i:f;return U(B(a(b).x,a(y).x,(v-b)/(y-b))+l*w,h(v),t-v)};for(const v of ht){const w=x(u,v),b=w.x-p;if(u<i&&s.rod(w,x(u+1,v),.126,c,F.wire,9),u===n||u===i){g(b,c),s.box(p+b,m+.075,d,1.3,2.9,2.115,Xt,F.cement),s.box(p+b,m+1.566,d,1.372,.173,2.184,10787728,F.slate),s.box(p+b,m+1.804,d,.72,.414,1.41,c,F.enamel);continue}if(u===r||u===f||oe(u-r,4))continue;const y=v*(e.width+.712),k=U(p+y,m+e.bank*v*e.width+.537,d);if(w.y<k.y+.32)continue;const z=x(u+1,v).sub(x(u-1,v)).normalize().multiplyScalar(.166);s.rod(w.clone().sub(z),w.clone().add(z),.177,7033155,F.steel,8);for(const M of ht){const C=U(0,0,M*.06);s.rod(k.clone().add(C),w.clone().add(C),.0225,7368548,F.wire,4)}s.rod(k,k.clone().lerp(w,Z(.68,.642/(w.y-k.y))),.062,aa,F.steel),g(y,c),s.box(p+y,m+e.bank*v*e.width-.04,d,.21,1.116,.273,c,F.enamel),s.box(k.x,k.y,k.z,.291,.227,.334,aa,F.steel)}}function Qh(s,e,t,o){const{l:a,r:n,wing:i,paint:r,arc:f,at:l}=o,c=e.s;if(c<a||c>n)return;const h=(u,d)=>U(B(l(a).x,l(n).x,(u-a)/(n-a))+i*d,f(u),t-u);for(const u of ht){const d=h(c,u);if(c<n){const g=h(c+1,u);s.beam(d,g,.741,.83,r,F.enamel,1,0);for(const x of ht){const v=U(0,x*.426,0);s.beam(d.clone().add(v),g.clone().add(v),.897,.086,8950412,F.bolt,1,0)}}if(c===a||c===n){s.box(d.x,d.y-1.076,d.z,1.682,3.24,2.47,Xt,F.cement),s.box(e.x,e.y-1.648,d.z,i*2+1.22,.832,2.438,Xt,F.cement);continue}if((c-a)%4)continue;const p=U(e.x+u*(e.width+.541),e.y-.42,t-c);s.beam(p,d,.102,.132,12895416,F.steel);const m=s.pos.length;s.box(p.x,p.y+.241,p.z,.425,1.34,.587,r,F.enamel),s.fitPosts(m,e,p.z,p.x-e.x),c-a>=10&&n-c>=10&&(u===1&&s.beam(d,h(c,-u),.461,.393,r,F.enamel),n-c>14&&s.beam(d,h(c+4,-u),.171,.163,r,F.enamel))}}function Oh(s,e,t,o){const{at:a,paint:n}=o,i=e.s,r=o.start+15,f=o.end-15;if(i<r||i+6>f||(i-r)%6)return;const l=(c,h,u)=>{const d=a(c);return U(d.x+h*(d.width+1.3),d.y+u,t-c)};for(const c of ht){const h=l(i,c,7.76);s.beam(h,l(i+6,c,7.76),.412,.422,n,F.enamel);for(const d of[i,...i+12>f?[i+6]:[]])s.beam(l(d,c,-.833),l(d,c,7.98),.421,.317,n,F.enamel),s.beam(l(d,c,-.913),l(d,c*.63,-.913),.517,.515,n,F.enamel),c>0&&s.beam(l(d,c,7.71),l(d,-c,7.71),.326,.383,n,F.enamel);const u=(i-r)%12===0;s.beam(l(i,c,u?.372:7.65),l(i+6,c,u?7.65:.372),.198,.186,n,F.enamel),s.beam(h,l(i+6,-c,7.76),.13,.104,n,F.enamel)}}function Gh(s,e,t){const o=dr.get(e.span);o&&((o.kind==="suspension"||o.kind==="stays")&&Ih(s,e,t,o),o.kind==="bow"&&Qh(s,e,t,o),o.kind==="truss"&&Oh(s,e,t,o))}function Wh(s,e,t,o,a){const n=dr.get(e.span);if(!n)return;const i=e.s,r=n.kind;if((r==="suspension"||r==="bow"||r==="stays")&&(r==="stays"&&i>=n.a&&i<=n.b||r==="suspension"&&i>=n.l-4&&i<=n.r+4||r==="bow"&&i>n.l&&i<n.r))return;const l=o?9:r==="causeway"?21:18,c=r==="bow"&&(i===n.l||i===n.r);if(!c&&(oe(i-n.start,l)||e.softness>.931)||r==="bow"&&!c&&Z(J(i-n.l),J(i-n.r))<8)return;const h=o?29:G(e.y*.398,23.1)+5.38;if(o){for(const d of ht){const p=d*(e.width-.367),m=a(e,p*1.34,-h);s.beam(m,a(e,p,-.53),.452,.421,6837569,F.wood),s.beam(a(e,-p,-7.23),a(e,p,-.77),.211,.235,8021074,F.wood),s.beam(a(e,p,-6.07),a(e,-p,-12.04),.188,.19,7364691,F.wood)}s.box(e.x,e.y-.826,t,2*e.width+.97,.441,.428,8216644,F.wood);return}const u=c?2*n.wing+.946:2*e.width+.157;s.box(e.x,e.y-1.872,t,u,.897,1.91,Xt,F.cement),s.box(e.x,e.y-1.397,t,u+.21,.193,2.01,10657684,F.slate);for(const d of ht){const p=d*(c?n.wing:.96);s.box(e.x+p,e.y-h*.5-1.66,t,1.246,h,1.543,Xt,F.cement,.922);const m=U(e.x+p,e.y-5.013,t);s.beam(m,U(e.x+.462*u*d,e.y-2.16,t),1.432,.913,Xt,F.cement);const g=e.y-G(3.86,e.bridge*G(21,.36*e.y))-.122;s.box(e.x+p,g-.71,t,1.812,4.756,2.67,9012088,F.stone),s.box(e.x+p,g+1.338,t,1.876,.489,2.734,9078653,F.cement),s.box(e.x+p,e.y-2.89,t,1.291,1.082,1.67,13026235,F.cement)}}const Yh=(s,e)=>ol(s,e),m1=new WeakMap;function qh(s,e,t){let o=null,a=1/0;for(const n of t?[36,24]:[108,76]){for(let i=0;i<=372;i+=12)for(const r of i?[1,-1]:[1]){const f=e+i*r;let l=0,c=0,h=0,u,d=!0,p=0;for(let v=-n;v<=n;v+=4){const w=s.sample(f+v),b=Math.abs(w.dy)/Math.hypot(1,w.dx);if(b>(t?.33:.239)||w.y<37||w.water>.001||(t?w.trail<.96:w.trail>.035)){d=!1;break}l=G(l,b),u&&(h+=Math.abs(w.yaw-u.yaw)),c+=b,u=w,p++}if(!d)continue;const m=l*.74+c/p*.39+i*.00118+h*.019-n*.00218;if(m>=a)continue;a=m;const g=Math.round(n/3),x=!t&&h<3.65&&s.y(f)>80;if(o={centre:f,half:n,narrow:t,tower:g,suspension:x},!i&&n>30)return o}if(o)return o}return o}function Hh(s,e,t){let o=m1.get(s);o||(o=new Map,m1.set(s,o));const a=[];for(const n of[!1,!0]){const i=n?1772:2420,r=n?1733:845,f=r+Math.round((e-r)/i)*i;if(Math.abs(e-f)>499+t)continue;const l=2*f+Number(n);if(!o.has(l)){o.size>18&&o.delete(o.keys().next().value);const h=qh(s,f,n);h&&Nh(h,s),o.set(l,h)}const c=o.get(l);c&&e+t>=c.centre-c.half&&e<=c.centre+c.half&&a.push(c)}return a}const nl=[-1,1],il=12039594,xs=5067860,Ei=9277841,wn=2369322,g1=[9925461,10125407,9793877,12032118,8546640,11770492],Jh=[14405300,12957340,12037275,10785659];function _h(s,e,t,o){const n=(i,r,f)=>{const l=B(e.x,t.x,i),c=B(e.width,t.width,i),h=r*(c+.286),u=B(e.y+e.bank*h,t.y+t.bank*h,i);return U(l+h,u-.049*r*r+f,o-e.s-i)};for(let i=0;i<4;i++){const r=e.s*4+i,f=.017+.194*J(e.bank-t.bank)+.005*ae(r*7),l=(i+.016)/4,c=(i+.984)/4,h=oe(r,243),u=g1[Y(ae(131+r)*g1.length)],d=.829+.248*ae(1827+r);for(let p=0;p<4;p++){const m=p*.5-1,g=m+.5,x=n(l,m,f),v=n(l,g,f),w=n(c,m,f),b=n(c,g,f);s.quad(x,v,w,b,u,F.plank,d,m*1.519,h+.002,.7595,.996),s.quad(n(l,m,f-.096),n(l,g,f-.096),x,v,wn,F.wood,.68),s.quad(w,b,n(c,m,f-.096),n(c,g,f-.096),wn,F.wood,.67)}}}function Zh(s,e,t,o,a,n){const i=oe(Math.round((e.s-1733)/1772),3)===1,r=i?8610632:9203538,f=(m,g)=>a(e,m,g),l=(m,g)=>a(t,m,g),c=6181187;n(.136,.349,-.772,-.097,c,F.wood),n(.093,.276,-.083,.117,r,F.wood),n(.134,.356,.981,1.095,11177321,F.wood),n(.157,.332,.861,.984,c,F.wood),i&&n(.174,.282,.419,.524,r,F.wood);for(const m of i?[.246,.688]:[.288,.486,.686])s.rod(f(.204,m),l(.204,m),.013,Ei,F.wire,4);if(e.s%2)return;const h=s.pos.length,u=f(.267,.165),d=f(.267,.99);s.beam(f(.257,-.618),d,.171,.191,r,F.wood);for(const m of[.095,.848])s.beam(f(.261,m),f(.261,m+.097),.196,.221,xs,F.steel);for(const m of[.257,.707])s.rod(f(.159,m),f(.118,m),.023,Ei,F.steel,6);const p=o===1?15315820:13881529;e.s%8===0&&(s.box(u.x,u.y+.488,u.z+.099,.087,.14,.024,wn,F.steel),s.box(u.x,u.y+.493,u.z+.118,.066,.102,.016,p,F.reflector)),s.beam(f(.261,.318),f(.166,-.267),.094,.053,xs,F.steel),s.fitPosts(h,e,u.z,o*(e.width+.244))}function Kh(s,e,t,o){const a=f=>l=>{const c=B(e.width,t.width,f),h=l*c,u=B(e.y+e.bank*h,t.y+t.bank*h,f);return U(B(e.x,t.x,f)+h,u-.053*l*l+.014,o-e.s-f)},n=a(.247),i=a(.381),r=[-.984,-.926,-.65,-.21,0,.21,.65,.926,.984];for(let f=1;f<r.length;f++){const l=r[f-1],c=r[f];s.quad(n(l),n(c),i(l),i(c),6052948,F.stripe,1,l*e.width,0,(c-l)*e.width,1)}}function Xh(s,e,t,o,a,n,i,r){const f=e.s,l=oe(Math.round((r.centre-845)/2420),4),c=l===1,h=c?.49:.295,u=c?6912377:l===3?9279901:12238265,d=l===3?5663845:8095105,p=c?7766406:l===0?6771531:5792868,m=(v,w)=>n(e,v,w);if(i(.001,.868,-1.143,-.069,il,F.cement),i(.668,.829,-1.525,-1.143,xs,F.enamel),i(.56,.926,-1.513,-1.412,d,F.steel),r.suspension&&J(f-r.centre)<r.half*.758){const v=l===0?7945007:5400676;i(.758,.87,-2.318,-2.172,v,F.enamel);const w=oe(f-r.centre,4),b=y=>-2.19+.694*.5*J(2-y);s.beam(m(.849,b(w)),n(t,.849,b(w+1)),.124,.149,v,F.enamel,.88,0),w===2&&s.beam(m(.847,-1.291),m(.847,-2.336),.162,.149,v,F.enamel)}if(i(.051,.728,-.098,h-.082,c?10393478:10526357,c?F.stone:F.cement),i(.025,.758,h-.082,h,c?14866365:13026488,F.slate),i(.224,.426,1.012,1.098,u,F.steel),i(.254,.392,.961,1.012,xs,F.steel),i(.209,.401,.632,.714,c?d:10528417,F.steel),c||i(.238,.337,.432,.471,xs,F.steel),oe(f,3))return;const g=s.pos.length;s.beam(m(.371,h-.035),m(.371,1.042),.12,.086,p,F.enamel);for(const v of[.299,.443])s.beam(m(v,h-.035),m(v,1.042),.157,.033,d,F.steel);const x=m(.371,h+.032);s.box(x.x,x.y,x.z,.331,.056,.379,xs,F.steel);for(const v of nl){const w=m(.244,h+.061);s.box(w.x,w.y,w.z+v*.121,.041,.046,.046,Ei,F.steel)}if(f%9===0){const v=m(.343,.839);s.box(v.x,v.y,v.z+.09,.128,.145,.041,wn,F.enamel),s.box(v.x,v.y,v.z+.116,.092,.099,.021,o>0?15386758:15047754,F.reflector)}if(s.fitPosts(g,e,x.z,o*(e.width+.371)),oe(f,18)===0){const v=m(.836,-.712);s.beam(a(e,0,-.994),v,.36,.467,d,F.steel)}}function $h(s,e,t,o,a,n,i){const r=e.s,f=Y((r+(o>0?11:0))/19),l=oe(Math.round((r-1289)/1471),4),c=l===1?13483692:14143163,h=Jh[f&3],u=o>0?.39:.34,d=(w,b,y)=>a(w,xn(w,o)-b,y),p=w=>[a(w,.01,-.853),d(w,0,-.853),d(w,0,.103),a(w,.01,.103)],m=p(e),g=p(t),{d:x}=Vn(e,o);for(let w=0;w<4;w++){if(w===2)continue;const b=w+1&3;s.quad(m[w],g[w],m[b],g[b],h,F.stone,.761,r%92160,0,1)}if(s.quad(m[3],g[3],m[2],g[2],c,F.pavers,.837,x,0,1,xn(e,o)),n(.01,.24,-.152,.116,11840150,F.slate),oe(r+(o>0?11:0),19)<4||Eh(i,r,o))return;const v=(w,b,y,k,z,M)=>{const C=A=>[d(A,w,y),d(A,b,y),d(A,b,k),d(A,w,k)],T=A=>o>0?C(A):C(A).reverse();s.connect(T(e),T(t),z,M,1,3,oe(r,92160))};if(v(.356,.054,.092,u,l===0?14143412:h,F.stone),v(.393,.008,u,u+.072,c,F.slate),oe(r+(o>0?11:0),19)===5){const w=s.pos.length,b=d(e,.215,.35);s.box(b.x,b.y,b.z-.126,.41,.526,.292,h,F.stone),s.box(b.x,b.y+.274,b.z-.126,.492,.09,.373,c,F.slate),s.fitPosts(w,e,b.z,b.x-e.x)}}function ed(s,e,t){const o=e[0].s,a=(f,l,c)=>U(f.x+l,f.y+c+V(l,-f.width,f.width)*f.bank,o-f.s),n=new go;Fh(n,e),Vh(n,e);for(let f=0;f+1<e.length;f++){const l=e[f],c=e[f+1],h=l.span||c.span,u=l.town>.43&&c.town>.43;if(!h&&!u)continue;const d=h?.narrow,p=l.span?0:1,m=c.span?0:2;for(const x of nl){const v=(b,y,k)=>a(b,x*(b.width+y),k),w=(b,y,k,z,M,C)=>{const[T,A]=x>0?[b,y]:[y,b],P=R=>[v(R,T,k),v(R,A,k),v(R,A,z),v(R,T,z)];n.connect(P(l),P(c),M,C,1,p+m,oe(l.s,92160))};h?d?Zh(n,l,c,x,v,w):Xh(n,l,c,x,a,v,w,h):$h(n,l,c,x,v,w,e)}if(!h)continue;const g=x=>{const v=x.width+.072,w=d?-.541:-1.124;return[a(x,-v,w),a(x,v,w),a(x,-v,-.139),a(x,v,-.139)]};n.connect(g(l),g(c),d?6969417:il,d?F.wood:F.cement,.821,p+m),d?_h(n,l,c,o):oe(l.s-h.centre+19,44)===0&&Kh(n,l,c,o),l.span&&(Gh(n,l,o),Wh(n,l,o-l.s,d,a))}const i=n.build();if(!i)return;const r=new Me(i,t);r.name="Bridges and street works",r.castShadow=r.receiveShadow=!0,s.add(r)}const Ea=(s,e,t,o,a)=>1-D(o,a,J(oe(s-t+e/2,e)-e/2));function rl(s,e=[]){const t=s.s,o=D(65,235,s.y),a=1-D(6,61,s.y),n=D(.2,2.4,s.y)*(1-s.water),i=s.air>0?D(24174,24557,s.p):0,r=G(1-D(.012,.986,s.water),i),f=Ea(t,1471,1289,83,172)*(1-D(46,123,s.y))*(1-s.trail)*n,l=Ea(t,1183,592,73,197)*(1-s.trail),c=G(s.trail,Ea(t,1447,169,122,270)*(.24+.76*o)),h=e.find(z=>J(t-z.centre)<z.half),u=h?1-D(.387*h.half,h.half,J(t-h.centre)):0,d=h?.narrow?0:u,p=h?.narrow?u:0,m=Ea(t,851,141,111,342),g=D(38,2,s.y)*(1-s.trail),x=D(.12,.76,te(t*.005+93))*(1-s.trail),v=.625+.26*te(t*.019+398)+.13*E(t*.034),w=B(B(.255,1.23,l),-.92,c),b=.036*S(t*.33)+.021*E(.17*t),y=1-G(p,d),k=1-V(.418*o+.86*s.trail+.15*x);return{...s,high:o,low:a,shore:n,town:f,bluff:l,ridge:c,span:h,bridge:d,boardwalk:p,salt:g,jungles:x,drop:v,slope:w,sidewalk:b,softness:y,line:k,inlet:m,presence:r}}function v1(s,e,t){const o=e*.25+512,a=t*.25,n=Y(o),i=Y(a),r=o-n,f=a-i,l=n&1023,c=n+1&1023,h=(i&2047)*1024,u=(i+1&2047)*1024,d=B(B(s[l+h],s[c+h],r),B(s[l+u],s[c+u],r),f)/255;return d*d*768-16}const it=(s,e)=>s.x*(1-D(38,378,J(e)))+e;function an(s,e,t=null){const o=J(e),a=e<0?-1:1,n=G(0,o-s.width),i=s.s,r=it(s,e),f=D(16750,18180,s.p)*(1-D(23520,24450,s.p)),l=t?B(v1(t,r,i),-28,f):0;if(o>=550)return l;const c=n,h=a<0,u=s.presence,d=u>=1?-10:B(-10,l,D(76,224,o));if(u<=0)return d;const p=s.y+a*s.bank*Z(s.width,o)-.118,m=S(.233*i+.411*e)*.187+.078*E(.62*i-.93*e)+.047*S(i*1.12+e*1.83),g=D(.01,2.28,c),x=(h?s.slope:-s.drop)*(1-.72*s.town)+.068*S(.22*i+.12*e),v=p+D(0,.7,c)*(.092+s.sidewalk)+g*(x*c+m),w=D(.1,6,c)*(.8+te(i*.066)),b=D(0,19,c)*s.bluff;let y=v+.52*w*S(.094*i+.27*e)+(.53*E(.21*i+e*.29)+1.66*S(.091*i-.056*e))*b;if(c>8){const z=B(1,.33,s.town),M=te(.0159*i-.007*e)+.51*te(.044*i+.039*e),C=te(.008*e+te(i*.009)*4.7),T=te(.0071*i+e*.0058+te(e*.012)*.59),A=(M-.627)*.23+(C-.5)*.38+(T-.39)*.446,P=h?B(.67+.29*b,-.97,s.ridge):-.882-.164*s.inlet,N=(.44-J(2*te(i*.024+e*.018+te(e*.007+i*.003)*.82)-1))*.194*Z(168,c),j=A*Z(194,c)+Z(c,30)*.105*E(.059*i-.049*e)+N,I=s.y+c*P*z+j;if(y=B(y,I,D(8,37,c)),h){const O=D(17,107,c)*s.high*(1-s.town);if(O>0&&t){const q=v1(t,-864+.39*r+.31*c,1.44*i+.91*r+1919),Q=33*te(.011*i-.004*r+37)+17*te(.021*r+.014*i);y+=O*((q-219)*.122-Q-13*(1-s.ridge))}y=B(y,l,D(74,319,o))}else{const O=G(88,Z(508,76+1.21*s.y)),q=B(y,G(-13,s.y*.062+j*.5-22),D(O*.54,O,o));y=B(q,l,D(O*.59,O+29,o))}if(y<8&&o<360){const O=G(-6,y*.34+.23*m);y=B(y,O,D(8,-1,y))}}const k=s.bridge*G(21,s.y*.36)+s.boardwalk*21;if(c>4.55&&c<226&&y>1.8&&u>.08){const z=V(.39+.51*s.high+.44*s.bluff+.189*s.ridge),M=i+.21*c,C=1.73*te(.084*M-.054*e+78),T=J(te(.139*M+.18*e+C+34)-.45),A=J(te(.057*M-.062*e+.75*C+249)-.47),P=te(.091*M+.047*e+195),R=D(4.55,41,c)*(1-D(99,226,c))*(1-s.town),N=2.08*(T-.253)+4.67*(A-.24)+4.56*(P-.56);y+=N*R*z*D(1.8,11,y)}return y-=k*(1-D(4,86,o)),y-=.316*s.town*(1-D(.95,1.786,c)),B(d,y,u)}const Bs=`
  #ifdef USE_FOG
    float coastFog=length(vViewPosition)*(.000384+.139*fogDensity);
    float hazeAmount=.84*(1.-exp(-coastFog*coastFog));
    vec3 islandAir=fogColor*vec3(.354,.572,.684);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,islandAir,hazeAmount);
  #endif
`,td=`
  #ifdef USE_FOG
    float metres=length(vViewPosition);
    float coastFog=metres*mix(.000384+.139*fogDensity,.000238+.107*fogDensity,archipelago);
    float hazeAmount=(.84+.03*archipelago)*(1.-exp(-coastFog*coastFog));
    vec3 chain=mix(vec3(.222,.401,.587),vec3(.49,.686,.839),smoothstep(1400.,5800.,metres));
    vec3 islandAir=fogColor*mix(vec3(.354,.572,.684),chain,archipelago);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,islandAir,hazeAmount);
  #endif
`,od=`
  float range=distance(cameraPosition,worldPos);
  float aft=worldPos.z-cameraPosition.z;
  float reach=max(range,aft*1590./aftRange);
  float wide=max(archipelago,rearCoast*smoothstep(4.,84.,aft));
  float limit=mix(smoothstep(1380.,1720.,range),smoothstep(1260.,1590.,reach),wide);
  if(coast.y<0.){
    layer.y=0.;
    // The underlying relief reaches full height before the detailed
    // strip descends. Keep distant land stable through chunk changes.
    float rim=max(range,max(aft*4.75/(1.+2.5*rearCoast),-aft*(1.+1.04*rearCoast)));
    limit=1.-wide*smoothstep(920.,1250.,reach)*(1.-smoothstep(4780.,5700.,rim));
  }
  float isle=smoothstep(340.,590.,worldPos.x)*(1.-smoothstep(1160.,1590.,worldPos.x));
  float height=position.y-.18*archipelago*isle*max(0.,position.y-18.);
  float elevation=mix(height,min(-25.,position.y),limit);
  float nearReef=smoothstep(92.,219.,coast.x)*(1.-smoothstep(.29,1.6,-elevation));
  transformed.y=mix(elevation,max(elevation,.37),nearReef);
  at.y=elevation;
`,sd=`
uniform sampler2D cliffs,shoreSand,soil,cover,topography,coverField,paving,strataColor,strataSlope;
uniform float sunTime,travel,archipelago;
varying vec3 worldPos;
varying vec3 at;
varying vec3 layer;
varying vec3 normalWorld;
${os}
`,ad=`
  float visibleSky=cloudShade(worldPos,sunTime,travel);
  reflectedLight.directDiffuse*=visibleSky;
  reflectedLight.directSpecular*=visibleSky*.158;
`;function x1(s,e,t,o,a){return s.customProgramCacheKey=()=>o,s.onBeforeCompile=n=>{Object.assign(n.uniforms,{cliffs:{value:e.rock},shoreSand:{value:e.sand},soil:{value:e.dirt},sunTime:t.now,travel:t.zTravel,cover:{value:e.groves},topography:{value:e.topography},coverField:{value:e.coverField},paving:{value:e.paving}}),a===_s&&(n.uniforms.strataColor={value:e.basalt.face},n.uniforms.strataSlope={value:e.basalt.relief},n.uniforms.archipelago=s.userData.archipelago,n.uniforms.rearCoast=s.userData.rearCoast,n.uniforms.aftRange=s.userData.aftRange),n.vertexShader=`uniform float archipelago,rearCoast,aftRange;varying vec3 worldPos,at,layer,normalWorld;attribute vec3 coast;
`+n.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        worldPos=(modelMatrix*vec4(position,1.)).xyz;
        at=vec3(uv.x,position.y,uv.y);layer=coast;normalWorld=normal;
        ${a===_s?od:""}
      `),n.fragmentShader=sd+n.fragmentShader.replace("#include <map_fragment>",a).replace("#include <fog_fragment>",a===_s?td:Bs).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+ad),a===_s&&(n.fragmentShader=n.fragmentShader.replace("#include <normal_fragment_maps>","normal=normalize(mat3(viewMatrix)*n);").replace("reflectedLight.directDiffuse*=visibleSky;","reflectedLight.directDiffuse*=visibleSky*mix(1.,.061+.939*survey.r,blend);"))},s}const _s=`
  vec3 n=normalize(normalWorld);
  vec3 p=at;
  float h=p.y;
  float d=layer.x;
  float cliff=layer.y;
  float grassiness=layer.z;
  vec2 mapUV=(p.xz*.25+vec2(512.5,.5))/vec2(1024.,2048.);
  vec4 relief=texture2D(topography,mapUV);
  vec3 survey=texture2D(coverField,mapUV).rgb;
  relief.a=survey.r;
  vec2 bn=relief.xy*2.-1.;
  float blend=smoothstep(104.,323.+178.*smoothstep(0.,1.,p.x),d);
  vec3 fine=vec3(bn.x,sqrt(max(.021,1.-dot(bn,bn))),bn.y);
  n=normalize(mix(n,fine,.93*blend));
  float shade=mix(1.,(.611+.78*relief.b)*(.417+.583*relief.a),blend);
  float exposed=smoothstep(2.,31.,d)*(1.-blend);
  vec2 uvSlope=vec2(-783.+h*.91-p.x*.54,p.z*1.74+h*.416+p.x*.77);
  vec4 folds=texture2D(topography,(uvSlope*.25+vec2(512.5,.5))/vec2(1024.,2048.));
  vec3 spur=vec3(folds.r-.52,folds.b-.48,folds.g-.5);
  n=normalize(n+.83*exposed*spur);
  float cut=archipelago*exposed*smoothstep(.124,.66,1.-abs(n.y));
  vec2 face=vec2(-954.+p.x*2.7+p.z*.138-h*.75,p.z*.47+h*3.17-p.x*.98);
  vec4 scar=texture2D(topography,(face*.25+vec2(512.5,.5))/vec2(1024.,2048.));
  n=normalize(n+cut*vec3(1.31*(scar.x-.5),.87*(scar.b-.46),1.12*(scar.y-.5)));
  shade*=mix(1.,(.564+.95*folds.b)*(.662+.338*folds.a),exposed);
  vec2 hill=p.xz+vec2(-.173,.368)*h;
  vec3 canopy=texture2D(cover,hill/143.).rgb;
  vec3 leaf=texture2D(cover,vec2(hill.y*.86+hill.x*.38,hill.x*.86-hill.y*.38)/51.).rgb;
  canopy.r=mix(canopy.r,leaf.r*.736+canopy.r*.19,.736*exposed);
  vec3 field=texture2D(cover,hill.yx/627.).rgb;
  float broad=texture2D(map,p.xz*.00283).g;
  float billow=texture2D(map,p.zx*.0119).r;
  vec3 grass=texture2D(map,p.xz*.343).rgb;
  float variation=texture2D(soil,p.xz*.0381).g;
  float fertile=smoothstep(.073,.193,broad*.77+billow*.34+variation*.31);
  vec3 lime=vec3(.269,.402,.041);
  vec3 laurel=vec3(.043,.184,.057);
  vec3 meadow=mix(lime,laurel,.92*fertile);
  vec3 garden=meadow*(.32+grass.g*3.97+variation*1.37);
  float stand=smoothstep(.20,.71,.68*field.g+.21*canopy.g+.21*billow);
  float humid=smoothstep(.14,.69,.58*field.b+.34*canopy.b+.33*broad);
  vec3 fern=mix(vec3(.176,.264,.061),vec3(.054,.184,.058),humid);
  vec3 cedar=mix(vec3(.047,.152,.035),vec3(.013,.092,.044),humid);
  vec3 forest=mix(fern,cedar,stand);
  forest*=max(.146,.213+1.84*canopy.r+.751*field.r-.29*stand);

  // Sunny saddles and exposed slopes dry first. Wet groves fill drainage
  // lines. Use different crown contrast there than in wind-flattened grass.
  float foldsMask=mix(folds.b,relief.b,blend);
  float drainage=.56*field.g+.25*canopy.g+.19*leaf.b+.17*(.5-foldsMask);
  float woodland=smoothstep(.291,.476,drainage);
  vec3 prairie=mix(vec3(.331,.401,.116),vec3(.143,.237,.068),humid);
  vec3 thicket=mix(vec3(.047,.117,.044),vec3(.023,.074,.039),humid);
  float tuft=.066+canopy.r*.49+grass.g*1.82+variation*1.42+field.r*.31+leaf.r*.26;
  float crown=max(.158,.137+1.44*canopy.r+.572*leaf.r);
  vec3 grasses=mix(vec3(.236,.309,.073),vec3(.084,.148,.043),.46*fertile+.53*humid);
  garden=mix(garden,grasses*(.24+grass.g*4.16+variation*1.91),archipelago);
  forest=mix(forest,mix(prairie*tuft,thicket*crown,woodland),archipelago);
  garden=mix(garden,forest,smoothstep(4.,36.,d));
  vec3 tint=mix(vec3(.9,1.04,.95),vec3(1.32,1.07,.84),grassiness);
  garden*=tint;
  vec3 weights=pow(abs(n),vec3(4.));
  weights/=max(.001,dot(weights,vec3(1.)));
  vec3 xyz=p*.115;
  vec3 rock=texture2D(cliffs,xyz.zy).rgb*weights.x
           +texture2D(cliffs,xyz.xz).rgb*weights.y
           +texture2D(cliffs,xyz.xy).rgb*weights.z;
  float vein=texture2D(cliffs,vec2(xyz.x+xyz.z,xyz.y)*.104).g;
  float l=dot(rock,vec3(.325,.49,.185));
  vec3 stone=mix(rock,vec3(l*.69,l*.79,l*.924),.49)*(.59+vein*1.47+broad*.66);
  float slope=1.-abs(n.y);
  float crag=(.356*canopy.b+.77*field.g-.58)*.343;
  float bare=smoothstep(.28,.537,slope+cliff*.18+.136*vein+.283*l+crag-.11*fertile);
  bare*=mix(1.,smoothstep(.18,.57,slope),archipelago);
  float moss=smoothstep(.153,.235,billow+grass.g*.65)*.41*bare;
  stone=mix(stone,laurel*(.67+2.6*grass.g),moss);
  stone*=mix(vec3(1.),vec3(1.18,1.13,1.079)*(.739+1.47*vein+.46*leaf.b),archipelago);
  float ledges=smoothstep(.16,.78,scar.b+.184*folds.b+.23*leaf.b-.15);
  vec3 basalt=mix(vec3(.173,.165,.14),vec3(.367,.342,.273),ledges);
  stone=mix(stone,basalt*(.417+crag+.597*leaf.r+2.13*vein),cut*.63);
  shade*=mix(1.,(.765+.66*scar.b)*(.781+.254*scar.a),cut);
  ${vh}
  // Windward pali. A multi-season optical estimate of vegetation is
  // registered to the same reprojected patch as the measured hill normals.
  // Preserve the eroded ridges on either side of the procedural saddle.
  float measured=blend*(1.-smoothstep(-492.,-143.,p.x))*smoothstep(2.1,29.,p.y);
  float crowns=clamp(survey.g*1.09+.414*(canopy.g-.5)+.17*(leaf.r-.44),0.,1.);
  float wood=smoothstep(.18,.76,crowns+.31*(1.-slope));
  float wind=clamp(.6*canopy.b+.61*field.g+.46*relief.b-.18,0.,1.);
  float outcrop=smoothstep(.15,.68,slope-.39*crowns+.127*scar.b-.076);
  float fernBed=clamp(.207+survey.b*.74+.407*leaf.g+.42*(grass.g-variation),.18,1.3);
  vec3 lowFoliage=mix(vec3(.126,.137,.043),vec3(.061,.11,.038),wind);
  vec3 highFoliage=mix(vec3(.058,.106,.047),vec3(.011,.048,.026),humid);
  vec3 rainforest=mix(lowFoliage,highFoliage,wood);
  rainforest*=mix(.91,1.22,canopy.g)*mix(.659+1.85*canopy.r,.79*tuft,.247);
  rainforest*=mix(.47,1.44,fernBed)*(.88+.17*leaf.b);
  vec3 rockwall=mix(vec3(.09,.081,.063),vec3(.264,.128,.073),.55*wind+.36*field.g);
  rockwall*=clamp(.76*canopy.r+.44*leaf.b+.56*survey.b+2.25*vein+.43*l,.254,2.);
  vec3 pali=mix(rockwall,rainforest,smoothstep(.23,.787,wood-.621*outcrop+.113*leaf.g));
  pali*=.58+.81*survey.b;
  float distantGreen=smoothstep(36.,163.,d);
  vec3 grade=mix(vec3(.967,.942,.952),vec3(.812,.747,.817),distantGreen);
  // Narrow strips of exposed ochre earth run through the short grass.
  vec3 straw=texture2D(soil,vec2(hill.x*.427,hill.y*.29)).rgb;
  float grassBreak=smoothstep(.01,.064,variation-.24*grass.g-.037*field.b-.044*canopy.r);
  float margin=smoothstep(.2,1.84,d)*(1.-smoothstep(4.8,31.,d));
  vec3 ochre=mix(straw*vec3(1.087,1.021,.686),vec3(.097,.127,.044)*(1.+.92*leaf.g),.29);
  float earthPatch=smoothstep(.448,.876,leaf.g*.63+grass.g+variation*1.35+.217*grassBreak+.28*slope);
  garden=mix(garden,ochre,.372*margin*earthPatch);
  garden*=mix(1.,clamp(.267+1.24*leaf.r+1.92*straw.g+.613*grass.g,.379,1.38),margin);
  garden*=grade;
  garden=mix(garden,vec3(dot(garden,vec3(.213,.715,.072))),.096+.049*distantGreen);
  vec3 ground=mix(mix(garden,stone,bare),pali,measured);
  float distant=smoothstep(4.,59.,d);
  float sharp=smoothstep(.053,.218,billow+grass.g*.34);
  ground*=mix(1.,shade*(.622+sharp*.589+vein*.22),distant);
  ground*=1.+measured*(relief.b-.5)*.337;
  float sandband=1.-smoothstep(.9,5.9,h-8.*variation+1.7*field.g);
  vec3 strand=texture2D(shoreSand,p.xz*.29).rgb;
  strand*=vec3(1.98,2.04,1.93)*(.85+variation*2.8);
  float wet=1.-smoothstep(.0,1.26,h);
  strand=mix(strand,strand*vec3(.64,.71,.76),wet);
  float nearLane=1.-smoothstep(.0,.33+variation*1.81,d);
  vec3 gravel=texture2D(soil,p.xz*.48).rgb*vec3(1.51,1.3,1.17);
  ground=mix(ground,gravel,.85*nearLane);
  vec3 shell=mix(strand,strand*vec3(1.54,1.48,1.32)+vec3(.216,.215,.119),distant);
  ground=mix(ground,shell,sandband*(1.-.86*bare)*smoothstep(.26,2.,d));
  // A pale wash of surf over sand, then a shallow reef before deep water.
  float reef=smoothstep(92.,186.,d);
  float beach=h+canopy.g*.78-.427+sin(sunTime*.95+field.b*3.)*.217;
  float tideline=1.-smoothstep(.05,1.41,abs(beach+.19));
  vec3 shoal=mix(vec3(.022,.759,.573),vec3(.007,.134,.337),smoothstep(.32,10.,-beach));
  shoal*=.68+canopy.r*.21+field.b*.51;
  ground=mix(ground,shoal,(1.-smoothstep(-1.12,.12,beach))*reef);
  ground=mix(ground,vec3(1.24,1.58,1.35),tideline*reef*.72);
  diffuseColor.rgb*=ground;
`,nd=`
  // Road space in metres. Frequency ratios are integers over the
  // 8,192 m station wrap. Two survey strides avoid a repeating repair.
  vec2 st=vec2(at.x,at.z)*.296875;
  float lateral=abs(layer.x);
  float along=layer.y;
  float dirt=layer.z;
  float paintVisibility=vColor.g;
  vec3 asphalt=texture2D(map,st).rgb;
  vec3 aggregate=texture2D(map,vec2(-st.y,st.x)*2.).rgb;
  vec3 gravel=texture2D(soil,st*.83).rgb;
  float striation=texture2D(map,st.yx*.147).r;
  vec2 rect=vec2(.5+.472*layer.x,along*(117./8192.));
  float phase=along*(6.2831853/8192.);
  vec2 skew=vec2(.014*sin(phase*391.)+.018*sin(phase*109.),.257*sin(phase*17.));
  vec3 breakage=texture2D(paving,rect+skew).rgb;
  vec3 scars=texture2D(paving,vec2(1.-rect.x,along*(193./8192.)+.71)-skew.yx*.367).rgb;
  vec3 drift=texture2D(cover,vec2(.041*at.x,along*(137./8192.))).rgb;
  float grain=breakage.b+.32*(scars.b-.51);
  float lava=dot(asphalt,vec3(.2126,.7152,.0722));
  float fineL=dot(aggregate,vec3(.2126,.7152,.0722));
  float k=clamp(.61+1.8*lava+2.22*fineL+.38*(grain-.54)+.12*drift.b,.32,1.68);
  vec3 road=mix(vec3(.105,.112,.128),vec3(.178,.165,.152),drift.g*.71+striation*.62);
  float resurfaced=breakage.g*smoothstep(.16,.58,drift.b)+.28*scars.g;
  float fracture=clamp(breakage.r*(.518+.738*drift.g)+scars.r*.337,0.,1.);
  float rubber=smoothstep(.196,.336,cos(12.56637*(lateral-.295)+.11*cos(phase*161.)));
  float wear=1.-smoothstep(.016,.145,abs(abs(lateral-.517)-.244));
  road*=k*(.94+.096*drift.r-.13*wear-.024*rubber);
  road=mix(road,vec3(.057,.062,.074)*k,resurfaced*.807);
  road*=1.-.65*fracture;
  float w=max(.001,fwidth(lateral));
  float stripe=(1.-smoothstep(.013,.013+w,abs(lateral-.892)))*min(1.,.031/w);
  float lines=(1.-smoothstep(.012,.012+w,abs(lateral-.035)))*min(1.,.033/w);
  float dash=1.-smoothstep(1.44,1.64,abs(mod(along,8.)-4.));
  float centre=(1.-smoothstep(.014,.014+w,lateral))*min(1.,.031/w);
  float dense=smoothstep(.47,.89,1.-paintVisibility);
  float town=smoothstep(.79,.984,paintVisibility);
  float markings=mix(lines,centre*dash,town);
  float chips=smoothstep(.083,.425,grain-.39*fracture);
  float pigment=clamp((.634+.337*grain-.314*resurfaced)*chips,0.,1.);
  vec3 salt=vec3(.68,.655,.586)*k;
  vec3 yellow=vec3(.709,.421,.068)*k;
  vec3 accent=mix(yellow,salt,town);
  float fade=(1.-dense)*(.58+.389*paintVisibility);
  road=mix(road,accent,markings*pigment*fade);
  road=mix(road,salt,stripe*pigment*min(1.,fade+.083));
  // The edge is eroded by centimetres, with intermittent encroachment
  // of pale stone. Taper the paint before a transition to the dirt trail.
  float gravelL=dot(gravel,vec3(.33));
  float abrasion=grain*.061+.057*drift.r+.102*gravelL+.059*fracture;
  float boundary=smoothstep(.96,1.017,lateral+abrasion-.029);
  vec3 grit=gravel*vec3(1.47,1.37,1.25);
  road=mix(road,grit,boundary);
  vec3 trail=mix(grit*vec3(1.54,1.11,.863),asphalt*vec3(1.61,1.23,.976),.24);
  trail*=.923+.235*(1.-smoothstep(.021,.36,abs(lateral-.411)));
  vec3 grass=texture2D(shoreSand,st*.73).rgb;
  vec2 verge=texture2D(cover,st*.038).gb;
  float gritEdge=texture2D(soil,st.yx*1.661).r;
  float dropOff=smoothstep(.915,1.,lateral+(verge.g-.47)*.174+(gritEdge-gravelL)*.41);
  vec3 loam=mix(gravel*vec3(1.18,1.266,.819),grass*vec3(1.04,1.173,.67),.68*verge.r);
  trail=mix(trail,loam,dropOff*.87);
  float run=along*3.25;
  float edge=max(.022,fwidth(run));
  float board=floor(run);
  float score=abs(fract(run)-.5);
  float gap=smoothstep(.469-edge*.45,.469+edge*.55,score)*(1.-smoothstep(.23,.81,edge));
  float figure=texture2D(cliffs,vec2(at.x*.27,along*1.47+board*.51)).r;
  vec3 cedar=vec3(.358,.201,.096)*(.75+figure*.736+gravel.r*.82+.061*sin(board*71.));
  cedar*=1.-.47*gap;
  float boards=smoothstep(.077,.312,vColor.b);
  trail=mix(trail,cedar,boards);
  diffuseColor.rgb=mix(road,trail,dirt)*vColor.r/max(vec3(.001),vColor.rgb);
`;function id(s,e){const t=x1(new ue({map:s.pavement,normalMap:s.normal,normalScale:new Fe(.385,.385),side:he,roughness:.85,vertexColors:!0}),{...s,sand:s.grass,rock:s.bark},e,"coast road",nd),o=x1(new ue({map:s.grass,side:he,roughness:.938,vertexColors:!0}),s,e,"coast hill",_s);return o.userData.archipelago={value:0},o.userData.rearCoast={value:0},o.userData.aftRange={value:127.2},{road:t,earth:o}}function Va(s,[e,t],[o,a]){let n=0,i=0;for(;n<t||i<a;)(n+1)*a<=(i+1)*t?(s.push(e+n,o+i,e+n+1),n++):(s.push(e+n,o+i,o+i+1),i++)}function w1(s,e,t,o,a,n){const i=new Ce;for(const[f,l,c]of[["position",s,3],["uv",e,2],["color",t,3],["coast",o,3]])i.setAttribute(f,new Se(l,c));i.setIndex(a),i.computeVertexNormals(),i.computeBoundingSphere();const r=new Me(i,n);return r.receiveShadow=!0,r}const _t=[-.31,-.078,.01,.14,.32,.56,.86,1.27,1.85,2.6,3.5,4.55,5.87,7.32,9.15,11.37,12.73,14.1,15.72,17.4,19.1,21.28,23.33,25.73,28.51,31.6,34.9,38.3,42,46.1,50.5,55.2,60.6,65.5,71.3,77.4,83.1,90.4,105,121,138,156,174,192,211,231,252,274,297,321,346,372,399,427,456,486,517];for(let s=544;s<1300;s+=16)_t.push(s);for(let s=1304;s<=2047;s+=31)_t.push(s);function rd(s,e,t,o,a=72){const n=Hh(e,s,a),i=Array.from({length:a+1},(k,z)=>rl(e.sample(s+z),n)),r=i.every(k=>k.presence<1e-4),f=[],l=[],c=[],h=[],u=[],d=[],p=[],m=oe(s,8192);for(const k of[-1,1]){const z=d.length;for(const M of _t){if(r&&M<59)continue;const C=M<3.75?1:M<26?2:M<59?3:M<107?4:M<443?8:M<1277?9:12,T=[f.length/3,a/C];d.push(T);for(let A=0;A<=a;A+=C){const P=i[A],R=M===_t[0]?1-D(.016,.117,P.water):1,N=(M+P.width)*k*R,j=an(P,N,o),I=it(P,N);f.push(I,j,-A),l.push(I,m+A),h.push(M,P.bluff*D(.31,4,M)*(1-D(35,120,M)),P.salt);const O=.93+.145*te(P.s*.059+M*.153)-.21*(1-D(.21,1.96,M));c.push(O,O,O)}if(d.length>z+1){p[d.length-2]=u.length;const A=d.at(-2);k>0?Va(u,A,T):Va(u,T,A)}}}r||Va(u,d[0],d[_t.length]);const g=[w1(f,l,c,h,u,t.earth)];if(!r){const k=[],z=[],M=[],C=[],T=[];let A;for(const R of[-1.013,-.987,-.926,-.65,-.21,0,.21,.65,.926,.987,1.013]){const N=[k.length/3,a];i.forEach((j,I)=>{const O=(1-D(.045,.88,j.water))*j.width,q=j.trail*j.softness*(.101*S(j.s*.419+2*R)+.035*E(j.s*1.71-.87*R)),Q=R*O+q*R**4*(1-j.water),X=j.y+j.bank*Q-.053*R*R-.105*(J(R)>1)-j.water*j.water*1.86;k.push(Q+j.x,X,-I),z.push(Q,m+I);const $=1-.058*te(j.s*.083+1.2*R);M.push($,.05+.95*j.line,.024+.976*j.boardwalk),C.push(R,m+I,j.trail)}),A&&Va(T,A,N),A=N}const P=w1(k,z,M,C,T,t.road);g.push(P)}const x=g[0].geometry,v=x.attributes.position.array,w=x.index.array;function b(k,z,M=0,C=it(k,z),T=null){if(T&&(T[0]=0,T[1]=0),r)return an(k,z,o);const A=z<0?-1:1,P=V((k.s-s+M)/a);let R=A<0?0:_t.length,N=R+_t.length-1;for(;N-R>1;){const $=R+N>>1,[se,H]=d[$],ee=P*H,ie=Z(Y(ee),H-1),le=3*(se+ie);A*(B(v[le],v[le+3],ee-ie)-C)>0?N=$:R=$}const j=d[R][1],I=d[N][1],O=p[R],q=Y(j*P)+Y(I*P),Q=O+3*Z(j+I,q+3),X=-a*P;for(let $=O+3*G(0,q-3);$<Q;$+=3){const se=3*w[$],H=3*w[$+1],ee=3*w[$+2],ie=v[H]-v[se],le=v[H+2]-v[se+2],me=v[ee]-v[se],ge=v[ee+2]-v[se+2],Ve=ie*ge-le*me;if(J(Ve)<1e-7)continue;const Ze=C-v[se],Ke=X-v[se+2],nt=(Ze*ge-Ke*me)/Ve,Ge=(Ke*ie-Ze*le)/Ve;if(nt<-1e-4||Ge<-1e-4||nt+Ge>1.0001)continue;const dt=v[H+1]-v[se+1],Ht=v[ee+1]-v[se+1];return T&&(T[0]=(dt*ge-le*Ht)/Ve,T[1]=(dt*me-ie*Ht)/Ve),v[se+1]+nt*dt+Ge*Ht}return an(k,z,o)}const y=g[0].geometry.attributes.color.array;return b.shade=(k,z,M,C)=>{if(r)return;const T=J(z)-k.width,A=k.s-s,P=z>0?_t.length:0;for(let R=0;R<_t.length;R++){const N=_t[R]-T;if(N>M)break;if(N<-M)continue;const[j,I]=d[P+R],O=G(1,Y((A-M)*I/a)),q=Z(I-1,Math.ceil((A+M)*I/a));for(let Q=O;Q<=q;Q++){const X=Q*a/I-A,$=G(0,1-(N*N+X*X)/(M*M)),se=(j+Q)*3;y[se]=y[se+1]=y[se+2]=Z(y[se],1-C*$)}}},{meshes:g,path:i,sea:r,surface:b}}function Vi(s,e){if(s.water>.012||s.trail>.09||s.softness<.996||s.y<7||s.town>.32)return 0;const t=319+(e>0?0:86),o=s.s+(e>0?43:121),a=Y(o/t),n=oe(o,t),i=t*(.557+.332*ae(273+a+e*7)),r=e>0?D(6,29,s.y)*(.71+.29*s.drop):D(.24,.82,s.ridge)*D(82,181,s.y),f=e>0?9:78;return D(f,f+9,n)*(1-D(i-9,i,n))*D(.02,.36,r)*(1-D(.052,.316,s.town))}function cd(s){const e=new ue({vertexColors:!0,roughness:.516,metalness:.152,side:he});return e.onBeforeCompile=t=>{t.uniforms.saltSpray={value:s.rock},t.uniforms.lichen={value:s.groves};const o=`varying vec2 beamFace;varying float metalPart;
`;t.vertexShader=o+`attribute float grade;
`+t.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      beamFace=uv;metalPart=grade;
    `),t.fragmentShader=o+`uniform sampler2D saltSpray,lichen;
`+t.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 p=beamFace;
        vec3 plate=texture2D(saltSpray,p*vec2(.178,.57)).rgb;
        vec3 spots=texture2D(lichen,p.yx*vec2(.04,.083)).rgb;
        float layer=smoothstep(.068,.214,plate.r*.41+.71*plate.g);
        float oxide=smoothstep(.47,.691,.538*spots.g+.64*spots.b-.31*layer);
        float wear=clamp(.56+layer*.44+spots.r*.18,.52,1.18);
        vec3 steel=diffuseColor.rgb*wear;
        steel=mix(steel,vec3(.195,.067,.031),oxide*.47);
        diffuseColor.rgb=mix(steel,diffuseColor.rgb,metalPart);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float edge=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
        reflectedLight.indirectSpecular+=vec3(.623,.759,.992)*(.012+.076*edge)*(1.-metalPart);
        reflectedLight.indirectDiffuse+=metalPart*diffuseColor.rgb*.27;
      `)},e}const _n=[[.029,.688],[.011,.67],[-.006,.646],[-.022,.606],[.038,.556],[.03,.531],[-.025,.486],[-.006,.434],[.032,.413],[.072,.409]],b1=9214109,Zn=4015433,y1=12107459,ld=5326909;function fd(s,e,t){const o=e[0].s,a=[],n=[],i=[],r=[],f=[],l=(d,p,m,g,x,v,w=0)=>{const b=f.length,y=ze(x).multiplyScalar(v);for(const k of[d,p,m,g])a.push(k.x,k.y,k.z),i.push(y.r,y.g,y.b),n.push(oe(o,3072)-k.z,k.y),f.push(w);r.push(b,b+1,b+2,b+2,b+1,b+3)},c=(d,p,m,g,x,v=1,w=0)=>{const b=[];for(const y of[-1,1])for(const k of[-1,1])for(const z of[-1,1])b.push(d.clone().addScaledVector(p,k).addScaledVector(m,z).addScaledVector(g,y));for(const[y,k,z,M,C]of[[0,1,2,3,.81],[4,6,5,7,.92],[0,2,4,6,.51],[1,5,3,7,1.09],[0,4,1,5,.72],[2,3,6,7,.77]])l(b[y],b[k],b[z],b[M],x,v*C,w)};for(let d=0;d<e.length-1;d++){const p=e[d],m=e[d+1];if(p.trail>.116||p.water>.043)continue;const g=o-p.s,x=E(p.yaw),v=S(p.yaw),w=y=>U(x*y,0,-v*y),b=y=>U(v*y,0,x*y);if(p.s%8===0&&p.line<.913){const y=U(p.x,p.y+.007,g);c(y,w(.047),U(0,.012,0),b(.062),13546870,.95,1),c(y.clone().add(b(.063)),w(.034),U(0,.01,0),b(.004),15902748,1,1)}for(const y of[-1,1]){const k=Vi(p,y),z=Vi(m,y);if(G(k,z)<.01)continue;const M=(O,q,Q,X)=>{const $=y*(O.width+.188+.15*(1-q)+Q);return U(O.x+$,O.y+y*O.bank*O.width+X*q-.112*(1-q)-.046,o-O.s)},C=(O,q)=>M(p,k,O,q),T=(O,q)=>M(m,z,O,q),A=.81+.24*ae(Y(p.s/5)+91*y);for(let O=1;O<_n.length;O++){const q=_n[O-1],Q=_n[O];l(C(...q),C(...Q),T(...q),T(...Q),O===1?y1:b1,A*[1,1.18,1.03,.917,.53,.688,1,.87,.77,.61][O])}if(p.s%3||k<.35)continue;const P=C(.155,.323);if(c(P,w(.063),U(0,.632,0),b(.071),Zn),c(C(.092,.543),w(.075),U(0,.091,0),b(.103),ld),c(C(.017,.535),w(.012),U(0,.021,0),b(.024),y1),p.s%12||k<.94)continue;const R=C(.032,.764);if(c(R,w(.054),U(0,.087,0),b(.024),Zn),c(R.clone().add(b(.025)),w(.038),U(0,.06,0),b(.003),y>0?15653293:16166473,.914,1),J(p.curvature)<.028||p.curvature*y>0||p.s%24)continue;const N=C(.38,1.183);c(N,w(.027),U(0,.91,0),b(.03),b1);const j=C(.38,1.804);c(j,w(.254),U(0,.359,0),b(.025),Zn);const I=(O,q)=>j.clone().add(b(.038)).add(w(-y*O)).add(U(0,q,0));l(I(-.24,-.347),I(.24,-.347),I(-.24,.347),I(.24,.347),16035879,.996,1);for(const O of[-1,1]){const q=(Q,X)=>I(Q,X).add(b(.005));l(q(-.012,0),q(.19,0),q(-.196,O*.293),q(.006,O*.293),1251613,1,1)}}}if(!r.length)return;const h=new Ce;h.setIndex(r);for(const[d,p,m]of[["position",a,3],["color",i,3],["uv",n,2],["grade",f,1]])h.setAttribute(d,new Se(p,m));h.computeVertexNormals();const u=new Me(h,t);u.name="Coastal edge protection",u.castShadow=u.receiveShadow=!0,u.userData.range=1040,s.add(u)}const cl=`
  flat varying vec3 house;
  varying vec3 roomRay;
`,hd=`
  vec3 address=instanceMatrix[3].xyz;
  house=fract((address.x*.413+address.y*.347+address.z*.369)*vec3(.7943,1.781,.3595));
  // Project through each opening in metres, preserving the aspect of a
  // stretched building. This is invariant under the world's origin shifts.
  vec3 eye=cameraPosition-(modelMatrix*instanceMatrix[3]).xyz;
  mat3 f=mat3(instanceMatrix);
  vec3 roomEye=vec3(dot(eye,f[0])/dot(f[0],f[0]),
    dot(eye,f[1])/dot(f[1],f[1]),dot(eye,f[2])/dot(f[2],f[2]));
  vec3 dir=position-roomEye;
  roomRay=vec3(dot(dir,vec3(normal.z,0.,-normal.x)),dir.y,abs(dot(dir,normal)));
  float shore=distance(cameraPosition,(modelMatrix*instanceMatrix[3]).xyz);
  transformed.y-=45.*smoothstep(endView.x,endView.y,shore);
`,dd=`
  uniform float alps,air,storm;
  uniform sampler2D guideAtlas;
  ${cl}
  ${ir}
  vec3 room(vec2 p,float unit,float shadeAmount){
    // From a point on the sill intersect the first wall of the room.
    // Curtains and blinds sit in front of the wallpaper and move in
    // parallax as the cyclist passes the actual inset glass.
    vec3 ray=normalize(roomRay+vec3(0.,0.,.0001));
    vec3 start=vec3((p-.5)*vec2(1.05,1.72),0.);
    vec3 ext=vec3(1.17,1.36,2.51+.876*unit);
    vec3 t=(ext-sign(ray)*start)/max(vec3(.00001),abs(ray));
    float nearWall=min(t.x,min(t.y,t.z));
    vec3 hit=start+nearWall*ray;
    vec3 coat=mix(vec3(.078,.084,.093),vec3(.171,.123,.083),unit);
    vec3 interior=coat*(t.z==nearWall?.493:.691);
    vec2 back=vec2(t.x==nearWall?hit.z:hit.x,hit.y);
    float shelf=1.-smoothstep(.014,.081,abs(abs(back.y+.28)-.413));
    interior*=1.-.316*shelf;
    if(hit.y<-.84)interior*=.51;
    float pane=smoothstep(.416,.621,unit)*evening;
    interior+=vec3(.267,.113,.029)*pane*(1.-smoothstep(.147,1.12,length(back-vec2(.2,.29))));
    vec2 textile=start.xy+ray.xy*.12/max(.09,ray.z);
    float gauze=smoothstep(.204+.136*unit,.424,abs(textile.x));
    float fold=.693+.23*cos(72.*textile.x)+.03*sin(134.*textile.x);
    vec3 linen=mix(vec3(.186,.136,.104),vec3(.372,.361,.323),unit);
    interior=mix(interior,linen*fold,gauze*step(.27,fract(unit*71.03))*.733);
    float blind=smoothstep(.97-shadeAmount,.991-shadeAmount,p.y);
    float line=.69+.187*cos(p.y*172.);
    return mix(interior,linen*line,blind*.863);
  }
  vec3 waterfront(vec3 direction,float lod){
    vec3 lookup=direction;
    lookup.y=max(.011,direction.y);
    vec3 sky=cloudCeiling(lookup,lod);
    // The weather and the sun-centred HDR hemisphere are shared with
    // the visible sky and sea. The silhouettes below it are approximated.
    float upright=dot(direction.xz,vec2(.823,.571));
    float ridge=.046+.126*sin(9.24*upright+.17*house.y)
      +.048*cos(25.*upright)+.025*sin(61.6*upright);
    float farSea=smoothstep(-.127,.07,direction.y);
    vec3 lower=mix(vec3(.033,.042,.044),vec3(.049,.121,.145),farSea);
    return mix(lower,sky,smoothstep(ridge-.036,ridge+.021,direction.y));
  }
`,ud=`
  if(substance>=MAT_WALL){
    float dusty=sat(.123+1.291*scuff+.827*stain+.37*film.r);
    float mineralWash=.41+.527*scuff+1.16*sand.g+.365*dusty;
    float bleached=.86+.23*house.r;
    float contact=.46+.54*smoothstep(-.236,1.19,localSite.y+.342*dusty);
    if(substance==MAT_PORT){
      float variation=fract(house.r+house.b*.347+.13);
      vec3 slip=mix(vec3(.978,.787,.641),vec3(.844,.833,.778),house.g);
      slip=mix(slip,vec3(.571,.335,.212),.68*smoothstep(.684,.923,variation));
      diffuseColor.rgb*=slip*(.624+.466*dusty+.17*house.r);
      float along=localSite.x+localSite.z;
      vec2 fen=vec2(along/2.46,localSite.y/2.87);
      vec2 grid=abs(fract(fen)-.5);
      vec2 aa=min(vec2(.42),fwidth(fen)*.516+.001);
      vec2 vis=1.-smoothstep(vec2(.21,.272)-aa,vec2(.21,.272)+aa,grid);
      float blinds=.54+.42*fract(pitting(floor(fen)+house.r)*2.317);
      float resolution=1.-smoothstep(.112,.48,max(aa.x,aa.y));
      float shadow=mix(.213,vis.x*vis.y*blinds,resolution)*smoothstep(.04,.973,localSite.y);
      diffuseColor.rgb*=1.-shadow*.96;
      diffuseColor.rgb*=contact;
      heightRelief=0.;
    }
    if(substance==MAT_WALL||substance==MAT_FACADE){
      vec2 lime=vec2(localSite.x+localSite.z,localSite.y);
      float leak=texture2D(granite,lime*vec2(.235,.031)+house.xz).r;
      float salt=smoothstep(.227,.412,leak+.052*film.g);
      vec3 hue=mix(vec3(1.073,.963,.892),vec3(.832,.982,1.074),house.b);
      diffuseColor.rgb*=hue*bleached*mineralWash*contact;
      if(substance==MAT_FACADE){
        vec2 jamb=abs(vec2((p.x-.5)*2.416,p.y-1.449));
        vec2 rim=max(vec2(0.),jamb-vec2(.564,.827));
        float cornice=exp(-8.46*length(rim));
        float runs=exp(-23.4*abs(jamb.x-.482))*(1.-smoothstep(.472,.718,p.y));
        float soot=(.153+1.93*stain)*runs;
        float bottom=(1.-smoothstep(.038,.236,p.y))*.034;
        float under=exp(-4.17*(2.87-p.y));
        diffuseColor.rgb*=1.-.363*cornice-.452*soot-.097*under-bottom;
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.674,.664,.597),salt*.42);
      float peels=smoothstep(.862,1.087,stain+salt*.473+.64*sand.g+.397*film.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.352,.323,.276),peels*.437);
      heightRelief+=.006*leak-.003*peels;
      shininess=.94;
    }
    if(substance==MAT_TRIM){
      diffuseColor.rgb*=mineralWash*(.763+.242*dusty)*bleached;
      shininess=.749;
    }
    if(substance==MAT_TILE){
      // Half-round roof tiles. UVs run down each pitch, so the courses
      // meet at the ridge and the same scales work on a hipped roof.
      vec2 q=p*vec2(5.89,3.49);
      float lod=1.-smoothstep(.4,.95,max(footprint.x*5.89,footprint.y*3.49));
      float ridge=.5+.5*cos(6.283185*q.x);
      float course=joint(fract(q.y),.072,.0002+footprint.y*1.7);
      float kiln=pitting(floor(q)+house.bg*23.);
      float rolled=1.+(.428*(ridge-.5)-.37*course+.446*(kiln-.5))*lod;
      vec3 tint=mix(vec3(.823,.846,.82),vec3(1.128,1.164,1.236),house.b);
      diffuseColor.rgb*=rolled*tint*mineralWash*(.748+.318*dusty);
      heightRelief+=.022*(ridge-.412*course)*lod;
      shininess=.626;
    }
    if(substance==MAT_PAINT||substance==MAT_SHUTTER){
      vec3 tint=mix(vec3(1.064,.815,.722),vec3(.827,1.076,1.241),house.g);
      diffuseColor.rgb*=tint*bleached*(.658+.506*dusty);
      if(substance==MAT_SHUTTER){
        float open=1.-smoothstep(.024,.119,pixelSpan);
        float slat=fract(localSite.y*14.386);
        float louvre=smoothstep(0.,.21,slat)*(1.-smoothstep(.72,1.,slat));
        diffuseColor.rgb*=1.-open*(.56-.778*louvre);
        heightRelief+=.008*louvre*open;
      }
      shininess=.632;
      reflectance=.131;
    }
    if(substance==MAT_GLASS){
      vec3 incoming=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-incoming,normalize(vNormal)),viewMatrix);
      float grazing=pow(1.-sat(abs(dot(incoming,normalize(vNormal)))),4.);
      vec3 direction=normalize(ray+.006*(film-.46));
      float slot=floor(p.x*.25);
      p.x-=slot*4.;
      float seed=fract(house.r*31.247+.771372*slot);
      float clarity=1.-smoothstep(.032,.149,pixelSpan);
      float blind=pow(fract(seed*5.462),2.)*.756;
      vec3 interior=mix(vec3(.068,.057,.042),room(p,seed,blind),clarity);
      vec3 mirror=waterfront(direction,1.91+2.83*(1.-clarity));
      vec3 pane=vec3(.77,.925,.979)*(.733+.311*seed);
      float fresnel=.174+.722*grazing;
      scatter+=(interior*(1.-fresnel)*(.68+.338*evening)+mirror*fresnel)*pane;
      diffuseColor.rgb*=.071;
      shininess=.139+.052*stain;
      metal=.044;
      heightRelief=0.;
    }
    if(substance==MAT_AWNING||substance==MAT_CANVAS){
      float lane=1.-smoothstep(.218,.268,abs(fract(p.x*1.84)-.5));
      float ink=1.-smoothstep(.073,.391,footprint.x);
      vec3 canvas=mix(diffuseColor.rgb,vec3(.834,.767,.63),mix(.49,lane,ink));
      if(substance==MAT_CANVAS)canvas=diffuseColor.rgb;
      diffuseColor.rgb=canvas*(.762+.246*dusty)*mineralWash;
      scatter=canvas*(.096+.07*house.y);
      heightRelief=0.;
    }
    if(substance==MAT_SIGN){
      diffuseColor.rgb=texture2D(guideAtlas,p).rgb*(.811+.189*dusty);
      heightRelief=0.;
      shininess=.517;
      scatter=diffuseColor.rgb*.074;
    }
    if(substance==MAT_LAMP){
      scatter=diffuseColor.rgb*(.19+1.22*evening);
      shininess=.219;
    }
    if(substance==MAT_LEAF){
      diffuseColor.rgb*=.622+.872*film.r+.352*stain;
      scatter=.187*diffuseColor.rgb;
    }
  }else if(substance==MAT_STONE){
    diffuseColor.rgb*=.516+.485*smoothstep(-2.2,.78,localSite.y);
  }
`;function k1(s,e,t,o=[1215,1500]){const a={guideAtlas:{value:t},endView:{value:o}};for(const n of["alps","air","storm","windEast","middayMap","veilMap","duskMap","greyMap"])a[n]=e[n];return ol(s,e,{uniforms:a,vertex:`uniform vec2 endView;
`+cl,placement:hd,functions:dd,paint:ud})}function pd(){const s=new go,e=14208449,t=12151112;s.box(-1.28,-1.686,0,8.18,20.39,6.111,16772309,F.port),s.box(-1.28,8.507,0,8.47,.283,6.394,e,F.trim);const o=-5.688,a=3.122,n=i=>U(i,9.988,0);for(const i of[-1,1]){const r=l=>U(l,8.618,i*3.369);s.quad(r(o),r(a),n(o),n(a),t,F.tile);const f=i<0?o+.253:a-.253;s.triangle(U(f,8.522,-3.137),U(f,8.522,3.137),n(f),e,F.trim)}return s.box(4.157,-2.81,.09,4.17,17.134,5.052,12887685,F.port),s.box(4.127,5.822,.09,4.47,.399,5.326,12235170,F.trim),s.box(4.39,6.691,-.467,2.221,1.646,2.11,e,F.trim),s.box(-3.46,9.56,1.06,.77,1.747,.933,e,F.trim),s.box(-.37,-4.21,4.512,7.707,13.437,3.806,14991509,F.port),s.box(-.37,2.534,4.512,7.86,.239,4.112,15919326,F.trim),s.build()}function md(){const s=new go,e=15854039;s.box(.012,-2.971,-.541,11.186,17.483,6.132,e,F.port),s.box(0,5.893,-.543,11.429,.388,6.35,15193792,F.trim),s.box(-2.967,7.199,-1.065,4.74,2.491,4.269,15921133,F.port),s.box(-2.951,8.524,-1.025,5.009,.236,4.52,e,F.trim),s.box(1.797,-4.335,3.729,6.285,14.068,3.34,14457451,F.port),s.box(1.82,2.751,3.73,6.897,.424,3.691,10705475,F.tile),s.box(0,-3.721,0,13.199,7.825,12.853,9800314,F.stone);for(const[t,o,a]of[[5.87,3.223,7.438],[-4.804,4.027,6.114]])s.rod(U(t,-.4,o),U(t,a*.76,o),.819,3295023,F.leaf,4,1,.562),s.rod(U(t,a*.76,o),U(t,a,o),.562,4215351,F.leaf,4,1,.038);return s.build()}function gd(s,e,t){const o=[0,0];for(let a=0;a<s.length-1;a++){const n=s[a],i=n.s;if(!(oe(i,15)||n.water>.002||n.trail>.6||n.y<3))for(const r of[-1,1]){const f=r<0?746:1386;for(let l=6;l*15<=f;l++){const c=i*2393+l*461+r*8719,h=l*15,u=r>0&&h>212&&h<680&&oe(i,8192)>469&&oe(i,8192)<1150,d=D(0,1,n.town)*D(283,99,h),p=te((i+.43*h)*.0037,17+r*41)+te((h-.284*i)*.0048,77+r*13)*.828,m=G(d,u?.972:0,D(1.056,1.426,p));if(ae(c)>.959*m)continue;const g=r*(h+2.993*ae(c+33)),x=it(n,g),v=e(n,g,0,x,o);if(v<3.77||v>146||!Number.isFinite(v))continue;const w=Math.hypot(o[0],o[1]);if(w>.846||v<3.23+w*4.78)continue;const b=D(36,7,v)*.629+D(98,27,v)*.54+d*.368;if(ae(c+442)>b-.174*w)continue;const y=Math.atan2(o[0],o[1])+.289*(ae(c-548)-.5)+_*+(ae(c+46)>.531),k=.774+.329*ae(c-231),z=ae(c+11)>.927?1.657:.581+.754*ae(c+5);t(ae(c+519)>.481?"harbour":"courtyard",x,v+1.831*w,-a,k,z,k,y,.713+.499*ae(c+193)),e.shade(n,g,12.284*k,.707)}}}}const Ct=[-1,1],Zs=2.87,ot=15129025,rt=10062971,We=3619640,vd=11820350,xd=3424321,ur=[[6.64,5.42,2,0,15918547,2651246,3499626,0],[7.56,5.42,3,1,14852208,3559241,10896941,1],[5.2,5.46,2,2,14404013,3168373,0,0],[7.43,5.62,3,2,16312251,2324357,0,1],[6.52,5.43,2,1,13141359,4478797,0,0],[7.71,5.67,2,0,16115675,7233876,4743248,1],[5.62,5.46,3,0,14793587,4673604,0,0],[7.5,5.83,3,1,14278870,3563124,4617345,0],[6.41,5.76,2,2,15584149,7095875,0,1],[7.21,5.42,3,0,14862777,3567978,0,1]],ll=ur.length;function wd(s){const[e,t]=ur[s],o=e<6?2:3,a=s%3===1?0:1;return U(-e*.5+e*(a+.5)/o,.132,t*.5+.987)}function fl(s,e,t,o,a){for(let n=e;n<s.pos.length;n+=3){const i=s.pos[n],r=s.pos[n+2];s.pos[n]=[i,o+r,-i,-o-r][t],s.pos[n+2]=[a+r,-i,-a-r,i][t]}}function bd(s,e,t,o,a){s.box(e,t,o,1.076,.201,.267,vd,F.tile),s.box(e,t+.102,o,1.174,.079,.326,13399116,F.paint);const n=[10368324,12923985,15190446,12009525][a&3];for(let i=0;i<25;i++){const r=e-.536+ae(a+32*i)*1.063,f=t+.178+.12*ae(a+197*i),l=o+.078+ae(a+191+i)*.182,c=U(r,f,l),h=U(.052+.066*ae(a+32*i+7),0,.025),u=U(r+.066*S(a+i),f-.278*ae(i*14+81+a),l+.144),d=[3625257,7569732,2311453,5399332][i&3];s.triangle(c.clone().sub(h),c.clone().add(h),u,d,F.leaf),!(i%3)&&s.triangle(c.clone().add(U(-.078,.024,.044)),c.clone().add(U(.067,.077,.036)),c.clone().add(U(.016,-.071,.072)),n,F.leaf)}}function yd(s,e,t){const o=t*.487;s.box(0,e-.104,.441,o*2+.15,.159,1.128,rt,F.stone),s.box(0,e-.02,.464,o*2+.204,.114,1.137,ot,F.trim);for(const n of[.163,.769,.942])s.box(0,e+n,.936,o*2,.037,.062,We,F.steel);const a=Math.ceil(o*2/.176);for(let n=1;n<a;n++){const i=(2*n/a-1)*o;s.box(i,e+.533,.931,.024,.783,.025,We,F.steel),n%4===0&&s.box(i,e+.542,.929,.041,.79,.057,We,F.steel)}for(const n of Ct){s.box(n*o,e+.497,.933,.064,.967,.067,We,F.steel),s.box(n*o,e+.936,.443,.044,.049,.973,We,F.steel),s.box(n*o,e+.153,.443,.044,.049,.973,We,F.steel);for(let i=1;i<5;i++)s.box(n*o,e+.538,.188*i,.024,.796,.024,We,F.steel);s.beam(U(n*o*.861,e-.668,.037),U(n*o*.861,e-.164,.785),.176,.216,rt,F.stone)}}function kd(s,e,t,o){const a=e*.458,n=o===5?F.canvas:F.awning,i=(f,l)=>U(f,2.979-.294*l-.254*l*l,.097+1.421*l);s.box(0,2.993,.069,a*2+.19,.134,.261,10327172,F.steel);for(let f=0;f<5;f++){const l=f*.2,c=l+.2;s.quad(i(-a,l),i(a,l),i(-a,c),i(a,c),t,n,.821+.13*l,0,l*1.513,a*2,.303)}const r=Math.round(a*4);for(let f=0;f<r;f++){const l=2*a*f/r,c=2*a/r,h=(u,d)=>U(l-a+u*c,2.433-d,1.518);s.quad(h(0,0),h(1,0),h(0,.164),h(1,.164),t,n,.884,l,0,c,.164),s.quad(h(0,.164),h(1,.164),h(.137,.229),h(.863,.229),t,n,.941,l,.164,c,.065)}for(const f of Ct){const l=f*(a-.104);s.beam(U(l,1.922,.064),U(l,2.436,1.513),.034,.061,We,F.steel),s.beam(U(l,2.956,.092),U(l,2.425,1.513),.054,.046,rt,F.steel)}s.box(0,2.418,1.449,2*a,.034,.053,We,F.steel)}function La(s,e,t,o,a,n,i,r,f=1){const l=(c,h,u)=>U(e+c*a*.5,t+h*n*.5,o+u*i*.5);s.quad(l(-1,-1,1),l(1,-1,1),l(-1,1,1),l(1,1,1),r,F.paint,f);for(const c of Ct)n>a?s.quad(l(c,-1,-1),l(c,-1,1),l(c,1,-1),l(c,1,1),r,F.paint,f*.81):s.quad(l(-1,c,-1),l(-1,c,1),l(1,c,-1),l(1,c,1),r,F.paint,f*.81)}function zd(s,e,t,o,a,n,i,r,f,l,c,h){const u=e-o*.5,d=e+o*.5,p=t-a*.5,m=t+a*.5,g=n==="door",x=n==="shop",v=a>1.71,w=.59+.23*ae(i*427+f*73+r*317+l*103),b=h?-.168:-.069,y=(T,A)=>U(T,A,0),k=(T,A)=>U(T,A,b);for(const T of[u,d])s.quad(y(T,p),k(T,p),y(T,m),k(T,m),ot,F.trim,w);for(const T of[p,m])s.quad(y(u,T),y(d,T),k(u,T),k(d,T),ot,F.trim,w*.783);if(s.quad(k(u,p),k(d,p),k(u,m),k(d,m),g?c:xd,g?F.paint:F.glass,1,g?0:4*(r*23+l*7+f),0,1,1),!h){g||s.box(e,p,.061,o+.194,.099,.207,ot,F.trim);return}if(x||s.box(e,m+.063,.026,o+.298,.121,.151,ot,F.trim),s.box(e,p-.038,.052,o+.261,.094,.297,ot,F.trim),g){for(const T of[-1,1])for(const A of[-1,1])s.box(e+T*.217*o,t+A*a*.222,b+.023,o*.357,a*.392,.027,c,F.paint,.733),s.box(e+T*.217*o,t+A*a*.222,b+.046,o*.295,a*.348,.022,c,F.paint,1.19);s.box(e+o*.32,t,b+.101,.047,.239,.099,12290650,F.steel),s.box(e,p-.123,.334,o+.402,.127,.751,rt,F.stone),s.box(e,p-.246,.612,o+.759,.142,1.104,rt,F.stone);return}const z=x?c:i%3?12498335:14210239;La(s,e,t,b+.024,.054,a,.055,z),La(s,e,t+a*.166,b+.039,o,.046,.058,z);for(const T of Ct)La(s,e+T*(o*.5-.031),t,b+.047,.073,a,.094,z,.923);if(x)return;const M=ae(i*49+r*317+f*73+l*17+21),C=M<.134&&!v;if(!(M>.913))for(const T of Ct){const A=C?_:.094+.291*ae(i*301+T*89+r*23+f+l*17),P=(j,I=0)=>U(e+T*(o*.5+j*E(A)),t+I,.092+j*S(A)),R=o*.48;s.beam(P(0),P(R),.049,a+.041,c,F.shutter);for(const j of Ct)s.beam(P(0,j*a*.479),P(R,j*a*.479),.071,.088,c,F.paint,1.08,0);const N=P(R*.943);La(s,N.x,t,N.z,.051,a,.067,c,.827)}}function Sd(s,e,t,o,a,n,i,r,f,l,c){const h=a%2,u=a===0,d=c&&a!==2,p=h||e<6?2:3,m=e/p;let g=0,x=0;const v=(w,b,y,k,z=1)=>{b-w<.001||k-y<.001||s.quad(U(w,y,0),U(b,y,0),U(w,k,0),U(b,k,0),i,F.facade,z,(w-g)/m,y-x,(b-w)/m,k-y)};for(let w=0;w<o;w++){const b=.248+w*Zs,y=b+Zs,k=u&&w===1&&l&&c;for(let z=0;z<p;z++){const M=-e*.5+z*m,C=M+m;g=M,x=b;const T=M+m*.5,A=!w&&u&&z===(n%3===1?0:1),P=!w&&!A&&u&&f&&c,R=k||u&&w===1&&(n===4||n===7),j=b+(A?.061:P?.29:R?.127:.696),I=b+(A?2.32:P?2.423:R?2.311:2.207),O=A?1.121:P?m*.816:R?1.094:h?.89:1.036,q=T-O*.5,Q=T+O*.5,X=w===o-1?.247:.004;if(v(M,q,b,y-X),v(Q,C,b,y-X),v(q,Q,b,j),v(q,Q,I,y-X,.933),v(M,C,y-X,y,w===o-1?.744:1),zd(s,T,.5*(j+I),O,I-j,A?"door":P?"shop":"window",n,a,z,w,r,d),!(!d||!u||w!==1)){if(R&&!k){s.box(T,j+.891,.256,O+.209,.046,.057,We,F.steel),s.box(T,j+.019,.178,O+.297,.103,.356,rt,F.stone);for(let $=-4;$<=4;$++)s.box(T+$*.152,j+.455,.257,.024,.889,.026,We,F.steel)}(n+z)%3!==0&&n!==7&&bd(s,T,j+(k?.615:-.146),k?.974:.174,n*113+z*7)}}k&&yd(s,b,e)}if(u&&f&&c&&(kd(s,e,f,n),Mh(s,-e*.5+.154,0,6+n%2)),d){if(n%3===1||n===8){for(const b of Ct){const y=b*(e*.5-.134);s.box(y,t*.5+.086,.024,.313,t-.086,.063,ot,F.stone)}for(let b=1;b<o;b++)s.box(0,b*Zs+.21,.026,e+.08,.139,.141,ot,F.trim)}const w=e*.5-.216;s.rod(U(w,.061,.096),U(w,t-.401,.096),.061,8875869,F.steel,7),s.rod(U(w,t-.402,.096),U(w,t+.036,.337),.061,8875869,F.steel,7);for(let b=0;b<o;b++)s.box(w,b*Zs+1.628,.064,.163,.054,.208,We,F.steel)}}function Md(s,e,t,o,a,n,i,r){const f=[11098424,11292470,12149304,9914932,12150848][n%5];if(s.box(0,o+.015,0,2*e+.346,.199,2*t+.338,ot,F.trim),a===0){for(const h of Ct)s.box(0,o+.32,h*t,2*e,.464,.178,i,F.wall),s.box(h*e,o+.32,0,.18,.464,2*t+.172,i,F.wall),s.box(0,o+.57,h*t,2*e+.179,.079,.268,rt,F.slate),s.box(h*e,o+.57,0,.268,.079,2*t+.268,rt,F.slate);if(s.box(-1.054,o+.979,-.687,2.778,1.746,2.319,i,F.wall),s.box(-1.054,o+1.913,-.687,3.062,.172,2.551,ot,F.trim),r){s.box(-1.451,o+.977,.497,.806,1.623,.103,5461846,F.shutter);for(const h of Ct)s.rod(U(-1.064+h*1.24,o+2.003,-.67),U(-1.064+h*1.24,o+2.861,-.67),.023,We,F.steel,5);s.beam(U(-2.323,o+2.826,-.684),U(.216,o+2.826,-.684),.039,.047,We,F.steel)}}else{const h=a===2,u=e+.292,d=t+.331,p=h?e*.49:u,m=g=>U(g*p,o+1.403,0);for(const g of Ct){const x=v=>U(v*u,o+.065,g*d);if(s.quad(x(-1),x(1),m(-1),m(1),f,F.tile),h?s.triangle(U(g*u,o+.065,-d),U(g*u,o+.065,d),m(g),f,F.tile):s.triangle(U(g*e,o+.08,-t-.221),U(g*e,o+.08,t+.221),U(g*e,o+1.389,0),i,F.wall,.811),s.box(0,o+.023,g*d,2*u,.116,.109,7360573,F.steel),r&&h)for(const v of Ct)s.rod(x(v),m(v),.081,f,F.tile,6,1.168)}s.rod(m(-1),m(1),.125,f,F.tile,8,1.128)}const l=e*.616;if(s.box(l,o+.942,-1.303,.736,1.741,.714,i,F.wall),s.box(l,o+1.877,-1.303,.901,.126,.886,rt,F.trim),!r)return;for(const h of Ct)s.rod(U(l+.191*h,o+1.931,-1.303),U(l+.191*h,o+2.358,-1.303),.154,f,F.tile,7,1,.118);if(n%3!==1)return;const c=(h,u=0)=>U(l+.259,o+h,-1.781+u);s.rod(c(1.491),c(3.932),.029,We,F.steel,5),s.beam(c(3.776,-.791),c(3.776,.791),.023,.038,We,F.steel);for(let h=-2;h<3;h++){const u=c(3.786,h*.362);s.box(u.x,u.y,u.z,.932-.116*h,.027,.024,We,F.steel)}}function Kn(s,e=!0){const t=new go,[o,a,n,i,r,f,l,c]=ur[s],h=n*Zs+.248;t.box(0,-5.876,0,o+.269,11.957,a+.256,rt,F.stone),t.box(0,.168,0,o+.43,.159,a+.504,ot,F.trim);for(let u=0;u<4;u++){const d=t.pos.length;Sd(t,u%2?a:o,h,n,u,s,r,f,l,c,e),fl(t,d,u,o*.5,a*.5)}return Md(t,o*.5,a*.5,h,i,s,r,e),t.build()}function Cd(s){const o=(a,n,i)=>U(n*S(a),8.944+n*E(a),i);for(let a=0;a<48;a++){const n=a*K/48,i=(a+1)*K/48;s.triangle(U(0,8.944,.146),o(n,1.174,.146),o(i,1.174,.146),ot,F.trim),s.quad(o(n,1.132,.161),o(i,1.132,.161),o(n,1.322,.137),o(i,1.322,.137),2247767,F.paint),s.quad(o(n,1.322,.137),o(i,1.322,.137),o(n,1.322,-.011),o(i,1.322,-.011),rt,F.stone),a%4===0&&s.beam(o(n,.891,.18),o(n,1.05,.18),.081,.069,We,F.paint)}for(const[a,n]of[[-.961,.83],[1.171,.662]])s.beam(o(a,-.093,.21),o(a,n,.21),.083,.113,We,F.steel)}function Dd(){const s=new go,e=15589833;s.box(0,-4.251,0,5.163,9.254,5.163,rt,F.stone),s.box(0,5.791,0,4.438,11.203,4.438,e,F.wall);for(const t of[.469,6.71,10.997,15.33])s.box(0,t-.155,0,4.811,.223,4.811,rt,F.slate),s.box(0,t,0,5.032,.194,5.032,ot,F.trim);for(let t=0;t<4;t++){const o=s.pos.length;Cd(s);for(const a of Ct)s.box(a*1.931,5.563,.038,.367,10.852,.184,ot,F.trim),s.box(a*.419,3.821,.057,.114,2.682,.206,rt,F.stone),s.box(a*1.716,13.146,-.156,1.021,4.019,.627,e,F.wall),s.box(a*1.471,13.231,.234,.468,4.061,.247,ot,F.trim),s.box(a*1.541,13.017,.158,.858,.191,.647,rt,F.slate);s.box(0,3.832,.037,.771,2.482,.078,3295300,F.shutter),s.box(0,2.558,.153,1.133,.187,.435,ot,F.trim);for(let a=0;a<16;a++){const n=(f,l,c)=>U(E(f*_/16)*l,13.12+S(f*_/16)*l,c),i=n(a,1.24,.027),r=n(a+1,1.24,.027);s.quad(i,r,U(i.x,15.231,i.z),U(r.x,15.231,r.z),e,F.wall),s.quad(i,r,n(a,1.24,-.457),n(a+1,1.24,-.457),rt,F.trim,.592),s.quad(n(a,1.24,.224),n(a+1,1.24,.224),n(a,1.444,.237),n(a+1,1.444,.237),ot,F.stone)}fl(s,o,t,2.224,2.224)}s.rod(U(0,12.188,0),U(0,13.544,0),.873,9464120,F.steel,16,1,.565),s.rod(U(0,12.005,0),U(0,12.201,0),1.057,11965016,F.steel,16,1,.871),s.rod(U(0,13.416,0),U(0,15.217,0),.121,We,F.steel,6),s.rod(U(0,15.321,0),U(0,16.488,0),2.13,e,F.trim,20,1,2.013);for(let t=0;t<32;t++){const o=(a,n)=>{const i=a*K/32,r=n*_/16,f=2.103*E(r);return U(f*E(i),16.386+2.364*S(r),f*S(i))};for(let a=0;a<7;a++)s.quad(o(t,a),o(t+1,a),o(t,a+1),o(t+1,a+1),3042433,F.tile,.949+.128*ae(t+177));if(s.triangle(o(t,7),o(t+1,7),o(0,8),3042433,F.tile),t%4===0)for(let a=0;a<8;a++)s.rod(o(t,a),o(t,a+1),.049,9993559,F.steel,5)}return s.rod(U(0,18.641,0),U(0,19.72,0),.128,10980435,F.steel,9,1,.043),s.build()}function Td(s,e,t){const o=Sh(),a=k1(e,t,o);s("harbour",pd(),a,!1,1540),s("courtyard",md(),a,!1,1540);for(let n=0;n<ll;n++)s("villa"+n,Kn(n),a,!0,1540);s("rooftops",Kn(1,!1),a,!1,1540),s("terraces",Kn(3,!1),a,!1,1540),s("tower",Dd(),a,!0,1540),Ah(s,k1(e,t,o,[297,392]))}function Ad(s,e,t,o){gd(s,e,t);for(let a=0;a<s.length-1;a++){const n=s[a];if(n.town<.255||n.softness<.99)continue;const i=al(n.s),r=1289+i*1471,f=oe(i,3)===1;if(n.s===r-19&&n.town>.6&&oe(i,3)!==2){const l=-(n.width+15),c=it(n,l);e.shade(n,l,6.1,.714),t("tower",c,e(n,l)-.16,-a,1.12,1.12,1.12,n.yaw+_/2)}Rh(n,a,t);for(const l of[-1,1])for(let c=0;c<5;c++){const h=[16,19,17,23,31][c];if(oe(n.s+c*13+l*17,h)!==0||l<0&&c===1&&J(n.s-r+19)<9)continue;const u=l<0?.927:f?.827:.574;if(o()>u*Z(1,n.town*1.28))continue;const d=c===0,p=d?(6.37+1.44*o())*Math.hypot(1,n.dx):[0,18,31,48,70][c]+o()*3.782,m=l*(n.width+p),g=it(n,m),x=e(n,m);if(x<.45||!Number.isFinite(x))continue;const v=J(e(n,m+3)-e(n,m-3));if(v>5.12||x>n.y+19&&c>2)continue;const w=.84+o()*.337,b=Y(ae(n.s+i*431+c*73+l*1963)*ll),y=n.yaw-l*_*.5+(o()-.5)*(d?.29:.74),k=c<1?"villa"+b:b%2?"rooftops":"terraces";e.shade(n,m,6.75*w,.61);const z=.843+o()*.216,M=x+.239+v*.127,C=w*(.91+o()*.25);t(k,g,M,-a,w,C,w,y,z),d&&Ph(s,wd(b),g,M,a,w,C,y,l)}}Uh(s,e)}function Rd({path:s,j:e,side:t,route:o,root:a,away:n,angle:i,tilt:r,w:f,h:l,positions:c}){const h=s[e];let u=h.width+n;const d=Math.cos(i),p=Math.sin(i),m=Math.cos(r),g=Math.sin(r),x=s.length-1,v=[],w=z=>s[z]??(v[z+x]??=o.sample(h.s+z-e,!1)),b=a(u*t);let y=u,k=u;for(let z=0;z<c.length;z+=3){const M=c[z]*f,C=c[z+1]*l,T=c[z+2]*f,A=M*m-C*g,P=d*A+p*T,R=g*M+m*C,N=p*A-d*T,j=e+N,I=Math.floor(j),O=j-I,q=I<0||I>x?w(I):s[I],Q=I<-1||I>=x?w(I+1):s[I+1],$=(q.x+O*(Q.x-q.x)-h.x+t*(q.width+O*(Q.width-q.width))-P)*t+.36;$<=u||(k=Math.max(k,$),b+R<q.y+O*(Q.y-q.y)+5.25&&(y=Math.max(y,$)))}return y>u&&a(y*t)<b-.08&&(y=k),y*t}const hl=new WeakMap,Fd=ze(16776684);function Pd(s,e){const t=new ue({vertexColors:!0,side:he,roughness:.982,map:s.canopy,alphaTest:.341});return t.onBeforeCompile=o=>{Object.assign(o.uniforms,{tide:e.now,advance:e.zTravel}),o.vertexShader=`varying vec3 pos;uniform float tide,advance;
`+o.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec4 v=vec4(position,1.);
        #ifdef USE_INSTANCING
          v=instanceMatrix*v;
        #endif
        pos=(modelMatrix*v).xyz;
        // Accumulate an integer number of gusts in 92,160 m.
        float phase=(pos.z+advance)*(6.28318530718/92160.);
        float gust=.75*sin(tide*1.7+10854.*phase+pos.x*.515)+
                     .37*sin(tide*2.22+7334.*phase+pos.y*.74);
        transformed.x+=.036*fract(uv.y*4.)*gust;
        #ifndef USE_INSTANCING
          float dist=distance(cameraPosition,pos);
          float forest=1.-step(.5,uv.y);
          float fade=mix(5.1*smoothstep(82.,141.,dist),34.*smoothstep(578.,818.,dist),forest);
          transformed.y-=fade;
        #endif
      `),o.fragmentShader=`varying vec3 pos;uniform float tide,advance;
`+os+`
`+o.fragmentShader.replace("#include <fog_fragment>",Bs).replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <color_fragment>",`
        #include <color_fragment>
        float tone=dot(diffuseColor.rgb,vec3(.24,.67,.09));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(tone),.206)*vec3(.90,.80,1.11);
        // Distinguish the cooler understorey and the sunlit leaf tips.
        if(vMapUv.y<.50&&(vMapUv.y>.25||vMapUv.x<.50))
          diffuseColor.rgb*=vec3(.368,.744,.592);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float shadow=cloudShade(pos,tide,advance);
        reflectedLight.directDiffuse*=shadow;
        reflectedLight.directSpecular*=.028;
        reflectedLight.indirectSpecular*=.028;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.106;
      `)},t}function na(s,e,t,o,a,n,i,r,f,l=0,c=0,h=2,u=0,d=0){const p=i%4*.25,m=1-Y(i/4)*.25,g=a*.5,x=n*S(l),v=.0013,w=Fd.clone().multiplyScalar(f),b=w.clone().multiplyScalar(i>=12?.46:.37);for(let y=0;y<h;y++){const k=r+y*_/h,z=S(k),M=E(k),C=e+x*z,T=t+n*E(l),A=o+x*M,P=V(g*(u*M+d*z),-.74*n,.74*n),R=s.add(e-g*M,t-P,o+g*z,p+v,m-.25+v,b);s.add(e+g*M,t+P,o-g*z,p+.25-v,m-.25+v,b),s.add(C-g*M,T+c-.53*P,A+g*z,p+v,m-v,w),s.add(C+g*M,T-c+.53*P,A-g*z,p+.25-v,m-v,w),s.quad(R,R+1,R+2,R+3)}}function Ud(s,e,t){const o=new mt,a=ye(s),{wood:n,canopy:i}=t.trees[e],r=8+e*2,f=e?1.94:-.29;for(let u=0;u<i.length;u+=5){const d=i[u],p=i[u+1],m=i[u+2],g=i[u+3],x=i[u+4]*(1.29+a()*.247),v=(a()-.52)*1.38,w=a()*K,b=(.51+a()*.54)*(.17+g*1.12);na(o,d,p-x*.46*E(v),m,x*1.07,x,r+(a()<.61?1:0),w,b,v,(a()-.5)*x*.39,2)}const l=o.build(!1),c=l.attributes.position,h=l.attributes.normal;for(let u=0;u<c.count;u++){const d=U(c.getX(u)*.48,.68+(c.getY(u)-5)*.41,(c.getZ(u)-f)*.5);d.x+=.67*h.getX(u),d.y+=.464*h.getY(u),d.z+=.67*h.getZ(u),d.normalize(),h.setXYZ(u,d.x,d.y,d.z)}return[n,l]}function Ed(s,e){const t=new ue({vertexColors:!0,map:s,roughness:.82,alphaTest:.32,side:he});return t.onBeforeCompile=o=>{Object.assign(o.uniforms,{tide:e.now,advance:e.zTravel});const a=`varying vec3 pos;uniform float tide,advance;
`;o.vertexShader=a+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      pos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      float phase=(pos.z+advance)*(6.28318530718/92160.);
      transformed.x+=.043*max(0.,position.y)*sin(1.9*tide+10129.*phase+.53*pos.x);
      transformed.y-=3.6*smoothstep(58.,91.,distance(cameraPosition,pos));
    `),o.fragmentShader=a+os+`
`+o.fragmentShader.replace("#include <fog_fragment>",Bs).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float shade=cloudShade(pos,tide,advance);
        reflectedLight.directDiffuse*=shade;
        reflectedLight.directSpecular*=.56*shade;
        reflectedLight.indirectDiffuse+=.154*diffuseColor.rgb;
      `)},t}function Vd(s,e,t,o){const a=ye(Y(e[0].s*7919+t.seed*67+67491)),n=[0,0];for(let i=0;i+1<e.length;i++){const r=e[i];if(!(r.softness<.995||r.water>.025||r.y<.18||r.town>.516))for(const f of[-1,1]){const l=te(.059*r.s+f*176)+.25*r.jungles;if(a()>(.17+.41*l)*(1-.61*r.high))continue;const c=a()<.55+.274*r.jungles,h=Y(a()*2)+(c?0:2),u=c?1.57+a()*1.22:.657+a()*.72,d=u*(c?.647:.96),p=d*Math.hypot(1,r.dx)+.18+a()**1.72*(c?1.56:3.45),m=f*(r.width+p),g=r.x+m,x=o(r,m,0,g,n);if(x<.06||Math.hypot(...n)>1.106)continue;const v=(.73+a()*.493)*ia(n);o.shade(r,m,d*1.62,.48),s("leaf"+h,g,x-.034,-i,u,u,u,K*a(),v,.35*Math.atan(n[0]))}}}function Ld(){const s=new mt,e=ye(6382),t=ze(5865016),o=ze(8562494),a=ze(3231795);for(let n=0;n<21;n++){const i=n*2.399+.11*e(),r=S(i),f=E(i),l=1.83+e()*1.21,c=.18*l;let h;for(let u=0;u<=8;u++){const d=u/8,p=c*S(_*d)**.76*.47+.003,m=d*l*(.35+n*.023),g=l*(d*(1.55-.038*n)-.744*d*d)-.07,x=m*f,v=m*r,w=s.add(x-r*p,g,v+f*p,0,d,a);s.add(x,g+.31*p,v,.5,d,o),s.add(x+r*p,g,v-f*p,1,d,t),u&&(s.quad(h,h+1,w,w+1),s.quad(h+1,h+2,w+1,w+2)),h=w}}return s.build(!0)}function z1(s,e){const t=new ue({vertexColors:!0,side:he,roughness:.75});return t.customProgramCacheKey=()=>e?"strappy leaves":"palm leaves",t.onBeforeCompile=o=>{Object.assign(o.uniforms,{tide:s.now,advance:s.zTravel});const a=`varying vec3 pos;varying vec2 blade;uniform float tide,advance;
`;o.vertexShader=a+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      blade=uv;
      pos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      float phase=(pos.z+advance)*(6.28318530718/92160.);
      float wave=sin(2.17*tide+7875.*phase+.538*pos.x);
      float wag=sin(tide*3.55+14149.*phase+pos.x+pos.y*.77);
      float weight=${e?"uv.y*uv.y":"smoothstep(.382,4.52,length(position.xz))"};
      transformed.x+=weight*(.131*wave+.063*wag);
      transformed.y+=weight*(.051*wave+.072*wag);
      transformed.z+=weight*.054*wag;
    `),o.fragmentShader=a+os+`
`+o.fragmentShader.replace("#include <fog_fragment>",Bs).replace("#include <color_fragment>",`
        #include <color_fragment>
        ${e?`
        float r=abs(blade.x-.5)*2.;
        float veins=blade.y*218.-r*3.4+sin(blade.x*8.)*1.72;
        float lines=1.-smoothstep(.4,3.5,fwidth(veins));
        float rib=smoothstep(.947,.998,1.-r);
        diffuseColor.rgb*=.71+.47*blade.y+.144*rib+lines*(.153*sin(veins)+.096*cos(1.28*veins));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.72,1.09,.68),
          smoothstep(.817,.974,r+.14*sin(6.94*blade.y)));
        `:`
        diffuseColor.rgb*=.87+.32*blade.y;
        `}
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float shade=cloudShade(pos,tide,advance);
        reflectedLight.directDiffuse*=shade;
        reflectedLight.directSpecular*=.383*shade;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.173;
      `)},t}const ia=s=>.51+.51*D(-.48,.59,(.74-.45*s[0]-.63*s[1])/Math.hypot(1,s[0],s[1]));function Bd(s,e,t,o){const a=ye(Y(e[0].s*7479+t.seed*5387+47737)),n=[0,0];for(let i=0;i+3<e.length;i+=3)for(const r of[-1,1])for(let f=0;f<23;f++){const l=i+Y(a()*3),c=e[l];if(c.presence<.993||c.water>.035)continue;const h=11+2.8*(a()+f)**1.44;if(h<45&&c.town>.3)continue;const u=te(.023*c.s+.017*h+17*r)+.588*te(.036*h-.0098*c.s+181),d=D(.24,.87,u),p=V(.94-.25*c.high-.17*c.trail);if(a()>.62*d*p)continue;const m=(c.width+h)*r,g=G(-l,.77*(a()-.5)),x=it(c,m),v=o(c,m,g,x,n);if(v<2.9)continue;const w=Math.hypot(n[0],n[1]);if(w>1.19||w>.76&&a()<.44)continue;const b=(5.98+a()*8.3)*(.736+.446*D(6,112,h)),y=w>.73||a()<.49,k=v<28&&a()<.71?15:c.trail>.47&&a()<.31?14:a()<.67?12:13,z=b*(y?.776:1.22),M=z*(y?1.24:.962)*(.83+a()*.42),C=(.438+a()*.319)*(.81+d*.224)*ia(n),T=M*.5+z*.11;h<T*Math.hypot(1,J(c.dx)+.57)+1||(o.shade(c,m,M*.994,.684),na(s,x,v-z*(y?.261:.165),-l-g,M,z,k,a()*_,C,.19*(a()-.5),z*(a()-.5)*.138,3,.58*n[0],.58*n[1]))}}const Ks=155;function Nd(s,e,t){const o=Pd(e,t),a=new ue({map:e.bark,roughness:.94,side:he}),n=new ue({map:e.bark,vertexColors:!0,roughness:1}),[i,r]=d3(),f=[];f[2]=r.attributes.position.array,hl.set(o,f),s("palm",i,a,!0,Ks),s("crown",r,z1(t,!1),!0,Ks),s("flax",Ld(),z1(t,!0),!0,132);for(let c=0;c<2;c++){const[h,u]=Ud(635+c*2464,c,e.flora);f[c]=u.attributes.position.array,s("stem"+c,h,n,!0,Ks),s("broad"+c,u,o,!0,Ks)}const l=e.flora.textures.map(c=>Ed(c,t));return e.flora.plants.forEach((c,h)=>s("leaf"+h,c,l[h>>1],!0,96)),o}function jd(s,e,t,o,a,n){const i=new mt,r=[0,0],f=new mt,l=new mt,c=ye(Y(e[0].s*3849+t.seed*919+79081));function h(p,m,g,x,v,w,b,y,k=!0){const z=p.town>.39?1.384:.035,M=.505*w+.122*v,C=Math.min(.53,.6*M*Math.abs(p.curvature)*(1+p.dx*p.dx)**1.5),T=(p.width+G(b,M*Math.hypot(1,Math.abs(p.dx)+C)+z))*m,A=G(-g,c()-.5),P=it(p,T)+p.dx*A,R=-g-A,N=n(p,T,A,P,r)-.08;if(N<.09)return;const j=Math.hypot(r[0],r[1]),I=c()*_,O=(c()-.5)*.21,q=v*(c()-.5)*.17;if(j>1.53&&v>1.9||n.onSteps?.(P,R,M))return;const Q=k?.87:.58;v>1.4&&n.shade(p,T,w*.852,.49),na(k?f:l,P,N-v*(k?.245:.228),R,w,v*(k?1.18:1),x,I,y*.768*ia(r),O,q,k?2:3,Q*r[0],Q*r[1])}function u(p,m,g,x,v,w,b=1){const y=K*c();if(p.town>.39&&(x=G(x,2.36)),n(p,(p.width+x)*m)<.577)return;const k=v===2,z=k?(c()-.51)*.24:(c()-.5)*.113,M=k?w*(.93+c()*.35):w,C=k?w:w*(.8+c()*.47),T=Rd({path:e,j:g,side:m,route:t,root:R=>n(p,R),away:x,angle:y,tilt:z,w:C,h:M,positions:hl.get(o)[v]}),A=p.x+T,P=n(p,T,0,A,r)-(k?.52:.145);P<.33||(n.shade(p,T,2.847*w,.522),k?(na(i,A,P-.39*M,-g,10.7*w,11.29*M,15,y,b*.79*ia(r)),a("palm",A,P,-g,w,M,w,y,b*1.62,z),a("crown",A,P,-g,w,M,w,y,b*1.045,z)):(na(i,A,P-.65*w,-g,10.6*C,(v?10.34:9.93)*w,12+v,y,b*.87*ia(r)),a("stem"+v,A,P,-g,C,w,C,y,b*1.54,z),a("broad"+v,A,P,-g,C,w,C,y,b,z)))}for(let p=0;p+1<e.length;p++){const m=e[p],g=m.s;if(m.softness<.995||m.water>.025||m.y<.16)continue;const x=m.trail>.47;for(const v of[-1,1]){const w=v>0,b=.68+.31*te(.087*g+v*8),y=V(w?.81*m.ridge+.67*m.high:.4*m.ridge+.3*m.high),k=(m.town>.32||m.low>.19||x)&&te(.084*g+v*44)>.563,z=te(g*.12+v*2.31),M=!x&&m.high<.592,C=m.town>.38;if(C){if(c()<.089){const A=6.4+c()*6.8;h(m,v,p,14,A,A*(.314+c()*.175),3.9+c()*2.9,.64,!1)}if(c()<.46){const A=1.47+c()*.87;h(m,v,p,c()<.33?6:4,A,A*(.86+c()*.83),2.218+c()*4.27,b*.89,!1)}if(c()<.39){const A=6.01+c()*7.213;h(m,v,p,c()<.49?13:14,A,A*(.61+c()*.34),12+c()*35,b*.74,!1)}}for(let A=0;A<(C?4:9);A++){const P=.093+c()**2*(A<6?1.4:6.1),R=C?A===3:A>5;if(R&&w&&m.high>.48&&c()<.69)continue;const N=(R?.813+c()*1.54:.31+c()*.73)*(.73+.52*z),j=(R?.81+c()*.65:.33+c()*.453)*(.64+.73*z)*(1-y*.33),I=R?k?5+Y(ae(53+v+Y(g/16))*3):4:c()<.15&&k?3:c()>.5?0:m.jungles>.52?2:1;h(m,v,p,I,j,N,P,b*(.82+c()*.57))}if(M&&c()<.18*(1-y)*(1-.74*m.town)){const A=2.31+c()*2.64,P=.52+c()*.62,R=v*(m.width+G(A,2.61*P*Math.hypot(1,m.dx)+.12)),N=n(m,R);N>.42&&a("flax",m.x+R,N-.12,-p,P,P,P,c()*K,b)}if(c()<.79*(1-.947*m.town)){const A=5.4+c()*16,P=.86+c()*3.54;h(m,v,p,4,P,P*(.9+c()),A,b*(.76+c()*.47))}const T=te(.029*g+v*51)+te(.008*g+v*67)*.46;if(x){if(T>.613&&c()<.29){const A=3.1+c()*17.4,P=5.95+c()*9.6;h(m,v,p,14,P,P*.76,A,b*.89,!1)}}else{const A=(.058+.109*m.jungles)*(1-y*.91);if(T>.473&&m.town<.68&&c()<A){const P=c()<.36?1:0,R=.74+c()*.632;u(m,v,p,2.4+c()*4.14,P,R,b)}M&&(g+(w?1:8))%(C?33:w?18:15)===0&&m.salt<.95&&m.high<.63&&u(m,v,p,1.38+c()*3.29,2,.66+c()*.589,b)}if(!C&&(T>.47||!w))for(let A=0;A<3;A++){if(c()>.42*(.75+.25*T)*(1-.81*y))continue;const P=9.36+c()**1.3*53,R=(6.46+c()*9.84)*(.95+.19*T),N=x?14:m.y<55&&c()>.64?15:12+Y(c()*1.94);h(m,v,p,N,R,R*(.78+c()*.54),P,b*(.53+c()*.57),!1)}}}for(let p=0;p+1<e.length;p++){const m=e[p],g=Y(m.s/83);m.s===g*83+Y(12+57*ae(812+g+t.seed))&&(m.high<.67||m.ridge<.53||m.trail>.1||m.water>0||m.softness<.995||u(m,-1,p,2.12+c(),1,1.04+.314*c(),.88))}Vd(a,e,t,n),Bd(l,e,t,n);const d=(p,m,g,x=-1/0)=>{if(!p.pos.length)return;const v=p.build(!1),w=v.attributes.normal.array;for(let y=0;y<w.length;y+=3){const k=w[y]*.36,z=w[y+2]*.36,M=1/Math.sqrt(k*k+z*z+1);w[y]=k*M,w[y+1]=M,w[y+2]=z*M}const b=new Me(v,o);b.userData.near=x,b.castShadow=g,b.receiveShadow=g,b.userData.range=m,s.add(b)};d(f,143,!0),d(l,822,!1),d(i,822,!1,Ks)}const Id=16777215;function Qd(){const s=new Te;s.cyl([0,-4.86,0],4.137,5.983,10.563,8156522,21),s.cyl([0,.287,0],4.251,4.199,.556,14604483,21),s.cyl([0,1.13,0],3.015,3.327,1.173,11385789,21);for(let e=0;e<4;e++)s.cyl([0,1.86+3.72*e,0],2.67-e*.29,2.96-e*.29,3.72,e===2?14110005:16512740,22);s.cyl([0,15,0],2.53,2.1,.54,2503236,24),s.cyl([0,16.7,0],1.28,1.28,2.9,16766090,16),s.cyl([0,18.8,0],.15,2.12,1.75,12072999,21);for(let e=0;e<16;e++){const t=K*e/16;s.cyl([E(t)*2.4,15.78,S(t)*2.4],.04,.04,1.16,3426392,4),e%2===0&&s.cyl([E(t)*1.32,16.7,S(t)*1.32],.096,.096,2.9,3360600,5)}s.put(new to(2.4,.068,5,24),3426392,[0,16.29,0],[_*.5,0,0]);for(let e=0;e<4;e++)s.box([0,2.3+3.6*e,2.87-.29*e],[.65,1.37,.23],2109504);return s.cyl([0,20.324,0],.039,.089,1.583,15190404,8),s.box([0,1.91,-2.866],[1.229,2.768,.181],10178354),s.box([0,3.449,-2.976],[1.75,.19,.926],16773593),s.build()}function Od(){const s=new Te;s.ball([0,.193,0],[5.18,1.241,1.452],16250867),s.ball([0,.365,0],[5.29,.318,1.477],2180698),s.box([-.61,1.179,0],[4.61,.519,1.79],3564153),s.box([-.61,1.481,0],[4.794,.144,1.967],16774886),s.cyl([0,6,0],.053,.081,12.611,12565426,6);for(let e=0;e<2;e++){const t=e?1:-1,o=new Ce,a=[],n=[],i=[];for(let r=0;r<=8;r++){const f=r/8;for(let l=0;l<=6;l++){const c=l/6,h=.539*S(c*_)*(1-f);if(a.push((.155+4.483*c*(1-.956*f))*t,1.744+f*(e?9.911:8.153),h+.749*t*c*(1-f)),n.push(c,f),l&&r){const u=r*7+l;i.push(u-8,u-7,u,u,u-1,u-8)}}}o.setAttribute("position",new Se(a,3)),o.setAttribute("uv",new Se(n,2)),o.setIndex(i),o.computeVertexNormals(),s.put(o,e?16775134:16118769,[0,0,0]),s.line([t*.25,1.688,0],[t*4.666,1.688,t*.747],.041,.064,11570014),s.line([0,12.135,0],[t*4.875,.915,0],.029,.027,10661043)}return s.build()}function S1(s=!1){const e=new Te;for(let t=0;t<22;t++){const o=t*K/22,a=t%2===0?s?2203554:14240045:s?16774873:16762728,n=new ya(1,3,11,o,K/22+.007),i=n.attributes.position;for(let r=0;r<i.count;r++){let f=i.getY(r),l=(4.02+1.59*f)*(r%4===0||r%4===3?.969:1.03);i.setXYZ(r,i.getX(r)*l,9+5*f,i.getZ(r)*l)}n.computeVertexNormals(),e.put(n,a,[0,0,0])}e.box([0,.5,0],[1.45,1.1,1.45],8673338),e.cyl([0,4.115,0],1.687,.745,1.941,7552297,16),e.box([0,1.063,0],[1.521,.125,1.521],4533537);for(let t of[-1,1])for(let o of[-1,1])e.line([t*.69,1,o*.69],[t*.82,5,o*.82],.046,.06,5649444,4);return e.build()}function Gd(s){const e=new ue({map:s.basalt.diffuse,normalMap:s.basalt.normal,vertexColors:!0,normalScale:new Fe(.842,.842),roughness:.937});return e.onBeforeCompile=t=>{Object.assign(t.uniforms,{moss:{value:s.grass},cover:{value:s.groves}}),t.vertexShader=`varying vec3 stonePoint;
`+t.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      stonePoint=(instanceMatrix*vec4(position,1.)).xyz;
    `),t.fragmentShader=`varying vec3 stonePoint;uniform sampler2D moss,cover;
`+t.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
        vec2 st=stonePoint.xz*.41+vec2(.11,.26)*stonePoint.y;
        float cracks=texture2D(cover,st*.086).g;
        float grass=texture2D(moss,st*.716).g;
        vec3 fern=vec3(.147,.184,.076)*(.33+grass*2.36);
        float soil=smoothstep(.832,1.564,n.y+cracks*.58+grass*.73);
        diffuseColor.rgb*=mix(vec3(1.33,1.31,1.57),4.16*fern,.717*soil);
      `).replace("#include <fog_fragment>",Bs)},e}function M1(s,e,t){const o=new ue({vertexColors:!0,roughness:.92,side:he});return o.customProgramCacheKey=()=>s?"rigging":"balloon",o.onBeforeCompile=a=>{Object.assign(a.uniforms,{clock:e.now,surge:t}),a.vertexShader=`uniform float clock,surge;
`+a.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 center=(modelMatrix*instanceMatrix[3]).xyz;
        float phase=instanceMatrix[3].x*.253+instanceMatrix[3].z*.079;
        ${s?`
          float reach=1.-smoothstep(233.,305.,distance(cameraPosition,center));
          transformed.z+=.036*sin(clock*.858+phase)*position.y;
          transformed.y+=.126*sin(clock*1.781+phase)+.034*cos(clock*1.21+phase)*position.x;
          transformed.y+=surge*(1.34*reach-1.32)/length(instanceMatrix[1].xyz);
        `:`
          transformed.x+=1.962*sin(clock*.115+phase);
          transformed.y+=1.238*cos(clock*.13+phase);
        `}
      `),a.fragmentShader=a.fragmentShader.replace("#include <fog_fragment>",Bs)},o}function Wd(s,e,t,o){for(let a=0;a<s.length-1;a++){const n=s[a];if(n.presence<.99||n.water>.01||n.town>.327)continue;const i=n.bluff>.35||n.softness<.846;if(i&&a%6===0){const m=1.682+o()*3.879,g=-(n.width+G(1.74*m*Math.hypot(1,n.dx),8.64+o()*17.28)),x=e(n,g);x>.3&&(t("stone2",it(n,g),x-.61*m,-a,m,m*(.868+o()*.64),m*1.512,n.yaw+o()*.8,.716+o()*.371),e.shade(n,g,1.53*m,.538))}if(n.softness<.98)continue;if(n.trail<.27&&n.high<.7&&J(n.curvature)>.024&&n.s%9===0){const m=(n.curvature>0?-1:1)*(n.width+.467),g=e(n,m);g>.47&&Vi(n,m>0?1:-1)<.01&&t("post",it(n,m),g,-a,1,1,1,n.yaw)}if(n.trail>.9&&n.s%43===0&&J(n.curvature)>.019){const m=(n.curvature>0?-1:1)*(n.width+.464);t("flag",it(n,m),e(n,m),-a,1,.795,1,n.yaw)}const r=te(n.s*.0336+519);if(o()>.089+.175*r+.164*n.bluff+.121*n.trail)continue;const f=o()<.74||i?-1:1,l=.219+o()**1.56*(.674+1.02*n.bluff+.931*r),c=f*(n.width+l*1.74*Math.hypot(1,n.dx)+o()*2.221+.321),h=e(n,c);if(h<.12)continue;const u=it(n,c),d=n.yaw+(o()-.5)*.545,p=l*(.496+o()*(f<0?1.119:.48));if(t("stone"+Y(o()*2),u,h-.263*p,-a,l,p,l*1.32,d,.792+o()*.412),e.shade(n,c,l*1.658,.466),l>1.02){const m=c*.905;t("stone0",it(n,m),e(n,m)-l*.122,-a+.62,l*.683,l*.443,l*.738,d+.87,.873)}}}function Yd(s,e,t,o){for(let a=0;a<s.length-1;a++){const n=s[a],i=n.s;if(n.air>.836){const h=oe(i-17488,2069);if(h===0||h===64||h===147){const d=(h===64?-1:1)*(26+o()*13),p=h===147?1.417:1.024,m=G(e(n,d)+24,n.y-16+o()*11);t(h===64?"aqua":"balloon",n.x+d,m,-a,p,p,p,o()*K)}continue}if(n.air>.01||n.trail>.2)continue;if(n.surf>.942&&oe(i-11119,2713)===0){const h=n.x-68;t("light",h,1.284,-a,1.11,1.11,1.11,.43);for(let u=0;u<13;u++){const d=K*u/13,p=3.1+o()*2.18,m=o()*5+3;t("stone2",h+m*E(d),-1.589,-a+m*S(d),p,2.3+o()*1.86,p*1.43,o()*K,.9)}}if(n.y>1.31&&n.y<102&&n.town<.29&&oe(i-10549,8203)===0){const h=-n.width-13.11;t("light",it(n,h),e(n,h)-.415,-a,1,1,1,n.yaw+.63)}if(n.y>158||n.surf>.01&&n.surf<.97||oe(i-173,317)!==0)continue;const r=n.surf>.97,f=r?-57-o()*6:G(68,1.43*n.y)+o()*89;if(e(n,f)>-2.1)continue;const l=it(n,f),c=r?1:1+Y(o()*3);for(let h=0;h<c;h++){const u=.91+o()*.66;e(n,f+h*17)>-.88||t("boat",l+h*(16+o()*12),-.23,-a+(o()-.5)*46,u,u,u,(o()-.5)*2.15,.95+o()*.23)}}}class qd{constructor(e,t,o){this.scene=e,this.prototypes={};const a=new ue({vertexColors:!0,side:he,roughness:.84}),n=Gd(t);this.surf={value:0};const i=(c,h,u=null,d=!0,p=820)=>{h.userData.shared=!0,this.prototypes[c]={g:h,mat:u??a,cast:d,range:p}};this.bridges=Yh(t,o),this.galvanized=cd(t),this.leaf=Nd(i,t,o);for(let c=0;c<3;c++)i("stone"+c,t.basalt.stones[c],n,!0,c===2?680:288);Td(i,t,o);const r=M1(!1,o,this.surf);i("light",Qd()),i("boat",Od(),M1(!0,o,this.surf),!1,913),i("balloon",S1(),r,!1,1056),i("aqua",S1(!0),r,!1,1056);const f=new Te;f.box([0,.39,0],[.113,.95,.126],15131861),f.box([0,.721,0],[.116,.17,.13],2307138),f.box([0,.723,.069],[.075,.086,.018],15045157),i("post",f.build());const l=new Te;l.cyl([0,.5,0],.052,.064,1.31,11240038,7),l.box([0,.96,0],[.32,.23,.045],15362368),i("flag",l.build())}populate(e,t,o,a,n,i,r){const f={},l=ye((t+a.seed*521)*8191+60649),c=new eo,h=new Ts,u=(d,p,m,g,x,v,w,b=0,y=1,k=0)=>{h.setFromEuler(new l0(0,b,k)),c.compose(U(p,m,g),h,U(x,v,w)),(f[d]??=[]).push([c.clone(),ze(Id).multiplyScalar(y)])};i||(Ad(n,r,u,l),jd(e,n,a,this.leaf,u,r),ed(e,n,this.bridges),fd(e,n,this.galvanized),Wd(n,r,u,l)),Yd(n,r,u,l);for(const[d,p]of Object.entries(f)){const{g:m,mat:g,cast:x,range:v}=this.prototypes[d],w=new Lt(m,g,p.length);p.forEach(([b,y],k)=>{w.setMatrixAt(k,b),w.setColorAt(k,y)}),w.castShadow=x,w.receiveShadow=!0,w.userData.range=v,e.add(w)}}update(e,t,o,a){this.surf.value=a.sample(t,!1).surf}}const C1=8192,Zt=1024,ws=32,bn=2016,Hd=bn*2/ws+1;function Jd(s,e){const t=[],o=[],a=[];function n(f,l,c,h){const u=(l-f)/c+1,d=t.length/3;for(let m=0;m<=Zt;m+=c){const g=e+m,x=h?Pc(g):null;for(let v=f;v<=l;v+=c){const w=h?x.s+v*.32:g,b=(Math.round(w*.25)&2047)*1024+(512+v/4&1023),y=(s[b]/255)**2*768-16,k=h?y*x.rise-8:y,z=h?x.x+v*Fc:v;t.push(z,k,-m),o.push(v,w)}}const p=m=>t[m*3+1]>-2||Math.abs(t[m*3])<570;for(let m=0;m<Zt/c;m++)for(let g=0;g<u-1;g++){const x=d+u*m+g,v=x+1,w=x+u,b=w+1;(p(x)||p(v)||p(w))&&a.push(x,v,w),(p(v)||p(w)||p(b))&&a.push(v,b,w)}}n(-bn,bn,ws,!1),n(128,2048,64,!0);const i=new Ce;i.setAttribute("position",new Se(t,3)),i.setAttribute("uv",new Se(o,2));const r=new Float32Array(t.length);for(let f=0;f<r.length;f+=3)r[f]=Math.abs(t[f]),r[f+1]=-1;return i.setAttribute("coast",new xe(r,3)),i.setAttribute("color",new xe(new Uint8Array(t.length).fill(250),3,!0)),i.setIndex(a),i.computeVertexNormals(),i.computeBoundingSphere(),i}function _d(s,e,t,o){const{position:a,uv:n}=s.attributes;for(let i=0;i<=Zt;i+=ws){const r=rl(t.sample(e+i));for(let f=-544;f<=544;f+=ws){const l=i/ws*Hd+(f+bn)/ws,c=it(r,f);a.setXY(l,c,an(r,f,o)),n.setX(l,c)}}a.needsUpdate=n.needsUpdate=!0,s.computeVertexNormals()}class Zd{constructor(e,t,o){this.fade=o.userData.archipelago,this.rear=o.userData.rearCoast,this.field=t,this.group=new ct,e.add(this.group),this.parts=Array.from({length:C1/Zt},(a,n)=>{const i=new Me(Jd(t,n*Zt),o);return i.renderOrder=2,this.group.add(i),i})}update(e,t,o,a,n){this.fade.value=1-D(10176,10727,o.p)*(1-D(24112,24598,o.p)),this.rear.value=D(10536,10727,o.p)*(1-D(16773,16804,o.p));const i=n.quaternion,r=1-2*(i.x*i.x+i.y*i.y),f=Math.tan(n.fov*Math.PI/360)*Math.hypot(1,n.aspect),l=r<f/Math.hypot(1,f);if(this.group.visible=this.fade.value>0||this.rear.value>0&&l,!this.group.visible)return;const c=Y((t-1250-3*Zt*this.rear.value)/Zt)*Zt;for(let h=0;h<this.parts.length;h++){const u=c+h*Zt,d=this.parts[oe(u,C1)/Zt];(d.userData.origin!==u||this.route!==a)&&(_d(d.geometry,u,a,this.field),d.userData.origin=u),d.position.z=e-u}this.route=a}}const Rt=72,D1=11,T1=s=>s.mode+":"+s.seed+":"+s.offset,Ba=(s,e=4)=>(s.wrapS=s.wrapT=_e,s.anisotropy=e,s);async function Kd(){const s=new Vs,e=["asphalt_01_Diffuse","asphalt_01_nor_gl","grass_path_3_Diffuse","rock_face_03_Diffuse","grass_ground_Diffuse","palm_bark_Diffuse","coast_sand_01_Diffuse"],t=m=>vt("art/"+m),o=e.map(async m=>{const g=Ba(await s.loadAsync(t(m+".jpg")),8);return m.includes("nor_gl")||(g.colorSpace=ft),g}),[a,n,i,r,f,l,c,h,u,d,p]=await Promise.all([Promise.all([...o,Jo("art/air.bin")]),s.loadAsync(t("fir.png")),s.loadAsync(t("canopy.png")),s.loadAsync(t("groves.png")),Jo("art/tropic.bin"),n2(),s.loadAsync(t("wind-slope.jpg")),s.loadAsync(t("wind-field.jpg")),s.loadAsync(t("paving.jpg")),mh(s),gh(s)]);if(a.at(-1).byteLength!==128**3*4)throw Error("Invalid atmosphere volume");if(f.byteLength!==1024*2048)throw Error("Invalid tropical relief");n.anisotropy=4,i.colorSpace=ft,i.anisotropy=4,r.flipY=!1;for(const m of[c,h])m.flipY=!1,m.colorSpace=sr,Ba(m,4);return u.flipY=!1,{sky:l,flora:d,basalt:p,topography:c,coverField:h,paving:Ba(u,8),fir:n,canopy:i,groves:Ba(r),tropic:new Uint8Array(f),...Object.fromEntries(["pavement","normal","dirt","rock","grass","bark","sand","air"].map((m,g)=>[m,a[g]]))}}class Xd{constructor(e,t,o){this.scene=e,this.mats=id(o,t),this.field=o.tropic,this.ocean=new W2(e,t),this.archipelago=new Zd(e,this.field,this.mats.earth),this.reefOrigin={value:0},Object.assign(this.ocean.water.material.uniforms,{reefField:{value:j2(this.field)},reefOrigin:this.reefOrigin}),this.garden=new qd(e,o,t),this.chunks=new Map,this.base=0}stage(e,t){const o=Y(t/Rt),a=T1(e);this.queue.plan(a,o-2,o+24,n=>{if(this.key===a&&this.chunks.has(n))return;const i=this.make(n,e);return i.userData.strip=this.ocean.bed.raster(i.children[0].geometry),i})}make(e,t){const o=e*Rt,a=new ct,{meshes:n,path:i,sea:r,surface:f}=rd(o,t,this.mats,this.field,Rt),l=this.ocean.breaker?.(o,Rt,t);return l&&n.push(l),n.length&&a.add(...n),this.garden.populate(a,o,Rt,t,i,r,f),a}add(e,t){const o=this.queue?.take(this.key,e)??this.make(e,t);this.chunks.set(e,o),this.scene.add(o)}drop(e,t){this.scene.remove(t),t.traverse(o=>{o.isInstancedMesh&&o.dispose(),o.geometry&&!o.geometry.userData.shared&&o.geometry.dispose()}),this.chunks.delete(e)}update(e,t,o,a,n){const i=Y(e/Rt),r=D1*D(0,.25,o.userData.surfDolly||0),f=i-2-Math.ceil(r),l=i+24;this.mats.earth.userData.aftRange.value=(2+r)*Rt-16.8;const c=n.r.p,h=c>9920&&c<11760?i-2-D1:f;this.base=i*Rt;const u=T1(t);for(const[d,p]of this.chunks)this.key!==u||d<h||d>l?this.drop(d,p):d<f&&(p.visible=!1,p.userData.charted=!1);if(this.key!==u&&(this.route=t),this.key=u,c>10690){for(let d=f-1;d>=h;d--)if(!this.chunks.has(d)){this.add(d,t),this.chunks.get(d).visible=!1;break}}for(let d=f;d<=l;d++){this.chunks.has(d)||this.add(d,t);const p=this.chunks.get(d),m=d>=i-2;m&&!p.userData.charted&&(this.ocean.bed.add(d*Rt,p.children[0].geometry,p.userData.strip),p.userData.strip=null),p.userData.charted=m,p.visible=!0,p.position.z=this.base-d*Rt;const g=d*Rt-e,x=r>0?G(g,-g-Rt):g;for(const v of p.children)v.visible=x<(v.userData.range||1/0)&&x>=(v.userData.near??-1/0)}this.reefOrigin.value=oe(this.base,8192),this.archipelago.update(this.base,e,n.r,this.route,o),this.ocean.update(o,e,t,this.base,a,n),this.garden.update(a,e,this.base,t,o)}}const pr=`
uniform vec3 sun;
uniform float alps,air,marine,storm,evening,shelter;
float sat(float x){return clamp(x,0.,1.);}
${ir}
vec3 reflectSky(vec3 ray,float lod){
  vec3 s=cloudCeiling(ray,lod);
  s=mix(vec3(.048,.052,.059),s,smoothstep(-.08,.25,ray.y));
  return mix(s,vec3(.031,.028,.025),shelter);
}
`;function dl(s,e){const t=`
  varying vec3 point3,normal3;
  varying vec2 st;
  void main(){
    st=uv;
    normal3=normalize(mat3(modelMatrix)*normal);
    point3=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,o=pr+`
  uniform sampler2D face;
  varying vec3 point3,normal3;
  varying vec2 st;

  void main(){
    vec3 n=normalize(normal3),v=normalize(cameraPosition-point3);
    float nv=clamp(dot(n,v),0.,1.);
    vec3 r=reflect(-v,n);
    vec3 sky=min(vec3(3.8),reflectSky(r,1.73));
    float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y)*1.49);
    float seal=.39+.61*smoothstep(0.,.06,edge);
    float polarized=smoothstep(.22,.92,nv);
    vec3 lcd=texture2D(face,st).rgb;
    float reflection=.089+.36*pow(1.-nv,3.83);
    vec3 light=sky*reflection*vec3(.777,.886,1.02);
    vec3 body=mix(vec3(.0047,.0091,.0128),lcd*vec3(.277,.316,.312),.53+.47*polarized);
    body*=mix(1.,.49,shelter);
    vec3 color=light+body*seal;
    color+=.14*vec3(.38,.49,.56)*pow(max(0.,dot(r,sun)),965.)*(1.-shelter);
    gl_FragColor=vec4(color,1.);
  }`;return new Ie({uniforms:{...s,face:{value:e}},vertexShader:t,fragmentShader:o})}const uo=[-1,1],pe=1186084,Ue=2371644,Wo=8360089,yn=12635857,Fs=15969341,Co=16730140,pa=1100751,bs=16774617,_o=s=>{const e=new ct;return s.add(e),e},Ro=(s,e=0)=>new ue({vertexColors:!0,roughness:s,metalness:e}),kn=Ro(.36,.35),mr=Ro(.248,.13),zn=Ro(.78),$d=Ro(.79,.04),Xe=(s,e,t=kn)=>{const o=new Me(e,t);return o.castShadow=o.receiveShadow=!0,s.add(o),o};function Ee(s,e,t,o,a=12,n=5){const i=new ka(e.map(r=>U(...r)));s.put(new nr(i,a,t,n),o,[0,0,0])}function lo(s,e,t,o=!1){const a=new mt;for(let n=0;n<=s;n++)for(let i=0;i<=e;i++){const r=n/s,f=i/e,[l,c,h=r,u=f]=t(r,f),d=a.add(...l,h,u,c);if(n<s&&i<e){const p=d+1,m=d+e+1;o?a.quad(d,m,p,m+1):a.quad(d,p,m,m+1)}}return a.build()}const Xn=[];function e4(s){if(Xn[+s])return Xn[+s];const e=document.createElement("canvas"),t=e.width=1024,o=e.height=512,a=e.getContext("2d"),n=s?"#047e8d":"#c94222",i=s?"#47d4c4":"#f4a54b",r="#142b37";a.fillStyle="#e0dcca",a.fillRect(0,0,t,o);function f(d,p,m){a.fillStyle=m,a.beginPath(),a.moveTo(0,d),a.bezierCurveTo(434,d+44,761,d+71,t,d+265),a.lineTo(t,d+265+p),a.bezierCurveTo(761,d+71+p,434,d+44+p,0,d+p),a.closePath(),a.fill()}f(-294,328,n),f(-294,243,r),f(38,10,i),f(61,6,r),f(77,2,r);function l(d,...p){a.beginPath(),p.forEach(([m,g],x)=>x?a.lineTo(m,g):a.moveTo(m,g)),a.closePath(),a.fillStyle=d,a.fill()}l(r,[0,0],[154,0],[67,249],[0,316]),l(n,[0,181],[144,0],[163,0],[0,273]),l(r,[0,473],[341,482],[610,460],[736,409],[913,311],[1024,229],[1024,512],[0,512]),l(n,[670,512],[915,110],[1024,100],[1024,512]),l(i,[636,512],[797,293],[687,512]),l(r,[728,512],[926,180],[934,512]),l(r,[943,512],[980,182],[984,512]),l(r,[0,323],[361,512],[0,512]),l(i,[0,303],[288,448],[0,319]);for(let d=0;d<10;d++){const p=t*d/10,m=t/10,g=a.createLinearGradient(p,0,p+m,0);g.addColorStop(0,"rgba(14,22,29,.44)"),g.addColorStop(.048,"rgba(16,27,32,.08)"),g.addColorStop(.37,"rgba(255,255,221,.06)"),g.addColorStop(.93,"rgba(22,22,24,.09)"),g.addColorStop(1,"rgba(25,27,32,.30)"),a.fillStyle=g,a.fillRect(p,0,m,o),a.fillStyle="#12242a7a",a.fillRect(p,0,1.5,o),a.fillStyle="#ffecd4aa";for(let x=0;x<o;x+=10)a.fillRect(p+2,x,1.2,6)}const c=ye(45);for(let d=0;d<10;d++){const p=t*d/10;for(let m=0;m<33;m++){const g=c()*o,v=(c()<.5?1:-1)*(4+24*c()),w=(.5-c())*28;a.lineWidth=.67+1.46*c(),a.strokeStyle="rgba(28,39,50,.12)",a.beginPath(),a.moveTo(p,g),a.lineTo(p+v,g+w),a.stroke(),a.lineWidth=1.18,a.strokeStyle="rgba(255,251,213,.22)",a.beginPath(),a.moveTo(p,g+1),a.lineTo(p+v,g+w+1),a.stroke()}for(const m of[26,435])l("#27313785",[p-11,m],[p+11,m],[p,m+(m>99?-58:42)]),a.fillStyle=r,a.fillRect(p-4,m-3,8,6)}for(const d of[172,364])a.fillStyle="#303e4543",a.fillRect(0,d,t,2),a.fillStyle="#fff7e045",a.fillRect(0,d+2,t,1.5);for(let d=0;d<t;d+=6)a.fillStyle="#14172109",a.fillRect(d,0,1,o);for(let d=0;d<o;d+=10)a.fillStyle="#31231d11",a.fillRect(0,d,t,1);l(r,[134,210],[284,270],[236,286],[202,330],[213,278]),l(n,[244,291],[309,264],[237,323]),a.fillStyle=r,a.fillRect(0,0,t,11),a.fillRect(0,o-17,t,17),a.fillStyle=i,a.fillRect(0,o-23,t,4);const h=new qt(e);h.colorSpace=ft,h.anisotropy=8,h.flipY=!1;const u=Ro(.676,.018);return u.map=h,u.onBeforeCompile=d=>{d.fragmentShader=d.fragmentShader.replace("#include <normal_fragment_maps>",`
      vec2 st=vMapUv*vec2(10.,1.);
      float rib=cos(st.x*6.283185);
      float wrinkle=sin(st.y*92.+st.x*7.7+sin(st.y*28.+st.x*2.1));
      float ripple=sin(st.x*35.+2.1*sin(st.y*21.))*.27+wrinkle*.62;
      float mm=1.-smoothstep(.069,.388,max(length(dFdx(st)),length(dFdy(st))));
      float relief=.00164*(.37+.63*max(.0,rib))*ripple*mm;
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      vec3 U=cross(dv,normal),W=cross(normal,du);
      float area=dot(du,U);
      vec3 slope=sign(area)*(U*dFdx(relief)+W*dFdy(relief));
      normal=normalize(normal-slope/max(.00000001,abs(area)));
    `).replace("#include <lights_fragment_end>",`
      #include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        vec3 s=directionalLights[0].direction;
        float rear=clamp(-dot(s,normalize(vViewPosition)),0.,1.);
        float lobe=.31+.69*rear*rear;
        float trans=(.137+.166*max(0.,-dot(normal,s)))*(.866-.164*rib);
        totalEmissiveRadiance+=diffuseColor.rgb*directionalLights[0].color*(lobe*trans);
      #endif
    `)},Xn[+s]=u,u}function A1(s,e,t){const o=_o(s);o.position.set(e*.186,.654,.014);const a=new Te,n=t?pa:Co;function i(c,h,u=1){const d=.022+c*2.82-.085*c**12,p=1.566-.413*c-.522*c*c-.416*c**9,m=-.862+.168*c+1.714*c*c+.085*c**11+h*p,g=.07*S(1.72*_*c)+.21*c+.49*c**7+.131*D(.922,1,c),x=Math.sqrt(Math.max(0,S(_*h))),v=S(_*10*c)**2,w=.064*S(_*h)+.037*(1-2*h),b=x*(.069*(1-.65*h)+.027*v)*(.99-.72*c**6),y=g+p*(w+u*b)-.037*S(h*_*.69)*c;return[e*d,y,m]}const r=lo(80,32,(c,h)=>{const u=(1-E(h*K))*.5,d=(h<.5?1:.723)*(.77+.23*D(0,.189,c));return[i(c,u,h<.5?1:-1),new $e(d,d,d),c,u]},e<0);Xe(o,r,e4(t));const f=c=>Array.from({length:35},(h,u)=>i(u/34,c));Ee(a,f(0),.023,pe,40,8),Ee(a,f(1),.011,Ue,48);for(let c=0;c<=10;c++){const h=c/10,u=Array.from({length:10},(d,p)=>i(h,p/9));Ee(a,u,c%5?.00351:.008,c%5?7892567:Ue,12),a.ball(i(h,.005),[.022,.025,.028],c%5?yn:n),a.ball(i(h,1),[.017,.013,.027],c%2?Fs:Ue)}for(const c of[0,1]){const h=[];for(let d=0;d<=20;d++){const[p,m,g]=i(c,(1-E(d*_/10))*.5,d<10?1:-1);h.push([p,m,g])}Ee(a,h,.014,pe,24);const u=lo(1,12,(d,p)=>[i(c,p,d?1:-1),ze(pe)],e<0==(c===1));Xe(o,u,kn)}const l=[e*.071,.416,-.131];a.line([0,0,0],l,.026,.018,Ue,9),a.line([0,0,.27],l,.021,.017,Ue),a.line([0,0,.18],i(.511,.305,-1),.02,.01,Ue,8),a.line([0,-.174,-.317],i(.677,.17,-1),.021,.009,Ue,8),a.ball(l,[.034,.032,.046],Wo);for(const[c,h]of[[.364,.11],[.658,.064],[.873,.732],[.476,.914]]){const u=i(c,h),d=U(...l),p=U(...u);a.line(l,u,.0042,.0029,pe,4),a.line(d.clone().lerp(p,.019).toArray(),d.lerp(p,.136).toArray(),.009,.007,Fs),a.ball(u,[.021,.019,.017],pe)}a.ball(i(.997,.123),[.024,.032,.05],bs),a.ball(i(.999,.24),[.021,.029,.056],e<0?Co:pa),a.line([0,0,-.34],[0,0,.385],.035,.026,Wo,10),a.line([-e*.158,.067,-.364],[0,0,-.34],.027,.022,pe),a.line([-e*.15,.004,.295],[0,0,.311],.021,.027,Ue);for(const c of[-.34,.06,.311])a.cyl([0,0,c],.045,.045,.086,pe,12,[0,0,_/2]);Xe(o,a.build());for(const c of o.children){const h=c.geometry,u=h.attributes.position,d=u.clone(),p=h.attributes.normal.clone();for(let m=0;m<u.count;m++){const g=u.getX(m),x=u.getZ(m),v=g/2.76;d.setXYZ(m,g-.031*v*v*v,u.getY(m)+v*v*(.197+.044*x),x+.058*v*v);const w=U().fromBufferAttribute(p,m);w.x-=v*(.157+.032*x)*w.y+.042*v*w.z,w.z-=.044*v*v*w.y,w.normalize(),p.setXYZ(m,w.x,w.y,w.z)}h.morphAttributes.position=[d],h.morphAttributes.normal=[p],c.updateMorphTargets()}return o}const $n=[];function t4(s){if($n[+s])return $n[+s];const e=document.createElement("canvas"),t=e.width=512,o=e.height=1536,a=e.getContext("2d");a.fillStyle=s?"#2b5c73":"#144c59",a.fillRect(0,0,t,o);for(const r of uo){a.save(),a.translate(t/2,0),a.scale(r,1),a.fillStyle="#1c2d38",a.beginPath(),a.moveTo(0,0),a.lineTo(37,0),a.quadraticCurveTo(145,380,193,538),a.lineTo(160,1311),a.lineTo(94,o),a.lineTo(0,o),a.fill(),a.lineWidth=10,a.strokeStyle=s?"#21c6cb":"#df562c",a.beginPath(),a.moveTo(10,0),a.lineTo(150,358),a.lineTo(122,637),a.stroke(),a.lineWidth=3,a.strokeStyle="#ded9c2",a.beginPath(),a.moveTo(11,0),a.lineTo(133,371),a.lineTo(108,617),a.stroke();for(let f=0;f<21;f++)a.lineWidth=3.4,a.strokeStyle="#62909358",a.beginPath(),a.moveTo(161,632+f*24),a.quadraticCurveTo(155+f*2,674+f*24,230,690+f*24),a.stroke();for(let f=0;f<3;f++)a.fillStyle=f===2?"#ec5f36":"#ded8c3",a.beginPath(),a.moveTo(95,1229+24*f),a.lineTo(185,1283+24*f),a.lineTo(182,1296+24*f),a.lineTo(95,1244+24*f),a.fill();a.restore()}a.translate(t*.5,0),a.fillStyle="#b5c6c1",a.textAlign="center",a.font="italic 900 41px Arial",a.fillText("PELAGIC",0,349,197);for(let r=-t;r<2*o;r+=8)a.lineWidth=2,a.strokeStyle="#10263338",a.beginPath(),a.moveTo(-t*.5,r),a.lineTo(t*.5,r-t),a.stroke(),a.strokeStyle="#d8f0f01b",a.beginPath(),a.moveTo(-t*.5,r-t),a.lineTo(t*.5,r),a.stroke();const n=new qt(e);n.anisotropy=4,n.flipY=!1,n.colorSpace=ft;const i=Ro(.321,.161);return i.map=n,$n[+s]=i,i}function o4(s,e){const t=_o(s),o=_o(t),a=new Te,n=e?pa:Co,i=[],r=.557,f=-.609;function l(d,p){const m=S(p),x=.409*(Math.sqrt(1-(1-d)**3)*(.958-.181*d**6))*m,v=-1.431+d*2.629+d**10*(.046*m*m-.153*Math.exp(-14*m*m)),b=.052+.291*(1-d)**6+.095*d**7+(.073-.018*d)*E(p)*D(0,.061,d);return[x,b,v]}const c=lo(58,64,(d,p)=>{const m=E(p*K),g=l(d,p*K),x=m>.789?16777215:m>.677?bs:m>.558?n:m>-.1?7720655:m>-.263?pe:5674155;return[g,ze(x),.5+g[0]*1.25,d]},!0);Xe(o,c,t4(e));const h=lo(1,56,(d,p)=>{const[m,g,x]=l(1,p*K);return[[m*d,B(.14,g,d),B(1.038,x,d)],ze(Ue)]},!0);Xe(o,h,mr);const u=[new Te,new Te];for(const d of uo){const p=m=>Array.from({length:26},(g,x)=>l(x/25,d*m));Ee(a,p(.552),.01,bs,32),Ee(a,p(.682),.013,n,32),Ee(a,p(1.443),.011,pe,32),Ee(a,p(2.312),.008,Fs,32),Ee(a,Array.from({length:11},(m,g)=>l(.052+g*.015,d*.418)),.005,bs,14);for(const m of[f,r]){const g=u[m===f?0:1],x=[.084*d,.358,m];for(const v of[-1,1]){const w=[.192*d,.151,m+.209*v];g.line(w,x,.022,.017,Ue,9),g.cyl(w,.031,.043,.04,yn,12),g.cyl([w[0],.177,w[2]],.016,.019,.016,pe),g.line(w,[w[0]*.88,.196,m+.162*v],.026,.024,n,8)}g.cyl(x,.041,.041,.042,Wo,11,[0,0,_/2]),g.cyl([.111*d,.358,m],.024,.024,.021,Fs,9,[0,0,_/2]),g.box([.187*d,.137,m],[.083,.027,.535],pe)}a.ball([d*.249,-.005,.873],[.023,.217,.126],pe,[-.612,0,d*.201]),a.ball([d*.262,-.052,.957],[.017,.196,.073],n,[-.628,0,d*.214]),a.line([d*.135,.193,.995],[d*.224,.199,.917],.014,.016,bs),a.line([d*.135,.193,.995],[0,.205,.93],.016,.014,n)}for(let d=0;d<23;d++){const p=.706+.0138*d,m=.151+.00228*d;a.box([0,m,p],[.38-d*.005,.023,.011],d<19?pe:n,[-.15,0,0])}a.box([0,.128,-.117],[.233,.025,1.61],Ue);for(let d=0;d<18;d++)a.box([0,.149,-.61+d*.051],[.214,.015,.009],4476499);a.ball([0,.19,-1.016],[.065,.01,.068],pe,[.29,0,0]),a.ball([0,.201,-1.017],[.047,.008,.048],n,[.29,0,0]),a.ball([0,.206,-1.017],[.037,.008,.039],Ue,[.29,0,0]),a.box([0,-.231,.169],[.067,.648,.179],Ue,[.056,0,0]),a.line([0,-.514,-.607],[0,-.555,.89],.045,.026,Wo,9),a.line([0,-.509,-.745],[0,-.514,-.606],.006,.045,n,9);for(const d of uo)a.ball([d*.343,-.56,-.348],[.388,.036,.119],Ue,[0,-.237*d,-.127*d]),a.ball([d*.184,-.524,.722],[.232,.024,.078],Wo,[0,-.262*d,.126*d]),a.ball([d*.692,-.603,-.259],[.051,.024,.07],n);Xe(o,a.build(),kn);for(const[d,p]of[f,r].entries()){const m=u[d].build().translate(0,-.358,-p),g=Xe(t,m,kn);g.position.set(0,.358,p),i.push(g)}return t.deploy=d=>{if(t.visible=d>.001,!t.visible)return 0;const p=D(.008,.279,d),m=D(.021,.394,d),g=.613*m+.387*D(.084,.799,d),x=.693*D(.058,.946,d)+.307*g;o.visible=x>.002,o.scale.set(g,x,.65+.35*m);for(const v of i)v.visible=p>.002,v.scale.set(p*(.404+.596*g),p*(.358-.151*x)/.207,p*(.28+.72*g));return x},t}function s4(s,e){const t=_o(s),o=_o(t),a=new Te,n=new Te;o.position.set(0,.358,-.609);const i=[0,_/2,0];n.put(new to(.294,.062,14,72),1909547,[0,0,0],i);for(const l of uo){n.put(new to(.294,.015,6,60),2435889,[l*.052,0,0],i),n.put(new to(.253,.006,5,60),8819867,[l*.051,0,0],i);for(let h=0;h<48;h++){const u=K*(h+.32*l)/48;n.box([l*.033,.345*E(u),.345*S(u)],[.059,.021,.02],h%6?pe:5859187,[u,l*.317,-l*.19])}const c=[l*.059,0,0];for(const h of[-.315,.286])a.line(c,[l*.075,-.282,h],.019,.025,pe,9),a.line([l*.07,-.249,h*.883],[l*.074,-.296,h],.024,.024,Co);a.line([l*.074,-.276,.316],[l*.074,-.279,-.321],.019,.015,Ue),a.line([l*.069,-.113,.091],[l*.074,-.278,-.198],.017,.021,yn),a.cyl(c,.044,.044,.05,Wo,15,[0,0,_/2]),a.cyl([l*.093,0,0],.024,.024,.027,Fs,9,[0,0,_/2])}const r=Xe(e,n.build(),$d);function f(l,c){const h=S(K*c)*(.106+.04*(1-l)**3+.018*l**9)*Math.sqrt(D(0,.094,l)),u=-.331+.225*(1-l)**6+.093*l**8+.022*E(c*K);return[h,u,-.818+1.369*l]}Xe(o,lo(56,32,(l,c)=>{const h=J(S(c*K)),u=h>.91?yn:h>.79?Co:l<.21||l>.927?14903864:Ue;return[f(l,c),ze(u)]},!0),mr);for(const l of uo){const c=Array.from({length:30},(h,u)=>f(u/29,l*.24));Ee(a,c,.009,pe,32),Ee(a,[[l*.073,-.293,-.289],[l*.086,-.274,-.476],[l*.06,-.143,-.688],[0,-.108,-.746]],.013,Ue)}return a.line([0,-.092,-.733],[0,-.021,.004],.004,.006,Fs),Xe(o,a.build()),{body:t,tyre:r,ski:o}}function a4(s,e){const t=document.createElement("canvas");t.width=176,t.height=268;const o=t.getContext("2d"),a=new qt(t);a.colorSpace=ft,a.anisotropy=4;const n=new Me(new es(.073,.112),dl(e,a));n.rotation.x=.273-_*.5,n.position.set(0,1.058,-.544),s.add(n);const i=new Te,r=[.273,0,0],f=(h,u,d,p)=>i.put(new rc(...u,2,d),p,h,r);f([0,1.038,-.55],[.091,.031,.137],.0097,pe),f([0,1.049,-.547],[.087,.0135,.131],.005,Ue),f([0,1.053,-.545],[.079,.007,.118],.003,988698);for(const h of uo){for(const u of[-.577,-.553,-.525]){const d=1.039-.28*(u+.55);f([h*.045,d,u],[.005,.013,.017],.0025,h<0&&u>-.54?Co:Wo)}f([h*.041,1.053,-.546],[.004,.008,.119],.0019,pe)}f([0,1.037,-.488],[.029,.007,.005],.002,Ue),Xe(s,i.build());let l="",c=-10;return(h,u,d)=>{if(d>c&&d-c<.111)return;c=d;const p=h.air>.5?"GLIDE":h.surf>.5?"FOIL":h.powder?"SNOW":"RIDE",m=Math.round(3.6*u.speed),g=Math.round(u.watts||u.power||0),x=p+" "+m+" "+g;if(l===x)return;l=x,o.textAlign="center",o.fillStyle="#0d202a",o.fillRect(0,0,176,268);const v=(w,b,y,k)=>{o.font="bold "+y+"px Arial",o.fillStyle=k,o.fillText(w,88,b)};v(p,31,30,"#75ead5"),o.fillStyle="#dbe7e0",o.fillRect(0,43,176,111),v(m,134,111,"#0a121c"),o.fillStyle="#ff7833",o.fillRect(0,156,Math.min(176,g*.46),8),v(g+" W",224,49,"#fffde9");for(let w=0;w<14;w++)o.fillStyle=w*3.7<m?"#75ead5":"#335468",o.fillRect(4+12*w,237,9,15);a.needsUpdate=!0}}const n4=Ro(.15,.28),ul=Ro(.602);ul.side=he;function i4(s,e,t,o=!1){const a=_o(s),n=new Te,i=t?pa:Co,r=e?1.09:1,f=lo(34,88,(d,p)=>{const m=.01+d*1.726,g=K*p,x=S(g)*S(m),v=E(g)*S(m),b=(Math.min(J(J(x)-.214),J(J(x)-.523))/.094)**2+(J(v-.047)/.673)**6,y=(1-D(.54,1,b))*(e?.39:1),k=1-y*.092,z=[.132*x*k,.048+.137*E(m)*k,.008+.163*v*k],M=y>.21?pe:d>.947?Ue:J(x)>.811?2503490:e?3425362:J(x)<.067?i:o?t?9349286:13158334:15001828;return[z,ze(M).multiplyScalar(1-y*.73)]},!0);Xe(a,f,mr),n.ball([0,.017,.002],[.122,.098,.144],pe),n.ball([0,-.041,-.034],[.102,.095,.117],Ue),n.ball([0,-.052,-.076],[.09,.081,.091],2700095),n.ball([0,-.062,-.091],[.092,.071,.074],pe);for(let d=0;d<4;d++){const p=-.059-.01*d;n.line([-.054,p,-.148],[0,p-.009,-.164+.003*d],.004,.004,3620938),n.line([.054,p,-.148],[0,p-.009,-.164+.003*d],.004,.004,3620938)}const l=e?-.103:-.144;if(o){const d=lo(7,28,(p,m)=>{const g=(m-.5)*2.76,x=S(g),v=E(g),w=(e?.202:.232)-.091*p;return[[.142*x,.079+.014*v-.021*x*x-.016*p,-w*v],ze(p>.71?Ue:p<.134?7570826:pe)]},!0);Xe(a,d,ul),Ee(n,[[-.109,-.018,-.065],[-.091,-.087,-.114],[0,-.108,-.159],[.091,-.087,-.114],[.109,-.018,-.065]],.019,Ue,23);for(const p of uo)n.cyl([p*.126,.047,-.044],.019,.019,.013,pe,14,[0,0,_/2]),n.cyl([p*.134,.047,-.044],.01,.01,.007,7174528,9,[0,0,_/2])}else n.ball([0,.074,l],[.138,.013,.091],pe,[.123,0,0]),n.ball([0,.08,l],[.132,.011,.092],e?Ue:13882825,[.123,0,0]);n.box([0,.012,.147],[.135,.047,.037],pe,[.137,0,0]),n.box([0,.013,.166],[.069,.021,.009],i);for(let d=0;d<4;d++)n.box([-.024+.016*d,.012,.172],[.008,.012,.005],bs);for(const d of uo)n.ball([d*.103,-.024,.022],[.019,.064,.052],pe),Ee(n,[[d*.117,.034,-.09],[d*.132,.033,-.006],[d*.123,.027,.068],[d*.067,.012,.15]],.019,Ue),n.box([d*.13,.026,.007],[.009,.026,.042],i),Ee(n,[[d*.104,.007,-.065],[d*.089,-.081,-.021],[d*.05,-.127,-.054]],.009,pe),Ee(n,[[d*.109,.035,.054],[d*.105,-.001,.041],[d*.089,-.082,-.021]],.009,Ue),n.ball([d*.085,.058,.127],[.014,.022,.015],pe,[.04,d*.47,0]);Xe(a,n.build(),zn);function c(d,p){const m=(d-.5)*2.49,g=S(m),x=.028*(1-D(0,.36,J(g)));return[.133*g,B(-.046+.01*g*g+x,.061-.014*g*g,p),-.018-.153*E(m)-.013*S(p*_)]}const h=lo(48,14,(d,p)=>{const m=.452+.031*S(12*d)+.053*E(21*d),g=J(d-.5)*2,x=ze(e?8398609:732749);return x.lerp(ze(e?16747305:40628),D(.01,.57,p)),x.lerp(ze(e?16371325:11462641),D(.44,.68,p)),x.lerp(ze(e?8665418:3691911),D(.71,1,p)),x.multiplyScalar((.32+.72*D(m-.008,m+.01,p))*(1-.38*g)),[c(d,p),x]},!1);Xe(a,h,n4);const u=new Te;for(const d of[0,1])Ee(u,Array.from({length:31},(p,m)=>c(m/30,d)),.009,pe,30);for(const d of[0,1])Ee(u,[c(d,0),c(d,.5),c(d,1)],.009,pe,5);return e&&(u.ball([0,.004,.061],[.165,.163,.125],3688784),u.ball([0,-.084,.022],[.175,.097,.156],4280664),Ee(u,[[-.129,-.071,-.062],[-.154,.044,-.016],[-.081,.142,.063],[0,.157,.058],[.081,.142,.063],[.154,.044,-.016],[.129,-.071,-.062]],.022,5530990,24)),Xe(a,u.build(),zn),a.scale.setScalar(r),a}function r4(s,e,t){const o=_o(s),a=new Te,n=e?11981265:t?pa:Co,i=e?.157:.126,r=e?.204:.173,f=e?.192:.157,l=e?.289:.311;function c(p,m,g=0){const x=Math.sqrt(Math.max(1e-4,1-(2*p-1)**6)),v=S(m),w=E(m),b=S(37*p+3*m)*.003+.0036*S(17*p+4*m),y=i*(.892+.128*p+.039*S(p*_*2))+b,k=(e?.083:.066)*(.933+.195*S(_*p))+b;return[(y*x+g)*v,l+(p*2-1)*r,f+.009*p+(.051+k*x+g)*w*.75]}const h=lo(26,38,(p,m)=>{const g=m*K,x=J(S(g)),v=x>.81?1515046:p<.24?2174264:x>.51?2503744:2898243;return[c(p,g),ze(v).multiplyScalar(.68+.33*S(_*p))]});Xe(o,h,zn);const u=(p,m,g)=>Array.from({length:19},(x,v)=>g(B(p,m,v/18)));for(const p of uo){const m=(e?.152:.123)*p,g=e?-.181:-.122,x=[[p*.076,.433,f],[m,.501,.066],[m,.48,-.062],[m*.86,.371,g],[m*1.16,.223,g*.66],[m*1.24,.21,.065],[i*p*.72,.198,f]];Ee(a,x,e?.024:.018,pe,16);const v=m*.917;a.box([v,.335,g],[.049,.031,.018],Ue,[.14,0,-p*.091]),a.line([v,.33,g],[0,.337,g-.009],.009,.009,pe),Ee(a,u(.052,.973,w=>c(w,p*(.904+.213*E(_*w)),.004)),.005,pe,19),Ee(a,u(.283,.884,w=>c(w,p*(.702+.093*S(w*_)),.004)),.0039,5858416,18);for(const w of[.31,.58,.737]){const b=c(w,p*.74,.006);a.box(b,[.024,.016,.011],w>.7?n:pe,[0,p*.74,0]),Ee(a,u(.76,1.7,y=>c(w,y*p,.005)),.0086,pe,9)}for(const w of[.324,.459])Ee(a,u(-.748,.748,b=>c(w+.13*(b/1.496+.5),b*p,.009)),.0033,pe,14);if(a.line(c(.24,p*.19,.006),c(.173,p*.24,.011),.0039,.0034,n),Ee(a,u(.63,.88,w=>c(w,p*(.335+.203*(1-w)),.004)),.0036,pe,9),e){const w=i*p;a.line([w*.974,.138,f],[w*1.03,.309,f],.016,.021,Ue),a.line([w*.974,.217,f],[w,.244,f],.021,.023,pe)}}Ee(a,u(-1.091,1.103,p=>c(.24+.032*E(p),p,.007)),.0051,pe,17),Ee(a,u(-.641,.641,p=>c(.887+.027*E(p),p,.003)),.0056,pe,13);for(let p=0;p<3;p++){const m=p*.157-.157;a.line(c(.64,m,.006),c(.727,m+.069,.009),.0048,.005,p===2?n:13620431,5)}const d=c(.956,0);return Ee(a,[d,[-.021,d[1]+.022,f+.048],[.021,d[1]+.022,f+.048],c(.956,.24)],.0057,4410709,16),Xe(o,a.build(),zn),o}function c4(){const s=ye(37234),e=document.createElement("canvas"),t=e.width=768,o=e.height=1280,a=e.getContext("2d"),n=a.createImageData(t,o),i=n.data;for(let f=0;f<t*o*4;f+=4)i[f]=78+s()*102,i[f+1]=34+s()*191,i[f+2]=0,i[f+3]=255;a.putImageData(n,0,0);for(let f=0;f<7400;f++){const l=s()*t,c=s()*o,h=s(),u=.61+h*h*2.68;if(a.fillStyle="rgba(36,52,0,"+(.11+.21*s())+")",a.beginPath(),a.ellipse(l,c,u,.73*u,s()*3,0,K),a.fill(),s()<.49)continue;const d=5.5+s()*25,p=1.38*S(l*.00818+c*.0057)+s()-.5,m=Math.sqrt(1+p*p),g=l+p*d/m,x=c-d/m;a.strokeStyle="rgba(81,162,255,"+(.26+.73*s())+")",a.lineWidth=.48+s()*.71;for(const v of[0,l<64?t:-t])if(a.beginPath(),a.moveTo(l+v,c),a.quadraticCurveTo((l+g)*.5+s()*10-5+v,x,g+v,x),a.stroke(),l>64&&l<t-64)break}const r=new qt(e);return r.wrapS=_e,r.anisotropy=4,r.flipY=!1,r}const l4=`
  float t=armCoords.z;
  float a=6.283185*armCoords.x;
  vec3 tex=texture2D(surfaceField,armCoords.xy).rgb;
  float hair=tex.b;
  float pores=tex.g-.5;
  float small=tex.r-.5;
  float veinWave=a*4.+.63*cos(t*8.+2.*cos(a))+.41*sin(23.*t+.5*a*2.);
  float vein=pow(max(.0,cos(veinWave)),9.)*smoothstep(.14,.44,t);
  float tendons=pow(max(.0,cos(7.*a+2.71*t)),4.)*smoothstep(.51,.88,t);
  float exposed=1.-smoothstep(.857,.905,t);
  float mottle=texture2D(surfaceField,armCoords.xy*vec2(5.,.19)).r-.5;
  float tanLine=.953+.047*sin(2.*a+.81*t+.63*cos(8.*t));
  float value=tanLine*(1.+.264*small+.17*mottle-.61*hair+.063*tendons);
  diffuseColor.rgb*=mix(vec3(1.),vec3(value)*mix(vec3(1.),vec3(.913,.969,.987),vein),exposed);
  float cuticle=(.00009*pores+.000138*hair+.00068*vein+.00062*tendons)*exposed;
`;let ls;function f4(){if(ls)return ls;const s=c4();return ls=new ue({roughness:.574,vertexColors:!0}),ls.customProgramCacheKey=()=>"road-skin",ls.onBeforeCompile=e=>{e.uniforms.surfaceField={value:s};const t=`varying vec3 armCoords;
`;e.vertexShader=t+e.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      armCoords=vec3(uv.x,clamp(position.y,.0,1.),position.y);
    `),e.fragmentShader=t+`uniform sampler2D surfaceField;
`+e.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+l4).replace("#include <normal_fragment_maps>",`
        vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
        vec3 U=cross(dv,normal),W=cross(normal,du);
        float det=dot(du,U);
        vec3 slope=sign(det)*(U*dFdx(cuticle)+W*dFdy(cuticle));
        normal=normalize(normal-.78*slope/max(.00000001,abs(det)));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        vec3 eye=normalize(vViewPosition);
        float rim=pow(1.-clamp(dot(normal,eye),0.,1.),2.96);
        float side=clamp(normal.y*.69+.37,0.,1.);
        float glow=.64+1.31*length(reflectedLight.directDiffuse);
        vec3 amber=vec3(1.,.768,.524);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.134,.095,.073)*exposed;
        reflectedLight.indirectSpecular+=glow*exposed*amber*((.078+.18*side)*rim+
          hair*(.23+1.338*rim)*(.093+.918*side)+.007*pores);
      `)},ls}function h4(s,e){const t=new Te,o=e?16184558:14737883,a=12699592,n=1515815;t.ball([0,-.025,-.044],[.054,.042,.141],o,[.015,0,0]),t.ball([0,-.008,.032],[.048,.054,.061],o),t.ball([0,.001,-.01],[.048,.038,.078],o,[.305,0,0]),t.ball([0,-.056,-.048],[.056,.015,.141],n),t.ball([0,-.063,-.08],[.053,.011,.081],3817801),t.ball([0,-.062,.046],[.038,.012,.036],n),t.ball([0,-.07,.063],[.025,.005,.02],a),t.box([0,-.075,-.069],[.078,.014,.064],2566187),t.box([0,-.024,.092],[.034,.009,.005],n,[-.18,0,0]);for(const i of[-1,1]){const r=[i*.049,-.032,-.096],f=[i*.036,-.034,.067];t.line(r,f,.004,.002,a),t.line([i*.045,-.006,.027],[i*.02,-.023,.085],.003,.004,a)}for(const i of[-.026,-.089]){const r=s*(i<-.068?.043:.039),f=.021+.27*i;t.cyl([r,f,i],.013,.014,.009,5396833,14,[0,0,-s*.82]),t.cyl([r+s*.006,f+.004,i],.011,.011,.004,o,14,[0,0,-s*.82]),t.line([r,f,i],[-r*.39,f+.012,i-.016],.0016,.0016,n,6),t.line([r,f,i],[-r*.39,f+.018,i+.013],.0016,.0016,n,6)}return t.build()}function d4(s){const e=document.createElement("canvas"),t=e.width=1536,o=e.height=640,a=e.getContext("2d"),n=s?"#efece5":"#22313c",i=s?"#c2c6c8":"#1d2631",r=s?"#328287":"#de552f",f=s?"#18232a":"#f2ede0";a.fillStyle=n,a.fillRect(0,0,t,o);for(const c of[-1,1]){a.save(),a.translate(t/2,0),a.scale(c,1),a.beginPath(),a.moveTo(309,0),a.lineTo(617,0),a.quadraticCurveTo(421,206,495,406),a.lineTo(469,o),a.lineTo(278,o),a.quadraticCurveTo(261,375,355,154),a.lineTo(309,0),a.closePath(),a.fillStyle=i,a.fill(),a.strokeStyle=s?"#888b8c":"#0a191d",a.lineWidth=4,a.stroke(),a.globalAlpha=.64;for(let h=0;h<72;h++)a.fillStyle=r,a.fillRect(332+Math.sin(h*.12)*18,83+h*3.6,81+h*.6,1.6);a.globalAlpha=1,a.strokeStyle=s?"#c9cbcf":"#1b232c",a.lineWidth=3,a.beginPath(),a.moveTo(98,-10),a.bezierCurveTo(178,114,272,112,243,255),a.lineTo(207,417),a.lineTo(240,o),a.stroke(),a.restore()}a.fillStyle=f,a.textAlign="center",a.font="italic 900 74px Arial",a.fillText("PELAGIC",768,277,354),a.fillStyle=r,a.fillRect(645,296,246,7),a.fillStyle=f,a.font="bold 22px Arial",a.fillText("C Y C L I N G",768,337),a.fillStyle=r,a.fillRect(752,0,32,71),a.fillStyle=i,a.fillRect(0,581,t,46),a.fillStyle=r,a.fillRect(0,601,t,7);const l=new qt(e);return l.wrapS=_e,l.anisotropy=4,l.colorSpace=ft,l}const ei=[];function u4(s){if(ei[+s])return ei[+s];const e=new ue({vertexColors:!0,roughness:.71}),t=d4(s);return e.customProgramCacheKey=()=>"printed",e.onBeforeCompile=o=>{o.uniforms.dyeMap={value:t};const a=`varying vec2 panelCoord;varying float panelLift;
`;o.vertexShader=a+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      panelCoord=vec2(uv.x+.5,(position.y-.086)*2.32);
      panelLift=position.z;
    `),o.fragmentShader=a+`uniform sampler2D dyeMap;
`+o.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec3 knit=texture2D(dyeMap,panelCoord).rgb;
        float region=smoothstep(.004,.045,panelCoord.y)*(1.-smoothstep(.946,.99,panelCoord.y));
        vec2 st=panelCoord*vec2(561.,233.);
        float AA=1.-smoothstep(.45,1.13,max(length(dFdx(st)),length(dFdy(st))));
        float thread=cos(6.283185*st.x)*cos(6.283185*(st.y+st.x*.43));
        float occlude=mix(1.,smoothstep(.025,.108,panelLift),smoothstep(.041,.106,panelLift));
        diffuseColor.rgb*=mix(vec3(1.),knit,region)*occlude*(1.+.152*AA*thread);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float edge=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),3.14);
        reflectedLight.indirectSpecular+=vec3(.044,.05,.06)*edge;
      `)},ei[+s]=e,e}function p4(s,e){const t=e?15329764:2504516,o=e?11580090:1120549;for(let a=-1;a<=1;a++){const n=a*.623-.295,i=a*.623+.295,r=(h,u,d)=>[.167*S(h),.124+.127*u-.008*Math.abs(a),(.135-.011*u)*E(h)+d],f=10,l=new es(1,1,f,4),c=l.getAttribute("position");for(let h=0;h<=4;h++)for(let u=0;u<=f;u++){const d=(4-h)*.25,p=u/f,m=n+(i-n)*p,g=.005+.016*S(3.14159*p)*S(2.4*d);c.setXYZ(h*(f+1)+u,...r(m,d,g))}l.computeVertexNormals(),s.put(l,t,[0,0,0]);for(let h=0;h<f;h++){const u=d=>r(n+(i-n)*d,1,.006+.011*S(3.14159*d));s.line(u(h/f),u((h+1)/f),.004,.004,o)}for(const h of[n,i])s.line(r(h,0,.005),r(h,1,.006),.0028,.0028,o)}}const Oe=0,gr=1,Ye=2,tt=3,Ns=4,Ss=5,Le=6,Zo=7,St=8,ti=new Map;function m4(s){return ti.has(s)||ti.set(s,new $e(s)),ti.get(s)}class vo{p=[];uv=[];rgb=[];ix=[];finish=[];seams=[];constructor(e=!1){this.low=e}patch(e,t,o,a,n,i=!1,r=!1){this.low&&(t=G(4,Math.ceil(t*.48)));const f=this.finish.length;for(let l=0;l<=e;l++){const c=this.finish.length;for(let h=0;h<=t;h++){const[u,d,p,m=1,g=a,x=o]=n(l/e,h/t,l,h),v=m4(g);if(this.p.push(u.x*.001,u.y*.001,u.z*.001),this.uv.push(d,p),this.rgb.push(v.r*m,v.g*m,v.b*m),this.finish.push(x),l&&h){const w=f+l*(t+1)+h,b=w-t-1,y=b-1,k=w-1;i?this.ix.push(y,k,b,b,k,w):this.ix.push(y,b,k,b,w,k)}}r&&this.seams.push(c,c+t)}}tube(e,t,o,a=Oe,n=14,i=9,r=1){this.low&&(n=G(2,Math.ceil(n*.45)));const f=new ka(e.map(m=>U(...m))),{normals:l,binormals:c}=f.computeFrenetFrames(n,!1),h=f.getLength(),u=typeof t=="function"?t:()=>t,d=K*u(.5),p=f.getSpacedPoints(n);return this.patch(n,i,a,o,(m,g,x)=>{const v=g*K,w=u(m);return[p[x].clone().addScaledVector(l[x],E(v)*w).addScaledVector(c[x],S(v)*w*r),m*h,g*d]},!1,!0),(m,g)=>{const x=l[m].dot(g),v=c[m].dot(g),w=u(m/n)/G(.001,Math.hypot(x,v/r));return p[m].clone().addScaledVector(l[m],x*w).addScaledVector(c[m],v*w).toArray()}}loft(e,t,o=Oe,a=24,n={}){const i=(f,l)=>{const c=V(f,0,e.length-1),h=Z(e.length-2,Y(c)),u=e[h],d=e[h+1],p=w=>B(u[w]||0,d[w]||0,c-h),m=(l-.5)*K,g=p(5),x=p(3)*S(m),v=p(4)*E(m);return U(p(1)+x*E(g)-v*S(g),p(2)+x*S(g)+v*E(g),p(0)+p(6)*S(m))},r=e[Y(e.length*.5)][3]*K;return this.patch(e.length-1,a,o,t,(f,l,c)=>{const h=i(c,l),u=(l-.5)*r,d=n.tone?.(c,l)??1;return[h,u,-h.z,d,n.color?.(c,l)??t]},n.reverse??!1,!0),i}panel(e,t,o,a,n,i,r,f,l=8,c=6){const h=m=>typeof m=="function"?m:()=>m,u=h(a),d=h(n),p=(m,g)=>{const x=B(t,o,m),v=B(u(m),d(m),g),w=e(x,v),b=e(x,v+.001).sub(e(x,v-.001)),y=e(x+.001,v).sub(e(x-.001,v));return w.addScaledVector(b.cross(y).normalize(),i)};return this.patch(l,c,f,r,(m,g)=>{const x=p(m,g);return[x,x.x,-x.z]},o<t),p}geometry(e=[]){const t=new Ce;t.setAttribute("position",new Se(this.p,3)),t.setAttribute("uv",new Se(this.uv,2)),t.setAttribute("color",new Se(this.rgb,3)),t.setAttribute("finish",new Se(this.finish,1)),t.setIndex(this.ix),t.computeVertexNormals();const o=t.attributes.normal,a=U();for(let i=0;i<this.seams.length;i+=2){const r=this.seams[i],f=this.seams[i+1];a.set(o.getX(r)+o.getX(f),o.getY(r)+o.getY(f),o.getZ(r)+o.getZ(f)).normalize(),o.setXYZ(r,a.x,a.y,a.z),o.setXYZ(f,a.x,a.y,a.z)}const n=new Float32Array(this.finish.length);if(!this.low&&e.length)for(let i=0;i<n.length;i++){const r=this.p[3*i]*1e3,f=this.p[3*i+1]*1e3,l=this.p[3*i+2]*1e3,c=o.getX(i),h=o.getY(i),u=o.getZ(i);let d=0;for(const p of e){const m=p[0]-r,g=p[1]-f,x=p[2]-l,v=p[3],w=m*m+g*g+x*x;if(w>v*v*8)continue;const b=c*m+h*g+u*x+.39*v;if(b<=0)continue;const y=G(0,Z(1,v*v/(1+w))-.125);d=G(d,y*b/Math.sqrt(1+w))}n[i]=Z(.71,d*.87)}return t.setAttribute("contact",new xe(n,1)),t}}const g4=`
  vec2 q=kitCoord;
  float texels=max(length(dFdx(q)),length(dFdy(q)));
  float fine=1.-smoothstep(.74,1.97,texels);
  float medium=1.-smoothstep(1.36,4.29,texels);
  float ridge=0.,rough=.55,metal=.062,sheen=.13;
  vec2 p=vec2(q.x+.92*q.y,q.x-.92*q.y);
  vec2 lattice=fract(p*.311)-.5;
  float fiber=cos(3.4*p.x)*cos(2.94*p.y);
  if(kitSurface<.5){
    ridge=.013*fiber*fine;
  }else if(kitSurface<1.5){
    float indent=1.-smoothstep(.117,.247,length(lattice));
    ridge=(.063*fiber-.323*indent)*fine;
    rough=.84;metal=.012;sheen=.26;
  }else if(kitSurface<2.5){
    float pebble=sin(q.x*3.16+.55*sin(q.y*4.))*cos(q.y*2.68+.55*cos(q.x*3.58));
    ridge=(.07*pebble+.035*fiber)*fine;
    rough=.62;metal=.036;sheen=.214;
  }else if(kitSurface<3.5){
    ridge=(.18*cos(2.63*q.y+.26*q.x)+.041*fiber)*fine;
    rough=.728;metal=.026;sheen=.125;
  }else if(kitSurface<4.5){
    vec2 checker=floor(.492*p);
    float weave=mod(checker.x+checker.y,2.);
    ridge=(.126*(weave-.5)+.046*mix(cos(p.x*3.1),cos(p.y*3.1),weave))*fine;
    rough=.308;metal=.32;sheen=.305;
  }else if(kitSurface<5.5){
    float band=fract((q.x+q.y*.157)/16.65);
    float overlap=1.-smoothstep(.0,.134,band);
    float shine=smoothstep(.71,.988,band);
    vec2 hole=fract(vec2(q.x*.293,q.y*.284)+vec2(.49*mod(floor(q.y*.284),2.),0.))-.5;
    ridge=(.147*shine-.366*overlap)*medium-.373*(1.-smoothstep(.074,.261,length(hole)))*fine;
    rough=.731;metal=.01;sheen=.176;
  }else if(kitSurface<6.5){
    rough=.24;metal=.62;sheen=.337;
  }else if(kitSurface<7.5){
    ridge=.41*(.5-smoothstep(.35,.451,abs(fract(q.x*.3)-.5)))*medium;
    rough=.73;metal=.02;sheen=.108;
  }else{
    rough=.56;metal=.021;sheen=.109;
  }
  diffuseColor.rgb*=1.+ridge;
`,oi=new WeakMap;function v4(s){if(oi.has(s))return oi.get(s);const e=new ue({vertexColors:!0,side:he});return e.customProgramCacheKey=()=>"road-hands",e.onBeforeCompile=t=>{Object.assign(t.uniforms,s);const o=`varying vec2 kitCoord;varying float kitSurface;varying float kitShade;
`;t.vertexShader=o+`attribute float finish;attribute float contact;
`+t.vertexShader.replace("#include <begin_vertex>",`
    #include <begin_vertex>
    kitCoord=uv;kitSurface=finish;kitShade=1.-contact;
  `),t.fragmentShader=o+pr+t.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+g4).replace("#include <roughnessmap_fragment>","float roughnessFactor=rough;").replace("#include <metalnessmap_fragment>","float metalnessFactor=metal;").replace("#include <normal_fragment_maps>",`
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 U=cross(dy,normal),W=cross(normal,dx);
      float det=dot(dx,U);
      vec3 gradient=sign(det)*(U*dFdx(ridge)+W*dFdy(ridge));
      normal=normalize(normal-.000286*gradient/max(.00000001,abs(det)));
    `).replace("#include <lights_fragment_end>",`
      #include <lights_fragment_end>
      float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.57);
      vec3 viewRay=reflect(-normalize(vViewPosition),normal);
      vec3 ray=normalize(viewRay*mat3(viewMatrix));
      vec3 surfaceSky=reflectSky(ray,3.4+4.2*rough);
      vec3 sky=.182*vec3(.747,.848,1.094)+1.34*min(surfaceSky,vec3(.849,1.01,1.19));
      float skyward=max(0.,dot(normal,mat3(viewMatrix)*vec3(.0,1.,.0)));
      reflectedLight.indirectSpecular+=sky*sheen*(.009+.022*skyward+.169*fresnel);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*.138;
      reflectedLight.indirectDiffuse*=kitShade;
      reflectedLight.indirectSpecular*=kitShade;
      reflectedLight.directDiffuse*=kitShade;
      reflectedLight.directSpecular*=kitShade;
    `)},oi.set(s,e),e}function nn(s,e,t,o){const a=new Me(e,v4(o));return a.name=t,a.castShadow=a.receiveShadow=!0,s.add(a),a}const x4=1382683,Li=8688280,rn=3159870,Xs=987927,pl=.32,w4=U(0,1044,-607),b4=U(1,0,0),vr=(s,e,t)=>U(s*.732,e*.917,t*.675).applyAxisAngle(b4,pl).add(w4);function Na(s,e,t,o){s.patch(e.length-1,28,o,t,(a,n,i,r)=>{const[f,l,c,h]=e[i],u=Math.floor(r%28/7),d=(u+r%7/6)*_*.5,p=(l-h)*(u===1||u===2?-1:1)+E(d)*h,m=(c-h)*(u>=2?-1:1)+S(d)*h;return[vr(p,f,m),p,m]},!0,!0)}function Jt(s,e,t,o,a,n,i,r,f=16,l=Le){const c=[[n,-i],[n,-.24*i],[a,0],[0,0]];s.patch(3,f,l,r,(h,u,d)=>{const[p,m]=c[d],g=E(K*u)*p,x=S(K*u)*p;return[U(e+g,t+m,o+x),g,x]},!0,!0)}function y4(s){s.loft([[-352,0,971,.1,.1],[-356,0,972,15,14],[-370,0,974,21,19],[-389,0,977,21,19],[-447,0,989,21,20],[-469,0,994,25,21],[-480,0,996,29,23],[-498,0,1002,33,23],[-516,0,1003,33,24],[-532,0,1001,30,23],[-543,0,999,23,16],[-551,0,999,16,10],[-583,0,1005,13,8],[-606,0,1009,18,8],[-622,0,1010,15,8],[-628,0,1010,.1,.1]],rn,Ns,20);for(const e of[-1,1])for(const t of[-488,-520]){const o=e*21,a=t===-488?1021:1025;Jt(s,o,a,t,5.9,6.7,14,1975338,12),Jt(s,o,a+.7,t,4.6,5.2,2.3,Li,12),Jt(s,o,a+.8,t,2.65,2.7,.31,Xs,6)}Jt(s,0,1006,-370,22,23,17,Xs,22),Jt(s,0,1008,-370,18,19,3,rn,22),Jt(s,0,1010,-370,6,7,4,Li,14),Jt(s,0,1010.2,-370,3.5,3.5,.5,Xs,6),Jt(s,0,1026,-610,19,21,16,Xs,20),Jt(s,0,1035,-610,22,21,13,rn,18),Jt(s,0,1028,-610,22,22,2,5002590,18)}let R1;function k4(){const s=new vo;y4(s),Na(s,[[-13,0,0,0],[-13,40,65,8],[-11,44,68,10],[-5,47,71,13],[2,47,71,13]],rn,Oe),Na(s,[[-2,47,71,13],[-1,48,72,14],[6,48,72,14],[9,47,71,13],[11,46,70,12]],x4,tt),Na(s,[[10.5,46.3,70.3,12.2],[11.7,46.3,70.3,12.2],[12.7,45.1,69.1,11]],5857642,Le),Na(s,[[12.63,45.2,69.2,11],[13.4,44,68,10],[13.4,40,62,6],[12.8,36,60,5],[12.8,0,0,0]],Xs,Oe);for(const e of[-1,1])for(const t of[-24,7,32]){const o=(n,i)=>vr(n*e,2,t+i).toArray(),a=[o(44,-10),o(47,-8),o(48,0),o(47,8),o(44,10)];s.tube(a,3.01,t===32&&e>0?16204309:Li,Le,8,8,.86)}return s.geometry()}function z4(){const o=new f0;o.moveTo(-.0412+.0066,-.0642),o.lineTo(.0412-.0066,-.0642),o.quadraticCurveTo(.0412,-.0642,.0412,-.0642+.0066),o.lineTo(.0412,.0642-.0066),o.quadraticCurveTo(.0412,.0642,.0412-.0066,.0642),o.lineTo(-.0412+.0066,.0642),o.quadraticCurveTo(-.0412,.0642,-.0412,.0642-.0066),o.lineTo(-.0412,-.0642+.0066),o.quadraticCurveTo(-.0412,-.0642,-.0412+.0066,-.0642);const a=new h0(o,5),{position:n,uv:i}=a.attributes;for(let r=0;r<i.count;r++)i.setXY(r,.5+n.getX(r)/(2*.0412),.5+n.getY(r)/(2*.0642));return a}function S4(s,e,t){if(R1??=k4(),nn(s,R1,"GPS, stem clamps and mount",t),e)return;const o=document.createElement("canvas");o.width=256,o.height=400;const a=o.getContext("2d"),n=new qt(o);n.colorSpace=ft,n.anisotropy=4;const i=new Me(z4(),dl(t,n));i.name="GPS screen",i.visible=!1,i.scale.set(.732,.675,1),i.rotation.x=-_*.5+pl,i.position.copy(vr(0,13.78,0)).multiplyScalar(.001),s.add(i);const r=a.createLinearGradient(0,0,58,289);r.addColorStop(0,"rgba(177,207,240,.093)"),r.addColorStop(.57,"rgba(128,165,204,.026)"),r.addColorStop(1,"rgba(92,135,167,0)");const f=(c,h,u,d,p,m)=>{a.font="bold "+d+"px Arial",a.fillStyle=p,a.fillText(c,h,u,m)};a.textAlign="center",a.textBaseline="alphabetic";let l="";return(c,h)=>{const u=Math.round(c.speed*3.6),d=Math.round(c.watts??c.power??0),p=Math.round((h.grade??100*Math.tan(h.pitch))*10)/10,m=[u,d,p,!!c.braking].join("/");l===m||!Number.isFinite(u)||(i.visible=!0,l=m,a.fillStyle="#101c24",a.fillRect(0,0,256,400),f("PELAGIC",76,33,27,"#d9e2e5",128),f("KM/H",202,33,22,"#a9c4cc",74),a.fillStyle="#1e323d",a.fillRect(0,46,256,146),f(u,128,171,145,"#e3eceb",234),a.fillStyle="#344651",a.fillRect(0,192,256,9),a.fillStyle="#60efe4",a.fillRect(0,192,Z(256,G(0,d*.614)),9),f(d,105,283,79,"#ced7d1",176),f("W",218,281,35,"#91cace",40),a.fillStyle="#495965",a.fillRect(17,302,222,2),f(p.toFixed(1)+"%",128,372,62,c.braking?"#ff8a46":"#75e2fe",228),a.fillStyle=r,a.fillRect(0,0,256,400),n.needsUpdate=!0)}}const oo=1119770,Ps=2370353,ml=1909287,cn=3160127,M4=3225405,Bi=1120026,C4=7239545,Sn=10266543,D4=15068651,F1=16732194;function xo(s,e,t,o=.74,a=Bi,n=Ye,i=13){const r=Array.from({length:i},(f,l)=>e(l/(i-1),t).toArray());s.tube(r,o,a,n,i,5)}const xr=[[235,1019,-553,26],[230,1022,-577,24],[225,1028,-594,17],[191,1012,-551,16],[185,1003,-564,14],[185,993,-576,13],[212,1038,-602,12],[215,1041,-615,12],[222,1038,-631,11],[240,1029,-596,12],[245,1028,-612,12],[248,1022,-627,11],[223,991,-577,19],[218,994,-610,21],[216,999,-623,21],[208,1025,-643,20],[203,1030,-657,19],[202,1041,-669,15],[194,996,-524,17],[216,989,-546,17],[223,980,-574,17],[232,942,-613,17],[239,908,-613,17],[5,1020,-513,30]];function T4(s){const e=s.loft([[-472,249,1007,30,27,-.08],[-476,247,1008,44,44,-.11],[-480,246,1009,45.5,44.5,-.14],[-488,244,1011,44,43,-.16],[-498,241,1013,42,40,-.18],[-504,239,1015,40,37,-.2],[-510,238,1016,39,33,-.22],[-517,237,1019,37,29,-.24,1],[-525,236,1021,39,29,-.247,2],[-536,235,1022,42,28,-.286,3],[-546,235,1022,43,27,-.308,5],[-557,234,1022,45,26,-.317,7],[-567,233,1022,46,25,-.397,9],[-576,233,1022,46,24,-.434,11],[-585,232,1022,46,22,-.471,13],[-592,231,1022,45,20,-.483,14],[-600,230,1020,41,17,-.519,15],[-606,230,1019,34,14,-.58,15],[-611,229,1016,24,11,-.624,11],[-615,229,1016,12,7,-.67,5],[-617,229,1015,.23,.21,-.7]],ml,Ye,36,{tone:(i,r)=>.6+.42*D(.158,.459,.5-J(r-.5))});if(s.low)return;const t=s.panel(e,6.42,14.47,i=>.354-.049*S(i*_),i=>.677+.029*S(i*_),.624,M4,gr,17,20);for(const i of[0,1])xo(s,t,i,1.06),xo(s,t,i?.974:.026,.5,C4,Zo);const o=s.panel(e,7.25,14.62,i=>.198+.022*i,i=>.329-.045*S(_*i),.774,Ps,Ye,13,8);xo(s,o,1,.81);for(let i=0;i<4;i++){const r=.343+i*.097,f=s.panel(e,12.48+J(i-1.48)*.5,16.19-i*.077,l=>r+.007-.018*S(_*l),l=>r+.059+.014*S(_*l),1.352,Ps,Ye,7,7);xo(s,f,0,.684,Bi),xo(s,f,1,.684,Bi);for(const l of[0,1])s.panel(e,13.79+l*.47+J(i-1.47)*.25,13.972+l*.47+J(i-1.47)*.25,r+.004,r+.061,1.97,l?cn:4673882,Oe,2,6)}const a=s.panel(e,1.22,5.98,.213,.737,1.248,oo,tt,9,20);for(const i of[0,1])xo(s,a,i,.85);s.panel(e,2.14,5.12,i=>.323+.017*i,i=>.511+.018*i,2.11,cn,Ye,5,10);for(let i=0;i<3;i++){const r=.423+i*.032;s.panel(e,2.75,4.45+i*.19,f=>r+.024*f,f=>r+.014+.024*f,2.73,i===2?F1:D4,St,4,3)}const n=s.panel(e,5.23,6.21,.54,.668,1.74,cn,Ye,2,6);xo(s,n,.956,.913,F1,St,5);for(const i of[.436,.531,.623]){const r=s.panel(e,7.48,12.98,f=>i+.022*(1-f),f=>i+.024*(1-f)+.006,.93,2501424,Ye,11,2);xo(s,r,1,.48,6450033,Zo)}}function P1(s,e,t){const o=new vo(e),a=s,n=t?L4(s):[[[219,1022,-524],[207,1020,-538],[196,1016,-553],[189,1008,-566],[187,996,-576],[190,985,-584],[199,976,-588],[208,974,-588],[218,974,-583]],[[214,1033+4*a,-579+2*a],[213,1042+5*a,-594+3*a],[215,1044+6*a,-613+3*a],[222,1038+5*a,-631+3*a],[225,1031+3*a,-649+3*a],[222,1024,-667+2*a],[212,1016,-677+1.7*a],[200,1014,-674+1.7*a],[195,1014,-664+a]],[[236,1026+4*a,-575+2*a],[239,1034+5*a,-592+3*a],[245,1032+6*a,-611+3*a],[248,1024+5*a,-627+4*a],[246,1004+3*a,-646+6*a],[238,989,-666+6*a],[226,984,-678+7*a],[213,983,-675+7*a],[207,984,-667+7*a]],[[252,1011,-564],[256,1013,-577],[261,1008,-591],[262,993,-603],[255,979,-606],[245,966,-605],[233,959,-599],[222,961,-595]],[[255,1002,-550],[262,994,-563],[266,981,-570],[263,970,-575],[253,960,-575],[241,958,-570],[231,961,-566]]];for(let i=0;i<n.length;i++){const r=n[i],f=[15.48,11.92,11.36,10.61,9.79][i],l=d=>{const p=.074*E(5.98*_*d+.96)-.036*E(11.5*_*d);return f*(1+p+.176*(1-D(.08,.543,d))-.116*d)*Math.sqrt(1-D(.897,1.001,d)**2)},c=o.tube(r,l,i===0?Ps:ml,Ye,28,14,i===0?.955:.94);if(e)continue;const h=i===0?U(-.8,.77,.09):U(.68,.9,-.06),u=Array.from({length:16},(d,p)=>c(p+3,h));if(o.tube(u,.737,oo,Ye,16,5),i<3){const d=i===0?U(-.57,.98,.1):U(.47,.96,-.1);o.tube(Array.from({length:13},(p,m)=>c(m+4,d)),.495,6449776,Zo,13,5)}}return o.geometry(t?gl:xr)}function A4(s){const e=new ka([[0,1002,-514],[51,1004,-518],[117,1013,-533],[161,1016,-540],[197,996,-524],[219,989,-546],[223,980,-574],[226,966,-597],[232,942,-613],[239,908,-613],[247,871,-585],[253,852,-537],[256,846,-456]].map(i=>U(...i))),t=e.getLength(),o=118,a=U(0,1,0),n=[];for(let i=0;i<=o;i++){const r=i/o,f=e.getTangentAt(r);a.addScaledVector(f,-a.dot(f)).normalize(),n.push([e.getPointAt(r),a.clone(),U().crossVectors(f,a)])}for(const[i,r,f,l]of[[0,124,Ns,cn],[124,131,Oe,oo],[131,t,Ss,Ps]]){const c=Math.ceil((r-i)/(s.low?9.5:f===Ss?4.2:5.6));s.patch(c,14,f,l,(h,u)=>{const d=B(i,r,h),m=d/t*o,g=Z(o-1,Math.floor(m)),[x,v,w]=n[g],[b,y,k]=n[g+1],z=m-g,M=x.clone().lerp(b,z),C=D(124,212,d),T=1-D(0,.186,(d+u*16.65)%16.65/16.65),A=f===Ss?1.41-.731*T:f===Oe?1.21:0,P=B(10.28,15.46,C)+A,R=B(23.72,15.46,C)+A;return M.addScaledVector(v.clone().lerp(y,z),P*E(K*u)),M.addScaledVector(w.clone().lerp(k,z),R*S(K*u)),[M,d,u*106]},!1,!0)}if(!s.low){for(const[i,r,f]of[[34,oo,1.58],[37,Sn,.516]]){const l=Array.from({length:17},(c,h)=>[i,1003+10.799*E(K*h/16),-517+23.862*S(K*h/16)]);s.tube(l,f,r,Le,20,6)}s.tube([[256,846,-461],[256,846,-454],[256,846,-450]],i=>17.35*(1-D(.71,1,i)),oo,Oe,7,14)}}function R4(s){const e=s.loft([[-551,223,986,15,16,-.11],[-564,223,990,20,17,-.12],[-578,223,991,21,18,-.13],[-592,222,992,21,21,-.14],[-610,218,994,21,22,-.176],[-623,216,999,20,24,-.19],[-634,212,1008,20,29,-.207],[-641,208,1015,19,32,-.19],[-648,205,1022,19,34,-.139],[-657,203,1029,18,30,-.123],[-667,202,1037,17,23,-.11],[-673,202,1041,16,18,-.09],[-678,202,1043,12,12,-.07],[-681,202,1043,.08,.08]],oo,tt,24);if(!s.low){s.panel(e,7.42,10.92,.222,.581,.84,Ps,Oe,9,15);for(let t=0;t<4;t++){const o=7.51+t*.698;s.panel(e,o,o+.147,.316,.543,1.39,t===3?8554896:3619905,tt,2,8)}s.tube([[192,1041,-645],[191,1044,-649],[190,1047,-653]],.961,Sn,Le,6,6),s.tube([[227,1021,-644],[231,1021,-644]],4.54,Sn,Le,3,9),s.tube([[230,1021,-644],[232,1021,-644]],2.46,oo,Oe,2,6)}}function F4(s,e){const t=e>0?0:17,o=[[114,999,-522],[135,978,-562],[146,956,-622-t],[126,934,-677-t],[74,917,-711-t],[-6,883,-682-t],[-34,842,-593],[9,814,-468],[12,805,-437]];s.tube(o,2.54,1514529,Ye,48,8),!s.low&&(s.tube([[11,809,-451],[12,805,-437]],4.12,oo,tt,4,8),s.tube([o[0],[122,991,-539]],3.91,oo,tt,4,8),s.tube([[121,992,-537],[123,990,-541]],4.26,9476511,Le,2,7))}function P4(s){const e=new vo(s);return e.tube([[0,3,2],[3,-14,-9],[11,-39,-11],[20,-76,-6],[30,-116,3],[36,-145,11],[36,-153,10]],t=>(9.72-2.12*S(_*t))*(1-D(.967,1,t)),Ps,Ns,26,12,.831),s||e.tube([[-5,-2,-4],[-2,-19,-13],[8,-61,-12],[19,-98,-8],[26,-122,-3]],1.21,Sn,Le,17,6),e.tube([[9,-53,-4],[11,-68,1],[28,-107,16],[31,-112,15]],4.71,oo,Oe,15,8),e.geometry()}function ja(s,e){const t=[-1,1].map(n=>{const i=new vo(s);A4(i),R4(i),e||F4(i,n);const r=i.finish.length;T4(i),e&&V4(i,r);const f=i.geometry(e?gl:xr);if(!s){const l=f.attributes.position.clone();for(let c=r;c<l.count;c++){const h=l.getX(c),u=l.getY(c),d=l.getZ(c),p=e?D(.576,.644,-d)*D(.908,.961,u):D(.527,.598,-d)*D(1.006,1.033,u)*(1-D(.245,.271,h));l.setXYZ(c,h-.00142*p,u+.00486*p,d+.0037*p)}f.morphAttributes.position=[l],f.morphAttributes.normal=[f.attributes.normal]}return f}),o=P1(0,s,e),a=P1(1,s,e);for(const n of["position","normal"])o.morphAttributes[n]=[a.getAttribute(n)];return{bars:t,fingers:o,lever:P4(s)}}let U1,Ys,U4,E4;function E1(s,e,t){U1??=ja(!1),Ys??=ja(!0);const o=new ct,a=e<0?0:1;o.scale.x=e,s.add(o);const n=nn(o,Ys.bars[a],"Hood, tape and glove",t),i=nn(o,Ys.fingers,"Fingers",t),r=nn(o,Ys.lever,"Brake lever",t);return r.position.set(.211,1.021,-.657),{squeeze(f,l,c){const h=c?l?E4??=ja(!1,!0):U4??=ja(!0,!0):l?U1:Ys;n.geometry=h.bars[a],i.geometry=h.fingers,r.geometry=h.lever,l&&(n.morphTargetInfluences||n.updateMorphTargets(),n.morphTargetInfluences[0]=f),i.morphTargetInfluences[0]=f,r.rotation.x=-.182*f}}}const gl=[...xr.slice(13),[258,913,-594,27],[237,909,-599,17],[232,944,-609,19],[245,882,-592,20],[266,951,-601,12],[255,926,-644,12],[247,926,-662,11],[272,913,-601,19],[282,919,-567,15],[258,885,-571,14]];function V4(s,e){const t=E(-1.28),o=S(-1.28);for(let a=e;a<s.finish.length;a++){const n=a*3,i=s.p[n]-_a[0],r=s.p[n+1]-_a[1],f=s.p[n+2]-_a[2];s.p[n]=Za[0]+t*i-o*r+.084*f,s.p[n+1]=Za[1]+o*i+t*r-.033*f,s.p[n+2]=Za[2]+f}}function L4(s){return[[[255,937,-545],[247,943,-551],[233,954,-561],[219,958,-575],[211,956,-592],[204,943,-607],[204,925,-609],[211,917,-608]],[[269,936,-598],[264,947,-613],[259,950,-628+5*s],[257,946,-647+10*s],[253,942,-662+14*s],[244,939,-678+15*s],[231,938,-684+15*s],[217,938,-681+15*s],[214,939,-673+15*s]],[[269,918,-593],[271,923,-614],[266,924,-634+8*s],[264,920,-651+12*s],[262,918,-667+18*s],[255,915,-678+19*s],[241,913,-681+19*s],[229,913,-679+19*s],[225,914,-671+19*s]],[[259,899,-582],[268,901,-599],[268,898,-613],[260,894,-628],[245,891,-635],[230,888,-634],[219,884,-623],[218,881,-610]],[[251,881,-566],[259,879,-577],[262,875,-590],[255,871,-602],[242,870,-607],[231,871,-601],[224,872,-590],[224,874,-578]]]}const Qt=1185049,Lo=2172720,ra=8949397,B4=new ue({roughness:.49,metalness:.17,vertexColors:!0}),N4=new ue({roughness:.27,metalness:.32,vertexColors:!0});function vl(s,e,t=B4){const o=new Me(e.build(),t);return o.castShadow=o.receiveShadow=!0,s.add(o),o}function V1(s,e,t,o,a=16,n=10){const i=new ka(e.map(r=>U(...r)));s.put(new nr(i,a,t,n),o,[0,0,0])}function Ia(s,e,t,o,a=0){s.put(new to(e,t,9,72),o,[a,0,0],[0,_/2,0])}function L1(s,e){const t=new Te;Ia(t,.339,.0165,1974306),t.cyl([0,0,0],.018,.018,.131,Qt,12,[0,0,_/2]),t.put(new Mo(.322,.322,.031,72,1,!0),Lo,[0,0,0],[0,0,_/2]),t.put(new Mo(.278,.278,.017,72,1,!0),Qt,[0,0,0],[0,0,_/2]);for(const a of[-1,1]){Ia(t,.334,.0054,10516048,a*.015);const n=new xc([new Fe(.278,.008),new Fe(.29,.013),new Fe(.324,.0155)],72);t.put(n,Qt,[0,0,0],[0,0,-a*_/2]),Ia(t,.317,.00174,4540747,a*.0157),t.cyl([a*.042,0,0],.031,.031,.008,Qt,12,[0,0,_/2]);for(let i=0;i<12;i++){const r=K*(i+a*.24)/12;t.line([a*.039,.029*S(r+a*.7),.029*E(r+a*.7)],[0,.281*S(r),.281*E(r)],.0013,.0014,5331300,4)}for(let i=0;i<3;i++){const r=(i+.015)*K/3;t.put(new wc(.297,.303,14,1,r,.136),9014678,[a*.0151,0,0],[0,a*_/2,0])}}Ia(t,.075,.006,ra,-.054);for(let a=0;a<6;a++){const n=a*K/6;t.line([-.054,0,0],[-.054,.074*S(n),.074*E(n)],.006,.004,ra)}if(!e)for(let a=0;a<9;a++)t.cyl([.036+.004*a,0,0],.092-.008*a,.092-.008*a,.0024,a%2?3356477:ra,26,[0,0,_/2]);const o=vl(s,t);return o.position.set(0,.355,e?-.557:.538),o}function j4(s,e){const t=new Te,o=e?989474:13054490,a=[0,.321,.094];for(const n of[-1,1]){const i=[n*.069,.355,.538],r=[n*.058,.355,-.557],f=[n*.013,.644,.155];t.line(i,[n*.053,.321,.094],.011,.015,Qt),V1(t,[i,[n*.038,.565,.262],f],.011,Lo,8),V1(t,[r,[n*.042,.588,-.482],[n*.035,.712,-.451],[0,.744,-.433]],.017,o,14),t.cyl([n*.063,.355,-.557],.013,.013,.016,Qt,7,[0,0,_/2])}t.line(a,[0,.752,-.431],.028,.034,o,14),t.line([0,.72,-.443],[0,.945,-.374],.034,.026,Lo,14),t.line([0,.761,.181],[0,.86,-.403],.016,.024,o,12),t.line(a,[0,.763,.182],.027,.022,o,12),t.line([0,.761,.18],[0,.957,.215],.016,.013,Qt,12),t.ball([0,.944,.214],[.083,.019,.151],Qt),t.ball([0,.932,.199],[.046,.013,.097],Lo),t.box([0,.898,.255],[.044,.018,.021],15941158),t.cyl(a,.041,.041,.121,Lo,12,[0,0,_/2]),t.put(new to(.098,.008,7,48),Lo,[.069,.321,.094],[0,_/2,0]);for(let n=0;n<5;n++)t.line([.068,.321,.094],[.068,.321+.094*S(n*K/5),.094+.094*E(n*K/5)],.012,.009,Qt);return t.line([.07,.423,.099],[.066,.423,.54],.004,.004,ra),t.line([.07,.22,.097],[.069,.236,.569],.004,.004,ra),t.line([.074,.354,.538],[.07,.236,.569],.012,.013,Qt),t.line([0,.406,.07],[0,.613,.121],.036,.036,15592927,12),t.line([0,.613,.121],[0,.651,.131],.033,.019,Qt,12),t.line([0,.55,.105],[0,.57,.111],.037,.037,o,12),t.line([0,.895,-.388],[0,.992,-.365],.021,.019,Lo,12),vl(s,t,N4),[L1(s,!1),L1(s,!0)]}class I4{constructor(e,t,o){this.body=new ct,e.add(this.body),this.wheels=j4(this.body,t),this.hands=[E1(this.body,-1,o),E1(this.body,1,o)],this.draw=S4(this.body,t,o),this.pressure=0,this.refresh=-1,this.previous=-1,this.braking=!1}update(e,t,o,a){if(this.body.visible=!!t.alpine,!this.body.visible){this.previous=-1,this.refresh=-1;return}for(const r of this.wheels)r.rotation.x=-e.wheel;const n=a-this.previous,i=!!e.braking;this.pressure=n<0||n>.5||this.previous===-1?+i:Ne(this.pressure,+i,14,n);for(const r of this.hands)r.squeeze(this.pressure,o,!t.snow);o?(a-this.refresh>.126||n<=0||this.braking!==i)&&(this.refresh=a,this.draw?.(e,t)):this.refresh=-1,this.previous=a,this.braking=i}}const Q4=9,xl=10;let B1;function O4(){const e=ye(841),t=new Uint8Array(4*512*512),o=document.createElement("canvas");o.width=512,o.height=144;const a=o.getContext("2d");a.fillStyle="#fff",a.font="italic 900 112px Arial",a.textAlign="center",a.fillText("PELAGIC",512/2,105,451);const n=a.getImageData(0,0,512,o.height).data;for(let f=0;f<512;f++)for(let l=0;l<512;l++){const c=4*(l+f*512),h=l*K/512,u=f*K/512,d=S(33*h+41*u+1.1*S(9*h+4*u))*.084+E(117*h-196*u)*.078;t[c]=255*V(.5+d+(e()-.5)*.674),t[c+3]=n[4*(l+Math.floor(f*o.height/512)*512)+3]}const i=(f,l,c,h,u,d)=>{const p=Math.ceil(c),m=Math.ceil(c*h);for(let g=-m;g<=m;g++)for(let x=-p;x<=p;x++){const v=1-(x*x+g*g/(h*h))/(c*c);if(v<=0)continue;const w=4*((f+x&511)+(l+g&511)*512)+u;t[w]=Math.max(t[w],d*Math.sqrt(v))}};for(let f=0;f<585;f++){const l=Math.floor(e()*512),c=Math.floor(e()*512);i(l,c,1.32+9*e()**4,.84+.52*e(),1,255)}for(let f=0;f<743;f++){const l=Math.floor(e()*512),c=Math.floor(e()*512),h=1.54+16*e()**4;for(let u=0;u<h*2.76;u++){const d=e()*K,p=h*e();i(l+Math.round(E(d)*p),c+Math.round(S(d)*p),.73+2.93*e(),.6+e(),2,51+204*e())}}const r=new At(t,512,512,Vt);return r.wrapT=r.wrapS=_e,r.magFilter=lt,r.minFilter=To,r.anisotropy=4,r.generateMipmaps=!0,r.needsUpdate=!0,r}const G4=`
  vec2 q=fibre.xy;
  float kind=fibre.z;
  bool label=kind>8.5&&kind<9.5;
  vec2 screen=vec2(length(dFdx(q)),length(dFdy(q)));
  float span=max(screen.x,screen.y);
  float fine=1.-smoothstep(.48,1.47,span),medium=1.-smoothstep(1.36,4.7,span);
  vec2 st=q;
  st.x*=fibre.w;
  vec3 warp=texture2D(kitMap,st/91.+vec2(.175*fibre.w,.31)).rgb;
  float dye=warp.r-.5;
  float coarse=texture2D(kitMap,st/333.).r-.5;
  vec2 bias=vec2(q.x+.618*q.y,q.x-.883*q.y);
  float twill=cos(4.86*bias.x)*cos(4.8*bias.y);
  float rough=.51,metal=.018,rim=.163;
  float relief=.19*dye+.014*twill*fine;
  if(kind<.5){
    relief*=.51;
  }else if(kind<1.5){
    vec2 lattice=fract(.239*bias)-.5;
    float pore=1.-smoothstep(.081,.248,length(lattice));
    relief=.44*dye+.136*coarse+(.146*twill-.419*pore)*fine;
    rough=.817;rim=.16;
  }else if(kind<2.5){
    float pebble=sin(2.61*q.x+1.7*coarse)*cos(2.34*q.y+1.9*dye);
    relief=.416*dye+.24*coarse+.093*pebble*fine;
    rough=.637;
  }else if(kind<3.5){
    float flange=cos(2.12*q.y+.4*q.x);
    relief=.125*dye+.176*flange*fine;
    rough=.71;rim=.121;
  }else if(kind<4.5){
    vec2 p=vec2(q.x+q.y,q.y-q.x)*.303;
    float thread=step(1.5,mod(floor(p.x)+floor(p.y),4.));
    relief=(.175*(thread-.5)+.123*mix(cos(p.x*6.283),cos(p.y*6.283),thread))*medium+.066*dye;
    rough=.341;metal=.264;rim=.384;
  }else if(kind<5.5){
    vec2 panes=abs(fract(q/7.79)-.5);
    float grid=smoothstep(.434,.5,max(panes.x,panes.y));
    relief=.329*dye+.14*coarse+.218*twill*fine+.093*grid*medium;
    rough=.735;rim=.193;
  }else if(kind<6.5){
    rough=.294;metal=.637;rim=.49;
  }else if(kind<7.5){
    relief=.54*(.5-smoothstep(.314,.463,abs(fract(q.x*.267)-.5)))*medium;
    rough=.72;rim=.147;
  }else if(kind<8.5){
    rough=.429;metal=.134;rim=.187;
  }else if(label){
    vec2 labelUV=vec2(.5+(q.x-.5)*fibre.w,1.-q.y);
    float ink=texture2D(kitMap,labelUV).a;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.515,.538),ink);
    relief=.18*ink;rough=.64;
  }else{
    vec2 tread=smoothstep(.23,.46,abs(fract(vec2(q.x+.71*q.y,q.x-.71*q.y)/3.3)-.5));
    relief=(.37-.414*max(tread.x,tread.y))*medium+.25*dye;
    rough=.772;rim=.104;
  }
  float exposed=label?0.:smoothstep(-.09,.76,panelShade.x);
  float cling=(kind>3.5&&kind<4.5)||(kind>5.5&&kind<6.5)?.323:1.;
  float field=sin(.141*st.y+.414*st.x)+sin(.39*st.y-.11*st.x+cos(.132*st.x));
  float clump=smoothstep(.04,1.49,field+.51*coarse);
  float snow=surfaceLoad.y*exposed*cling*smoothstep(.308,.923,warp.b)*(.089+.84*clump);
  float wet=surfaceLoad.x*(.21+.79*exposed);
  float bead=wet*smoothstep(.178,.928,warp.g)*(.61+.39*clump);
  float grime=surfaceLoad.z*exposed*smoothstep(.056,.63,warp.b);
  float edge=smoothstep(.09,.56,bead);
  rough=mix(rough,.187,edge);
  rough=mix(rough,.846,snow);
  rough*=1.-.17*wet;
  metal*=1.-snow;
  diffuseColor.rgb*=max(.12,1.+relief)*(1.-wet*.183-.285*edge);
  diffuseColor.rgb+=vec3(.135,.081,.038)*grime;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.612,.681,.721),snow*.92);
  float depthMM=.275*relief+.68*bead+.471*snow;
`,W4=`
  // Ray in the rider's environment, with the same sky and sun as the LCD.
  vec3 view=normalize(vViewPosition);
  vec3 ray=normalize(reflect(-view,normal)*mat3(viewMatrix));
  float outer=pow(1.-sat(dot(normal,view)),2.616);
  vec3 sky=min(reflectSky(ray,2.1+5.*rough),vec3(1.42,1.58,1.79));
  vec3 fill=vec3(.096,.123,.16)+1.57*sky;
  float top=sat(panelShade.x);
  float lobe=.015+.039*top+.225*outer;
  float contact=panelShade.y;
  vec3 hint=fill*rim*lobe*(1.+wet*.13);
  float drop=smoothstep(.11,.74,bead);
  hint+=drop*(.19*sky+vec3(.033,.034,.042));
  reflectedLight.indirectSpecular+=hint;
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*.118;
  reflectedLight.directDiffuse*=contact;
  reflectedLight.directSpecular*=contact;
  reflectedLight.indirectDiffuse*=contact;
  reflectedLight.indirectSpecular*=contact;
`;function Y4(s){B1??=O4();const e=new ue({vertexColors:!0,side:he}),t=e.userData.load=new be;return e.customProgramCacheKey=()=>"expedition-shell",e.onBeforeCompile=o=>{Object.assign(o.uniforms,s,{surfaceLoad:{value:t},kitMap:{value:B1}});const a=`varying vec4 fibre; varying vec2 panelShade;
`;o.vertexShader=a+`attribute float contact; attribute float finish;
`+o.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float hand=sign(dot(cross(modelMatrix[0].xyz,modelMatrix[1].xyz),modelMatrix[2].xyz));
        fibre=vec4(uv,finish,hand);
        panelShade=vec2(dot(normalize(transformedNormal),viewMatrix[1].xyz),1.-contact);
      `),o.fragmentShader=a+pr+`uniform sampler2D kitMap;uniform vec3 surfaceLoad;
`+o.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+G4).replace("#include <roughnessmap_fragment>","float roughnessFactor=rough;").replace("#include <metalnessmap_fragment>","float metalnessFactor=metal;").replace("#include <normal_fragment_maps>",`
        vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
        vec3 U=cross(dv,normal),W=cross(normal,du);
        float det=dot(du,U);
        vec3 slope=sign(det)*(U*dFdx(depthMM)+W*dFdy(depthMM));
        normal=normalize(normal-.001*slope/max(.00000001,abs(det)));
      `).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+W4)},e}const ca=[-101,-7,-42],q4=[11,26,69],H4=2303786,Ft=1119771,J4=3292744,Ms=3159613,wl=1910059,N1=5396833,Ni=8687763,_4=14806248,ji=14766892;function Ii(s,e){const t=.297*e,o=-14.8*S(Math.min(1,s/85)*_)+6.1*D(64,77,s),a=s*S(t)+o*E(t);return[ca[0]+s*E(t)-o*S(t),ca[1]+.378*a-3.2*D(0,42,s),ca[2]+.926*a]}function Eo(s,e,t,o=.64,a=Ft,n=Ye,i=12){const r=Array.from({length:i+1},(f,l)=>e(l/i,t).toArray());s.tube(r,o,a,n,i,5)}function Z4(s,e){s.patch(6,16,Q4,Ms,(t,o)=>[e(t,o),o,t])}function K4(s){const e=s.loft([[106,25,23,28,29],[103,24,24,39,37,-.023],[99,23,24,41,38,-.037],[94,21,24,41,37,-.056],[86,18,25,40,36,-.064],[79,15,25,39,34,-.073],[71,12,26,37,32,-.082],[67,11,26,36,31,-.107],[62,10,26,36,30,-.114],[55,8,25,38,28,-.118],[47,6,25,40,27,-.12,2],[38,4,24,42,27,-.121,3],[29,3,24,44,26,-.129,5],[21,2,25,45,25,-.142,6],[13,1,27,45,23,-.147,7],[6,0,29,44,21,-.162,8],[-1,-1,31,43,18,-.164,9],[-8,-2,31,42,15.5,-.165,10],[-13,-3,30,40,13,-.158,10],[-17,-5,29,35,9,-.141,9],[-19,-6,28,24,5,-.13,6],[-21,-7,27,.5,.5]],H4,Ye,40,{tone:(r,f)=>.46+.54*D(.074,.441,.5-J(f-.5))});if(s.low)return;const t=s.panel(e,7.26,16.1,r=>.331-.021*S(r*_),r=>.692+.023*S(r*_)-.017*r,1.1,J4,gr,22,19),o=s.panel(e,8.4,16.76,r=>.213+.016*r,r=>.317-.017*S(_*r),.99,Ms,Ye,15,8);Eo(s,o,1,.834,Ft);for(const r of[0,1])Eo(s,t,r,.966,Ft),Eo(s,t,r?.976:.024,.457,Ni,Zo);for(let r=0;r<4;r++){const f=[.372,.465,.543,.638][r],l=[.051,.036,.034,.047][r],c=12.38+.54*J(r-1.44),h=17.46-r*.271,u=m=>f-l*(.67+.31*S(_*m))-.013*m,d=m=>f+l*(.67+.31*S(_*m))-.012*m,p=s.panel(e,c,h,u,d,2.6,wl,tt,13,8);Eo(s,p,0,.76,Ft),Eo(s,p,1,.76,Ft);for(let m=0;m<3;m++){const g=c+.55+.87*m,x=f-.003*m;s.panel(e,g,g+.294,x-.69*l,x+.55*l,3.23,m===1?4081230:Ms,Oe,2,4)}}const a=Array.from({length:19},(r,f)=>{const l=f/18;return e(11.97+.76*E(_*l),.35+.302*l).add(U(0,1.27,0)).toArray()});s.tube(a,.864,Ft,Oe,18,6),s.tube(a.map(([r,f,l])=>[r,f+.56,l+1.7]),.517,N1,Zo,18,5);for(let r=0;r<3;r++){const f=.459+.031*r;s.panel(e,8.43,11.22,l=>f+.029*l,l=>f+.017+.029*l,1.76,r===2?ji:_4,St,7,4)}const n=s.panel(e,2.22,6.63,.113,.829,1.4,Ft,tt,12,22);for(const r of[0,1])Eo(s,n,r,.865,Ft);const i=s.panel(e,3.14,6.42,r=>.299+.018*r,r=>.651-.015*r,2.72,Ms,Ye,8,20);for(const r of[0,1])Eo(s,i,r,.947,Ft);Z4(s,(r,f)=>i(.173+.663*r,.131+.548*f).add(U(0,.914,0))),s.panel(e,3.77,5.92,.666,.689,2.48,ji,St,6,4);for(let r=0;r<4;r++){const f=.24+r*.015;s.panel(e,3.62,5.46,f,f+.006,1.842,N1,Ye,4,2)}}function X4(s,e,t){const[o,a,n]=Ii(59,e),i=[[[-11,22,52],[-22,18,44],[-32,10,33],[-39,.8,22],[-43,-12,13],[-44,-21,4],[-42,-25,-6],[-39,-23,-15],[-36,-19,-22]],[[-23,31,9],[-29,34.3,-4],[-34,31+5.3*e,-19+4*e],[-39,25+7.4*e,-36+6*e],[-41,15+8.7*e,-51+9*e],[o+1,a+18,n-9],[o,a+4,n-14],[o,a-6,n-13],[o-1,a-13,n-7],[o-1,a-14,n+1]],[[-9,29,8],[-10,32,-7],[-11,26,-19],[-11,16,-26],[-11,2,-29],[-11,-11,-26],[-11,-20,-18],[-12,-26,-8],[-12,-26,5]],[[11,27,10],[11,30,-3],[11,25,-16],[11,16,-24],[11,3,-28],[10,-11,-26],[10,-21,-18],[10,-26,-7],[10,-25,4]],[[30,23,15],[31,26,2],[32,24,-10],[32,17,-21],[31,6,-26],[30,-6,-26],[29,-18,-19],[29,-23,-11],[29,-25,-3]]];for(let r=0;r<5;r++){const f=i[r],l=[15.02,11.83,11.63,10.69,9.81][r],c=m=>{const g=1+.063*S(6*_*m+.43)-.031*E(11*_*m+.12),x=1+.167*(1-D(.14,.48,m))-.129*m;return l*g*x*Math.sqrt(1-D(.877,1.001,m)**2)};if(t)for(let m=0;m<f.length;m++){const g=m/(f.length-1),x=D(.09,.69,g),[v,w,b]=f[m],y=r===0?[-26-54*g,14-14*g,47-78*g]:[(r-2.4)*(21+12*g),26+8*S(_*g)-14*g,7-[0,88,104,97,84][r]*g];f[m]=[B(v,y[0],x),B(w,y[1],x),B(b,y[2],x)]}const h=s.tube(f,c,r===1?Ms:wl,Ye,32,14,.949);if(s.low)continue;const u=U(-.701,.86,-.79),d=U(.49,.94,-.93),p=Array.from({length:20},(m,g)=>h(g+4,u));if(s.tube(p,.824,Ft,Oe,20,6),r<3&&s.tube(Array.from({length:17},(m,g)=>h(g+6,d)),.56,Ni,Zo,17,5),r===1)for(const m of[8,10,12,17,19]){const g=Array.from({length:10},(x,v)=>h(m,U(v*.29-1.26,1,-.94)));s.tube(g,m<15?.927:.707,m===8?Ni:Ft,Oe,9,5)}}}function qs(s,e=0,t=!1){const o=new vo(s);if(K4(o),e)for(let n=0;n<o.finish.length;n++){const i=n*3,r=(1-D(-.033,.011,o.p[i]))*(1-D(-.007,.042,o.p[i+2]))*D(.017,.041,o.p[i+1]);o.p[i+1]+=.00321*r,o.p[i+2]+=.00131*r}X4(o,e,t);const a=[[-43,-14,12,13],[-32,3,21,16],[-21,25,22,21],[-42,15,-55,11],[-34,33,-18,12],[-11,11,-26,11],[10,19,-22,11],[32,11,-23,10],[-8,28,3,15],[13,28,4,15],[33,24,4,12],[11,24,71,32]];for(let n=-54;n<=54;n+=16)a.push([n,0,0,16]);return o.geometry(a)}function j1(s,e){const t=new vo(s),o=(a,n=0)=>a.map(i=>{const r=Ii(i,e);return r[1]+=n,r});return t.tube(o([-3,0,8,21,35,51,64,69,73,76,78]),a=>(5.97+4.96*(1-D(.063,.317,a))+.8*S(_*a)+1.94*D(.83,.956,a))*(1-D(.967,1.001,a)),Ms,Le,31,14,.818),s||(t.tube(o([8,22,39,55,69,75],5.76),1.297,10924214,Le,21,7),t.tube(o([9,17,25],7.4),1.528,ji,St,9,6),t.tube(o([43,63,69,74],4.39),1.174,Ft,tt,9,6)),t.geometry([ca.concat(11),Ii(59,e).concat(12)])}function si(s,...e){for(const t of["position","normal"])s.morphAttributes[t]=e.map(o=>o.getAttribute(t));return s}const $4=[];function eu(s){return $4[+s]??={glove:s?si(qs(!0),qs(!0,1),qs(!0,0,!0)):si(qs(!1),qs(!1,1)),blade:si(j1(s,0),j1(s,1))}}const st=1251615,wr=2370610,ma=2569278,Kt=4608344,tu=10463400,Ln=11896394,ou=14112042,su=14344156,au=1042,nu=-477,br=s=>s?393:316;function Et(s,e,t,o,a,n=Le,i=16){const r=U(...t).normalize(),f=U().crossVectors(r,Math.abs(r.y)<.8?U(0,1,0):U(1,0,0)).normalize(),l=U().crossVectors(r,f);s.patch(o.length-1,i,n,a,(c,h,u)=>{const[d,p,m=a]=o[u],g=K*h;return[U(...e).addScaledVector(r,d).addScaledVector(f,p*E(g)).addScaledVector(l,p*S(g)),d,p*g,1,m]},!1,!0)}const Mn=[0,1,0],Cn=[1,0,0];function ga(s,e,t=1){Et(s,e,Mn,[[-1.3,5.8*t],[.37,5.72*t],[.72,5.01*t],[.76,3.6*t],[.47,3.28*t]],tu,Le,14),Et(s,e,Mn,[[.69,3.87*t],[.43,2.46*t],[.362,.025]],st,Oe,6)}function Dn(s,e,t,o,a,n=Le){const i=.5*o;Et(s,[e,0,0],Cn,[[-i,t-3],[-i+.6,t-1],[-i+1.38,t],[i-1.43,t],[i-.61,t-.87],[i,t-4]],a,n,24)}function iu(s,e){Dn(s,-127,16.95,13.2,Kt),Dn(s,-86,15.69,10.76,st);const t=s.loft([[16,-109,-2,8,8],[13,-107,-1,17,11],[4,-106,-1,21,16],[-6,-106,-2,22,17],[-19,-107,-3,21,16],[-29,-108,-5,19,15],[-38,-108,-6,17,13],[-45,-109,-7,14,11],[-52,-111,-8,11,9],[-57,-112,-9,7,6],[-59,-112,-9,.01,.01]],ma,Le,22);Et(s,ca,Mn,[[-12,6],[-10,8],[10,8],[13,7],[14,3]],Kt,Le,16),s.low||(s.panel(t,1.9,5.31,.341,.66,1.21,st,Oe,9,13),s.panel(t,3.17,3.43,.382,.562,1.98,Kt,Le,2,9),s.panel(t,3.59,3.81,.382,.497,1.98,Ln,Le,2,8),ga(s,[-101,7,-42],.97),ga(s,[-121,11,-12],.664),Et(s,[-129,1,13],[0,.22,.98],[[-5,4.66],[1,5.1],[5,4.68],[5.44,.1]],st,Le),s.tube([[-82,-13,2],[-78,-25,8],[-65,-33,12]],4.86,Kt,Le,9,10),s.tube([[-78,-32,12],[-69,-33,13],[-57,-31,17],[-51,-29,19]],o=>7.92*(1-D(.8,1,o)),wr,xl,9,12,.64),e>0&&(s.tube([[-86,1,-9],[-84,-4,9],[-77,-11,21],[-69,-13,22]],4.86,st,tt,10,9),s.tube([[-84,-7,18],[-76,-9,24],[-68,-11,26]],2.32,Kt,Oe,7)))}function ru(s,e,t){const o=t>0?0:19,a=[[-115,-8,-46],[-127,-11,-65],[-152,-16,-92-o],[-.62*e,-21,-124-o],[-.8*e,-33,-143-o],[-e+18,-51,-136-o],[-e-33,-92,-84-o],[-e-43,-124,-26],[-e-31,-169,29],[-e-18,-195,36]];if(s.tube(a,2.76,2106667,Ye,46,9),s.low)return;s.tube(a.slice(0,2),5.35,Kt,Le,6,12),s.tube([a[1],[-135,-12,-74-o*.34]],4.118,st,tt,6),s.tube([[-124,-10,-61],[-126,-11,-64]],5.687,Ln,Le,3,12);const n=[[-88,-9,-9],[-123,-21,-41],[-147,-27,-48],[-.68*e,-39,-51],[-.74*e,-48,-38],[-.78*e,-47,-25]];s.tube(n,1.93,st,Oe,33,8),s.tube(n.slice(-2),3.07,wr,tt,5),s.tube([n.at(-1),[-.78*e,-43,-23]],5.38,st,tt,4,7)}function cu(s,e,t){const o=e-148,a=(f,l,c=0)=>{const h=D(17,o,f),u=l*K,p=11.1+6.4*(1-D(34,o,f))+c;return U(f-e,-37*(1-h)+p*E(u),-30*(1-h)+p*S(u))};if(s.patch(s.low?17:55,25,Ns,ma,(f,l)=>{const c=(e+68)*f;return[a(c,l),c,l*88]},!1,!0),Et(s,[0,0,0],Cn,[[-72,13],[-70,16],[-64,16.93],[-57,15.94],[-38,15.12],[-14,15.74],[6,16.12],[24,16.2],[46,16.48],[57,16.73],[62,18.5],[68,18.3],[69,12]],wr,xl,28),Dn(s,-70,18.4,9.7,Kt),Dn(s,68,18.17,7.31,st,tt),Et(s,[71,0,0],Cn,[[0,15],[1,14],[1.19,1]],st,Oe,20),s.low)return;ga(s,[-70,18,0],.67);const n=(f,l,c,h=St,u=.56,d=0)=>{s.patch(2,14,h,c,(p,m)=>[a(f+p*l,u*(m-.5)+d,.424),f+p*l,m*u*106])};n(35,4,st),n(41,1,Ln,Le),n(43,1.24,Kt);for(let f=0;f<8;f++)n(48+f*3.7,.81,f===3?su:10858940,St,f%3===0?.109:.061,.089);n(o-6,1.71,Kt),n(o-3.31,1,10136750);const i=85,r=Math.min(160,o-13);if(t>0){for(const f of[i+5,i+23,r-18])n(f,1,9476771,St,.051,.045);n(i,2.9,11159851,St,.087,.045),n(i+11,r-i-25,5989482,St,.011,.021)}else for(let f=0;f<3;f++){const l=112+f*6.51;s.patch(3,10,St,f===2?ou:8489873,(c,h)=>{const u=a(l+c*3.41+7.68*h,.123-.17*h,.491);return[u,u.x,u.y]},!0)}}function lu(s,e){const t=[21-e,-37,-30];Et(s,t,Cn,[[-12,18],[-11,22],[-8,24],[8,24],[11,22],[12,18]],Kt,Le,22);for(const o of[-46,-14])Et(s,[19-e,-37,o],Mn,[[-12,9],[9,10],[16,8],[17,2]],ma,Le,14),s.low||ga(s,[19-e,-19.62,o]);s.low||(s.tube([[12-e,-36,-17],[14-e,-44,2],[14-e,-53,39],[12-e,-61,67]],14.821,ma,Ns,12,15),s.tube([[9-e,-45,-41],[8-e,-32,-62],[12-e,-26,-75]],8.81,st,tt,9,10))}function I1(s,e,t){const o=new vo(t),a=br(s);cu(o,a,e),lu(o,a),iu(o,e),ru(o,a,e);const n=[[-106,-3,-16,18],[-94,-7,-37,11],[-127,0,0,16],[11,21,8,34],[-29,23,6,22],[-44,-12,8,15],[-59,11,0,14],[-a,-25,-63,49],[-a+28,-34,-26,25]];return o.geometry(n)}function fu(s){const e=new vo(s),t=[0,.952,.305],o=[0,979,-409];return Et(e,o,t,[[-48,24],[-41,29],[-34,31],[11,31],[13,30],[15,27],[16,23],[17,22],[18,.1]],ma,Le,34),s||(Et(e,o,t,[[14,29],[15,29],[16,28],[17,26]],Ln,Le,33),Et(e,o,t,[[16,24],[18,24],[19,20],[19.5,8],[20,5]],st,Ns,32),ga(e,[0,999,-402],1.17)),e.geometry()}function hu(s){const e=new Te,t=br(s)*.001;for(const o of[-1,1]){const a=[(t-.148)*o,1.042,-.477];e.line([0,1.005,-.507],a,.018,.013,st,6),e.line(a,[(t+.069)*o,1.042,-.477],.014,.017,st,6),e.ball([o*t,1.068,-.456],[.052,.035,.078],st),e.line([o*(t-.113),1.034,-.503],[o*(t-.044),1.032,-.531],.013,.009,st)}return e.build()}const du=[];function Q1(s,e){const t=2*+e+ +s,o=!e;return du[t]??={...eu(o),cap:fu(o),shade:e?hu(s):null,bar:[I1(s,-1,o),I1(s,1,o)]}}const bl=new ue({roughness:.593,vertexColors:!0,side:he}),Qa=U(0,.975,-.41),uu=U(0,.952,.305).normalize(),ai=U(...q4).multiplyScalar(.001),ni=s=>{const e=new ct;return s.add(e),e};function Hs(s,e,t){const o=new Me(e,bl);return o.name=t,o.castShadow=o.receiveShadow=!0,s.add(o),o}class pu{constructor(e,t,o,a){this.steer=ni(e),this.steer.position.copy(Qa),this.front=ni(this.steer),this.front.position.copy(Qa).negate(),this.pressure=0,this.previous=-1,t||(this.fabric=Y4(o));const n=Q1(!1,!1);this.cap=Hs(this.front,n.cap,"Headset"),t||(this.shade=Hs(this.front,n.cap,"Bar shadow"),this.shade.material=a),this.grips=[-1,1].map((i,r)=>{const f=ni(this.front);f.scale.x=i;const l=Hs(f,n.bar[r],"Riser, hoses and controls"),c=Hs(f,n.blade,"Hydraulic brake lever"),h=Hs(f,n.glove,"Glove");return{body:f,grip:l,blade:c,glove:h,side:i}}),this.unsteer=new Ts}equip(e,t){if(this.powder===e&&this.first===t)return;const o=Q1(e,t),a=t?this.fabric:bl;this.powder=e,this.first=t,this.cap.geometry=o.cap,this.cap.material=a,this.cap.castShadow=!t,this.shade&&(this.shade.visible=t,t&&(this.shade.geometry=o.shade));for(const[n,{body:i,grip:r,blade:f,glove:l,side:c}]of this.grips.entries())i.position.set(c*br(e)*.001,au*.001,nu*.001),r.geometry=o.bar[n],r.material=a,f.geometry=o.blade,f.material=a,l.geometry=o.glove,l.material=a,r.castShadow=f.castShadow=l.castShadow=!t,l.updateMorphTargets()}update(e,t,o,a){if(t.alpine){this.previous=-1;return}const n=!!t.powder;this.equip(n,a);const i=o-this.previous,r=+!!e.braking,f=Math.abs(this.station-t.s)>24;this.pressure=this.previous<0||f||i<0||i>.4?r:Ne(this.pressure,r,16,i),this.previous=o,this.station=t.s;const l=V(-1.124*t.curvature-.023*(e.steer||0),-.165,.165);this.steer.quaternion.setFromAxisAngle(uu,l*D(0,3,e.speed)*(1-.89*t.surf)),this.unsteer.copy(this.steer.quaternion).invert(),a&&this.fabric.userData.load.set(t.surf,n?.513:t.snow?.227:0,t.extreme&&!t.snow?.213:0)}wrist(e,t,o){const{body:a,glove:n,blade:i}=this.grips[e<0?0:1],r=ai.clone().multiply(a.scale).add(a.position).sub(Qa).applyQuaternion(this.steer.quaternion).add(Qa);if(n.morphTargetInfluences[0]=this.pressure*(1-t),this.first||(n.morphTargetInfluences[1]=t),i.morphTargetInfluences[0]=this.pressure*(1-t),n.rotation.set(-.32*t,-1.03*t,.33*t,"YXZ"),n.position.setScalar(0),t){const f=o.sub(r).multiplyScalar(t);r.add(f),f.applyQuaternion(this.unsteer).multiply(a.scale),n.position.copy(ai).applyQuaternion(n.quaternion).negate().add(ai).add(f)}return r}}const Oa=1317408,O1=2107182,mu=3753299,G1=5924721,gu=[[.013,.104,-1.7,.027,4.3],[.112,.032,1.1,.031,4.68],[.206,.076,.6,.039,3.65],[.331,.112,-.23,.052,2.92],[.53,.121,-.72,.042,3.21],[.609,.069,1.01,.023,2.73],[.713,.049,2.43,.026,2.98],[.763,.041,-.15,.019,3.4],[.817,.032,.79,.016,4.67],[.878,.01,.96,.015,3.91]],jo=[[-.101,11],[-.088,35],[-.064,49],[-.035,56],[.036,61],[.13,64.5],[.209,63],[.316,60],[.453,56],[.564,52.8],[.696,49.3],[.759,47.8],[.812,46.9],[.858,45.6],[.894,44.3],[.903,45.2],[.909,44.4],[.914,41.1],[.917,35.1],[.942,33.5],[.987,28],[.998,6]];function vu(s){for(let e=1;e<jo.length;e++)if(s<=jo[e][0]){const[t,o]=jo[e-1],[a,n]=jo[e];return B(o,n,(s-t)/(a-t))}return 6}function xu(s,e,t){const o=new vo(s),a=e?t?9018009:5863302:t?1277064:12665893,n=e?t?4478818:3164508:t?2373942:2570051,i=e?12570580:t?8115924:15227956,r=s?292:496;function f(h,u){const d=K*(u-.5),p=E(d),m=S(d);let g=vu(h)*(1+(e?.216:.017)*(1-D(.78,.911,h)));const x=D(-.091,-.002,h)*(1-D(.835,.906,h));let v=1.22*S(5*d+8*h)+.89*S(3*d-12*h+.34*E(5*d));for(const[y,k,z,M,C]of gu){const T=(h-y-k*S(d+z)-.009*S(3*d+3*z))/M;if(Math.abs(T)>3.5)continue;const A=.64+.36*E(2*d-4*z);v+=C*A*(Math.exp(-T*T)-.672*Math.exp(-((T+1.18)**2)))}g+=v*x*(e?1.38:1);const w=1.8+2.37*S(h*_),b=1+.035*E(2*d+.76*h);return U(g*b*m,1e3*h,(g*p-w*x)/b)}const l=[];for(let h=0;h<jo.length-1;h++){const u=jo[h][0],d=jo[h+1][0]-u,p=Math.ceil(d/(s?.051:.0122));for(let m=0;m<p;m++)l.push(u+d*m/p)}l.push(.998);const c=h=>.435+.106*E(K*(h-.423));if(o.patch(l.length-1,44,Ss,n,(h,u,d)=>{const p=l[d],m=f(p,u),g=D(-.09,.09,p)*(1-D(.857,.926,p)),x=1-D(.193,.281,Math.abs(u-.5)),v=.8+.19*g+.07*x,w=p>.84?O1:p<.09?n:p<c(u)?a:n;return[m,324*u,p*r,v,w,p>.84?tt:Ss]},!1,!0),!s){const h=(...y)=>{const k=o.finish.length,z=o.panel(f,...y);for(let M=k;M<o.finish.length;M++)o.uv[2*M]=324*(.5+Math.atan2(o.p[3*M],o.p[3*M+2])/K),o.uv[2*M+1]=r*o.p[3*M+1];return z},u=y=>.33+.042*S(y*4.74+.85),d=y=>.721-.041*E(y*4.3),p=(y,k,z,M,C,T,A)=>{const P=Array.from({length:36},(R,N)=>{const j=B(y,k,N/35),I=f(j,z(j)),O=U(I.x,0,I.z).normalize();return I.addScaledVector(O,M).toArray()});o.tube(P,A,C,T,48,5)};for(const y of[u,d])p(.03,.842,y,.453,Oa,Ye,1.417),p(.39,.842,k=>y(k)+.011,.81,G1,Zo,.795);const m=y=>.72-.028*S(_*y),g=h(.523,.81,m,y=>m(y)+.108,1.27,a,Ss,28,8),x=[0,1].map(y=>Array.from({length:16},(k,z)=>g(z/15,y).toArray()));for(const y of x)o.tube(y,.819,Oa,Oe,22,5);h(.546,.79,y=>m(y)+.012,y=>m(y)+.024,1.976,i,St,28,2),h(.768,.84,.409,.598,1.02,n,gr,12,14);const v=h(.837,.911,.13,.881,1.16,O1,tt,9,28);for(const y of[.051,.87]){const k=Array.from({length:32},(z,M)=>v(y,M/31).toArray());o.tube(k,.817,Oa,Ye,36,6)}const w=h(.847,.902,y=>.314+.013*y,y=>.624-.031*y,2.135,mu,Ye,8,21),b=Array.from({length:9},(y,k)=>w(k/8,.019).toArray());o.tube(b,1.533,Oa,tt,10,5),h(.851,.899,.344,.366,2.99,i,St,6,3);for(let y=0;y<5;y++){const k=.423+y*.027;h(.857,.89,z=>k+.012*z,z=>k+.026+.012*z,2.85,G1,Oe,4,2)}}return o.geometry()}const wu=[],bu=new eo,ii=U(),fs=U(),wo=U();function yu(s,e,t,o,a,n,i,r){const f=+i+2*+n+4*+a;s.geometry=wu[f]??=xu(!i,n,a),s.material=r,wo.subVectors(t,e),s.position.copy(e),s.scale.set(o,wo.length(),1),wo.normalize(),fs.set(0,1,0).addScaledVector(wo,-wo.y),fs.lengthSq()<.001&&fs.set(0,0,1),ii.crossVectors(wo,fs).normalize(),fs.crossVectors(ii,wo),s.quaternion.setFromRotationMatrix(bu.makeBasis(ii,wo,fs))}const ri=[];function ci(s){if(ri[+s])return ri[+s];const e=document.createElement("canvas");e.width=1024,e.height=512;const t=e.getContext("2d");t.fillStyle="#fff",t.fillRect(0,0,1024,512);for(const n of[-1,1]){if(t.save(),t.translate(512,0),t.scale(n,1),t.beginPath(),t.moveTo(193,-5),t.bezierCurveTo(171,126,204,244,169,358),t.lineTo(138,518),t.lineTo(361,518),t.quadraticCurveTo(292,225,332,117),t.lineTo(367,-5),t.closePath(),t.fillStyle=s?"#99afbc":"#b5c3ce",t.fill(),t.lineWidth=4,t.strokeStyle="#455469",t.stroke(),t.lineWidth=1.5,t.strokeStyle="#d8dadd",t.setLineDash([6,4]),t.stroke(),t.setLineDash([]),t.strokeStyle="#8695a8",t.lineWidth=3,t.beginPath(),t.moveTo(69,517),t.bezierCurveTo(47,387,112,222,74,-5),t.stroke(),s){t.fillStyle="#a9b8c0",t.fillRect(208,195,92,112),t.fillStyle="#425068",t.fillRect(205,293,97,9),t.fillStyle="#777c82",t.fillRect(206,262,95,23);for(let i=0;i<5;i++)t.fillRect(201+20*i,424,10,36)}else t.fillStyle="#53637a",t.beginPath(),t.moveTo(0,0),t.lineTo(381,0),t.lineTo(339,137),t.lineTo(213,148),t.lineTo(165,95),t.lineTo(0,113),t.fill(),t.fillStyle="#374358",t.fillRect(0,374,512,7),t.fillStyle="#cec7b3",t.fillRect(0,383,512,3);t.restore()}const o=new qt(e);o.wrapS=_e,o.anisotropy=4,o.colorSpace=ft;const a=new ue({map:o,vertexColors:!0,roughness:.776});return a.onBeforeCompile=n=>{n.fragmentShader=n.fragmentShader.replace("#include <lights_fragment_end>",`
      #include <lights_fragment_end>
      float fuzz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);
      reflectedLight.indirectSpecular+=fuzz*vec3(.039,.046,.054);
    `)},ri[+s]=a,a}function ku(s,e){const{position:t,color:o}=s.attributes;for(let a=0;a<t.count;a++){const n=t.getX(a),i=t.getY(a),r=t.getZ(a),f=D(.037,.104,r),l=(1-D(.019,.128,i))*f,c=l*(1-D(.005,.058,J(n))),h=.978-.21*l-.283*c-.486*f*(1-D(.094,e?.195:.163,J(n)))*D(.146,.282,i);t.setZ(a,r-.017*c),o.setXYZ(a,o.getX(a)*h,o.getY(a)*h,o.getZ(a)*h)}return s.computeVertexNormals(),s}function zu(s,e){const n=s([[-.126,.057,.062,1449252],[-.068,.079,.09,2568249],[.036,.097,.104,2568249,.006],[.149,.097,.109,3359054,.007],[.274,.093,.102,3359054,.007],[.416,.09,.091,2568249],[.573,.084,.084,2568249],[.637,.081,.087,3359054],[.69,.081,.083,3359054],[.732,.08,.079,3359054],[.765,.079,.079,1449252],[.813,.067,.07,1449252],[.912,.063,.072,2568249],[.989,.061,.069,2568249],[1.093,.043,.046,1449252]],24,e?.0051:.0029),i=s([[-.091,.034,.037,1449252],[-.041,.052,.066,2568249],[.026,.062,.07,2568249],[.092,.061,.068,2568249],[.142,.057,.066,1449252],[.217,.061,.072,1449252],[.321,.064,.073,3359054],[.392,.061,.07,3359054],[.517,.058,.063,2568249],[.61,.052,.056,2568249],[.641,.051,.056,9017245],[.661,.05,.053,2568249],[.725,.048,.05,2568249],[.789,.046,.049,3359054],[.822,.047,.051,3359054],[.853,.045,.046,1449252],[.948,.044,.046,2568249],[1.089,.023,.029,1449252]],22,e?.0055:.0028);return e&&(n.scale(1.145,1,1.117),i.scale(1.21,1,1.16)),[n,i]}function Su(s,e,t){const o=new Te,a=1844012,n=3422522,i=3817798,r=t?2132884:13849636;o.ball([0,-.026,-.044],[.056,.051,.141],i,[.016,0,0]),o.ball([0,-.003,.029],[.055,.063,.065],a),o.ball([0,-.013,-.015],[.051,.061,.079],i,[.354,0,0]),o.ball([0,-.052,-.047],[.062,.021,.144],9012090),o.ball([0,-.061,-.047],[.061,.015,.144],n),o.ball([0,-.036,-.139],[.052,.029,.048],a);for(let f=0;f<5;f++)o.box([0,-.071,-.141+.048*f],[.093,.011,.024],a);for(const f of[-.007,-.071]){const l=.029+.24*f;o.line([-.038,l,f],[.038,l,f+.01],.008,.008,a,8),o.cyl([.042*s,l,f],.014,.014,.009,a,12,[0,0,-s*.95]),o.cyl([.047*s,l+.004,f],.009,.01,.005,8226702,9,[0,0,-s*.95])}return e&&(o.ball([0,.026,.021],[.061,.073,.072],a),o.cyl([0,.071,.018],.063,.061,.018,i,16)),o.box([0,-.017,.091],[.049,.013,.013],r),o.line([s*.057,-.041,-.085],[s*.046,-.019,.057],.005,.004,a),o.cyl([s*.024,-.078,-.066],.024,.024,.063,a,7,[0,0,_/2]),o.build()}const ke=1317670,Be=2107700,yl=1644829,li=16116434,Qi=10068651,Ut=3753043,kl=16759628,la=s=>{const e=new ct;return s.add(e),e},Bn=(s={})=>new ue({vertexColors:!0,roughness:.69,...s}),Oi=Bn({roughness:.33,metalness:.32}),Mu=Bn({roughness:.63,metalness:.19}),Cs=Bn(),Cu=Bn({roughness:.22,metalness:.11}),Gi=new Ie({vertexShader:"void main(){gl_Position=vec4(2.,2.,2.,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.);}",depthWrite:!1,colorWrite:!1});function Gt(s,e,t=Oi){const o=new Me(e,t);return o.castShadow=!0,o.receiveShadow=!0,s.add(o),o}function zl(s,e,t,o,a,n=[0,0,0],i=56){s.put(new to(t,o,7,i),a,e,n)}function Wi(s,e,t,o,a=12){const n=new ka(e.map(i=>U(...i)));s.put(new nr(n,a,t,6),o,[0,0,0])}function so(s,e=24,t=0,o=!1){const a=[],n=[],i=[],r=[],[f,,,l,c=0]=s[0],[h,,,u,d=0]=s[s.length-1],p=[[f-.012,0,0,l,c]];for(let x=0;x<s.length-1;x++){const v=s[x],w=s[x+1];p.push(v),(w[0]-v[0]>.048||o&&w[0]-v[0]>.027)&&p.push([B(v[0],w[0],.5),B(v[1],w[1],.5),B(v[2],w[2],.5),v[3],B(v[4]||0,w[4]||0,.5)])}p.push(s[s.length-1],[h+.012,0,0,u,d]),p.forEach(([x,v,w,b,y=0],k)=>{const z=ze(b);for(let M=0;M<=e;M++){const C=K*M/e,T=S(k*2.437+1.61*S(2*C+.41*k))*(.54+.46*E(3*C+k*.81)),A=t*(.83*T+.27*S(C*7+k*1.43))*D(0,.038,v),P=D(.937,.999,J(S(C))),R=(1+.114*T-.154*P)*(.937-.065*E(C)**2),N=o?.35*P*(1-D(.36,.472,x)):0;if(a.push((v+A)*S(C),x,y+(w+A)*E(C)),r.push(z.r*R*(1-N),z.g*R*(1-.7*N),z.b*R),i.push(M/e,k/(p.length-1)),k<p.length-1&&M<e){const j=(e+1)*k+M;n.push(j,j+1,j+e+1,j+1,j+e+2,j+e+1)}}});const m=new Ce;m.setIndex(n);for(const[x,v,w]of[["position",a,3],["color",r,3],["uv",i,2]])m.setAttribute(x,new Se(v,w));m.computeVertexNormals();const g=m.getAttribute("normal");for(let x=0;x<p.length;x++){const v=(e+1)*x,w=U().fromBufferAttribute(g,v).add(U().fromBufferAttribute(g,v+e)).normalize();g.setXYZ(v,w.x,w.y,w.z),g.setXYZ(v+e,w.x,w.y,w.z)}return m}const Du=[];function Tu(s){const e=new Te,t=[0,_/2,0],o=[0,0,_/2],a=(i,r)=>{const f=i.map(([l,c])=>new Fe(c,l));e.put(new xc(f,68),r,[0,0,0],[0,0,-_/2])};a([[-.017,.302],[-.026,.314],[-.031,.327],[-.029,.34],[-.021,.348],[-.011,.352],[.011,.352],[.021,.348],[.029,.34],[.031,.327],[.026,.314],[.017,.302]],2368807),a([[-.018,.308],[-.015,.288],[-.01,.277],[.01,.277],[.015,.288],[.018,.308],[-.018,.308]],2370611);function n(i,r,f,l,c=0,h=K){e.put(new wc(r,r+f,Math.max(3,Math.ceil(11*h)),1,c,h),l,[i,0,0],[0,Math.sign(i)*_/2,0])}for(const i of[-1,1]){n(i*.0299,.316,.0079,8414537),n(i*.0191,.299,.002,5859443);for(let r=0;r<3;r++){const f=r*K/3;n(i*.0314,.326,.003,11575174,f,.208),n(i*.0154,.286,.008,7963529,f+.1,.147),n(i*.0155,.286,.008,13394751,f+.27,.046)}e.cyl([.037*i,0,0],.027,.027,.009,Ut,15,o);for(let r=0;r<14;r++){const f=K*(r+(i===1?.5:0))/14,l=f+(r%2?1.02:-1.02);e.line([i*.036,.025*S(l),.025*E(l)],[0,.282*S(f),.282*E(f)],.00165,.00136,5660519,4)}}e.cyl([0,0,0],.022,.022,.157,ke,16,o);for(let i=0;i<55;i++){const r=K*i/55,f=(l,c,h,u,d,p)=>{e.put(new ts(u,.0095,.014).rotateY(d).rotateZ(p).rotateX(c),yl,[l,h*E(c),h*S(c)])};f(i%2?.006:-.006,r,.3534,.024,i%2?.253:-.253,0);for(const l of[-1,1])f(l*.0232,r+l*.039,.347,.014,.24*l,-.472*l)}for(let i=0;i<7;i++){const r=i*K/7;e.line([-.058,.02*S(r+.62),.02*E(r+.62)],[-.058,.088*S(r),.088*E(r)],.006,.0045,9213079),n(-.061,.086,.008,10857131,r,.79)}if(zl(e,[-.058,0,0],.088,.004,8291722,t,42),!s){for(let i=0;i<7;i++){const r=i*K/7;e.line([.046,0,0],[.046,.093*S(r),.093*E(r)],.013,.007,ke,6)}for(let i=0;i<10;i++){const r=.045+.0036*i,f=.102-.0088*i;e.put(new Mo(f,f,.003,30,1,!0),4804949,[r,0,0],o),n(r+.00167,f-.013,.013,i%3?5462622:7567224)}}return e.build()}function W1(s,e){const t=Gt(s,Du[+e]??=Tu(e),Mu);return t.position.set(0,.358,e?-.609:.557),t}function Au(s,e,t){const o=new Te,a=new Te,n=[0,0,_/2],i=12602924,r=11170118;for(const l of[-1,1]){const c=[l*.079,.358,.557],h=[l*.046,.66,.146],u=[l*.075,.358,-.609];o.line(c,[l*.058,.323,.092],.012,.022,ke,9),o.line(c,h,.012,.017,t,9),o.line(h,[l*.03,.61,-.048],.023,.013,Ut,9);for(const d of[h,c])o.cyl(d,.024,.024,.026,Be,13,n);o.cyl([l*.067,.66,.146],.011,.011,.011,Qi,6,n),o.line([l*.024,.875,.206],[l*.037,.917,.267],.006,.006,Ut),o.line([l*.024,.875,.206],[l*.02,.922,.144],.006,.006,Ut),a.line(u,[l*.073,.656,-.511],.021,.027,ke,14),a.line([l*.073,.649,-.516],[l*.073,.813,-.463],.0176,.0176,r,14),a.line([l*.073,.811,-.463],[0,.826,-.456],.023,.031,Be,10),a.line([l*.073,.643,-.514],[l*.073,.66,-.511],.028,.027,Ut,12),a.line([l*.073,.817,-.461],[l*.073,.836,-.455],.017,.014,l<0?i:4352899,9),a.cyl(u,.024,.024,.037,Be,12,n),a.cyl([l*.096,.358,-.609],.012,.012,.007,11779526,6,n);for(let d=0;d<3;d++){const p=[l*.087,.513+.016*d,-.582+.005*d];a.line(p,[l*.087,p[1]+.01,p[2]+.003],.011,.011,d?6845568:i)}for(let d=0;d<3;d++){const p=[l*.039,.644+d*.023,-.226-d*.022];o.line(p,[l*.039,p[1]+.015,p[2]-.015],.0071,.0071,d?6517888:i)}}Wi(a,[[-.073,.61,-.524],[-.059,.685,-.569],[0,.736,-.604],[.059,.685,-.569],[.073,.61,-.524]],.014,ke,16),o.line([0,.314,.102],[0,.827,-.445],.038,.046,t,14),o.line([0,.704,.146],[0,.766,-.11],.029,.026,t,12),o.line([0,.766,-.11],[0,.899,-.451],.026,.034,t,12),o.line([0,.312,.107],[0,.75,.167],.032,.024,Be,12),o.line([0,.359,.101],[0,.46,.124],.036,.029,t,12),o.line([0,.704,.157],[0,.934,.223],.019,.016,ke,12),o.line([0,.758,.173],[0,.777,.179],.027,.026,Ut,12),o.line([0,.782,-.472],[0,.977,-.406],.041,.028,t,14),o.line([0,.925,-.423],[0,.95,-.415],.034,.033,ke,12),a.line([0,.975,-.41],[0,1.002,-.512],.023,.021,ke,12),o.ball([0,.936,.237],[.086,.022,.111],ke,[-.054,0,0]),o.ball([0,.942,.155],[.047,.017,.093],Be),o.box([0,.902,.267],[.046,.024,.019],ke),o.box([0,.903,.279],[.039,.011,.008],15222051),o.line([0,.493,-.07],[0,.668,.125],.022,.019,ke);const f=[];for(let l=0;l<=82;l++){const c=l/82,h=c*7*K;f.push([.032*E(h),.513+.124*c+.023*S(h),-.049+.139*c-.021*S(h)])}Wi(o,f,.0048,i,97),o.cyl([0,.321,.094],.047,.047,.12,ke,13,n),zl(o,[.07,.321,.094],.077,.006,7568254,[0,_/2,0]);for(let l=0;l<5;l++){const c=K*l/5;o.line([.07,.321,.094],[.07,.321+.078*S(c),.094+.078*E(c)],.013,.007,Be)}o.line([.07,.398,.098],[.065,.413,.555],.004,.004,7568254),o.line([.07,.244,.098],[.079,.206,.561],.004,.004,Ut),o.line([.082,.359,.555],[.084,.278,.597],.017,.014,Be),o.line([.084,.278,.597],[.083,.23,.564],.011,.009,Ut);for(const[l,c]of[[.23,.564],[.278,.597]])o.cyl([.084,l,c],.024,.024,.011,ke,12,n),o.cyl([.091,l,c],.009,.009,.006,10133150,6,n);Gt(s,o.build(),Oi),Gt(e,a.build(),Oi)}function Ru(s,e,t,o,a,n){if(n)return{foot:Gt(s,Su(e,t,o),Cs)};if(a)return{foot:Gt(s,h4(e,o),Cu)};const i=new Te,r=t?10399661:o?1296320:kl;i.ball([0,-.021,-.047],[.057,.047,.142],2501943),i.ball([0,-.05,-.046],[.06,.02,.144],t?5857384:14605519),i.ball([0,.001,.032],[.055,.046,.063],ke),i.box([0,-.076,-.069],[.123,.021,.102],2305074);for(let l=0;l<3;l++)i.box([0,.022-.004*l,-.047-l*.032],[.097,.013,.015],6449520,[.11,0,.045]);if(i.box([0,-.014,.09],[.051,.014,.011],r),t){i.ball([0,.034,.021],[.063,.087,.069],Be);for(let l=0;l<3;l++)i.box([0,.037+.019*l,-.02],[.107,.011,.037],ke);i.cyl([0,.088,.018],.069,.061,.024,ke)}const f=Gt(s,i.build(),Cs);return t&&f.scale.setScalar(1.11),{foot:f}}function Ga(s,e,t,o=!1,a=!o){const n=o?e?15921380:2571340:t?e?8952729:5863050:a?e?1479578:13191467:e?897981:16271651,i=o?e?11254207:3230565:t?e?5729136:3361888:a?e?2316901:8991266:e?882052:11806229,r=t?12964563:li,f=la(s),l=la(f),c=i4(f,t,e,a),h=t?[[-.088,.138,.09,ke],[-.036,.184,.144,Be],[.026,.187,.15,Be],[.038,.206,.153,i],[.063,.212,.155,i],[.066,.215,.152,n],[.081,.223,.158,n],[.103,.206,.139,n],[.115,.216,.155,n],[.143,.211,.158,n],[.174,.2,.154,n],[.187,.206,.151,n],[.206,.19,.15,n],[.218,.202,.155,n],[.265,.207,.168,n],[.342,.22,.168,n],[.389,.228,.18,n],[.423,.232,.176,n],[.435,.237,.177,i],[.49,.222,.152,i],[.526,.197,.139,i],[.539,.155,.141,i],[.555,.148,.141,n],[.581,.152,.125,n],[.623,.131,.114,i],[.641,.102,.099,ke]]:[[-.063,.118,.088,ke],[.013,.169,.116,ke],[.092,.164,.122,Be],[.116,.172,.131,Be],[.12,.175,.132,i],[.126,.176,.131,n],[.145,.173,.128,n],[.16,.172,.124,n],[.177,.166,.119,n],[.204,.159,.117,n],[.226,.163,.121,n],[.239,.157,.115,n],[.248,.163,.116,n],[.267,.16,.119,n],[.32,.186,.13,n],[.38,.201,.14,n],[.43,.209,.127,n],[.465,.212,.112,i],[.498,.172,.104,i],[.528,.117,.091,n],[.541,.096,.084,ke],[.585,.079,.073,Be],[.671,.076,.071,Be]],u=o?h.map(([Q,X,$,se])=>[Q,X*.969,$*.955,Q>.106&&Q<.489?16777215:se]):h,d=so(u,o?52:36,t?.0095:o?.0032:.005,!0);a&&ku(d,t),Gt(l,d,o?u4(e):a?ci(!1):Cs);const p=new Te,m=h.filter(Q=>Q[0]>.117&&Q[0]<.549).map(([Q,,X])=>[0,Q,-X-.003]);if(Wi(p,m,.0062,ke,24),p.box([0,.478,t?-.166:-.114],[.013,.038,.009],Qi,[.394,0,0]),p.box([.051,.416,t?-.171:-.127],[.047,.011,.008],r,[.156,-.23,0]),o&&p4(p,e),t){for(const Q of[-1,1]){const X=Q*.125;p.box([X,.315,-.139],[.087,.105,.031],i,[.091,-Q*.48,0]),p.box([X,.348,-.153],[.083,.016,.024],Be,[.117,-Q*.48,0]),p.line([X,.365,-.167],[X+.014,.317,-.174],.004,.005,Qi),p.line([X,.506,-.116],[X*.81,.432,-.173],.006,.005,ke),p.ball([X*.81,.432,-.173],[.009,.018,.009],kl)}p.ball([0,.539,.102],[.182,.104,.089],i),p.ball([0,.558,.095],[.174,.102,.099],n)}Gt(l,p.build(),Cs);const g=a?r4(l,t,e):la(l),x=t?1.256:a?.963:1,v=t?.0059:.0036,w=Q=>so(Q.map(([X,$,se,H])=>[X,$*x,se*x,H]),24,v),b=13077096,y=9985861,k=o?so([[-.154,.019,.021,i],[-.116,.054,.052,i],[.014,.075,.071,i],[.118,.077,.075,n],[.248,.072,.073,n],[.35,.064,.065,n],[.472,.06,.06,n],[.591,.059,.058,i],[.603,.06,.058,r],[.619,.059,.058,i],[.65,.055,.055,i],[.655,.055,.056,n],[.662,.053,.051,y],[.695,.054,.052,b],[.728,.053,.052,b],[.85,.045,.046,b],[.949,.042,.046,b],[1.021,.043,.043,b],[1.11,.019,.021,y]],28,.0012):w([[-.099,.024,.022,i],[.016,.073,.072,i],[.121,.084,.086,i],[.186,.083,.079,n],[.261,.081,.081,n],[.314,.077,.074,n],[.357,.074,.074,n],[.389,.074,.072,i],[.397,.075,.071,r],[.417,.075,.07,r],[.427,.073,.069,n],[.504,.063,.064,n],[.541,.064,.067,n],[.574,.067,.066,n],[.676,.062,.063,n],[.721,.062,.059,n],[.761,.056,.059,n],[.799,.065,.064,n],[.842,.057,.057,i],[.88,.061,.062,i],[1,.056,.056,i],[1.08,.037,.037,i]]),z=o?so([[-.103,.025,.028,y],[-.052,.037,.038,b],[0,.042,.044,b],[.062,.044,.045,b,.002],[.169,.047,.051,b,.003],[.209,.048,.052,b,.003],[.291,.048,.05,b,.004],[.344,.045,.047,b,.003],[.406,.042,.044,b,.002],[.478,.039,.04,b,.001],[.538,.037,.038,b],[.61,.034,.035,b],[.678,.031,.034,b],[.737,.029,.033,b],[.787,.029,.032,b],[.834,.03,.034,b],[.872,.029,.033,b],[.883,.029,.032,y],[.893,.031,.035,ke],[.916,.032,.036,Be],[.949,.033,.035,yl],[1.032,.033,.032,ke]],48,247e-6):w([[-.092,.028,.03,i],[0,.061,.064,i],[.073,.061,.064,n],[.11,.064,.062,n],[.174,.067,.067,n],[.221,.062,.062,n],[.249,.064,.061,n],[.33,.058,.058,n],[.381,.055,.056,n],[.428,.056,.055,i],[.443,.056,.054,r],[.47,.056,.054,r],[.482,.054,.053,Be],[.537,.052,.052,Be],[.548,.053,.051,n],[.62,.05,.05,n],[.669,.051,.051,n],[.698,.048,.046,n],[.722,.052,.05,n],[.76,.046,.045,n],[.789,.05,.047,n],[.822,.047,.047,n],[.855,.043,.043,i],[.864,.046,.046,Be],[.942,.044,.045,ke],[.957,.044,.043,Ut],[1,.037,.037,ke],[1.054,.02,.024,ke]]),M=t?3753296:ke,C=2369845,T=a?zu(so,t):null,A=T?.[0]??(o?so([[-.145,.036,.067,M,.003],[-.089,.079,.094,C,.009],[.004,.094,.101,C,.011],[.136,.098,.107,C,.013],[.284,.095,.096,C,.006],[.37,.086,.091,C],[.465,.083,.088,C,-.002],[.523,.079,.083,C,-.003],[.671,.073,.078,2961979,-.003],[.689,.074,.079,C,-.002],[.695,.074,.078,Ut],[.707,.073,.078,C],[.749,.071,.076,1909803],[.75,.069,.074,y],[.782,.069,.074,b],[.833,.063,.068,b],[.891,.054,.063,b],[.96,.049,.058,b],[1.025,.046,.058,b],[1.07,.036,.041,y]],28,.0016):so([[-.08,.055,.062,ke],[0,.096,.099,Be],[.23,.097,.1,Be],[.53,.085,.084,M],[.71,.072,.076,M],[.76,.074,.076,Ut],[.78,.073,.074,ke],[.86,.064,.069,o?b:ke],[.96,.058,.064,o?b:Be],[1.07,.042,.048,o?y:Be]],22,.003)),P=li,R=T?.[1]??(o?so([[-.077,.035,.037,y],[.012,.047,.055,b],[.093,.046,.054,b,.003],[.17,.051,.062,b,.006],[.265,.058,.063,b,.009],[.321,.057,.061,b,.009],[.39,.053,.057,b,.007],[.475,.047,.049,b,.005],[.549,.042,.045,b,.003],[.582,.039,.041,y],[.585,.043,.044,P],[.599,.043,.045,P],[.661,.039,.042,15462121],[.686,.037,.041,Ut],[.7,.037,.04,P],[.734,.036,.04,P],[.834,.033,.037,P],[.927,.033,.036,P],[1,.037,.037,P],[1.06,.029,.031,li]],26,85e-5):so([[-.079,.045,.048,o?y:Be],[.03,.062,.062,o?b:Be],[.19,.066,.071,o?b:M],[.39,.06,.065,o?b:M],[.55,.046,.052,o?y:M],[.57,.044,.048,P],[.68,.041,.046,P],[.71,.041,.045,ke],[.76,.038,.041,P],[.99,.033,.033,P],[1.08,.022,.025,ke]],22,.0016)),N=[-1,1].map(Q=>{const X=new Te;X.line([Q*.091,0,0],[Q*.11,0,.17],.014,.016,ke);const $=Gt(f,X.build());$.position.set(0,.321,.094);const[se,H,ee,ie]=[A,R,k,z].map(ge=>Gt(f,ge,Cs));a&&(se.material=H.material=ci(!0),ee.material=ci(!1));const{foot:le}=Ru(f,Q,t,e,o,a);o&&(ie.material=f4());const me=a?Gt(ie,z,Gi):null;return{side:Q,thigh:se,calf:H,upper:ee,forearm:ie,link:$,foot:le,lining:me}}),j=[l,c,...N.flatMap(Q=>[Q.upper,Q.thigh,Q.calf,Q.foot])],I=[];for(const Q of j)Q.traverse(X=>{X.isMesh&&I.push([X,X.material])});let O=!1;function q(Q){if(Q!==O){O=Q;for(const[X,$]of I)X.material=Q?Gi:$}}return{kit:f,torso:l,head:c,pack:g,limbs:N,powder:t,racing:o,expedition:a,eyes:q}}const Fu=U(0,1,0);function Wa(s,e,t){const o=t.clone().sub(e);s.position.copy(e),s.scale.y=o.length(),s.quaternion.setFromUnitVectors(Fu,o.normalize())}function Y1(s,e,t,o,a){const n=e.clone().sub(s),i=n.length();n.normalize();const r=(i*i+t*t-o*o)/(2*i),f=Math.sqrt(Math.max(0,t*t-r*r));return a.addScaledVector(n,-n.dot(a)).normalize(),s.clone().addScaledVector(n,r).addScaledVector(a,f)}class q1{constructor(e,t=!1,o){const a=this.root=la(e);this.guide=t,this.mtb=la(a),this.road=new I4(a,t,o),this.bars=new pu(this.mtb,t,o,Gi);const n=this.bars.front;Au(this.mtb,n,t?1515565:1390408),t||(this.display=a4(n,o)),this.wheels=[W1(this.mtb,!1),W1(n,!0)],this.board=o4(a,t),this.sails=[A1(a,-1,t),A1(a,1,t)],this.summer=Ga(a,t,!1),Object.assign(this,this.summer)}dress(e,t,o){this.powder===e&&this.racing===t&&this.expedition===(!t&&!o)||(o&&!this.passKit&&(this.passKit=Ga(this.root,this.guide,!1,!1,!1)),t&&!this.roadKit&&(this.roadKit=Ga(this.root,this.guide,!1,!0)),e&&!this.winter&&(this.winter=Ga(this.root,this.guide,!0),this.snow=s4(this.bars.front,this.wheels[0])),this.kit.visible=!1,Object.assign(this,t?this.roadKit:o?this.passKit:e?this.winter:this.summer),this.kit.visible=!0,this.snow&&(this.snow.body.visible=this.snow.tyre.visible=e),this.wheels[1].visible=!e)}pose(e,t,o,a,n=!1){const{lane:i,crank:r,wheel:f,lean:l=0,flying:c=0,flyV:h=0,boost:u=0}=t;e=Go(e,o,i,t);const d=!!e.powder;this.dress(d,!!e.alpine&&!e.snow,!!e.alpine&&!!e.snow);const p=e.surf||0,m=e.air||0,g=this.root,x=.004*p*S(o*3.7)+.13*m*S(o*1.8);this.height=e.y+e.bank*i+c+x+.26*m,g.position.set(e.x+i*(e.dn??1),this.height,e.alpine?e.z+i*e.dx:a-e.s);const v=e.alpine?V(Math.atan2(t.steer||0,Math.max(3,t.speed)),-.155,.155):0;g.rotation.set(e.pitch+h*.022+(.017*p+.033*m)*S(o*3),e.yaw-v,e.bank+l+.043*p*S(o*2.5),"YXZ"),this.mtb.visible=!e.alpine,this.road.update(t,e,n,o),this.bars.update(t,e,o,n),n&&!e.alpine&&this.display?.(e,t,o),this.pack.visible=!e.alpine;const w=this.board.deploy(m>0?p:D(.325,.836,p));this.wheels.forEach(Q=>{Q.rotation.x=-f,Q.scale.set(1-.16*w,1-.51*w,1-.51*w)}),d&&this.snow.ski.rotation.set(.085*D(.01,.8,c),-.141*l,.28*l),this.sails.forEach((Q,X)=>{const $=2*X-1;if(Q.visible=m>.001,!Q.visible)return;const se=D(0,.966,m),H=D(0,.634,m),ee=.28*S(o*1.61+.11*$)+.131*S(o*3.74+1.37),ie=V(.42+ee-.21*$*l-.025*h);Q.scale.set(m*(.68+.32*H),H*(.58+.42*se),H*(.54+.46*se)),Q.rotation.set(.019*S(1.81*o)-$*.138*l,$*(se-1)*.773,$*(.013*ee+V(-h,-3,3)*.011)-.19*l,"YXZ");for(const le of Q.children)le.morphTargetInfluences[0]=ie});const b=Math.tanh(l*1.95),y=(t.watts??t.power??0)/Math.max(65,t.reference??165),k=e.alpine?D(.1,1.98,y)*(1-.77*Math.abs(b))*(1-this.road.pressure):0,z=e.alpine?.0057*S(o*2.6+.21*S(o*1.22)):0,M=D(0,3,u)+.28*m+(e.alpine?.31+.62*D(6,19,t.speed):0),C=d?V(1.92*l+1.27*e.bank-.26*S((e.s??t.s??0)*.084),-.89,.89)*D(1,9,t.speed):0,T=e.alpine?-Math.tanh(l*2.6):0,A=t.splash?t.time-t.splash.time:1.5,P=p*D(0,.067,A)*(1-D(.076,.418,A)),R=p*V((e.bank+.15)*.8+.17*(t.steer||0),0,1),N=e.alpine||d?0:D(4,19,t.speed)*(1-.74*m),j=e.alpine?0:this.bars.pressure,I=d?.061-.058*J(C)-.081*(t.landing||0)+.043*D(0,.48,c):-.125*P-.065*R+.058*p*D(0,.67,c)+.026*N-.037*j,O=U((.016+.021*k)*S(r)+.081*C+.048*T,1.024+(.009+.011*k)*E(2*r)+.039*M+I-.032*J(T)+.035*k+z,.205-.05*M+.051*J(C)+.064*N+.036*j);this.torso.position.copy(O);const q=-.86-.163*M-.074*R+.121*P-(e.alpine?.187*D(4,14,t.speed):0)+(.018+.017*k)*E(r*2)+.071*k+z*2.5+(d?.168-.096*J(C):0);this.torso.rotation.set(q,(.038+.051*k)*S(r)+.214*C-.071*T,(.032+.071*k)*S(r)-l*.126-.21*C+.09*T,"XZY"),this.head.position.copy(O).add(U(0,d?.692:.675,-.085).applyQuaternion(this.torso.quaternion)),this.head.rotation.set(-.125-.083*M+.092*R,l*.43-.166*R+.22*C-.11*T+.032*k*S(o*2.4),.064*S(r)-l*.22-.235*C),this.eyes(n),this.grounded=!d&&p<.028&&m<.024&&c<.038;for(const{side:Q,thigh:X,calf:$,upper:se,forearm:H,link:ee,foot:ie,lining:le}of this.limbs){const me=r+(Q>0?_:0);ee.rotation.x=-me;const ge=U(Q*.116,.397+.17*S(me),.163+.17*E(me));ie.position.copy(ge),ie.rotation.x=.11*E(me)-.063;const Ve=O.clone().add(U(.088*Q,0,0)),Ze=Y1(Ve,ge,.436,.443,U(Q*.12+C*.172+.099*T+.152*Math.max(0,Q*T)*T,0,-1));Wa(X,Ve,Ze),Wa($,Ze,ge);const Ke=O.clone().add(U((d?.201:.18)*Q,.442,0).applyQuaternion(this.torso.quaternion)),nt=this.guide&&d?D(.21,.71,Q*C):0,Ge=nt?Ke.clone().add(U(Q*.543,-.157+.123*J(C),-.149)):null,dt=e.alpine?U0(e.snow,Q):this.bars.wrist(Q,nt,Ge),Ht=Y1(Ke,dt,.323,.293,d?U(Q*1.32,-.37,.84):e.alpine?U(Q*.106,-.83,.733):U(Q*(.654+.291*N),-.546+.184*N,.677));Wa(se,Ke,Ht);const wt=n?e.alpine?U(Q*(e.snow?.491:.509)-.044*l,(e.snow?1.013:1.156)+.026*S(r+Q)+Q*.118*l,e.snow?-.137:-.322):U(Q*((d?.643:.571)+.038*j+.026*(t.landing||0))+.031*l,1.064+.014*S(r+Q)+Q*.056*l-.029*j,.029):Ht;e.alpine?Wa(H,wt,dt):(le.visible=n,H.castShadow=!n,yu(H,wt,dt,Q,this.guide,d,n,n?this.bars.fabric:Cs))}return g}}const fi=(...s)=>new be(...s);class Pu{async load(e){this.canvas=e,this.scene=new ar,this.scene.fog=new d0(10209005,.0023),this.cam=new u0(66,1,.085,16500),this.sun=new p0(16774613,3.1),this.sky=new m0(14808319,16768956,1.7),this.light=V2(),this.scene.add(this.sun,this.sun.target,this.sky),this.ren=new $l({canvas:e,antialias:!1,alpha:!1,powerPreference:"high-performance"}),this.ren.shadowMap.enabled=!0,this.ren.shadowMap.type=g0,this.ren.info.autoReset=!1,this.sun.castShadow=!0,Object.assign(this.sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:2,far:290}),this.sun.shadow.camera.updateProjectionMatrix(),this.sun.shadow.mapSize.set(2048,2048),this.sun.shadow.bias=-44e-6,this.sun.shadow.normalBias=.019,this.sun.shadow.radius=.926;const[t]=await Promise.all([Kd(),G2()]);Object.assign(this.light,t.sky),this.chest=new E0,this.optics=new L2(this.ren,this.cam,this.scene,this.light,t.air),this.optics.shadow=this.sun.shadow,this.art=t,this.fantasy=new ct,this.fantasy.fog=this.scene.fog,this.peak=new ct,this.ridge=new ct,this.powderGroup=new ct,this.scene.add(this.fantasy,this.peak,this.ridge,this.powderGroup),this.world=new Xd(this.fantasy,this.light,t),this.staging=this.world.queue=new V0,this.hero=new q1(this.scene,!1,this.light),this.friend=new q1(this.scene,!0,this.light),this.optics.hero=this.hero,this.optics.friend=this.friend,this.effects=new dh(this.fantasy),this.level=2,this.pov=0,this.reduced=!1,this.resize(),this.clock=0}preload(e,t){this.staging.clear(),!(!e||e.powder||e.alpine)&&(e.extreme?this.freeride?.stage(e,t):this.world.stage(e,t))}prepareLeg(e,t){if(e.tour){const o=e.current;if(e.inbound!==o&&(e.inbound=o,this.staging.clear()),o.end-e.s<160&&e.staged!==o){e.staged=o;const a=e.legs[e.leg+1];a&&this.preload(a.route,a.start)}this.staging.step(t)}}async snowField(){this.snowReady||(this.snowReady=nh(this.powderGroup,this.art,this.light));try{return this.powder=await this.snowReady,this.powder.route}catch(e){throw this.snowReady=null,e}}async atlasCourse(e){if(this.atlas?.data.id===e)return this.atlas.route;const{loadCourse:t}=await P0(async()=>{const{loadCourse:a}=await import("./world-yx3cpD54.js").then(n=>n.w);return{loadCourse:a}},__vite__mapDeps([0,1,2]),import.meta.url),o=await t(this,e);return this.atlas?.dispose(),this.atlas=o,o.route}async mountains(){this.loading||(this.loading=zf(this.peak,this.art));try{return this.alps=await this.loading,this.alps.route}catch(e){throw this.loading=null,e}}resize(){const e=this.canvas.clientWidth,t=this.canvas.clientHeight;this.cam.aspect=e/t,this.cam.updateProjectionMatrix(),this.optics.resize(e,t,this.level)}compose(e){const{cam:t}=this;if(e&&t.aspect<.98){const o=this.hero.root.position;t.lookAt(o.x,o.y+1.02,o.z),t.fov=61,t.rotateX(.192)}t.updateProjectionMatrix()}render(e,t,o=!1){this.ren.info.reset(),this.clock+=t;const{cam:a,world:n}=this,{s:i,route:r,lane:f,r:l}=e,c=Y(i/72)*72;if(s2(this.light,e.skyMode,l,t),this.optics.waterMotion=Math.max(l.surf||0,.81*(l.air||0)),this.optics.cut=t<=0||this.lastRoute!==r,this.lastRoute=r,this.optics.transition=o?0:e.fade||0,this.optics.view=o?-1:this.pov,this.optics.motion=this.pov===2&&!o?.51:1,this.fantasy.visible=!e.mountain,this.peak.visible=e.alpine&&!r.atlas,this.ridge.visible=e.extreme&&!e.powder,this.powderGroup.visible=e.powder,this.atlas&&(this.atlas.root.visible=this.atlas.route===r),this.optics.mirror=r.atlas?this.atlas.river:null,e.powder){this.powder.render(this,e,t,o);return}if(e.extreme){this.freeride??=new Q3(this.ridge,this.light,this.art,e.route),this.freeride.queue=this.staging,this.freeride.render(this,e,t,o);return}if(e.alpine){this.downhill(e,t,o);return}const h=D(0,1,e.boost),u=this.pov===1&&!o,d=o||this.pov===2,p=this.hero.pose(l,e,this.clock,c,u);this.friend.root.visible=this.companion!==!1&&Math.abs(e.guide.s-i)<90,this.friend.pose(r.sample(e.guide.s),e.guide,this.clock,c);const m=Go(l,this.clock,f,e),g=D(1,22,e.speed),x=this.reduced?.15:1,v=m.surf,w=l.air,b=this.hero.height,y=r.sample(i+B(10,21,g),!1),k=Math.atan2(y.x-l.x,y.s-i),z=V(k+l.yaw,-.73,.73),M=Y2(this.clock,a.aspect,v,w,d&&!o&&!this.reduced),C=a.userData.surfDolly=M?.strength??0,T=v*(.76+.26*S(this.clock*.74)),A=p.position.x,P=c-i;if(u){a.position.set(0,1.432+.007*S(e.crank*2)*x,.021).applyQuaternion(p.quaternion).add(p.position);const R=(m.bank+e.lean)*x;a.rotation.set(m.pitch*(1-w*.53-v*.42)-.141+e.flyV*.008,m.yaw-z*.258-e.steer*.022,R*(.39-.26*w),"YXZ"),a.fov=75+x*(h*7+g*10)}else{const R=o?a.aspect<.85?-.76:-1.42:d?1.64*E(this.clock*.429):-.19+z*.84-.538*T,N=d?v*(o?4.93:4.06+1.53*S(this.clock*.56)):0,j=o?0:D(.11,.994,w)*(1-C),I=this.clock*.217*x,O=d?j*(4.55*S(I+.81)+1.41*S(I*1.648)):0,q=V((1.49-a.aspect)*.96,0,1.12),Q=R-N+O,X=d?B(o?3.92:4.28,o?2.35:3.14,v)+j*(5.01+1.46*S(I*.816-.48)+7.98*q):4.46+1.29*w+g*x*.38+j*(.49+6.48*q),$=m.pitch*(.895-.47*w-.52*v),se=V($,-.66,.52),H=-l.yaw+z*(d?.134:.29),ee=X*E(se);let ie=ee*E(H)+Q*S(H),le=-ee*S(H)+Q*E(H);if(M){const wt=H+M.arc;ie=B(ie,M.distance*E(wt),C),le=B(le,-M.distance*S(wt),C)}const me=d?1.32+.059*S(this.clock*.42)+.19*v+j*(1.44+1.42*S(I*.78-.65)):2.01+g*.43-.68*v+.14*w,ge=b+B(me-X*S(se),M?.height??0,C)-.17*e.flying,Ve=r.sample(i-ie,!1);let Ze=Ve.y+.83;if(v>.33){const wt=Go(Ve,this.clock,A+le-Ve.x);Ze=wt.y+(A+le-Ve.x)*wt.bank+.45}a.position.set(A+le,G(ge,Ze),P+ie);const Ke=o?-.99:d?.28*S(.3*this.clock):.28*z,nt=o?1.096:d?1.056-.128*C+j*(1.32+.85*S(I*.68+1.1)):1.08+.46*w+.17*g,Ge=d?.237*C+1.88*j:1.4+w*.52,dt=-l.yaw+z*.64;a.lookAt(A+Ke*E(H)+Ge*S(dt),b+nt+Ge*S(se),P+Ke*S(H)-Ge*E(dt));const Ht=(e.lean*.368+m.bank*.336-.105*T-.174*z)*x;a.rotateZ(o?0:V(Ht,-.386,.386)*(1-.31*C)),a.fov=d?o?a.aspect<1?56:42:54+v*4+w*4:58.5+v*3.6+x*(h*6.3+g*12.5),M&&(a.fov=B(a.fov,M.fov,C))}this.compose(o),a.userData.pixels=this.canvas.height,a.userData.low=this.level<2,n.ocean.prepare(a,i,r,c,this.clock,e),this.effects.update(e,c,this.clock,o,this.ren.domElement.height,this.hero),n.update(i,r,a,this.clock,e),pn(this.light,this.sun,this.sky,this.scene,a,l,this.clock,c),this.optics.render(e.speed,h,!this.reduced,-c)}downhill(e,t,o){const{r:a,lane:n,route:i,s:r,guide:f,speed:l}=e,{cam:c}=this,h=this.pov===1&&!o,u=this.pov===2||o,d=this.hero.pose(a,e,this.clock,0,h);if(this.friend.root.visible=this.companion!==!1&&Math.abs(f.s-r)<95&&f.s-r>1.65&&(i.loop||a.p+f.s-r<i.length),this.friend.pose(i.sample(f.s),f,this.clock,0),h)this.chest.position(c,d,e,this.clock,this.reduced);else{const m=u?3.44:4.2,g=i.sample(a.p-m,!0,!0),x=i.sample(a.p+(u?4.2:6),!0,!0),v=n+(u?o?-1.52:-1.27*E(this.clock*.25):0),w=u?1.21+.073*S(this.clock*.53):2.07;c.position.fromArray(So(g,v,w)),!i.loop&&a.p<m&&c.position.addScaledVector(fi(g.dx,g.dy,-g.dn),a.p-m);const b=fi().fromArray(So(x,n*.68+(o?-.96:0),u?1.03:.45));o&&b.lerp(fi().fromArray(So(a,n-.99,1.045)),.61),c.lookAt(b),c.rotateZ(e.lean*(this.reduced?.02:.135)),c.fov=u?c.aspect<1?57:43:62+l*(this.reduced?.04:.42)}if(this.compose(o),i.atlas){this.atlas.update(this,e,t,o),this.optics.render(l,0,!this.reduced);return}this.alps.update(e,c,this.clock,t,o);const p=h?a:i.sample(a.p-(u?3.44:4.2),!0,!0);pn(this.light,this.sun,this.sky,this.scene,c,{...a,cover:p.cover,bore:p.bore,opening:p.opening,liftFade:o?0:e.lift},this.clock,0,this.alps.season.value),this.optics.render(l,0,!this.reduced)}}class Uu{constructor(){this.level=2,this.reset()}reset(){this.cooldown=0,this.backoff=16,this.trial=!1,this.clean=0,this.restart()}restart(){this.warmup=.84,this.time=0,this.frames=0,this.late=0,this.clean=0}sample(e){if(!(e>0&&e<=1))return!1;if(this.cooldown=Math.max(0,this.cooldown-e),this.warmup>0)return this.warmup-=e,!1;if(this.frames++,this.time+=Math.min(.086,e),e>.025&&this.late++,this.time<2-1e-8)return!1;const t=this.frames/this.time,o=this.late/this.frames;return this.time=this.frames=this.late=0,t<43||o>.3?this.level?(this.level--,this.cooldown=this.trial?this.backoff:8,this.trial&&(this.backoff=Math.min(this.backoff*2,112)),this.trial=!1,this.restart(),!0):(this.clean=0,!1):(this.clean=t>=55&&o<.066?this.clean+1:0,this.clean>=3&&(this.trial=!1),this.level<2&&this.clean>=5&&this.cooldown<=0?(this.level++,this.restart(),this.trial=!0,!0):!1)}}function Eu(s,e,t,o,a,n){if(!(n>0))return 0;let i=n/e.metric;e.alpine&&!s.loop&&t.p<e.p&&(i=-Math.max(.025,i),t=s.sample(e.p+i,!0,!0));const r=t.x-e.x+a*((t.dn??1)-(e.dn??1)),f=t.y-e.y+a*(t.bank-e.bank),l=e.alpine?t.z-e.z+a*(t.dx-e.dx):-i,c=a-o,h=(e.dn??1)*c,u=e.bank*c,d=e.alpine?e.dx*c:0,p=(r*r+f*f+l*l)/(i*i);if(!(p>.018))return n/e.metric;const m=(r*h+f*u+l*d)/i,g=h*h+u*u+d*d-n*n,x=(Math.sqrt(Math.max(0,m*m-p*g))-m)/p;return V(x,0,2.65*n)}const H1=[0,.59,.06,.06,.03,-.095,.04],J1=(s,e)=>{let t=0;for(let o=0;o<s.length;o++)t+=s[o]*e[o];return t};class Vu{constructor(){this.weights=Float64Array.from(H1),this.breakSequence()}breakSequence(){this.context=null,this.forecast=1,this.effort=1,this.trend=1}observe(e,t,o,a,n){const i=V(e/t,0,2.55),r=this.context;if(r){const u=.241*V(i-this.forecast,-.91,.91)/(.26+J1(r,r));for(let d=0;d<this.weights.length;d++){const p=this.weights[d];this.weights[d]=V(p+u*r[d]+.002*(H1[d]-p),-1.3,1.3)}}this.trend=B(this.trend,i,.188);const f=V(Math.tan(a.pitch)*6,-1,1),l=D(.009,.069,Math.abs(a.curvature)),c=o===""?0:V((o-81)/46,-1,1);return this.context=[1,i-1,i-this.effort,this.trend-1,f,Math.max(l,+!!n),c],this.effort=i,this.forecast=V(1+J1(this.context,this.weights),0,2.2),this.forecast}}function Sl(s,e,t,o=!1){const n=V(t*(o?.247:.164),1.6,4),i=s.bends,r=i.length-1,f=v=>{const w=s.loop?s.station(e+n+v):V(e+n+v,0,r-.001),b=Math.floor(w);return B(i[b],i[b+1],w-b)},l=V(11+t*.62,13,26),c=Math.tanh((f(-3)+f(3)+f(0))*7.34),h=Math.tanh(21*f(l)),u=Math.tanh(14*f(-l)),d=o?.242*S(e*.041+.79)+.128*S(e*.093):.158*S(e*.041+.22),p=(o?.87:.71)*c,m=(.568*h+.275*u)*(1-.89*Math.abs(c)),g=.525*D(.094,.18,f(0)),x=V(1.204+p-m+d*(1-Math.abs(c)*.74)-g,.36,2.27);if(s.atlas&&!s.park){const v=s.widthAt(e),w=v-.66-.48*D(.016,.096,Math.max(Math.abs(f(0)),Math.abs(f(8)))),b=(x-1.208)*.407+Math.min(v*.397,.788)+(o?.057:-.039);return Math.min(b,w)}return x}function Ml(s,e,t){const o=t+s.bank<0?1:-1,a=s.width-.475-o*e;if(a>=1.03)return t;const n=Math.asin(V(a/1.354,0,1));return-o*Math.min(Math.abs(t+s.bank),n)-s.bank}function Lu(s,e,t,o){const{route:a,r:n,s:i,speed:r,pace:f}=s,l=V(o,2.96,10.2),c=a.sample(n.p+l,!0,!0),h=D(.008,.075,Math.abs(c.curvature)),u=D(3,19,r),d=D(.18,1.36,f.forecast),p=V(s.watts/s.reference,0,1.92),m=S(i*.0217+.34)+.55*E(i*.042-.46),g=V(4.13+u*(1.21+1.08*m+1.47*(d-.51))-h*1.19-1.13*(p-1),n.spacing+.15,8.51),x=Math.max(n.spacing+.07,3.28+.154*m+.19*(1-d)),v=B(g,x,n.cover||0),w=V((v-l)*1.32+.49*V(c.limit-n.limit,-3.7,1.55),-2.57,2.6),b=Ne(e.relativeSpeed||0,w,3.37,t)*D(.12,1.6,r);e.relativeSpeed=b;const y=V(l+Math.max(-r,b)*t,n.spacing,9.5);e.s=i+y,e.speed=Math.max(0,r+(y-l)/t);const k=Sl(a,c.p,e.speed,!0),z=e.lane,M=t*Math.min(r*.22,2.08);e.lane=V(Ne(z,k,3.9,t),z-M,z+M),e.steer=(e.lane-z)/t,e.braking=c.limit<e.speed+.16||s.braking&&l<3.5;const C=-Math.atan(c.curvature*e.speed*e.speed/9.80665);e.lean=Ne(e.lean,V(C-.069*e.steer,-.692,.692),7.4,t),a.atlas&&!a.park&&(e.lean=Ml(c,e.lane,e.lean));const T=D(0,4,r)*(1-D(10.8+2.6*d,14.4+2.74*d,r))*(1-D(.016,.038,Math.abs(c.curvature)));if(e.power=s.reference*f.forecast*T,e.spin=Ne(e.spin||0,e.braking?0:T*(5.92+3.59*d),4,t),e.crank+=t*e.spin,Math.abs(e.lean)>.15&&e.spin<1.8&&r>2){const A=Math.sign(e.lean)*Math.PI*.5-e.crank,P=Math.atan2(S(A),E(A));e.crank+=t*V(P*5.8,-3.9,5.2)}e.wheel+=t*e.speed/.343}function Ya(s,e=!1){const t=(1-D(.002,.325,s.water))*(1-s.trail),o=V(s.curvature*8,-.266,.266),a=s.width*(e?.426:.49)+o+(e?.26:.12)*S(s.s*(e?.043:.025));return B(e?.72*S(s.s*.043)+.87*(1-.47*s.trail):.22*S(.025*s.s),a,t)}class za{constructor({mode:e="voyage",seed:t=0,reference:o=165,start:a=0,assist:n=!0,route:i=null}={}){this.route=i||new Ls(e,t),this.alpine=!!this.route.alpine,this.extreme=!!this.route.extreme,this.powder=!!this.route.powder,this.mountain=this.alpine||this.extreme,this.launched=!1,this.braking=!1,this.reference=o,this.assist=n,this.mode=e,this.skyMode=0,this.time=0,this.distance=0,this.joules=0,this.maxPower=0,this.topSpeed=0,this.drop=0,this.turns=0,this.sampledGrade=0,this.sampledSpeed=0,this.sampledChapter="",this.samples=[],this.ticks=0,this.wattSum=0,this.rpmSum=0,this.rpmCount=0,this.acc=0,this.watts=0,this.rpm=0,this.speed=0,this.gates=0,this.combo=0,this.best=0,this.energy=0,this.bursts=0,this.points=0,this.crank=0,this.wheel=0,this.spent=0,this.startedAt=Date.now(),this.events=[],this.pace=new Vu,this.seek(a)}continueFrom(e){for(const t of["time","ticks","distance","spent","joules","maxPower","topSpeed","drop","turns","sampledGrade","sampledSpeed","sampledChapter","samples","wattSum","rpmSum","rpmCount","acc","gates","best","points","bursts","startedAt","skyMode"])this[t]=e[t];return this.pace=e.pace,this.pace.breakSequence(),this.mixed=!0,this.crank=e.crank,this.wheel=e.wheel,this.watts=e.watts,this.rpm=e.rpm,this.speed=this.guide.speed=Math.min(e.speed,this.r.limit??30),this.launched=e.launched,this}seek(e){this.s=e,this.r=this.route.sample(e),this.pace.breakSequence(),this.lift=0,this.lifting=!1,this.fromHere=0,this.nextGate=Math.floor((e-52)/66)+1,this.gate=this.route.gate(this.nextGate),this.lane=this.route.atlas&&!this.route.park?.647:this.alpine?.85:this.extreme?0:Ya(this.r)*(1-this.r.water)*(1-this.r.trail),this.lean=0,this.steer=0,this.flying=0,this.flyV=0,this.splash=null,this.landing=0,this.airTime=0,this.jumpTimer=0,this.manual=0,this.boost=0,this.pulse=0,this.guide={s:e+(this.powder?7.8:this.alpine?Math.max(this.r.spacing,4.69):10),lane:this.route.atlas&&!this.route.park?.763:.85,speed:this.speed,crank:0,wheel:0,power:0,lean:0},!this.mountain&&this.r.water<.001&&this.r.trail<.001&&(this.guide.lane=Ya(this.route.sample(this.guide.s),!0))}skip(e=(this.r.ch+1)%(this.route.starts?.length??Ja.length)){if(this.mountain){const o=this.route.starts[e];this.seek(this.s-this.r.p+o+(o<=this.r.p?this.route.length:0)),this.events.push(["chapter",e]);return}const t=Ja[e].view;this.seek(this.s-oe(this.s,zo)+t+(t<=oe(this.s,zo)?zo:0)),this.combo=0,this.events.push(["chapter",e])}jump(){!this.mountain&&this.jumpTimer<=0&&this.flying<=0&&this.speed>3&&(this.flyV=B(5+this.speed*.17,4.33+Z(this.speed,27)*.045,D(.21,.69,this.r.surf)),this.jumpTimer=2.45,this.events.push(["jump"]))}step(e,t,o=null){for(this.acc+=Number.isFinite(e)?V(e,0,1):0;this.acc>=1/120-1e-10;)o&&this.acc<2/120-1e-10&&o.capture(this),this.tick(t,1/120),this.acc-=1/120}tick(e,t){const o=this.r,a=V(e.watts||0,0,4e3),n=e.cadence===null||e.cadence===void 0?a?V(42+Math.sqrt(a)*3.05,25,144):0:V(e.cadence,0,250),i=a/this.reference,r=this.s;this.watts=Ne(this.watts,a,3.4,t),this.rpm=Ne(this.rpm,n,5,t),this.crank+=K*this.rpm/60*t,this.wheel+=this.speed/.356*t,this.time=++this.ticks/120,this.wattSum+=a,(!e.source||e.cadence!=null)&&(this.rpmSum+=n,this.rpmCount++),this.maxPower=G(this.maxPower,a),this.joules+=a*t,this.pulse=G(0,this.pulse-t*1.8),this.boost=G(0,this.boost-t),!this.boost&&!this.mountain&&(this.energy=V(this.energy+t*(i===0?-.16:i<.42?i*.018:.032+G(0,i-.73)*.29)),this.energy>=1&&(this.energy=0,this.boost=3.25,this.bursts++,this.pulse=1,(o.surf>.5||o.trail>.5)&&this.jump(),this.events.push(["surge"])));const f=this.guide,l=f.s-r;this.draft=this.companion!==!1&&l>0&&l<9&&Math.abs(f.lane-this.lane)<1.1,a>0&&(this.launched=!0);const c=S(o.pitch),h=o.surf,u=o.air,d=1-o.water,p=10.94*Math.cbrt(i)*(1+.44*h+.78*u+.186*o.trail),m=G(0,-c)*d,g=d*.26*D(.017,.372,c),x=p*(1-g)+D(0,.55,this.boost)*7.25+(this.draft&&a?.8:0),v=Math.min(31,x+m*31.7),w=a?1:this.launched?D(.035,.23,m):0,b=B(30,14,D(.027,.062,Math.abs(o.curvature))),y=w*Math.min(v,b+4*o.water),k=V((y-this.speed)*(a?.61:.237),-5.45,4.89+m*4.6),z=this.powder?Nf(this,a,e):this.extreme?_2(this,a,e):this.alpine?Z3(this,a,e):e.brake?-6.2:k;this.speed=G(0,this.speed+z*t),this.speed<.06&&!a&&(this.speed=0);const M=t*this.speed;this.s+=M/o.metric,this.distance+=M,this.fromHere+=M,this.r=this.route.sample(this.s);const C=this.lane,T=e.steer||0;this.manual=T?2:G(0,this.manual-t);const A=this.route.atlas&&!this.route.park,P=A?o.width-.636:o.width*.81;let R=this.gate.lane;this.powder?R=-.55*S(r*.064)-.46*E(r*.03):this.extreme?R=V(this.route.sample(this.s+6).curvature*5,-.56,.56):this.alpine?R=Sl(this.route,this.r.p,this.speed):this.collect===!1&&(R=Ya(o),o.surf&&(R+=o.surf*Z0(r,this.time,this.watts/this.reference)));const N=A?V(T*4.35,4.38*(-P-this.lane),4.38*(P-this.lane)):T*4.35,j=this.manual||!this.assist?N:V((R-this.lane)*(this.alpine?3.76:1.45),-2.4,2.4);this.steer=Ne(this.steer,j*Z(1,this.speed*.2),7,t);const I=V(V(this.lane+t*this.steer,-P,P)-this.lane,-M*.9,M*.9);if(this.lane+=I,A&&(this.steer=I/t),M>0&&(this.alpine||!this.mountain&&o.water===0&&o.trail===0)){const Q=Eu(this.route,o,this.r,C,this.lane,M);this.s=r+Q,this.r=this.route.sample(this.s)}if(this.topSpeed=G(this.topSpeed,this.speed*3.6),this.mountain&&(!this.route.atlas||this.route.loop||o.p<=this.r.p)&&(this.drop+=G(0,o.y-this.r.y)),(this.powder||this.alpine)&&!this.route.loop){const Q=this.r.remaining??this.route.length-this.r.p;(this.r.p<o.p||this.r.line!==o.line)&&(this.lifting=!0,this.lift=1,this.guide.s=this.s+(this.powder?7.4:9.5)),this.lifting?(this.lift=G(0,this.lift-t*1.39),this.lift||(this.lifting=!1)):this.lift=(1-D(.25,1,Q/G(this.speed,1.36)))*D(.06,2.54,this.speed)}if(this.r.ch!==o.ch&&this.events.push(["chapter",this.r.ch,+(this.r.grade??100*Math.tan(this.r.pitch)).toFixed(2)]),this.jumpTimer-=t,this.splash&&this.time-this.splash.time>1.22&&(this.splash=null),!this.extreme){const Q=this.flying>0;this.flyV-=t*11,this.flying=G(0,this.flying+this.flyV*t),this.flying||(Q&&this.r.surf>.64&&(this.splash={s:this.s,time:this.time,speed:this.speed,lane:this.lane,load:V(-this.flyV/5.35)},this.events.push(["land"])),this.flyV=0)}const O=o.curvature*this.speed*this.speed,q=this.alpine?V(-Math.atan(O/9.80665)-this.steer*.074,-.673,.673):V(-this.steer*.086-O*.076,-.53,.53);this.lean=Ne(this.lean,q,this.alpine?6.92:5,t),A&&(this.lean=Ml(this.r,this.lane,this.lean)),this.s>=this.gate.s&&(Math.abs(this.lane-this.gate.lane)<1.12&&this.collect!==!1&&!this.mountain?(this.combo++,this.gates++,this.points+=100*Z(5,this.combo),this.best=G(this.combo,this.best),this.energy=Z(1,this.energy+.081),this.pulse=1,this.events.push(["gate",this.combo])):this.collect!==!1&&!this.mountain&&(this.combo=0,this.events.push(["miss"])),this.gate=this.route.gate(++this.nextGate)),this.alpine?Lu(this,f,t,!this.route.loop&&this.r.p<o.p?6.25:l):this.paceTogether(f,o,l,t),this.powder?jf(this,t):this.extreme&&Z2(this,o,t),this.sampledSpeed=this.speed,this.sampledGrade=this.r.grade??100*Math.tan(this.r.pitch),this.sampledChapter=this.route.atlas?this.route.mode.toUpperCase():this.powder?"POWDER":this.extreme?this.route.snow?"SNOWPARK":"FREERIDE":this.alpine?this.route.snow?"WINTER":"ALPINE":Ja[this.r.ch].kind,this.ticks%120===0&&this.record()}paceTogether(e,t,o,a){const n=1+.11*S(.18*this.time)+.09*E(this.time*.43),i=ae(Math.floor(this.time/7)+888)>.74||t.pitch>.13;e.power=this.reference*(n+(i?.23:0))*B(.6,1.31,V(this.pace.forecast/1.78))*Z(1,this.speed*.2);const r=V((10+3.27*S(this.time*.22)-o)*.67,-5,10);e.speed=Ne(e.speed,V(.74*this.speed+3.19*Math.cbrt(e.power/this.reference)+r+(i?.9:0),0,G(0,this.speed*1.55)),1.25,a);const f=this.route.sample(e.s);this.mountain&&(e.speed=Ne(e.speed,V(this.speed+(8-o)*.61,0,f.limit*1.016),4,a),e.lean=Ne(e.lean,V(-f.curvature*e.speed*e.speed*.082,-.54,.54),6,a)),e.s+=e.speed*a/f.metric;const l=this.mountain?.72*S(e.s*.043)+.87*(1-.47*t.trail):Ya(f,!0),c=e.lane;if(e.lane=Ne(c,l,1.5*Z(1,e.speed*.3),a),!this.mountain){e.steer=(e.lane-c)/a;const h=Math.atan(f.curvature*e.speed*e.speed/9.80665);e.lean=Ne(e.lean,V(-h-.074*e.steer,-.56,.56)*(1-.77*f.water),6.2,a)}if(!this.mountain){const h=e.s-this.s,u=5.25+1.16*S(this.time*.263),d=this.speed+Z(2.5,1.8*(u-h));e.speed<d&&(e.s+=a*(d-e.speed)/G(1,t.metric),e.speed=d),e.s=G(e.s,this.s+3.53)}e.crank+=a*(e.speed&&(!this.mountain||e.speed<14)?8.1+(i?1.7:0):0),e.wheel+=a*e.speed/.356}sampleRow(e){const t=this.rpmCount?+(this.rpmSum/this.rpmCount).toFixed(1):"";return[+this.time.toFixed(6),Math.round(this.distance*10)/10,+(this.wattSum/e).toFixed(2),t,+(this.sampledSpeed*3.6).toFixed(1),this.sampledChapter,+this.sampledGrade.toFixed(2)]}record(){const e=this.sampleRow(120);this.pace.observe(this.wattSum/120,this.reference,e[3],this.r,this.braking),this.samples.push(e),this.rpmCount=0,this.rpmSum=0,this.wattSum=0}get stats(){return{time:this.time,distance:this.distance,avgPower:this.time?Math.round(this.joules/this.time):0,maxPower:this.maxPower,drop:this.drop,topSpeed:this.topSpeed,kj:this.joules/1e3,points:this.points,gates:this.gates,best:this.best,bursts:this.bursts}}csv(){const e=this.samples.map(o=>o.join(",")),t=this.ticks%120;return t&&e.push(this.sampleRow(t).join(",")),["elapsed_s,distance_m,power_w,cadence_rpm,virtual_speed_kmh,chapter,grade_pct",...e].join(`\r
`)+`\r
`}}const _1=["time","distance","s","speed","lane","lean","steer","wheel","crank","flying","flyV","landing","airTime","fromHere","lift","fade"],Z1=["s","speed","lane","lean","steer","wheel","crank","flying","flyV","power"],K1=new WeakMap;function X1(s,e,t,o){for(const a of t){const n=e[a],i=s[a];Number.isFinite(n)&&Number.isFinite(i)&&(s[a]=n+(i-n)*o)}}class Bu{constructor(){this.rider={},this.front={}}capture(e){this.route=e.route,this.guide=e.guide,this.track=e.r,this.tick=e.ticks;for(const t of _1)this.rider[t]=e[t];for(const t of Z1)this.front[t]=e.guide[t]}present(e){if(this.guide!==e.guide||this.route!==e.route||this.tick+1!==e.ticks||this.track.line!==e.r.line||Math.abs(e.s-this.rider.s)>1||!e.route.loop&&(e.alpine||e.powder)&&this.track.p>e.r.p)return e;const t=Math.min(1,Math.max(0,e.acc*120)),o={...e,guide:{...e.guide}};return X1(o,this.rider,_1,t),Math.abs(e.guide.s-this.front.s)<1&&X1(o.guide,this.front,Z1,t),o.r=o.s===e.s?e.r:e.route.sample(o.s),o.splash&&o.splash.time>o.time&&(o.splash=null),o}}function Cl(s,e,t){let o=K1.get(s);return o||(o=new Bu,K1.set(s,o)),s.step(e,t,o),o.present(s)}const Yi="pelagic.start.v1",gt=["voyage","coast","surf","sky","trail","bernard","winter","freeride","snowpark","powder","tour",...Un];function Dl(s,e,t){return{mode:s.mode,s:s.s,light:s.skyMode,pov:e,clock:t}}function Nu(s,e,t,o){const a={v:1,...Dl(s,t,o),mode:e};return s.tour&&(a.lap=s.lap,a.leg=s.leg),s.powder?a.storm=!!s.route.storm:s.mountain&&!s.route.atlas&&(a.snow=!!s.route.snow),a}function qi(s,e){if(!e||e.mode!==s.mode)return s;if(s.tour){if(!s.locate(e.lap,e.leg,e.s))return s}else s.seek(e.s);return s.powder&&e.storm!==void 0?s.route.storm=e.storm:s.mountain&&!s.route.atlas&&e.snow!==void 0&&(s.route.snow=e.snow),s.skyMode=e.light,s.startView=e.pov,s}const Hi=(s,e)=>Number.isFinite(s)&&s>=0&&s<=e,qa=(s,e)=>Number.isInteger(s)&&Hi(s,e);function Ji(s){try{const e=JSON.parse((s??localStorage).getItem(Yi));if(!e||e.v!==1||!gt.includes(e.mode)||!Hi(e.s,1e9)||!Hi(e.clock,1e8)||!qa(e.light,3)||!qa(e.pov,2))return null;const t={v:1,mode:e.mode,s:e.s,clock:e.clock,light:e.light,pov:e.pov};if(e.mode==="tour"){if(!qa(e.leg,6)||!qa(e.lap,25e3))return null;t.leg=e.leg,t.lap=e.lap}return typeof e.snow=="boolean"&&(t.snow=e.snow),typeof e.storm=="boolean"&&(t.storm=e.storm),t}catch{return null}}function $1(s,e){try{const t=e??localStorage;return s?t.setItem(Yi,JSON.stringify(s)):t.removeItem(Yi),!0}catch{return!1}}const ju={trash:"M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",pin:"M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5Z",snow:"M12 1v22M2 6l20 12M2 18 22 6M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1",sun:"M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",brake:"M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M4 5Q-2 12 4 19M20 5q6 7 0 14M12 8v5m0 2v1",alps:"M2 19 9 4l4 8 3-6 6 13ZM7 10l3 2 2-1",connect:"M6 6l12 12-6 4V2l6 4L6 18",full:"M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",sound:"M11 4L5.5 9H2v6h3.5l5.5 5V4ZM15 8q4 4 0 8m3-11q7 7 0 14",mute:"M11 4L5.5 9H2v6h3.5l5.5 5V4ZM16 9l6 6m0-6-6 6",play:"M6 3.7L20 12 6 20.3Z",right:"M4 12h16m-7-7 7 7-7 7",prev:"M15 5l-7 7 7 7",next:"M9 5l7 7-7 7",view:"M2 9Q12 1 22 9v9Q12 12 2 18ZM9.7 11a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 1 0-4.6 0",pause:"M7 5v14M17 5v14",close:"M6 6l12 12M18 6 6 18",tuning:"M3 6h5m5 0h8M3 17h10m5 0h3M13 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m5 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .3-1 2v.1M12 17h.01",nextLeg:"M4 5v14l10-7ZM19 5v14",jump:"M12 21V4m-7 7 7-7 7 7",plus:"M12 4v16M4 12h16",minus:"M4 12h16",download:"M12 2v13M7 10l5 5 5-5M4 16v5h16v-5",journey:"M2 15q6-11 12-4t6 2q-2-8-11 0T2 15",coast:"M2 17q3-2 5 0t5 0 5 0 5 0M6 13a6 6 0 0 1 12 0M12 2v2m-8 2 2 2m14-2-2 2",surf:"M2 17c6 2 6-12 14-12q6 0 6 6c-4-4-8 1-5 4m-15 3q3 2 6 0t6 0 6 0",sky:"M19 18H6a4 4 0 1 1 0-8 6 6 0 0 1 12 0 4 4 0 1 1 1 8",trail:"M2 19 10 4l5 9 3-5 5 11H2ZM7 10l4 1 2-2"},$s=s=>`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="${s==="play"?"currentColor":"none"}" stroke="currentColor" stroke-width="${s==="pause"?3.6:1.95}" stroke-linejoin="round" stroke-linecap="round"><path d="${ju[s]}"/></svg>`,Iu='<svg viewBox="0 0 64 44" width="52" height="38" fill="currentColor" aria-hidden="true"><path d="M0 33 25 5h10L10 33zm14 0L39 5h10L24 33zm14 0L53 5h10L46 24c-3.7 4.1-1.1 7.7 3 7.7H61L53 40H38c-5.4 0-9-2.1-10-7z"/></svg>',at={preparing:"해안과 하늘을 준비하고 있습니다",notes:"제작 노트",readCode:"소스 코드",switchLanguage:"영어로 전환",pin:"지점 저장",replace:"지점 덮어쓰기",restore:"저장 지점",forget:"저장한 위치 삭제",noStorage:"이 브라우저에 위치를 저장할 수 없습니다.",pinInfo:"이 브라우저에 출발점 한 곳을 저장할 수 있어요. 운동 기록은 종료 후 CSV로 저장하세요.",stored:"출발점을 저장했어요. 다음에 첫 화면의 코스 선택에서 불러오세요.",preview:"2분 미리보기",prevCut:"이전 풍경",previewResume:"미리보기 계속",fromHere:"출발점으로 선택",customStart:"선택한 출발점",clearStart:"기본 출발점으로 돌아가기",go:"라이딩 시작",test:"장비 없이 체험",pair:"트레이너 연결",source:"연결 기기",name:"끝없는 자전거 여행",intro:"해안에서 파도 속으로, 구름 너머까지.",play:"계속 달리기",end:"라이딩 종료",home:"처음으로",connect:"기기 연결",again:"다시 연결",scan:"다른 기기 찾기",unpair:"연결 해제",device:"KICKR · 블루투스 파워미터",settings:"라이딩 설정",paused:"잠시 쉬는 중",help:"조작 방법",select:"코스 선택",full:"전체 화면",sound:"소리",mute:"음소거",close:"닫기",next:"다음 풍경",pause:"일시정지",view:"시점 전환",relight:"신경망 간접광 · 잔상 억제 (높음 이상)",quality:"화질",ql:["절전","표준","높음","최대 해상도","자동"],screen:"화면 효과 줄이기",assist:"자동 조향",friend:"동반 라이더",rings:"빛의 고리",camera:"시점",views:["추적","핸들","시네마틱"],lang:"언어",ref:"기준 파워",refHint:"가속과 도약에 필요한 게임 내 기준값",ready:"준비 완료",waiting:"페달을 돌려 신호를 확인하세요",scanning:"블루투스 기기를 선택하세요",connecting:"파워 센서를 확인하는 중",unsupported:"이 환경에서는 Web Bluetooth를 사용할 수 없습니다. Mac 또는 Windows의 Chrome에서 localhost나 HTTPS로 여세요.",disconnected:"블루투스가 끊겨 주행을 멈췄어요. 기기를 다시 연결해 주세요.",stale:"파워 신호가 멈췄어요. 페달을 돌리거나 다시 연결해 주세요.",cancel:"기기 선택을 취소했습니다.",permission:"Chrome과 운영체제의 블루투스 권한을 확인해 주세요.",profile:"이 기기에서 사이클링 파워 또는 FTMS 알림을 찾지 못했습니다.",connection:"연결하지 못했습니다. 다른 앱에서 트레이너 연결을 끊고 다시 시도해 주세요.",timeout:"연결 시간이 초과됐어요. 기기를 깨운 뒤 다시 시도해 주세요.",pairing:"KICKR를 깨우고 목록에서 선택하세요. 기본값은 측정 전용입니다. 노면 저항은 FTMS 시뮬레이션을 지원하는 기기에서 켤 수 있습니다.",slope:"노면 저항",strength:"경사 반영",readOnly:"측정 전용",noSim:"이 연결에서는 저항 제어를 사용할 수 없어요.",safety:"처음에는 낮은 강도로 시작하세요. CLIMB 등 경사 장치가 움직일 수 있습니다. 주행 중 R을 누르면 저항 제어를 끕니다.",limits:"전송 경사 −1.5% ~ +3.0% · 일시정지 시 평지와 FTMS 초기화를 요청합니다. 기기 운동 타이머가 초기화될 수 있습니다.",released:"저항 제어를 껐습니다.",returning:"기기 제어를 종료하는 중",ftStart:"기기 제어 요청 중",simFail:"저항 제어 응답이 없어 측정 모드로 전환했습니다. 장비 상태를 확인하세요.",unconfirmed:"저항 초기화를 확인하지 못했습니다. 트레이너에서 직접 상태를 확인하고 다시 연결하세요.",offNow:"저항 끄기",modes:["끝없는 여정","햇살 해안","청록빛 파도","구름 항로","하늘 정원","그랑 생베르나르","한겨울의 알프스","산악 프리라이드","글레이셔 파크","베르비에 파우더","그랜드 투어","뉴욕","서울","도쿄","자이언 캐니언","요세미티 밸리"],info:["네 개의 풍경이 한 길로 이어집니다.","바닷가 마을을 지나는 해안 도로","파도에 올라타는 수상 자전거","구름 사이를 가르는 글라이더","하늘 위 들꽃이 핀 산길","스위스 고갯길 15.9km · 고도차 1,026m","같은 다운힐 코스를 설경으로 즐겨요","점프대와 뱅크가 이어지는 7.2km 급경사","깊은 계곡과 하얀 스노파크 위를 날아보세요","안개 낀 침엽수림 · 세 갈래의 설원 9.84km","바다부터 알프스까지 · 약 88km마다 새 여정","브루클린에서 맨해튼까지 · 5.98km","잠수교에서 여의도 전망까지 · 8.68km","스미다강을 따라가는 가상 코스 · 4.44km","버진강을 따라 펼쳐진 붉은 절벽 · 9.89km","머세드강을 따라 도는 순환 코스 · 20.34km"],tour:"일곱 구간, 약 88km · 해안에서 알프스까지 끝없이",tourHelp:"N으로 다음 풍경을 미리 만나세요. 바다와 산을 넘는 동안 주행 기록은 계속 이어집니다.",changeCourse:"기록 유지하고 코스 변경",mixed:"이어 달린 코스",coastKey:"페달 멈추기 / 다시 밟기",sceneTap:"풍경을 누르면 계기판을 숨기거나 다시 표시합니다.",powerTap:"체험 중에는 W 표시를 눌러 페달을 멈추거나 다시 밟을 수 있습니다.",credits:"자료 및 라이선스",powder:"베르비에 · 깊은 눈을 가르며 전나무 숲에서 마을까지",snowLegs:["눈구름 고개","바람 골짜기","전나무 숲","베르비에 마을"],snowHelp:"Space 브레이크  ·  V 날씨 전환  ·  N 구간 이동  ·  H 계기판",lightMode:"하늘과 빛 바꾸기",skyOptions:["길을 따라 변하는 하늘","황금빛 노을","해무와 구름","맑은 하늘"],skyChange:"설산 날씨 바꾸기",blizzard:"눈 내리는 숲",bluebird:"맑은 설원",xtLegs:["바람 절벽","전나무 숲길","글레이셔 파크","푸른 협곡"],xt:"스위스 산맥을 배경으로 달리는 점프와 급강하 코스",pass:"그랑 생베르나르 · 스위스의 고갯마루에서 계곡까지",ski:"알프스 설원 · 눈 쌓인 고갯길을 따라 15.9km",weather:"여름과 겨울 전환",brake:"브레이크",ease:"자동 감속",slip:"드래프팅",legs:["고갯마루","헤어핀 계곡","눈사태 방호 갤러리","전나무 숲"],drop:"내려온 높이",fastest:"최고 속도",alt:"해발 고도",gradient:"경사",descent:"페달로 출발하면 내리막에서 관성으로 달리고 커브 앞에서 자동 감속합니다.",advice:"Space 브레이크  ·  V 계절 전환  ·  N 구간 이동  ·  H 계기판",geo:"코스를 불러오는 중",atlasHelp:"공개 지리 자료에서 출발해 만든 가상 코스입니다. 스미다강에는 보행자 전용 구간이 포함됩니다. 실제 길 안내에는 사용할 수 없습니다.",atlasKeys:"Space 브레이크  ·  V 빛과 안개  ·  N 다음 구간  ·  H 계기판",atlasRide:"Space를 누르고 있으면 감속합니다. V로 빛과 안개를 바꾸고 N으로 다음 구간을 미리 보세요. 도시의 높이는 강 수면을 기준으로 표시합니다.",shortPreview:"24초 미리보기",newRides:"새 코스 5곳 둘러보기",regions:"도시와 국립공원",originals:"바다에서 알프스까지",waterLevel:"강 수면 기준 높이",atlasLight:["지역별 하늘","황금빛 노을","안개","맑은 하늘"],descendHelp:"산악 코스에서 Space를 누르고 있으면 감속합니다. V로 여름과 겨울을 바꿀 수 있어요.",keys:["체험 파워 조절","좌우 조향","도약","시점 전환","다음 풍경","계기판 숨기기","일시정지"],tips:"페달을 밟으면 앞으로 나아갑니다. 파워를 높이면 가속하고, 에너지가 차면 파도와 산길에서 자동으로 도약합니다.",reminder:"체험 모드에서는 ↑ ↓ 키로 파워를 조절하세요.",auto:"자동 조향 중에도 좌우로 움직일 수 있어요. 설정에서 고리 수집을 켤 수 있습니다.",simulation:"체험",lost:"신호 대기",stats:"여정 기록",save:"CSV 저장",avg:"평균 출력",peak:"최대 출력",elapsed:"주행 시간",distance:"주행 거리",count:"통과한 고리",best:"최고 연속",boosts:"자동 가속",effort:"페달 에너지",surge:"가속",back:"돌아가기",skip:"이동",demo:"시뮬레이터",demoDetail:"장비 없이 자동으로 출발합니다.",resume:"다시 달리기",note:"키커와 파워미터를 연결하려면 Chrome을 사용하세요.",course:"코스",start:"바로 달리기",zero:"페달을 돌려 출발하세요",hint:"시점",more:"더 보기",failed:"장면을 불러오지 못했습니다. WebGL 2 지원과 네트워크 연결을 확인한 뒤 다시 시도하세요.",reload:"다시 불러오기",ride:"라이딩",rest:"일시정지",controller:"트레이너",noChange:"기록의 정확성을 위해 한 세션에서는 입력 종류를 유지합니다.",rideAgain:"새 라이딩",soundOn:"소리 켜기",soundOff:"소리 끄기"},yr={preparing:"Preparing the coast and sky",notes:"Production notes",readCode:"Source code",switchLanguage:"Switch to Korean",pin:"Save spot",replace:"Replace spot",restore:"Saved spot",forget:"Remove saved location",noStorage:"Local storage is unavailable.",pinInfo:"Keep one starting point in this browser. Export the workout separately as CSV when you finish.",stored:"Start saved. Find it in Select a route on the home screen.",preview:"2 min preview",prevCut:"Previous scene",previewResume:"Continue preview",fromHere:"Set start point",customStart:"Chosen start",clearStart:"Restore default start",go:"Start ride",test:"Try without a trainer",pair:"Connect trainer",source:"Input",name:"An endless cycling adventure",intro:"Ride the coast, carve the surf and soar through the clouds.",play:"Resume",end:"Finish ride",home:"Home",connect:"Connect",again:"Reconnect",scan:"Choose another device",unpair:"Disconnect",device:"KICKR · Bluetooth power meter",settings:"Ride settings",paused:"Paused",help:"How to ride",select:"Select a route",full:"Fullscreen",sound:"Sound",mute:"Mute",close:"Close",next:"Next landscape",pause:"Pause",view:"Change camera",relight:"Neural lighting & detail (High and Native)",quality:"Quality",ql:["Eco","Standard","High","Native","Auto"],screen:"Reduce visual effects",assist:"Auto steer",friend:"Pace partner",rings:"Light gates",camera:"Camera",views:["Chase","Handlebar","Cinematic"],lang:"Language",ref:"Reference power",refHint:"Sets the effort for acceleration and jumps",ready:"Ready",waiting:"Pedal to check the signal",scanning:"Choose a Bluetooth device",connecting:"Checking sensors",unsupported:"Web Bluetooth is unavailable here. Try Chrome on macOS or Windows over HTTPS or localhost.",disconnected:"Bluetooth disconnected. Your ride has paused. Reconnect to continue.",stale:"No new power readings. Try pedalling or reconnecting.",cancel:"Device selection cancelled.",permission:"Check your OS and Chrome Bluetooth permissions.",profile:"No Cycling Power or FTMS notifications on this device.",connection:"Connection failed. Disconnect other training apps and try again.",timeout:"Connection timed out. Wake the trainer and try again.",pairing:"Wake your KICKR and choose it from the list. The default is read-only. Trainers with FTMS bike simulation can also follow the terrain.",slope:"Terrain resistance",strength:"Grade scale",readOnly:"Read only",noSim:"Simulation control is unavailable on this connection.",safety:"Start low. Accessories such as CLIMB may move. Press R during a ride to turn resistance control off.",limits:"Sent grades stay between −1.5% and +3.0%. Pausing requests flat terrain and an FTMS reset, which may clear the trainer timer.",released:"Terrain control off",returning:"Releasing control",ftStart:"Requesting control",simFail:"Control unavailable. Switched to readings only. Check the trainer.",unconfirmed:"Trainer reset was not confirmed. Check your equipment and reconnect.",offNow:"Disable resistance",modes:["Endless voyage","Sunlit coast","Glass breaker","Sea of clouds","Hanging gardens","Grand St Bernard","Alpine winter","Mountain freeride","Glacier park","Verbier powder","Grand tour","New York","Seoul","Tokyo","Zion Canyon","Yosemite Valley"],info:["Four landscapes, one continuous journey.","Follow the sun through coastal villages.","Ride the curling wall of a wave.","Glide between scattered clouds.","Ride the alpine crest above the sea.","Swiss descent · 15.9 km · 1,026 m drop","The same winding pass under fresh snow.","7.2 km of banks, drops and jumps.","Ride fresh snow through the glacier park.","Three descents through snowy forests · 9.84 km","Ocean to Alps · a new journey every ~88 km","Brooklyn to Manhattan · 5.98 km","Jamsu Bridge to Yeouido views · 8.68 km","A virtual Sumida riverside ride · 4.44 km","Red cliffs along the Virgin River · 9.89 km","Follow the Merced · 20.34 km loop"],tour:"Seven legs · about 88 km from the sea to the Alps and back",tourHelp:"Press N for the next landscape. Your ride log continues through each region.",changeCourse:"Switch course and keep log",mixed:"Mixed ride",coastKey:"Coast / restore demo power",sceneTap:"Tap the scenery to hide or restore the gauges.",powerTap:"In the demo, tap the watt reading to coast or restore power.",credits:"Data and licences",powder:"Verbier · From the snow-covered firs to the village below",snowLegs:["White saddle","Wind bowl","Fir forest","Verbier village"],snowHelp:"Space Brake  ·  V Weather  ·  N Section  ·  H Gauges",skyChange:"Change snow conditions",blizzard:"Snowfall",bluebird:"Clear skies",xtLegs:["Windwall","Fir Run","Glacier park","Blue Ravine"],xt:"Drop into a mountain run of jumps, berms and steep turns",pass:"Grand St Bernard · from the Swiss pass to the valley",ski:"15.9 kilometres of alpine winter",lightMode:"Light and sky",skyOptions:["Sky follows the route","Golden hour","Ocean mist","Clear sky"],weather:"Switch season",brake:"Brake",ease:"Auto brake",slip:"Drafting",legs:["Summit","Switchbacks","Avalanche gallery","Fir valley"],drop:"Descent",fastest:"Top speed",alt:"Altitude",gradient:"Grade",descent:"Pedal to start. Coast downhill with automatic braking before turns.",advice:"Space Brake  ·  V Season  ·  N Section  ·  H Gauges",geo:"Loading the course",atlasHelp:"These are virtual rides inspired by open geographic data. The Sumida terrace includes pedestrian-only paths. The game is not a navigation map.",atlasKeys:"Space Brake  ·  V Light & mist  ·  N Next section  ·  H Gauges",atlasRide:"Hold Space to brake. Use V to change the light or add mist and N to jump to the next section. City heights are relative to the river.",shortPreview:"24 sec preview",newRides:"Explore 5 new routes",regions:"Cities and national parks",originals:"From ocean to Alps",waterLevel:"Height above river",atlasLight:["Local light","Golden hour","Mist","Clear sky"],descendHelp:"On the Alpine descent, hold Space to brake. V changes the season mid-ride.",keys:["Adjust demo power","Steer","Jump","Change camera","Next landscape","Hide gauges","Pause"],tips:"Pedal to go. Add power to charge a burst and launch on the waves or trails.",reminder:"Adjust demo power with ↑ ↓.",auto:"Steer manually at any time. Switch on gate collection in settings.",simulation:"Demo",lost:"Waiting for signal",stats:"Ride log",save:"Save CSV",avg:"Avg power",peak:"Peak power",elapsed:"Ride time",distance:"Distance",count:"Gates",best:"Best chain",boosts:"Surges",effort:"Energy",surge:"Surge",back:"Back",skip:"Skip",demo:"Simulator",demoDetail:"Pedal-free mode starts automatically.",resume:"Resume",note:"Use Chrome to pair a KICKR or power meter.",course:"Route",start:"Ride now",zero:"Pedal to start",hint:"View",more:"More",failed:"The world could not load. Check WebGL 2 support and your connection, then try again.",reload:"Reload",ride:"Ride",rest:"Pause",controller:"Trainer",noChange:"Input type stays fixed during a session for consistent records.",rideAgain:"New ride",soundOn:"Enable audio",soundOff:"Disable audio"},Ae=(s,e,t="",o="round",a="")=>`<button type="button" class="${o}" data-action="${s}" title="${e}" aria-label="${e}">${t?$s(t):""}${a}</button>`;function Qu(s,e){const t=Un.map((n,i)=>11+i),o=[10,0,1,2,3,4,5,6,7,8,9],a=n=>`<button class="route-pick ${n===e?"selected":""}" data-action="route${n}" aria-pressed="${n===e}">
    <img alt="" src="${vt("cards/"+n+".webp")}" draggable="false">
    <span class="tile-id">${n===e?"✓ ":""}${n===10?"∞":String(n+1).padStart(2,"0")}</span>
    <span class="tile-text"><b>${s.modes[n]}</b><small>${s.info[n]}</small></span>
  </button>`;return`<h3 class="catalog-title">${s.regions}</h3>
    <div class="route-grid regions">${t.map(a).join("")}</div>
    <div class="map-note">${s.atlasHelp} <a href="${vt("credits.html")}${s===at?"#atlas-ko":"#atlas"}" rel="noopener" target="_blank">${s.credits} ↗</a></div>
    <h3 class="catalog-title">${s.originals}</h3>
    <div class="route-grid classics">${o.map(a).join("")}</div>
    <div class="map-note">© swisstopo · © OpenStreetMap contributors via Overture · NYC Open Data · PLATEAU · USGS · USDA · NPS · UGRC</div>`}const Ou=(s,e,t,o,a="")=>`
  <section id="home">
    <button class="locale round" data-action="language" title="${s.switchLanguage}" aria-label="${s.switchLanguage}" lang="${s===at?"en":"ko"}">${s===at?"English":"한국어"}</button>
    <nav>${Ae("preview",e>=11?s.shortPreview:s.preview,"play","preview-open round",e>=11?s.shortPreview:s.preview)}${o}</nav>
    <div class="lead">
      <div class="kicker">${Iu}<span>INFINITE CYCLING</span></div>
      <h1>PELAGIC</h1>
      ${a?'<button class="place" data-action="clearStart" title="'+s.clearStart+'">'+s.customStart+" · "+a+$s("close")+"</button>":"<p>"+(e>=11?s.info[e]:e===10?s.tour:e===9?s.powder:e===5?s.pass:e===6?s.ski:e>=7?s.xt:s.intro)+"</p>"}
      <div class="actions">
        ${Ae("go",t?s.go:s.test,"play","primary",t?s.go:s.test)}
        ${Ae("device",t?s.source:s.pair,"connect","ghost",t?"KICKR / BLE":s.pair)}
      </div>
      ${e>=11||a?"":`<button data-action="routes" class="explore">${s.newRides}${$s("right")}</button>`}
    </div>
    <div class="routes">
      ${Ae("prev",s.select,"prev","tiny")}
      <button class="course" data-action="routes" aria-label="${s.select}">
        <span class="season">${$s(["journey","coast","surf","sky","trail","alps","snow","trail","snow","snow","journey","journey","journey","journey","alps","alps"][e])}</span>
        <span><small>${s.select} &nbsp; ${String(e+1).padStart(2,"0")} / ${String(s.modes.length).padStart(2,"0")}</small><b>${s.modes[e]}</b></span>
      </button>
      ${Ae("next",s.select,"next","tiny")}
    </div>
    <div class="dots">${Array.from({length:s.modes.length},(n,i)=>`<i class="${i===e?"current":""}"></i>`).join("")}</div>
    ${e>=11?'<a class="credit" target="_blank" rel="noopener" href="'+vt("credits.html")+(s===at?"#atlas-ko":"#atlas")+'">'+Ao[Un[e-11]].credit+"</a>":e>=5?'<div class="credit">Derived from © swisstopo</div>':""}
    <button data-action="help" class="how">${$s("help")}${s.help}</button>
  </section>`,Gu=(s,e,t,o=!1,a=null)=>`
  <section id="hud">
    <div class="gauges">
      ${e?"":'<button class="coast" title="'+s.coastKey+' (0)" aria-label="'+s.coastKey+'" data-action="coast"></button>'}
      <div class="power"><strong id="watts">0</strong><b>W</b></div>
      <div class="meter"><i id="effort"></i></div>
      <div class="below"><span><b id="rpm">—</b> RPM</span><span><b id="speed">0.0</b> KM/H</span></div>
    </div>
    <div class="stage">
      <div class="course-label"><i></i><b id="leg"></b><i></i></div>
      <div class="values"><span><b id="km">0.00</b> KM</span><em></em><b id="watch">00:00</b></div>
    </div>
    <nav>${t}</nav>
    <div class="bottom-left">
      <div class="combo"><b id="combo"></b><span id="score">0</span> PTS</div>
      <button data-action="release" id="release" hidden></button>
      <div class="signal"><i></i><span id="source"></span></div>
    </div>
    ${o?'<div class="gradient"><span id="grade"></span><b id="alt"></b> m<div id="profile"></div><i id="status"></i></div>':""}
    ${a?`<a class="in-ride-credit" href="${vt("credits.html")}${s===at?"#atlas-ko":"#atlas"}" target="_blank" rel="noopener">${Ao[a].credit}</a>`:""}
    <div class="boost"><i id="charge"></i></div>
    <div id="moment"></div>
    <div class="phone">
      ${Ae("left",s.keys[1],"prev","round hold")}${Ae("right",s.keys[1],"next","round hold")}
    </div>
    <div id="hints"></div>
    <div class="pad">
      ${e?"":Ae("down",s.keys[0],"minus","tiny hold")+Ae("up",s.keys[0],"plus","tiny hold")}
      ${o?Ae("brake",s.brake,"brake","round hold"):Ae("jump",s.keys[2],"jump","round")}
    </div>
  </section>`,Wu=(s,e,t)=>`<div class="veil"><section class="panel" role="dialog" aria-modal="true" aria-label="${s}">
  <div class="title"><h2>${s}</h2>${Ae("close",e.close,"close","tiny")}</div>${t}</section></div>`,ec=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");class Yu{constructor({g:e,aud:t,t:o,ui:a,course:n,done:i,budget:r,auto:f,atlas:l=null}){Object.assign(this,{g:e,aud:t,t:o,ui:a,course:n,done:i,budget:r,auto:f}),this.atlas=l;const c=l?da[l]:{shots:bc,titles:yc};this.shots=c.shots,this.names=c.titles.map(h=>h[+(o!==at)]),this.duration=this.shots.reduce((h,u)=>h+u.seconds,0),this.paused=!1,this.hidden=!1,this.select(0)}select(e){this.index=(e+this.shots.length)%this.shots.length;const{g:t,course:o,index:a}=this,n=this.clip=this.shots[a];this.elapsed=this.shots.slice(0,a).reduce((r,f)=>r+f.seconds,0),this.ride=new za({mode:n.route,route:o(n.route),start:n.s}),C0(this.ride,t,n),t.render(this.ride,0);const i=this.shots[a+1];this.atlas||!i||["bernard","winter","powder"].includes(i.route)?t.preload?.(null):t.preload?.(o(i.route)??new Ls(i.route),i.s),this.drawControls(),this.budget.restart()}drawControls(){const{ui:e,t,aud:o,index:a,paused:n}=this,i=this.names,r=Ae("cutPrev",t.prevCut,"prev")+Ae("cutPause",n?t.previewResume:t.pause,n?"play":"pause")+Ae("cutNext",t.next,"next"),f=this.shots.map((l,c)=>`<button type="button" data-action="cut-${c}" title="${i[c]}" aria-label="${c+1}. ${i[c]}" class="${c===a?"active":c<a?"past":""}" aria-current="${c===a?"step":"false"}" style="--portion:${l.seconds}"><i></i></button>`);e.innerHTML=`<section id="preview" class="${this.hidden?"invisible":""}">
      <nav>${Ae("cutSound",o.active?t.soundOff:t.soundOn,o.active?"sound":"mute")+Ae("fullscreen",t.full,"full")+Ae("cutClose",t.close,"close")}</nav>
      <footer>
        <div class="cut-info"><small>${this.atlas?t.shortPreview:t.preview} · ${String(a+1).padStart(2,0)} / ${this.shots.length}</small><b>${i[a]}</b></div>
        <div class="cut-controls">${r}</div>
        <div class="cut-pick"><time></time>${Ae("cutPick",t.fromHere,"right","primary",t.fromHere)}</div>
        <div class="cuts">${f.join("")}</div>
      </footer>
      <span class="cut-credit">${this.atlas?Ao[this.atlas].credit:"Derived from © swisstopo"}</span>
    </section>`,this.bar=e.querySelector(".cuts .active i"),this.display=e.querySelector("time"),this.lastSecond=-1,this.progress()}progress(){const{ride:e,clip:t}=this;this.bar.style.transform="scaleX("+Math.min(1,e.time/t.seconds)+")";const o=Math.floor(this.elapsed+e.time);o!==this.lastSecond&&(this.lastSecond=o,this.display.textContent=ec(o)+" / "+ec(this.duration))}hide(){this.hidden=!this.hidden,this.ui.firstElementChild.classList.toggle("invisible",this.hidden)}pause(e){this.paused=e,this.hidden=!1,e?this.aud.stop():this.aud.unlock(),this.drawControls()}action(e){if(e==="cutClose")return this.done(null);if(e==="cutPick"){const t=Dl(this.ride,this.g.pov,this.g.clock);return t.index=this.index,this.done(t)}this.hidden=!1,e==="cutPrev"&&this.select(this.index-1),e==="cutNext"&&this.select(this.index+1),e==="cutPause"&&this.pause(!this.paused),e==="cutSound"&&(this.aud.active=!this.aud.active,this.aud.active&&!this.paused&&this.aud.unlock(),this.drawControls()),e==="cutCamera"&&(this.g.pov=(this.g.pov+1)%3,this.g.render(this.ride,0),this.drawControls()),/^cut-\d+$/.test(e)&&this.select(Number(e.slice(4)))}key(e){if(e.repeat||(e.code==="Space"||e.code==="Enter")&&(e.target.tagName==="BUTTON"||e.target.closest?.("a,button,input,select,textarea")))return;if(e.code==="KeyH"){this.hide();return}const t={Escape:"cutClose",ArrowLeft:"cutPrev",ArrowRight:"cutNext",KeyN:"cutNext",Space:"cutPause",KeyP:"cutPause",Enter:"cutPick",KeyM:"cutSound",KeyC:"cutCamera"}[e.code];t&&(e.preventDefault(),this.action(t))}tick(e){if(this.paused)return;const{ride:t,clip:o,g:a,aud:n}=this;if(t.time>=o.seconds-1e-6){if(this.index===this.shots.length-1){this.done(null);return}this.select(this.index+1);return}e=Math.min(e,.1,o.seconds-t.time);const i=Cl(t,e,{watts:o.watts});for(const[r]of t.events)n.accent(r);t.events.length=0,n.update(t,a.clock+e),a.render(i,e),this.progress(),a.staging?.step(e),this.auto&&this.budget.sample(e)&&(a.level=this.budget.level,a.resize())}}function hi({pass:s,powder:e},t=0){const o=new Ls("voyage"),a=new cr,n=t*zo,i=2*t*a.length,r=e.arcs[2].start;return[{route:o,start:n,end:n+24600,views:[10980,17340]},{route:e,start:r,end:e.length,storm:!0},{route:s,start:0,end:s.length,snow:!!(t%2)},{route:a,start:i,end:i+a.length,snow:!1},{route:a,start:i+a.length,end:i+2*a.length,snow:!0},{route:e,start:0,end:r,storm:!1},{route:o,start:n+24600,end:n+zo,views:[7788]}]}class qu extends za{constructor(e,t={}){const o=hi(e);super({...t,mode:"tour",route:o[0].route,start:o[0].start}),this.worlds=e,this.legs=o,this.lap=0,this.leg=0,this.tour=!0,this.reveal=0,this.fade=0}get current(){return this.legs[this.leg]}locate(e,t,o){if(!Number.isInteger(e)||e<0||e>25e3||!Number.isInteger(t)||!Number.isFinite(o))return!1;const a=hi(this.worlds,e);return!a[t]||o<a[t].start||o>=a[t].end?!1:(this.legs=a,this.lap=e,this.leg=t,this.enter(o),!0)}enter(e){const{route:t,snow:o,storm:a}=this.current;o!==void 0&&(t.snow=o),a!==void 0&&(t.storm=a),this.route=t,this.alpine=!!t.alpine,this.extreme=!!t.extreme,this.powder=!!t.powder,this.mountain=this.alpine||this.extreme,this.energy=0,this.combo=0,this.braking=!1,this.draft=!1,this.seek(e)}changeLeg(e=!1){++this.leg===this.legs.length&&(this.legs=hi(this.worlds,++this.lap),this.leg=0),delete this.startView,this.enter(this.current.start),this.reveal=this.fade=e?.34:1,this.events.push(["world",this.leg])}skip(){const e=this.current.views?.find(t=>this.s<this.current.start+t-1);e!==void 0?(this.seek(this.current.start+e),this.combo=0,this.events.push(["chapter",this.r.ch])):this.changeLeg(!0)}tick(e,t){if(super.tick(e,t),this.s>=this.current.end){this.changeLeg();return}this.reveal=Math.max(0,this.reveal-t*1.365);const o=(this.current.end-this.s)*this.r.metric/Math.max(1.4,this.speed),a=(1-D(.18,.86,o))*D(.08,2.31,this.speed);this.fade=V(Math.max(a,this.reveal))}}const Hu=10956,Ju=10969,_u=10970,tc=0,oc=1,Zu=7,Ku=17,Xu=128,hs="characteristicvaluechanged",ko={down:-1.5,up:3,rate:.34,interval:1e3},fa=(s,e,t,o)=>Number.isFinite(s)?V(s,e,t):o;function $u(s){return!!(s?.byteLength>=8&&s.getUint32(4,!0)&8192)}function di(s=0,e=40,t=32){const o=new ArrayBuffer(7),a=new DataView(o);return a.setUint8(0,Ku),a.setInt16(1,0,!0),a.setInt16(3,Math.round(fa(s,ko.down,ko.up,0)*100),!0),a.setUint8(5,Math.round(fa(e,40,84,40))),a.setUint8(6,Math.round(fa(t,23,36,32))),new Uint8Array(o)}function ep(s,e){const{r:t,route:o}=s;let a=t.grade??100*Math.tan(t.pitch);a=fa(a,-14,10,0);const n=fa(e,0,1,0),i=a*n*(a<0?.43:1),r=i<0?ko.down*Math.tanh(i/ko.down):ko.up*Math.tanh(i/ko.up),f=o.snow&&!t.gallery?42:32*t.trail+16*t.surf,l=40+Math.round(f*Math.sqrt(n)),c=s.draft?24:t.air>.5?28:32;return{grade:r,crr:l,cw:c}}async function tp(s,e){try{const t=await s.getCharacteristic(Hu);if(!$u(await t.readValue()))return null;const o=await s.getCharacteristic(Ju);if(!o.properties.indicate||!o.properties.write||!o.writeValueWithResponse)return null;let a;try{a=await s.getCharacteristic(_u)}catch{}return new op(o,{...e,status:a})}catch{return null}}const ui=()=>({grade:0,crr:40,cw:32});class op{constructor(e,{status:t,clock:o=()=>performance.now(),valid:a=()=>!1,change:n=()=>{},deadline:i=1600}={}){this.point=e,this.status=t,this.valid=a,this.clock=o,this.change=n,this.deadline=i,this.state="off",this.enabled=!1,this.strength=.3,this.rearm=0,this.owned=!1,this.subscribed=!1,this.closed=!1,this.sent=ui(),this.last=this.clock(),this.watch=null,this.onReply=r=>{const f=r.target.value,l=this.pending;if(!l||f.byteLength<3||f.getUint8(0)!==Xu||f.getUint8(1)!==l.op)return;const c=f.getUint8(2);c===5&&(this.revoked=!0,this.owned=!1,this.enabled=!1),c===1?l.accept():l.reject(Error("FTMS status "+c))},this.onStatus=r=>{const f=r.target.value;if(!f.byteLength||this.closed)return;const l=f.getUint8(0);[1,2,3,255].includes(l)&&(!this.engaged&&(l===1||!this.busy&&!this.enabled)||(this.revoked=!0,this.owned=!1,this.enabled=!1,this.pending?.op!==oc&&this.pending?.reject(Error("Trainer stopped")),this.engaged?this.stop("rejected"):(this.rearm++,this.change())))}}get engaged(){return this.state==="live"||this.state==="starting"}get busy(){return this.engaged||this.state==="stopping"}set(e,t=""){this.state=e,this.reason=t,this.change()}async subscribe(){if(this.subscribed)return;const e=this.point;e.addEventListener(hs,this.onReply);try{if(await e.startNotifications(),this.closed)return;this.status?.properties.notify&&(this.status.addEventListener(hs,this.onStatus),await this.status.startNotifications()),this.subscribed=!0}catch(t){throw e.removeEventListener(hs,this.onReply),this.status?.removeEventListener(hs,this.onStatus),t}}send(e){if(this.closed||this.pending)return Promise.reject(Error("FTMS point unavailable"));const t=Uint8Array.from(e);return new Promise((o,a)=>{let n=!1,i=!1,r=!1;const f=c=>{r||(r=!0,clearTimeout(l),this.pending=null,c?a(c):o())},l=setTimeout(()=>{t[0]===tc&&(this.claimUnconfirmed=!0),f(Error("FTMS timeout"))},this.deadline);this.pending={op:t[0],reject:f,accept:()=>{i=!0,n&&f()}};try{this.point.writeValueWithResponse(t).then(()=>{n=!0,i&&f()},f)}catch(c){f(c)}})}async acquire(){let e;try{await Promise.race([this.subscribe(),new Promise((t,o)=>{e=setTimeout(()=>o(Error("FTMS subscription timeout")),2*this.deadline)})])}finally{clearTimeout(e)}if(!this.engaged||!this.valid())throw Error("Not ready");await this.send([tc]),!(this.closed||this.revoked)&&(this.owned=!0,!(!this.engaged||!this.valid())&&(await this.send([Zu]),!(!this.engaged||!this.valid())&&(await this.send(di()),this.sent=ui(),this.last=this.clock())))}start(){if(this.closed||!this.enabled||this.reason==="release"||!this.valid())return Promise.resolve(!1);if(this.state==="stopping"){const e=++this.rearm;return this.releasing.then(()=>this.enabled&&this.rearm===e&&this.start())}return this.engaged?this.work:(this.revoked=!1,this.claimUnconfirmed=!1,this.set("starting"),clearInterval(this.watch),this.watch=setInterval(()=>{this.engaged&&(!this.valid()||this.clock()-this.heartbeat>3e3)&&this.stop("stale")},400),this.heartbeat=this.clock(),this.work=this.acquire().then(()=>this.engaged?this.valid()?(this.set("live"),!0):(this.stop("stale"),!1):!1).catch(()=>(this.engaged&&this.stop("rejected"),!1)),this.work)}update(e){if(!this.engaged)return;const t=this.clock();if(this.heartbeat=t,!this.valid()){this.stop("stale");return}if(this.state!=="live"||this.pending||t-this.last<ko.interval)return;const o=ep(e,this.strength),a=(i,r)=>this.sent[i]+V(o[i]-this.sent[i],-r,r),n={grade:Math.round(a("grade",ko.rate)*100)/100,crr:Math.round(a("crr",7)),cw:Math.round(a("cw",4))};Math.abs(n.grade-this.sent.grade)<.04&&n.crr===this.sent.crr&&n.cw===this.sent.cw||(this.last=t,this.work=this.send(di(n.grade,n.crr,n.cw)).then(()=>{this.sent=n}).catch(()=>{this.engaged&&this.stop("rejected")}))}disable(){return this.enabled=!1,this.stop()}stop(e=""){if(this.rearm++,e&&(this.enabled=!1),this.state==="stopping")return this.releasing;if(!this.engaged)return Promise.resolve();clearInterval(this.watch),this.state="stopping";const t=async()=>{const o=!e||!this.revoked;await this.work;let a=e,n=!1;if(this.owned&&!this.closed){try{await this.send(di())}catch{}if(this.owned&&!this.closed)try{await this.send([oc]),n=!0}catch{a="release"}}(this.claimUnconfirmed||o&&this.revoked&&!n)&&(a="release"),this.owned=!1,this.sent=ui(),a&&(this.enabled=!1),this.closed||this.set(a?"failed":"off",a)};return this.releasing=t(),this.change(),this.releasing}close(){this.closed=!0,this.enabled=!1,clearInterval(this.watch),this.point.removeEventListener(hs,this.onReply),this.status?.removeEventListener(hs,this.onStatus),this.pending?.reject(Error("Disconnected")),this.owned=!1,this.state="off"}}const _i=6168,sp=10851,Tn=6182,ap=10962,np=[[_i,sp,"CPS"],[Tn,ap,"FTMS"]],ip={filters:[{services:[_i]},{services:[Tn]},{namePrefix:"KICKR"},{namePrefix:"Wahoo"}],optionalServices:[_i,Tn]};function sc(s,e,t){return s&&t-s.at<1800?s:!s||e?.at>s.at?e:s}function Tl(s){return s<0?0:s<=4e3?s:null}function Al(s){return s instanceof DataView?s:ArrayBuffer.isView(s)?new DataView(s.buffer,s.byteOffset,s.byteLength):new DataView(s)}function rp(s){const e=Al(s);if(e.byteLength<2)return null;const t=e.getUint16(0,!0);let o=2;t&1||(o+=2),t&2&&(o+=2);let a=null,n=null;if(t&4){if(o+2>e.byteLength)return null;const i=e.getUint16(o,!0)*.5;a=i<=250?i:null,o+=2}if(t&8&&(o+=2),t&16&&(o+=3),t&32&&(o+=2),t&64){if(o+2>e.byteLength)return null;n=Tl(e.getInt16(o,!0)),o+=2}return t&128&&(o+=2),t&256&&(o+=5),t&512&&o++,t&1024&&o++,t&2048&&(o+=2),t&4096&&(o+=2),o>e.byteLength?null:{watts:n,cadence:a}}function cp(s,e,t){const o=Al(s);if(o.byteLength<4)return null;const a=o.getUint16(0,!0),n=Tl(o.getInt16(2,!0));let i=4;if(a&1&&i++,a&4&&(i+=2),a&16&&(i+=6),i>o.byteLength)return null;let r=null,f=null;if(a&32){if(i+4>o.byteLength)return null;const l=o.getUint16(i,!0),c=o.getUint16(i+2,!0);if(i+=4,r={count:l,stamp:c,at:t,cadence:null},e){const h=l-e.count&65535,u=c-e.stamp&65535;if(!h||!u)r=e,f=t-e.at<2400?e.cadence:0;else if(t-e.at<64e3){const d=h*61440/u;d<=250&&(f=r.cadence=d)}}}return a&64&&(i+=4),a&128&&(i+=4),a&256&&(i+=3),a&512&&(i+=2),a&1024&&(i+=2),a&2048&&(i+=2),i>o.byteLength?null:{watts:n,cadence:f,crank:r}}class lp{constructor(e,t=globalThis.navigator?.bluetooth,o=()=>performance.now()){this.change=e,this.bt=t,this.clock=o,this.control=null,this.releaseIssue=!1,this.version=0,this.state="idle",this.device=null,this.handlers=[],this.reset()}reset(){this.cps=null,this.ftms=null,this.cad=null,this.directCad=null,this.crank=null,this.when=this.clock(),this.received=0}set(e,t=""){this.state=e,this.reason=t,this.change?.(this)}get connected(){return this.state==="waiting"||this.state==="ready"}feed(e,t){const o=this.clock(),a=e==="CPS"?cp(t,this.crank,o):rp(t);a&&(e==="CPS"&&a.crank&&(this.crank=a.crank),a.cadence!==null&&(this[e==="CPS"?"cad":"directCad"]={value:a.cadence,at:o}),a.watts!==null&&(this[e==="CPS"?"cps":"ftms"]={at:o,value:a.watts,type:e},this.received++,this.state==="waiting"&&this.set("ready")))}read(e=this.clock()){const t=sc(this.cps,this.ftms,e),o=sc(this.directCad,this.cad,e),a=e-(t?.at??this.when),n=!!t&&this.connected&&a<2500,i=o&&e-o.at<2500?o.value:null;return{watts:n?t.value:0,cadence:n?i:null,valid:n,age:a,source:t?.type??"",lost:!this.connected||a>5200}}clear(e=!0){this.version++,(this.control?.busy||this.control?.reason==="release")&&(this.releaseIssue=!0),this.control?.close(),this.control=null;for(const[t,o]of this.handlers)t.removeEventListener("characteristicvaluechanged",o);this.handlers=[],this.device&&(this.device.removeEventListener("gattserverdisconnected",this.onDrop),e&&this.device.gatt?.connected&&this.device.gatt.disconnect()),this.reset()}async disconnect(){const e=this.version;this.control?.busy&&await this.control.disable(),this.version===e&&(this.clear(),this.device=null,this.set("idle"))}async connect(e=!1){if(!this.bt)return this.set("error","unsupported"),!1;if(this.state==="scanning"||this.state==="connecting"||this.control?.busy)return!1;this.clear();const t=this.version;let o=e?this.device:null,a,n;const i=()=>t===this.version&&this.state==="connecting",r=()=>(this.when=this.clock(),this.releaseIssue=!1,this.set(this.received?"ready":"waiting"),!0);try{if(o||(this.set("scanning"),o=await this.bt.requestDevice(ip)),t!==this.version)return!1;this.device=o,this.onDrop=()=>{t===this.version&&(this.clear(!1),this.set("lost","disconnected"))},o.addEventListener("gattserverdisconnected",this.onDrop),this.set("connecting");const f=new Promise((c,h)=>{a=setTimeout(()=>h(new Error("timeout")),16e3)}),l=async()=>{const c=await o.gatt.connect();if(t!==this.version)return(o!==this.device||!this.connected&&this.state!=="connecting")&&c.disconnect(),!1;let h;for(const[u,d,p]of np){if(!i())return!1;try{const m=await c.getPrimaryService(u);if(!i())return!1;u===Tn&&(h=m);const g=await m.getCharacteristic(d);if(!i())return!1;const x=w=>{t===this.version&&this.feed(p,w.target.value)};g.addEventListener("characteristicvaluechanged",x);const v=()=>g.removeEventListener("characteristicvaluechanged",x);n=v;try{await g.startNotifications()}catch(w){throw v(),w}finally{n=null}if(!i())return v(),!1;this.handlers.push([g,x])}catch(m){if(!c.connected)throw m}}if(!i())return!1;if(!this.handlers.length)throw new Error("profile");if(h){let u;const d=tp(h,{valid:()=>t===this.version&&this.read().valid&&!!o.gatt?.connected,clock:this.clock,change:()=>{t===this.version&&this.change?.(this)}}),p=await Promise.race([d,new Promise(m=>{u=setTimeout(()=>m(null),2500)})]).finally(()=>clearTimeout(u));if(!i())return p?.close(),!1;this.control=p}return r()};return await Promise.race([l(),f])}catch(f){return t!==this.version?!1:f.message==="timeout"&&o?.gatt?.connected&&this.handlers.length&&this.cps&&this.clock()-this.cps.at<2500?r():(this.clear(),f.name==="NotFoundError"?this.set("idle","cancel"):this.set("error",["profile","timeout"].includes(f.message)?f.message:f.name==="SecurityError"?"permission":"connection"),!1)}finally{clearTimeout(a),n?.()}}}function fp(s,e){const t=s.sampleRate,o=w=>s.createBuffer(1,Math.ceil(t*w),t),a=o(5.71),n=a.getChannelData(0);for(let w=0;w<n.length;w++)n[w]=2*e()-1;const i=o(4.67),r=i.getChannelData(0);for(let w=0;w<2570;w++){const b=Y(e()*r.length),y=t*(6e-4+.0045*e()**2),k=.14+.84*e()**3;for(let z=0;z<y*3;z++){const M=z/y;r[(b+z)%r.length]+=k*Z(1,M*9)*ms(-M)*(e()*2-1)}}const f=o(2),l=f.getChannelData(0);for(let w=0;w<236;w++){const b=Y((w+.093*e())*l.length/236),y=(.58+.41*e())*(w%3===0?1.1:.83),k=K*(1+.09*e())/t;for(let z=0;z<t*.0058;z++){const M=z/t,C=(e()*2-1)*ms(-M*1020),T=.42*S(k*z*1720)+.29*E(k*z*3130)+.16*S(k*z*4670);l[b+z]=y*(C+ms(-M*774)*T)}}const c=o(5.71),h=c.getChannelData(0),u=o(4.67),d=u.getChannelData(0);let p=0,m=0,g=0;const x=1-ms(-K*104/t),v=Y(.036*t);for(let w=0;w<n.length;w++)w%v===0&&(g=e()**2),m+=(g-m)*x*.119,p+=(n[w]-p)*x,h[w]=n[w]*.71+p*(.78+1.46*m),w<r.length&&(d[w]=.57*r[w]+.217*n[w]);return{white:a,grains:i,pawls:f,wind:c,spray:u}}function hp(s,e){const t=s.sampleRate,o=s.createBuffer(2,Y(t*.79),t);for(let a=0;a<2;a++){const n=o.getChannelData(a);for(const[r,f]of[[.018,.73],[.029,-.44],[.044,.38],[.066,.29],[.094,-.2]]){const l=a===0?.0054+.003*e():.0014*e();n[Y(t*(r+l))]=f*(a===0?.81:1)}let i=0;for(let r=Y(.024*t);r<n.length;r++)i+=.57*(e()*2-1-i),n[r]+=i*ms(-r/t*6.9)*.046*Math.sqrt(48e3/t)}return o}function ac(s,e,t){if(t&&s.createPanner){const a=s.createPanner();if(a.positionX)return a.panningModel="HRTF",a.rolloffFactor=0,a.positionZ.value=-1,a.connect(e),a}if(!s.createStereoPanner)return e;const o=s.createStereoPanner();return o.connect(e),o}function bo(s,e,t,o,a,n,i){J(s[e]-a)<i||(s[e]=a,t.setTargetAtTime(a,o,n))}class dp{constructor(e){this.ctx=e,this.random=ye(714936),this.table=fp(e,this.random);const t=this.direct=e.createGain(),o=this.solid=e.createGain(),a=this.master=e.createGain(),n=e.createBiquadFilter();t.gain.value=1.93,a.gain.value=0,n.type="highpass",n.frequency.value=34,n.Q.value=.61,o.connect(t),t.connect(n);const i=e.createWaveShaper(),r=new Float32Array(2049);for(let u=0;u<r.length;u++){const d=u/1024-1;r[u]=J(d)<.46?d:Math.sign(d)*(.46+.243*Math.tanh((J(d)-.46)/.243))}i.curve=r,n.connect(i),i.connect(a),a.connect(e.destination);const f=e.createConvolver(),l=e.createGain();f.normalize=!1,f.buffer=hp(e,this.random),l.gain.value=0,this.echo=l.gain,o.connect(f),f.connect(l),l.connect(t);const c=(u,d="white",p="bandpass",m=.62,g=!1,x=this.random)=>{const v=e.createBiquadFilter(),w=ac(e,u,g);if(v.type=p,v.Q.value=m,v.frequency.value=800,d==="pawls"&&p==="highpass"){const k=e.createBiquadFilter();k.type="highshelf",k.frequency.value=3570,k.gain.value=-5.8,v.connect(k),k.connect(w)}else v.connect(w);const b=this.table[d],y=x()*b.duration;return{buffer:b,offset:y,filter:v,frequency:v.frequency,pos:w,local:g,level:0}};this.channels={left:c(t,"wind","lowpass",-.92),right:c(t,"wind","lowpass",-.92),collar:c(t),roll:c(o,"white","bandpass",.83),tread:c(o),gravel:c(o,"grains","bandpass",.68),chain:c(o,"pawls","bandpass",.68),hub:c(o,"pawls","highpass",-.64),brake:c(o,"grains","bandpass",1.73),wall:c(o,"white","bandpass",.94),pack:c(o,"white","bandpass",.58),edge:c(o,"grains","bandpass",.56),companion:c(t,"spray","bandpass",.54),swell:c(t,"white","lowpass",-1.21),lip:c(t,"white","bandpass",.59,!0),spray:c(t,"spray","bandpass",.72),wash:c(t)};const h=ye(441972);this.fieldVoice=(u,d)=>c(t,u,"bandpass",d,!1,h),this.shots=new Set,this.reverb=0,this.on=!1}field(e,t,o,a,n,i,r=1,f=.114,l=.72){let c=this.fields?.get(e);if(!c){if(!(a>28e-5))return;c=this.fieldVoice(o,l),c.name=e,c.frequency.value=V(n,45,this.ctx.sampleRate*.43),c.pos.pan&&(c.pos.pan.value=V(i,-1,1)),this.fields??=new Map,this.fields.set(e,c)}c.live=!0,this.tune(c,t,a,n,i,r,f)}endFields(e,t=!1){if(this.fields?.size)for(const o of this.fields.values())(t||!o.live)&&this.release(o,e,t?.013:.044),o.live=!1}release(e,t,o){e.source&&(e.name&&this.fields.delete(e.name),e.gain.setTargetAtTime(0,t,o),e.source.stop(t+o*8),e.level=0,e.source=null)}set(e,t,o,a,n=0,i=1,r=.079,f=-1,l=0){this.tune(this.channels[e],t,o,a,n,i,r,f,l)}tune(e,t,o,a,n,i,r,f=-1,l=0){const c=e.pos;if(!(o>(e.source?13e-5:28e-5))){this.release(e,t,r);return}const h=e.source?r:.012;if(!e.source){const u=e.source=this.ctx.createBufferSource(),d=this.ctx.createGain();u.buffer=e.buffer,u.loop=!0,e.rate=u.playbackRate,e.rate.value=e.speed=V(i,.16,3.1),d.gain.value=0,e.gain=d.gain,u.connect(d),d.connect(e.filter),e.name&&(u.onended=()=>{u.disconnect?.(),d.disconnect?.(),e.filter.disconnect?.(),c!==this.direct&&c.disconnect?.(),u.onended=null}),u.start(t,e.offset)}if(bo(e,"level",e.gain,t,o,r,93e-6),bo(e,"hz",e.frequency,t,V(a,45,this.ctx.sampleRate*.43),h,1.5),bo(e,"speed",e.rate,t,V(i,.16,3.1),h,.0028),c.pan){const u=e.local?n/Math.hypot(n,G(1,J(f)),l):V(n,-1,1);bo(e,"x",c.pan,t,u,h,.0102)}else c.positionX&&(bo(e,"x",c.positionX,t,n,h,.091),bo(e,"z",c.positionZ,t,f,h,.091),bo(e,"y",c.positionY,t,l,h,.091))}reflect(e,t){bo(this,"reverb",this.echo,e,t,t?.073:.154,.005)}hit(e,t,o,a,n,i,r=0,f=.006){if(!this.on||o<=0||this.shots.size>=24)return;const l=this.ctx,c=l.createBufferSource(),h=l.createBiquadFilter(),u=l.createGain();c.buffer=this.table[t],h.type="bandpass",h.Q.value=.83,h.frequency.setValueAtTime(a,e),h.frequency.exponentialRampToValueAtTime(n,e+i),u.gain.setValueAtTime(0,e),u.gain.linearRampToValueAtTime(o,e+f),u.gain.exponentialRampToValueAtTime(1e-5,e+i),u.gain.setValueAtTime(0,e+i+.005);const d=ac(l,this.solid,!1);d.pan&&(d.pan.value=V(r,-1,1)),c.connect(h),h.connect(u),u.connect(d),this.shots.add(c),c.onended=()=>this.shots.delete(c),c.start(e,this.random()*(c.buffer.duration-i-.01),i+.006)}level(e,t){this.on&&this.volume===t||((!this.on||this.volume===0)&&this.master.gain.cancelScheduledValues(e),this.on=!0,this.volume=t,this.master.gain.setTargetAtTime(t,e,t===0?.024:.067),t===0&&this.master.gain.setValueAtTime(0,e+.23))}quiet(e){if(!this.on)return;this.on=!1;const t=this.master.gain;t.cancelScheduledValues(e),t.setTargetAtTime(0,e,.006),t.setValueAtTime(0,e+.067),this.echo.setTargetAtTime(0,e,.015),this.reverb=0,this.endFields(e,!0);for(const o of Object.values(this.channels))this.release(o,e,.013);for(const o of this.shots)o.stop(e+.069);this.shots.clear()}}const ln=(s,e,t,o)=>D(e-o,e,s)*(1-D(t,t+o,s));function pi(s,e,t){let o=1/0;for(const a of e)o=Z(o,J(s-a));return 1-D(t*.23,t,o)}const Rl={tokyo:[187,778,1194,1677,1929,2219,2539,3006,4194],nyc:[2702,3172],seoul:[2872,4992,5512,6412,7636]},up=[76,2324,3822],pp=[1101,1294,1464,1730,2078,2404],mp={tokyo:{count:1,pitch:19.26,truck:6.38},nyc:{count:2,pitch:18.04,truck:5.48},seoul:{count:6,pitch:18,truck:5.4}};function gp(s,e,t,o,a,n,i,r){if(!o.railMotion?.length)return;const{count:f,pitch:l,truck:c}=mp[o.mode],h=f*l*.5;let u=0,d=0,p=0,m=0,g=0;for(const w of o.railMotion){const[b,y,k,z]=w(t);if(k<0)continue;const M=b-n,C=y-i;if(J(M)>h+110||J(C)>h+110)continue;const T=E(z),A=S(z),P=M*T+C*A,R=V(P,-h,h),N=Math.hypot(M-R*T,C-R*A,k-r);if(N>108)continue;const j=(1-D(39,108,N))/Math.hypot(1,N/18),I=M-.83*R*T,O=C-.83*R*A,q=j*j/Math.hypot(I,O,k-r,3);p+=q*(I*a.dn-O*a.dx),m+=q*(I*T+O*A),d+=j*j,u=G(u,j);for(let Q=0;Q<f;Q++){const X=P+(Q-(f-1)*.5)*l,$=J(J(X)-c),se=J($-1.12);g=G(g,j*(1-D(.16,1.04,se)))}}if(!d)return;const x=.81*p/d,v=1+(o.mode==="nyc"?.052:-.052)*m/d;s.field("span",e,"white",.126*u,(126+63*u)*v,x*.68,v,.072,1.08),s.field("axles",e,"white",.023*u+.137*g,651*v,x,v,.017,1.55),s.field("steel",e,"grains",.067*u+.072*g,1773*v,x,.81*v,.033,.96)}function nc(s,e,t){const o=Y(s/10),a=2*s+(e+1)*.5,n=(a*137+s*7919+a*a*13)%2309/2309,i=S(.653*t-.1261*s-.169*e+.043*n),r=S(.891*t+.315*s+.55*e+1.33*S(.64*o)),f=S(1.074*t-.694*o-.047*(s%10)+.41*e+.132*n);return D(-.981,-.424,f+.17*i+.144*r)}function vp(s,e,t,o){const a=ln(o,1050.806,1617.806,83);if(!a)return;const n=V((o-1050.806)/3,0,189);let i=0;for(let r=-1;r<=1;r+=2){let f=0,l=0,c=0;for(let h=G(0,Y(n)-8);h<=Z(189,n+8);h++){const u=1-D(0,8,J(n-h));f+=nc(h,r,t)*u,l+=nc(h,r,t-2.04)*u,c+=u}f/=c,i+=.5*l/c,s.field(r<0?"jetL":"jetR",e,"spray",a*(.019+.072*f),1520+664*f,r*.74,1+r*.114,.097)}s.field("basin",e,"white",a*(.016+.036*i),410+166*i,.04,.94,.185)}function xp(s,e,t,o,a){const n=a==="nyc",i=a==="tokyo",r=a==="seoul"?ln(o,808,1711,46):0,f=G(r,pi(o,Rl[a],n?47:29)),l=.68+.32*te(t*.301+o*.0056,372),c=i?1:-1;s.field("city",e,"white",(.023+.039*f)*l,147+52*l,-.31*c,.83,.19,1.03);const h=n?ln(o,1040,3180,204):1-.88*r,u=i?pi(o,up,64):n?pi(o,pp,88):0,d=te(t*.82+o*.035,223),p=d*d;if(s.field("tide",e,"white",h*(.011+(.018+.023*u)*p),333+245*d,c*.51,.98,.162),s.field("piles",e,"spray",u*(.014+.089*p),783+720*d,c*.81,.84+.19*d,.075),i){const m=ln(o,2045,3266,218),g=te(t*.49+o*.027,247);s.field("blossom",e,"grains",m*(.016+.019*g),2240+460*g,-.6,.81,.19)}else r&&vp(s,e,t,o);return .282*f}const mi=new WeakMap;function wp(s){if(mi.has(s))return mi.get(s);const e=[];let t=null;for(let o=0;o<s.length;o++){const[a,n,i]=s[o],r=s[G(0,o-1)],f=s[Z(o+1,s.length-1)],l=G(0,r[2]-f[2])/(Math.hypot(f[0]-r[0],f[1]-r[1])||1);l>1.16&&t===null?t=i:l<.32&&t!==null&&(t-i>26&&e.push([a,n,i,t-i]),t=null)}return mi.set(s,e),e}function bp(s,e,t,o,a,n,i,r){const f=o.mode==="zion",l=te(n*.0041+i*.0068,357),c=te(t*.32+n*.012-i*.007,339),h=te(t*.17+i*.004,842)-.5,u=(.46+.54*l)*(.27+.73*c);s.field("needles",e,"grains",u*(f?.038:.056),1670+881*c,h*1.51,.84+.13*c,.246),s.field("grove",e,"white",.016+.021*u,237+189*l,-h,.77,.314,.92);let d=0,p=0,m=0,g=0,x=0;for(const w of o.riverMotion||[]){if(w.falls){for(const[b,y,k,z]of wp(w.points)){const M=Math.hypot(b-n,y-i,k-r,14),C=(1-D(305,1510,M))*D(20,165,z);C>g&&(x=((b-n)*a.dn-(y-i)*a.dx)/M,g=C)}continue}for(const b of w.points){const y=b[0]-n,k=b[1]-i;if(J(y)>224||J(k)>224)continue;const z=Math.hypot(y,k),M=Math.hypot(G(0,z-b[3]),b[2]-r),C=(1-D(28,188,M))/(1+.015*M),T=C*C;p+=T*(y*a.dn-k*a.dx)/G(11,z),m+=T,d=G(d,C)}}const v=m?.88*p/m:0;return s.field("rapids",e,"white",d*(f?.057:.046),386+194*d,v*.76,.91,.167),s.field("current",e,"spray",d*(.047+.042*c),1124+663*d,v,1.08,.152),s.field("plunge",e,"white",.071*g,196+113*g,x*.54,.89,.307,.91),(f?.112:.057)+.054*(1-l)}function yp(s,e,t,o,a,n){const i=a.x+a.dn*n,r=-a.z-a.dx*n,f=a.y+1.57;return Number.isFinite(i+r+f+a.p)?o.mode==="yosemite"||o.mode==="zion"?bp(s,e,t,o,a,i,r,f):Object.hasOwn(Rl,o.mode)?(gp(s,e,t,o,a,i,r,f),xp(s,e,t,a.p,o.mode)):0:0}const je=(s,e=0)=>Number.isFinite(s)?s:e;function kp(s,e,t,o,a,n,i,r,f,l){if(!n&&!i){for(const z of["swell","lip","spray","wash"])s.set(z,e,0);return}const c=Wt(o,t),h=Wt(o+12,t),u=Wt(o-10,t),d=Oo(c,a),p=c.front+c.width*S(c.span)+c.shift*(1-E(c.span))-a,m=c.tide+c.radius*(1-E(c.span))-d.y-1.51,g=(u.crash-h.crash)*4.2-1.16,x=1-D(1.7,9.5,Math.hypot(p,m,g)),v=c.curl*.27+c.fall*.38+c.crash*.35,w=c.crash*(.59+.41*x),b=V(p*.157,-.82,.82),y=.51+.48*te(t*.42+o*.019,578),k=S(o*.253-t*2.34);return s.set("swell",e,n*(.112+.178*v+.091*w)+i*.041*y,118+98*v+69*w,n*(b*.29-.12)+i*.47,.91+.127*y,.167),s.set("lip",e,n*(.039+.087*v+.093*w)*(.63+.57*x),466+638*c.curl+646*w,p,1+.071*k,.087,g,m),s.set("spray",e,n*(1-l)*(.055+.142*w+.052*f)*r,2470+987*w+411*k,b*.44+.32*S(t*2.39+o*.116),.82+.29*r,.052),s.set("wash",e,n*(.023+.041*u.crash+.033*h.crash)+i*.026*y,405+350*y+314*h.crash,n*(-.38-.25*u.crash)+i*.69,.87+.17*y,.205),{hit:w,side:b}}class zp{constructor(e=null){this.ctx=e,this.owned=!e,this.enabled=!0,this.paused=!0,this.events=new Set,this.last=-1}get active(){return this.enabled}set active(e){this.enabled=!!e,this.enabled||this.stop()}unlock(){if(this.enabled){clearTimeout(this.release);try{if(!this.ctx||this.ctx.state==="closed"){const t=globalThis.AudioContext||globalThis.webkitAudioContext;if(!t||!this.owned)return;this.ctx=new t,this.fx=null}const e=this.ctx;this.owned&&e.resume()?.catch(()=>{}),this.fx??=new dp(e),this.paused=!1}catch{const e=this.ctx;if(this.paused=!0,this.owned){this.ctx=null,this.fx=null;try{e?.close?.()?.catch(()=>{})}catch{}}}}}stop(){if(this.paused)return;this.paused=!0,this.last=-1,this.events.clear();const e=this.ctx;!e||e.state==="closed"||(this.fx.quiet(e.currentTime),this.owned&&(this.release=setTimeout(()=>{if(this.paused&&this.ctx===e&&e.state==="running")try{e.suspend()?.catch(()=>{})}catch{}},115)))}accent(e){!this.paused&&this.enabled&&["jump","land","surge","gate","world"].includes(e)&&this.events.add(e)}update(e,t=e.time,o=0){const a=this.ctx;if(!a||!this.enabled||this.paused||!this.fx||this.owned&&a.state!=="running")return;const n=this.owned?a.currentTime:G(a.currentTime,je(o)),i=n-this.last,r=this.fx,f=this.events,l=V(je(e.speed),0,44);if(l<.051){r.quiet(n),f.clear(),this.last=-1;return}if(i>=0&&i<.029&&!f.size)return;const c=e.r,h=e.route,u=je(e.s),d=je(e.lane),p=je(t,n),m=Math.floor(u/36)!==Math.floor(this.station/36),g=this.last<0||i>.41||i<0||f.has("world")||h!==this.route||c.line!==this.line||J(u-this.station)>G(2.3,i*l*1.9+1);this.last=n,this.station=u,this.route=h,this.line=c.line;const x=V(je(c.surf)),v=V(je(c.air)),w=V(1-x-v),b=je(c.gallery),y=b>1,k=b>0,z=+!!((h?.snow||c.snow)&&!k),M=+!!e.powder,C=V(je(c.trail))*(1-z),T=D(.002,.142,je(e.flying)),A=w*(1-T),P=V(l/18,0,1.59),R=P**.78,N=V(je(e.steer)/4.35,-1,1),j=V(je(e.lean)*1.92,-1,1),I=V(-j*.85+N*.24,-1,1),O=V(J(j)*.76+.26*J(N)+.31*J(je(c.bank))),q=e.braking?1:0,Q=V(je(e.rpm),0,220),X=D(3,67,je(e.watts)),$=V(G(je(e.lift),je(e.fade)));r.level(n,.79*D(0,1.22,l)*(1-.83*$));const se=.68+.43*te(p*.77+u*.028,1384)+.28*te(p*3.5+u*.067,573),H=V((te(p*.43+u*.0091,37)-.5)*1.01+I*.59,-.9,.9),ee=(y?.26:k?.43:1)*(e.draft?.83:1)*(1-.31*x),ie=.179*P*se*ee*(1+.19*v+.073*T),le=111+251*P+94*v+51*T,me=k&&!y?1-D(.19,1.44,J(oe(u+3,6)-3)):0;r.set("left",n,ie*(1-.32*H)*(1-.34*me),le*(1-.2*H),-.83,.89+.12*se,.071),r.set("right",n,ie*(1+.32*H),le*(1+.2*H),.83,1.13-.135*se,.071),r.set("collar",n,ie*(.093+.038*O+.044*v),940+1120*P,-H*.68,.88+.19*se,.084);const ge=.56+.58*te(u*.146,7)+.22*te(u*.51,167),Ve=A*(1-z)*R,Ze=w*(z?e.alpine?.51:.083:1),Ke=G(0,l-Q*.16),nt=D(.54,4.2,Ke)*(1-.93*X),Ge=Ze*nt*R,dt=Ze*X*D(2,38,Q);r.set("hub",n,Ge*.153,1090+202*P,.17,.15+.106*Ke,.049),r.set("chain",n,dt*(.067+.018*E(2*je(e.crank))),1450+Q*8,.32,Q*.0071,.069),r.set("roll",n,Ve*ge*(.107+.052*C),237+244*P,I*.21,.57+.46*P),r.set("tread",n,Ve*(.019+.021*O+.009*q),1275+986*P,I*.42,.69+.38*P,.056),r.set("gravel",n,Ve*ge*(.018+.127*C),912+709*P,-I*.34,.37+.65*P,.045),r.set("brake",n,A*R*q*(z?.024:.131),812+681*P+153*ge,I*.17,.81+.27*P,.045);const Ht=h?.atlas?yp(r,n,p,h,c,d):0;r.endFields(n),r.reflect(n,y?1.09:k?.728:Ht),r.set("wall",n,R*(y?.089:k?.033+.071*me:0),199+103*P+185*me,y?.04:.43-1.15*me,.98,.035);const wt=V(O+.39*q+.061*J(S(u*.122))),Tr=z*A*R;r.set("pack",n,Tr*(.117+.14*wt)*ge,205+182*P+137*wt,I*.32,.82+.35*P,.067),r.set("edge",n,Tr*(.041+.131*wt+.017*M),1040+864*wt+272*P,-I*.68,.63+.417*P,.047);const Is=e.guide,Ca=je(Is?.s)-u,_l=(e.companion!==!1&&Is&&Ca>1.64&&Ca<16?1-D(3,16,Ca):0)*R*(1-D(0,.17,je(Is?.flying)))*(1-v),Ar=je(Is?.lane)-d;r.set("companion",n,_l*(.019+.016*x+z*(.038+.087*J(je(Is?.lean)))),z?1703:x?1260:864,Ar/Math.hypot(Ar,Ca*.56,1),.86+.22*P,.096);const Zl=e.mountain?0:w*(1-D(3,128,je(c.y))),Qs=kp(r,n,p,u,d,x,Zl,R,O,T);if(!g){const as=I*.38;if(k&&m&&l>3&&(r.hit(n,"white",.163*R,474,109,.195,.09,.003),r.hit(n+1.095/l,"white",.118*R,359,84,.192,-.08,.004)),f.has("jump")&&r.hit(n,"grains",.152,1063,194,.255,as),f.has("land")||this.inAir&&!e.flying){const In=V(.51+this.descent*.051,.5,1.47);r.hit(n,"white",.47*In,450,97,.255,as,.004),r.hit(n+.038,"white",.24*In,213,68,.32,-as,.009),r.hit(n,"grains",(.253+z*.096+x*.14)*In,2620,417,.56,-as,.019)}f.has("gate")&&r.hit(n,"white",.083,2750,572,.31,as,.061),f.has("surge")&&r.hit(n,"white",.19,475,1183,.87,-as,.176),Qs&&x>.8&&Qs.hit>.43&&this.hit<=.43&&(r.hit(n,"white",.26,525,118,.82,Qs.side,.042),r.hit(n+.083,"spray",.27,2390,619,.97,Qs.side,.058)),Ge>.16&&this.free<=.16&&P>.27&&r.hit(n,"pawls",.19,2715,918,.146,.23,.004)}this.hit=Qs?.hit||0,this.free=Ge,this.inAir=!!e.flying,this.descent=G(0,-je(e.flyV)),f.clear()}}const de=s=>document.getElementById(s),Nn=de("ride"),Yt=de("ui"),fo=document.createElement("div");Yt.after(fo);const re={language:"en",quality:4,relight:!0,pov:0,alpinePov:1,sound:!0,reference:165,assist:!0,companion:!0,collect:!1,reduced:matchMedia("(prefers-reduced-motion: reduce)").matches};try{const s=JSON.parse(localStorage.getItem("pelagic.settings.v1")||"{}");for(const e of Object.keys(re))typeof s[e]==typeof re[e]&&(re[e]=s[e])}catch{}re.reference=V(Math.round(re.reference),30,550);re.quality=V(Math.round(re.quality),0,4);re.alpinePov=V(Math.round(re.alpinePov),0,2);re.pov=V(Math.round(re.pov),0,2);const Ko=new URLSearchParams(location.search);["ko","en"].includes(Ko.get("lang"))&&(re.language=Ko.get("lang"));let L=re.language==="ko"?at:yr;const Fl=()=>"https://keeneye7.github.io/"+(L===at?"?lang=ko":"");function Pl(){document.documentElement.lang=L===at?"ko":"en",document.title="Pelagic · "+L.name,Nn.setAttribute("aria-label",L.name)}function Ul(s){if(re.language=s==="ko"?"ko":"en",L=re.language==="ko"?at:yr,Ko.has("lang")){Ko.set("lang",re.language);const e=new URL(location.href);e.searchParams.set("lang",re.language);try{history.replaceState(history.state,"",e)}catch{}}Pl()}Pl();const El=[146,406,765,17340,24638,518,518,81,476,7214,17340,...Un.map(s=>Ao[s].entry)];let we=Math.max(0,gt.indexOf(Ko.get("route")||"tour"));const fe=new Pu,xt=new zp;let W,ve=!1,yt,De="loading",Re="",kr="",ro=0,gi=-.2,Zi=156,$t=156,Us=0,Vl=0,Ll=0,Yo=!1,jn="",ss=!1;const po=new Uu;let Ha=0,Do=null,qe=D0(Ko),qo="",vi=-100,va=0;const Tt=new Set,xa=new Map,pt=()=>De==="home",Ki=s=>[...s>=3600?[Math.floor(s/3600)]:[],Math.floor(s/60)%60,Math.floor(s)%60].map(e=>String(e).padStart(2,"0")).join(":"),Xi=s=>s.toFixed(2),Sp=s=>String(s).replace(/[&<>"']/g,e=>"&#"+e.charCodeAt(0)+";"),ne=new lp(s=>{if(ss){if(ve&&De==="ride"){if(s.state==="lost"){Bt("disconnected");return}if(s.control?.state==="failed"&&(Ds(s.control.reason==="release"?L.unconfirmed:L.simFail,9),s.control.reason==="release")){Bt("unconfirmed");return}}Re==="device"||Re==="pause"||Re==="summary"?et(Re):pt()&&!Re&&$o()}});function An(){try{localStorage.setItem("pelagic.settings.v1",JSON.stringify(re))}catch{}}function Xo(){fe.optics.relight=re.relight,fe.reduced=re.reduced,fe.companion=re.companion,fe.effects.collect=re.collect,fe.pov=W.startView??(W.alpine||W.powder?re.alpinePov:re.pov),W.assist=re.assist,W.reference=re.reference,W.collect=re.collect,W.companion=re.companion,xt.active=re.sound,re.sound||xt.stop();const s=re.quality===4?po.level:re.quality;fe.level!==s&&(fe.level=s,fe.resize())}function Mp(){return Ae("sound",re.sound?L.soundOff:L.soundOn,re.sound?"sound":"mute")}function zr(s=we){if(s>=11)return fe.atlas.route;if(s===10)return new Ls("voyage");if(s<5)return null;if(s===9)return fe.powder.route.storm=!0,fe.powder.route;if(s>=7)return new cr(s===8);const e=fe.alps.route;return e.snow=s===6,e}function Bl(){const s=qe?.s??El[we];W=qe&&we===10?Sr():qi(new za({mode:gt[we],reference:re.reference,start:s,route:zr()}),qe),qe&&(fe.clock=qe.clock),W.crank=1.21,W.guide.s=s+17,Xo(),fe.render(W,0,!0),fe.preload(we===10&&!qe?new Ls("voyage"):null,0)}function fn(){return ne.releaseIssue||ne.control?.reason==="release"?'<p class="attention" role="alert">'+L.unconfirmed+"</p>":ne.control?.state==="stopping"?'<p class="attention" role="status">'+L.returning+"</p>":""}function Nl(s){return s.index!==void 0?(da[s.mode]?.titles||yc)[s.index][+(L!==at)]:L.modes[gt.indexOf(s.mode)]+(s.mode==="tour"?"  ·  "+(s.leg+1)+"/7":"")}function $o(){Yt.innerHTML=Ou(L,we,ne.connected,Mp()+Ae("fullscreen",L.full,"full")+Ae("options",L.settings,"tuning"),qe?Nl(qe):"")+fn()}function wa(){qe&&qe.mode!==gt[we]&&(qe=null),De="home",ve=!1,js(),xt.stop(),Yo=!1,Bl(),$o()}function ho(){if(Yt.innerHTML=Gu(L,ve,Ae("camera",L.view+" (C)","view")+(W.mountain&&!W.route.atlas?Ae("season",(W.powder?L.skyChange:L.weather)+" (V)",(W.powder?W.route.storm:W.route.snow)?"sun":"snow"):Ae("season",L.lightMode+" (V)",W.skyMode===1?"sky":"sun"))+(we===0||W.tour||W.mountain?Ae("skip",L.next+" (N)","nextLeg"):"")+Ae("sound",re.sound?L.soundOff:L.soundOn,re.sound?"sound":"mute")+Ae("pause",L.pause+" (Esc)","pause"),W.mountain,W.route.atlas?W.route.mode:null),W.mountain){let s="",e=W.route.axis(0,2),t=W.route.axis(W.route.length,2);if(W.route.atlas){W.route.park||(de("alt").title=L.waterLevel),t=e;for(let o=0;o<=W.route.length;o+=4){const a=W.route.axis(o,2);e=Math.max(e,a),t=Math.min(t,a)}e+=.36,t-=.36}W.profileY=o=>3+31*V((e-o)/Math.max(e-t,1));for(let o=0;o<=156;o++){const a=W.route.axis(o/156*W.route.length,2);s+=o+","+W.profileY(a).toFixed(1)+" "}de("profile").innerHTML='<svg viewBox="-2 -2 160 41" width="151" height="36"><polygon fill="#ffffff26" points="0,37 '+s+'156,37"/><polyline fill="none" stroke="#d9f3ff" stroke-width="1.6" points="'+s+'"/><circle id="station" cx="1" cy="2" r="3.2" fill="#fd7943" stroke="white" stroke-width="1.5"/></svg>'}de("hud").classList.toggle("hidden",Yo),de("hud").classList.toggle("minimal",!re.collect||W.mountain),de("hints").style.opacity=0,Mr()}function Sa(){Tt.clear(),xa.clear(),clearInterval(va),va=0}function Sr(){po.reset();const s={reference:re.reference,assist:re.assist};return qi(we===10?new qu({pass:fe.alps.route,powder:fe.powder.route},s):new za({...s,mode:gt[we],start:we===9?Ko.get("start")==="summit"?0:7174:we>=5?0:El[we],route:zr()}),qe)}function $i(){if(ve=ne.connected,ve&&!ne.read().valid){et("device");return}if(ne.state==="connecting"||ne.state==="scanning"){et("device");return}Sa(),js(),De="ride",Yo=!1,ro=0,$t=156,jn="",Zi=$t,W=Sr(),qe&&(fe.clock=qe.clock),W.crank=1.21,Xo(),xt.unlock(),ho(),ve&&ne.control?.start(),Ds(ve&&!W.launched&&!ne.read().watts?L.zero:W.tour?L.tourHelp:W.powder?L.snowHelp:W.route.atlas?L.atlasKeys:W.mountain?L.advice:ve?L.tips:L.reminder+"  ·  C "+L.hint+"  ·  Esc "+L.pause,7),Us=performance.now()}function Ds(s,e=3.8){const t=de("hints");t&&(t.textContent=s,t.style.opacity="1",Ll=ro+e)}function Io(s,e=1.5){de("moment")&&(de("moment").textContent=s,Vl=ro+e)}function Bt(s=""){De==="ride"&&(xt.stop(),De="paused",jn=s,qo="",Sa(),ve&&(ne.read().valid?ne.control?.stop():ne.control?.disable()),et("pause"))}function jl(){if(po.restart(),ve&&!ne.read().valid){et("device");return}jn="",js(),Sa(),xt.unlock(),De="ride",Us=performance.now(),Yo=!1,ho(),ve&&ne.control?.start()}function Cp(){const s=document.createElement("a");s.href=URL.createObjectURL(new Blob([W.csv()],{type:"text/csv;charset=utf-8"})),s.download=`pelagic-${ve?"power":"demo"}-${new Date(W.startedAt).toISOString().slice(0,19).replaceAll(":","-")}.csv`,s.click();const e=s.href;setTimeout(()=>URL.revokeObjectURL(e),1500)}function Dp(){ne.control?.disable(),yt=W.stats,De="summary",Yt.replaceChildren(),xt.stop(),et("summary")}function er(s){if(W.route?.atlas)return A0(W.route.mode,s,L===at);const e=W.mountain?"":Ja[s]?.[L===at?"ko":"en"];return W.tour?W.leg+1+"/7  ·  "+(W.powder?L.modes[9]:W.extreme?L.modes[W.route.snow?8:7]:W.alpine?L.modes[W.route.snow?6:5]:e):W.powder?L.snowLegs[s%4]+"  ·  "+(1+Math.floor(s/4))+"/3":W.mountain?(W.extreme?L.xtLegs:L.legs)[s]:e}function Mr(){const s=ve?ne.read():null,e=ve?s.watts:$t;if(de("watts").textContent=ve&&!s.valid?"—":Math.round(e),de("speed").textContent=(W.speed*3.6).toFixed(1),de("rpm").textContent=ve?s.cadence===null?"—":Math.round(s.cadence):Math.round(W.rpm),de("km").textContent=Xi(W.distance/1e3),de("watch").textContent=Ki(W.time),de("leg").textContent=er(W.r.ch),W.mountain){const a=W.r;de("grade").textContent=(a.grade>0?"+":"")+a.grade.toFixed(1)+"%",de("alt").textContent=Math.round(a.altitude??a.y+2e3).toLocaleString(),de("station").setAttribute("cx",156*a.p/W.route.length),de("station").setAttribute("cy",W.profileY(a.altitude??a.y+2e3)),de("status").textContent=Tt.has("brake")?L.brake:W.braking?L.ease:W.draft?L.slip:""}de("effort").style.transform=`scaleX(${V(e/(re.reference*1.6))})`,de("effort").style.background=e<re.reference?"var(--mint)":e>1.34*re.reference?"#fd6633":"#ffdd87",de("source").textContent=ve?s.valid?(ne.device?.name||"BLE")+" · "+s.source:L.lost:L.demo+" · "+L.ql[fe.level],de("source").parentNode.classList.toggle("fault",ve&&!s.valid);const t=ve?ne.control:null,o=de("release");o.hidden=!t||t.state==="off",o.hidden||(o.dataset.state=t.state,o.textContent=t.state==="starting"?L.ftStart:t.state==="stopping"?L.returning:t.state==="failed"?t.reason==="release"?L.unconfirmed:L.simFail:"SIM "+t.sent.grade.toFixed(2)+"%  ·  "+L.offNow+" (R)",o.disabled=!t.busy,t.state==="stopping"&&t.enabled&&(o.textContent+="  ·  "+L.offNow+" (R)")),de("combo").textContent=W.combo?"×"+Math.min(W.combo,5):"",de("score").textContent=W.points.toLocaleString(),ro>Ll&&(de("hints").style.opacity="0"),de("moment").style.opacity=ro<Vl?"1":"0",de("charge").style.transform=`scaleX(${W.boost?W.boost/3.25:W.energy})`}function io(s,e,t){return`<label class="row"><span>${s}${e?"<small>"+e+"</small>":""}</span>${t}</label>`}function ic(s,e,t,o=re[e]){return io(s,"",`<select data-option="${e}">${t.map((a,n)=>`<option value="${n}" ${o===n?"selected":""}>${a}</option>`).join("")}</select>`)}function ds(s,e){return io(e,"",`<input type="checkbox" data-option="${s}" ${re[s]?"checked":""}>`)}const Qe=(s,e,t="",o="secondary")=>Ae(s,e,t,o,e);function Il(){const s=ne.read(),e=Sp(ne.device?.name||L.device),t=ne.reason||ne.state,o=ne.connected?s.valid?L.ready:s.age>5200?L.stale:L.waiting:L[t]||"";return`<strong>${e}</strong><div class="live">${s.valid?Math.round(s.watts):"—"} <small>W</small>
    ${s.cadence===null?"—":Math.round(s.cadence)} <small>RPM</small></div>
    <small class="${s.valid?"":"caution"}">${o} ${s.valid?s.source:""}</small>`}function Tp(){if(!ne.connected)return"";const s=ne.control;if(!s)return"<p><small>"+L.readOnly+" · "+L.noSim+"</small></p>";const e=s.busy||s.reason==="release",t=s.state==="failed"?s.reason==="release"?L.unconfirmed:L.simFail:"";return'<div class="ftms">'+io(L.slope+" · FTMS",e?L.returning:"",`<input type="checkbox" data-sim="active" ${s.enabled?"checked":""} ${e?"disabled":""}>`)+(t?'<p class="caution">'+t+"</p>":"")+(s.enabled?io(L.strength,"",`<select data-sim="strength" ${e?"disabled":""}>`+[10,20,30,50,75,100].map(o=>`<option value="${o}" ${Math.round(s.strength*100)===o?"selected":""}>${o}%</option>`).join("")+"</select>")+'<div class="safety">'+L.safety+"<span>"+L.limits+"</span></div>":"")+"</div>"}async function Ql(){const s=ne.control;!ve||!s||!(s.enabled||s.busy)||(Ds(L.returning,5),await s.disable(),!(!ve||s!==ne.control||De!=="ride")&&(s.state==="off"?Ds(L.released,3.2):s.reason==="release"&&Ds(L.unconfirmed,9)))}function js(){fo.replaceChildren(),Re="",kr="",Yt.inert=!1}function Cr(){if(Re==="summary"){wa();return}if(Re==="pause"){!ve||ne.read().valid?jl():et("device");return}if(De==="paused"){et("pause");return}if(kr==="options"&&Re==="help"){et("options");return}js(),pt()&&$o()}function et(s){const e=s===Re;e||(kr=Re),Re=s,Yt.inert=!0;let t,o="";if(Re==="options")t=L.settings,o=ic(L.quality,"quality",L.ql)+(fe.optics?.indirect?.capable?ds("relight",L.relight):"")+ic(L.camera,W.alpine||W.powder?"alpinePov":"pov",L.views,fe.pov)+io(L.ref+" (W)",L.refHint,`<input type="number" min="30" max="550" step="5" value="${re.reference}" data-option="reference">`)+ds("assist",L.assist)+ds("companion",L.friend)+(W.mountain?"":ds("collect",L.rings))+ds("reduced",L.screen)+ds("sound",L.sound)+io(L.lang,"",`<select data-option="language"><option value="en" ${L===yr?"selected":""}>English</option><option value="ko" ${L===at?"selected":""}>한국어</option></select>`)+Qe("close",L.back,"right","primary")+Qe("help",L.help,"help","back");else if(Re==="routes"){t=De==="paused"?L.changeCourse:L.select;const i=pt()?Ji():null;o=i?'<div class="stored">'+Ae("restorePoint",L.restore,"pin","stored-start",L.restore+" · "+Nl(i))+Ae("forgetPoint",L.forget,"trash","tiny")+"</div>":"",qo==="failed"&&(o+="<small>"+L.noStorage+"</small>"),o+=Qu(L,we)}else if(Re==="help")t=L.help,o="<p>"+(we===10?L.tourHelp:W.route?.atlas?L.atlasHelp:W.mountain?L.descent:L.tips)+"</p><p>"+(W.powder?L.snowHelp:W.route.atlas?L.atlasRide:W.mountain?L.descendHelp:L.auto)+"</p><p>"+L.sceneTap+(ve?"":" "+L.powerTap)+"</p>"+io(W.powder?L.skyChange:W.route.atlas?L.lightMode:W.mountain?L.weather:L.lightMode,"","<kbd>V</kbd>")+L.keys.map((i,r)=>r===0&&ve||r===4&&we!==0&&we!==10&&!W.mountain?"":io(r===2&&W.mountain?L.brake:i,"",`<kbd>${["↑ / ↓","← / →","Space","C","N","H","Esc"][r]}</kbd>`)).join("")+(ve?"":io(L.coastKey,"","<kbd>0</kbd>"))+Qe("close",L.back,"right","primary")+`<div class="info-links"><a href="${vt("credits.html")}${L===at?"#ko":""}" target="_blank" rel="noopener">${L.credits} ↗</a><a href="${Fl()}" rel="noopener noreferrer" target="_blank">${L.notes} ↗</a><a href="https://github.com/keeneye7/pelagic" rel="noopener noreferrer" target="_blank">${L.readCode} ↗</a></div>`;else if(Re==="device"){t=L.pair;const i=ne.state==="scanning"||ne.state==="connecting";o=(ne.releaseIssue?fn():"")+`<div class="note" id="tracker">${Il()}</div>`+(ne.bt&&!ne.connected?"<p>"+L.pairing+"</p>":"")+Tp(),i?o+=`<small>${L[ne.state]}</small>`:ne.bt?(ne.connected&&(o+=Qe(pt()?"go":"resume",pt()?L.go:L.play,"play","primary")),ne.device&&(o+=Qe("reconnect",L.again,"connect",ne.connected?"secondary":"primary")),o+=Qe("pair",ne.device?L.scan:L.connect,"connect",ne.device?"secondary":"primary"),ne.device&&(o+=Qe("disconnect",L.unpair,"","back"))):o+="<p>"+L.unsupported+"</p>",!ne.connected&&!i&&pt()&&(o+=Qe("demo",L.test,"play","secondary"))}else if(Re==="pause"){t=L.paused;const i=ve&&!ne.read().valid;ve&&(o+=fn()),i&&(o+=`<p class="note">${L[jn]||L.stale}</p>`),o+=`<div class="record"><div><small>${L.distance}</small><b>${Xi(W.distance/1e3)}</b>km</div><div><small>${L.elapsed}</small><b>${Ki(W.time)}</b></div></div>`,o+=i?Qe("device",L.again,"connect","primary"):Qe("resume",L.play,"play","primary"),o+=`<div class="pausebar">${Qe("options",L.settings,"tuning")+Qe("help",L.help,"help")}</div>`+(ve&&!i?Qe("device",L.source,"connect"):"")+Qe("routes",L.changeCourse,"journey")+'<div class="pausebar">'+Qe("setPoint",Ji()?L.replace:L.pin,"pin")+Qe("fullscreen",L.full,"full")+'</div><small class="store-hint" role="status">'+(qo==="failed"?L.noStorage:qo==="saved"?L.stored:L.pinInfo)+"</small>"+Qe("finish",L.end,"","back")}else if(Re==="summary"){t=L.stats;const i=[[L.distance,Xi(yt.distance/1e3),"km"],[L.elapsed,Ki(yt.time),""],[L.avg,yt.avgPower,"W"],[L.peak,yt.maxPower,"W"],...W.mountain||W.tour?[[L.fastest,yt.topSpeed.toFixed(1),"km/h"],[L.drop,Math.round(yt.drop),"m"],W.tour?[L.boosts,yt.bursts,""]:[W.route.atlas&&!W.route.park?L.waterLevel:L.alt,Math.round(W.r.altitude??W.r.y+2e3),"m"]]:[[L.count,yt.gates,""],[L.best,yt.best,""],[L.boosts,yt.bursts,""]],[L.effort,yt.kj.toFixed(1),"kJ"]];o=fn()+`<p>${W.mixed?L.mixed:L.modes[we]} · ${ve?"BLE":L.simulation} · ${W.route?.atlas?Ao[W.route.mode].credit:W.mountain||W.tour?"© swisstopo":yt.points.toLocaleString()+" PTS"}</p>
      <div class="record">${i.map(([r,f,l])=>`<div><small>${r}</small><b>${f}</b>${l}</div>`).join("")}</div>`+Qe("save",L.save,"download")+Qe("home",L.home,"right","primary")}const a=fo.querySelector(".panel")?.scrollTop||0;fo.innerHTML=Wu(t,L,o);const n=fo.querySelector(".panel");Re==="routes"&&n.classList.add("atlas"),n.scrollTop=e&&Re!=="routes"?a:0,n.querySelector("button")?.focus({preventScroll:!0})}async function Dr(s=we){if(s>=11)await fe.atlasCourse(gt[s]);else if(s===10){const[e,t]=await Promise.all([fe.mountains(),fe.snowField(),zi()]);for(const o of[e,t,new cr,new Ls("voyage")]){const a=new za({route:o,start:o.powder?7174:0});fe.render(a,0,!0)}}else s===9?await fe.snowField():s>=7?await zi():s>=5&&await fe.mountains()}async function Ap(){if(!(De!=="home"||Re||ne.control?.busy)){De="loading",Yt.innerHTML='<div class="loading">'+L.geo+"</div>",xt.unlock();try{if(we<10&&await Dr(10),!ss)return;po.reset(),Do=new Yu({g:fe,aud:xt,t:L,ui:Yt,budget:po,auto:re.quality===4,atlas:we>=11?gt[we]:null,course:s=>zr(gt.indexOf(s)),done:s=>{Do=null,s&&(qe=s,we=gt.indexOf(s.mode)),wa()}}),Us=performance.now(),De="preview"}catch(s){Ma(s)}}}async function ea(s,e=null){const t=De==="paused"&&Re==="routes";if(!(De!=="home"&&!t)){if(t&&s===we){et("pause");return}if(qe=e,qo="",we=(s+gt.length)%gt.length,js(),we>=7||we>=5&&!fe.alps){De="loading",Yt.innerHTML='<div class="loading">'+L.geo+"</div>";try{await Dr()}catch(o){Ma(o);return}De="home"}t?(W=Sr().continueFrom(W),De="paused",Xo(),ho(),fe.render(W,0,!1),et("pause")):(Bl(),$o())}}function Ol(){if(De==="ride"){if(!W.mountain||W.route.atlas){W.skyMode=((W.skyMode||0)+1)%L.skyOptions.length,ho(),Io((W.route.atlas?L.atlasLight:L.skyOptions)[W.skyMode],2);return}if(W.powder){W.route.storm=!W.route.storm,ho(),Io(W.route.storm?L.blizzard:L.bluebird);return}W.tour?W.route.snow=!W.route.snow:(we=we%2?we+1:we-1,W.route.snow=we%2===0),ho(),Io(L.modes[(W.extreme?7:5)+Number(W.route.snow)])}}function ba(s){ve||($t=V($t+s,0,900))}function Gl(){delete W.startView;const s=W.alpine||W.powder?"alpinePov":"pov";re[s]=(fe.pov+1)%3,fe.pov=re[s],An(),Ds(L.views[fe.pov],1.2)}function Wl(){(we===0||W.tour||W.mountain)&&W.skip()}function tr(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>{})}function Yl(){De!=="ride"||Re||(Yo=!Yo,de("hud").classList.toggle("hidden",Yo))}function ql(){ve||De!=="ride"||Re||($t?(Zi=$t,$t=0):$t=Zi||156,Mr())}function Hl(s){if(De==="preview"&&s!=="fullscreen"){Do.action(s);return}if(s==="language"&&pt()){Ul(L===at?"en":"ko"),An(),$o(),Yt.querySelector('[data-action="language"]')?.focus({preventScroll:!0});return}if(s==="preview"){Ap();return}if(s==="clearStart"){qe=null,wa();return}if(s==="setPoint"&&Re==="pause"){const e=Nu(W,gt[we],fe.pov,fe.clock);qo=$1(e)?"saved":"failed",et("pause");return}if(s==="restorePoint"&&pt()){const e=Ji();e?ea(gt.indexOf(e.mode),e):et("routes");return}if(s==="forgetPoint"&&pt()){qo=$1(null)?"":"failed",et("routes");return}if(s.startsWith("route")&&s!=="routes"){ea(Number(s.slice(5)));return}switch(s){case"go":$i();break;case"demo":ne.disconnect(),$i();break;case"next":ea(we+1);break;case"prev":ea(we-1);break;case"device":case"routes":case"help":case"options":et(s);break;case"pair":case"reconnect":ne.connect(s==="reconnect");break;case"disconnect":ne.disconnect();break;case"release":Ql();break;case"pause":Bt();break;case"resume":jl();break;case"finish":Dp();break;case"save":Cp();break;case"home":wa();break;case"close":Cr();break;case"camera":Gl();break;case"coast":ql();break;case"skip":Wl();break;case"jump":W.jump();break;case"season":Ol();break;case"fullscreen":tr();break;case"sound":re.sound=!re.sound,Xo(),An(),De==="ride"?(xt.unlock(),ho()):$o();break;case"reload":location.reload();break}}document.addEventListener("click",s=>{const e=s.target.closest("[data-action]");if(e){const t=e.dataset.action;e.classList.contains("hold")?s.detail||ba(t==="up"?15:t==="down"?-15:0):Hl(t),e.isConnected&&s.detail&&e.blur()}else s.target.classList.contains("veil")?Cr():s.target===Nn&&!xa.size&&(De==="preview"?Do.hide():Yl())});fo.addEventListener("change",s=>{const e=s.target,t=e.dataset.option;if(e.dataset.sim&&ne.control&&!ne.control.busy){e.dataset.sim==="active"&&(ne.control.enabled=e.checked),e.dataset.sim==="strength"&&(ne.control.strength=V(Number(e.value)*.01,.1,1)),et("device");return}t&&(t==="language"?(Ul(e.value),et("options")):t==="reference"?(re[t]=V(Math.round(e.valueAsNumber||165),30,550),e.value=re[t]):re[t]=e.type==="checkbox"?e.checked:Number(e.value),t==="quality"&&po.reset(),(t==="pov"||t==="alpinePov")&&(delete W.startView,qe&&(qe.pov=re[t])),An(),Xo(),pt()?$o():De==="paused"&&ho(),fe.render(W,0,pt()))});document.addEventListener("pointerdown",s=>{const e=s.target.closest(".hold");if(!e||De!=="ride")return;s.preventDefault(),e.setPointerCapture(s.pointerId);const t=e.dataset.action;if(xa.set(s.pointerId,t),Tt.add(t),["up","down"].includes(t)){const o=t==="up"?15:-15;ba(o),clearInterval(va),va=setInterval(()=>ba(o),145)}});function Rp(s){const e=xa.get(s.pointerId);e&&(Tt.delete(e),xa.delete(s.pointerId),(e==="up"||e==="down")&&clearInterval(va))}for(const s of["pointerup","pointercancel","lostpointercapture"])document.addEventListener(s,Rp);addEventListener("keydown",s=>{if(!ss||s.defaultPrevented||s.isComposing||s.metaKey||s.altKey||s.ctrlKey)return;const e=s.code;if((e==="Enter"||e==="NumpadEnter")&&s.repeat){s.preventDefault();return}if(De==="preview"){e==="KeyF"&&!s.repeat?tr():Do.key(s);return}if(e==="KeyR"&&ve&&!s.repeat){Ql();return}if(e==="Escape"&&!s.repeat){s.preventDefault(),Re?Cr():Bt();return}if(Re){if(e==="Tab"){const t=fo.querySelectorAll("button:not([disabled]),input,select,a[href]"),o=t[0],a=t[t.length-1];document.activeElement===(s.shiftKey?o:a)&&(s.preventDefault(),(s.shiftKey?a:o).focus())}return}if(e==="KeyF"&&!s.repeat){tr();return}if(pt()){["ArrowLeft","ArrowRight"].includes(e)&&!s.repeat&&ea(we+(e==="ArrowRight"?1:-1)),e==="Enter"&&[window,document,document.body,fe.canvas].includes(s.target)&&$i();return}De==="ride"&&((e==="Space"||e==="Enter")&&s.target.tagName==="BUTTON"||(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e)&&s.preventDefault(),(e==="ArrowUp"||e==="KeyW")&&ba(15),(e==="ArrowDown"||e==="KeyS")&&ba(-15),!s.repeat&&((e==="ArrowLeft"||e==="KeyA")&&Tt.add("left"),(e==="ArrowRight"||e==="KeyD")&&Tt.add("right"),e==="Space"&&(W.mountain?Tt.add("brake"):W.jump()),(e==="Digit0"||e==="Numpad0")&&ql(),e==="KeyV"&&Ol(),e==="KeyC"&&Gl(),e==="KeyN"&&Wl(),e==="KeyM"&&Hl("sound"),e==="KeyP"&&Bt(),e==="KeyH"&&Yl())))});addEventListener("keyup",s=>{s.code==="Space"&&Tt.delete("brake"),(s.code==="ArrowLeft"||s.code==="KeyA")&&Tt.delete("left"),(s.code==="ArrowRight"||s.code==="KeyD")&&Tt.delete("right")});document.addEventListener("visibilitychange",()=>{document.hidden?(Sa(),Bt(),Do?.pause(!0)):Us=performance.now()});addEventListener("blur",()=>{Sa(),ve&&ne.control?.busy&&Bt()});addEventListener("pagehide",()=>{Bt(),xt.stop(),ne.disconnect()});addEventListener("resize",()=>{ss&&(po.reset(),fe.resize(),fe.render(Do?.ride??W,0,pt()))});function Fp(s){if(ve&&!ne.connected){Bt("disconnected");return}const e=ve?ne.read():{watts:$t,cadence:null};if(ve&&!e.valid){Bt("stale");return}ve&&ne.control?.update(W),ro+=s;const t=Cl(W,s,{...e,brake:Tt.has("brake"),steer:Number(Tt.has("right"))-Number(Tt.has("left"))});for(const[o,a]of W.events)o==="world"&&(po.reset(),Xo(),ho(),Io(er(W.r.ch),2.5)),o==="chapter"&&Io(er(a),2.1),o==="surge"&&Io(L.surge,1.25),o==="gate"&&re.collect&&a%5===0&&Io("×"+a+(L===at?"  연속":"  CHAIN"),1.22),xt.accent(o);W.events.length=0,(ro-gi>.067||gi>ro)&&(Mr(),gi=ro),xt.update(W,fe.clock+s),fe.render(t,s),fe.prepareLeg(W,s),re.quality===4&&po.sample(s)&&Xo()}function Jl(s){if(ss)try{Pp(s)}catch(e){Ma(e)}}function Pp(s){const e=Math.max(0,(s-Us)*.001);if(Us=s,!document.hidden)if(De==="preview"?Do.tick(e):De==="ride"?e>1?Bt("stale"):Fp(e):pt()&&!Re&&!re.reduced&&s-vi>47&&(fe.render(W,Math.min(.1,(s-vi)*.001),!0),vi=s,fe.staging.step(.05)),Re==="device"&&s-Ha>250){de("tracker").innerHTML=Il();const t=fo.querySelector('[data-action="go"],[data-action="resume"]');t&&(t.disabled=!ne.read().valid),Ha=s}else ve&&Re==="pause"&&s-Ha>250&&(!!fo.querySelector('[data-action="resume"]')!==ne.read().valid&&et("pause"),Ha=s);requestAnimationFrame(Jl)}function Ma(s){if(ss=!1,De="error",xt.stop(),ne.disconnect(),js(),console.error(s),de("boot")){de("boot").querySelector("progress")?.remove(),de("loadText").textContent=L.failed,de("assetCount").textContent="",ha.onProgress=void 0,de("boot").insertAdjacentHTML("beforeend",Qe("reload",L.reload));return}Yt.innerHTML=`<div class="loading"><b>PELAGIC</b><p>${L.failed}</p>${W?.time?Qe("save",L.save,"download"):""}${Qe("reload",L.reload)}</div>`}Nn.addEventListener("webglcontextlost",s=>{s.preventDefault(),Bt(),Ma("WebGL context lost")});async function Up(){de("loadText").textContent=L.preparing;const s=de("boot").querySelector("progress"),e=de("assetCount"),t=de("readWhileLoading");t.textContent=L.notes+" ↗",t.href=Fl(),s.setAttribute("aria-label",L.preparing);let o=0,a=0;ha.onProgress=(i,r,f)=>{a=r,s.max=Math.max(1,f-o),s.value=Math.max(0,r-o),e.textContent=s.value+" / "+s.max},await fe.load(Nn);let n="";if(fe.ren.debug.onShaderError=(i,r,f,l)=>{n=i.getShaderInfoLog(l)||i.getShaderInfoLog(f)||i.getProgramInfoLog(r),console.error(n)},we>=5&&(o=a,de("loadText").textContent=L.geo,s.removeAttribute("value"),s.setAttribute("aria-label",L.geo),e.textContent="",await Dr()),ha.onProgress=void 0,ss=!0,wa(),n)throw Error(n);requestAnimationFrame(Jl)}Up().catch(Ma);export{Bp as A,mt as F,K as T,U as V,P0 as _,E as a,S as b,V as c,af as d,ye as e,oe as f,Gn as g,ae as h,Rs as i,v0 as j,Jo as k,pn as l,B as m,te as n,Ne as o,So as p,vt as q,sf as r,D as s};
