// SPDX-License-Identifier: MIT
// Adapted from Pelagic's Seongsu Bridge experiment. Use one device-wide
// module, three storage bindings and a single dispatch sequence. Keep the
// section displacements in the unused tail of the hair vertex buffer.
import {addressTable} from './packet.js'

export const groupSize=64
export const poseWGSL=addressTable+`
@group(0) @binding(0) var<storage,read> base:array<f32>;
@group(0) @binding(1) var<storage,read> live:array<f32>;
@group(0) @binding(2) var<storage,read_write> output:array<f32>;

fn at(i:u32)->u32{return u32(base[i]);}
fn rest3(i:u32)->vec3f{return vec3f(base[i],base[i+1],base[i+2]);}
fn motion3(i:u32)->vec3f{return vec3f(live[i],live[i+1],live[i+2]);}
fn move3(i:u32)->vec3f{return vec3f(output[i],output[i+1],output[i+2]);}
fn save(i:u32,v:vec3f){output[i]=v.x;output[i+1]=v.y;output[i+2]=v.z;}
fn rotate(p:vec3f,axis:vec3f,r:f32)->vec3f{
  let c=cross(axis,p);
  return p+c+cross(axis,c)*r;
}

// The low-resolution guide solver owns velocity and inextensibility.
// Reconstruct one offset per swept cross section, including pinned roots.
@compute @workgroup_size(${groupSize})
fn knots(@builtin(global_invocation_id) id:vec3u){
  let k=id.x;
  if(k>=at(A_count)){return;}
  let map=rest3(at(A_mapping)+3*k);
  var v=motion3(0u)*map.z;
  if(map.x>=0.){
    let a=3*u32(map.x);
    let b=3*u32(map.y);
    let r=at(A_rest);
    let lo=motion3(3+a)-rest3(r+a);
    let hi=motion3(3+b)-rest3(r+b);
    v=lo+(hi-lo)*map.z;
  }
  save(at(A_moves)+3*k,v);
}

// This is a separate dispatch. Every workgroup now sees the adjacent
// section offsets, including pairs which straddle a workgroup boundary.
@compute @workgroup_size(${groupSize})
fn strands(@builtin(global_invocation_id) id:vec3u){
  let k=id.x;
  if(k>=at(A_count)){return;}
  let row=at(A_sections)+2*k;
  let first=3*at(row);
  let end=first+3*at(row+1);
  let map=rest3(at(A_mapping)+3*k);
  let offset=at(A_moves)+3*k;
  let v=move3(offset);
  let xyz=at(A_positions);
  let axis=at(A_axes);
  let norm=at(A_normals);
  let vertices=at(A_bind);
  let tangent=at(A_axis);
  let normals=at(A_restNormal);
  if(map.x<0.){
    for(var p=first;p<=end;p+=3){
      save(xyz+p,rest3(vertices+p)+v);
      save(axis+p,rest3(tangent+p));
      save(norm+p,rest3(normals+p));
    }
    return;
  }
  let next=select(3u,0u,map.x==map.y);
  let origin=at(A_centres)+3*k;
  let span=max(.0001,length(rest3(origin+next)-rest3(origin-3)));
  let u=rest3(tangent+first);
  let q=u+(move3(offset+next)-move3(offset-3))/span;
  let along=q/max(.000001,length(q));
  let turn=cross(u,along);
  let scale=1./max(.000001,1.+dot(u,along));
  let centre=rest3(origin);
  for(var p=first;p<=end;p+=3){
    save(xyz+p,centre+v+rotate(rest3(vertices+p)-centre,turn,scale));
    save(norm+p,rotate(rest3(normals+p),turn,scale));
    save(axis+p,along);
  }
}

fn grid(p:u32,a:u32,b:u32,n:u32,u:f32,v:f32)->f32{
  let lo=(1.-u)*live[p+a]+u*live[p+b];
  let hi=(1.-u)*live[p+n+a]+u*live[p+n+b];
  return lo*(1.-v)+hi*v;
}

// The skin and kit share vertices. The output for unbound vertices is
// seeded once from the current rest shape. No integration occurs here.
@compute @workgroup_size(${groupSize})
fn clothes(@builtin(global_invocation_id) id:vec3u){
  let j=id.x;
  if(j>=at(A_count)){return;}
  let i=at(at(A_ids)+j);
  let p=3*i;
  let w=at(A_modes)+13*j;
  let map=at(A_maps)+4*j;
  let side=at(map);
  var bulge=0.;
  var slide=0.;
  var tone=0.;
  let samples=at(A_samples)+7*j;
  let blends=at(A_mixes)+7*j;
  let skin=at(A_skin)+side;
  let tension=at(A_tension)+side;
  let radial=at(A_radial);
  let glide=at(A_glide);
  for(var l=0u;l<7u;l++){
    let weight=base[w+l];
    if(weight==0.){continue;}
    let a=at(samples+l);
    let f=base[blends+l];
    let t=radial+a;
    let x=glide+a;
    bulge+=weight*(live[skin+l]+(live[t]+(live[t+1]-live[t])*f));
    slide+=weight*(live[x]+(live[x+1]-live[x])*f);
    tone+=weight*live[tension+l];
  }
  let seated=base[w+8]*(1.-live[0]);
  let expansion=base[w+7]*live[1];
  let push=(bulge+expansion)*(1.-.75*seated)-.0024*seated;
  var shift=vec3f(0.);
  if(base[w+9]>0.){
    let panel=at(A_panels)+at(map+1)*3;
    let start=at(panel);
    let columns=at(panel+1);
    let count=at(panel+2);
    let a=at(map+2);
    let b=at(map+3);
    let uv=at(A_uv)+2*j;
    let u=base[uv];
    let v=base[uv+1];
    shift=base[w+9]*vec3f(grid(start,a,b,columns,u,v),
      grid(start+count,a,b,columns,u,v),grid(start+2*count,a,b,columns,u,v));
  }
  let r=clamp(push+shift.x,-.0048,.0105);
  let along=clamp(slide+shift.y,-.006,.006);
  let dis=rest3(w+10)*along;
  let normal=rest3(at(A_bodyNormal)+p);
  save(at(A_positions)+p,rest3(at(A_base)+p)+normal*(r-dot(dis,normal))+dis);
  let z=at(A_living)+4*i;
  output[z]=r;
  output[z+1]=shift.z;
  output[z+2]=shift.y;
  output[z+3]=min(1.,tone);
}

// One position offset and two normal slopes at eight periodic phases.
// Evaluate the same Catmull-Rom curve as the CPU fitting room. Choose
// the integer station before uploading to preserve negative crank wraps.
fn crease(start:u32,k:u32,u:f32)->vec3f{
  let a=rest3(start+3u*((k+7u)&7u));
  let b=rest3(start+3u*k);
  let c=rest3(start+3u*((k+1u)&7u));
  let d=rest3(start+3u*((k+2u)&7u));
  return b+.5*u*(c-a+u*(2.*a-5.*b+4.*c-d+u*(3.*(b-c)-a+d)));
}

@compute @workgroup_size(${groupSize})
fn folds(@builtin(global_invocation_id) id:vec3u){
  let j=id.x;
  if(j>=at(A_foldCount)){return;}
  let code=at(at(A_foldIds)+j);
  let p=3u*(code/2u);
  let pos=at(A_positions)+p;
  let norm=at(A_normals)+p;
  let n=rest3(at(A_bodyNormal)+p);
  var point=rest3(at(A_base)+p);
  if((code&1u)!=0u){point=move3(pos);}
  let q=at(A_foldMotion);
  let strength=live[q+3];
  if(strength==0.){
    save(pos,point);
    save(norm,n);
    return;
  }
  let k=u32(live[q]);
  let u=live[q+1];
  let rise=live[q+2];
  let start=at(A_foldTable)+48u*j;
  var shape=crease(start,k,u);
  if(rise>0.){shape+=(crease(start+24u,k,u)-shape)*rise;}
  let change=strength*shape;
  save(pos,point+n*change.x);
  save(norm,normalize(n+vec3f(change.yz,0.)));
}
`
