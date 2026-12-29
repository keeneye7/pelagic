import{U as Ht,c as ro,N as Kt,S as ao,C as et,M as fn,R as oo,e as je,w as ke,V as Et,l as Gi,F as so,a as ra,W as Hi,b as zt,d as tt,L as Cn,H as Yt,D as qt,B as At,f as Ln,g as He,p as lo,h as Mi,i as ci,j as un,k as an,m as Vi,n as co,o as fo,A as Sn,O as uo,q as po,r as ho,s as mo,t as _o,u as go,v as vo,x as So,y as Eo,z as Mo,E as xo,G as To,I as Ao,J as Ro,Z as bo,K as Co,P as fi,Q as Lo,T as Po,X as Ft,Y as Wi,_ as Qn,$ as wt,a0 as wo,a1 as Do,a2 as aa,a3 as Uo,a4 as oa,a5 as No,a6 as sa,a7 as Io,a8 as Be,a9 as yo,aa as Fo,ab as Oo,ac as dn,ad as Mt,ae as xi,af as Ti,ag as on,ah as Fn,ai as Bo,aj as cn,ak as An,al as pn,am as Pn,an as Vt,ao as hn,ap as la,aq as sn,ar as zi,as as Go,at as Ho,au as Qt,av as mn,aw as Ke,ax as Vo,ay as Jn,az as Wo,aA as jn,aB as jt,aC as zo,aD as ko,aE as kn,aF as ca,aG as fa,aH as ln,aI as ua,aJ as da,aK as pa,aL as Vn,aM as ha,aN as ma,aO as Xo,aP as qo,aQ as Ko,aR as Yo,aS as Zo,aT as $o,aU as Qo,aV as Jo,aW as ki,aX as jo,aY as On,aZ as es,a_ as Xi,a$ as qi,b0 as Ki,b1 as ts,b2 as Yi,b3 as ns,b4 as ui,b5 as _a,b6 as ga,b7 as va,b8 as Sa,b9 as is,ba as rs,bb as as,bc as os,bd as Ea,be as ss,bf as ls,bg as cs,bh as ei,bi as ti,bj as ni,bk as ii,bl as Zi,bm as $i,bn as Qi,bo as Ji,bp as ji,bq as er,br as tr,bs as nr,bt as ir,bu as di,bv as rr,bw as ar,bx as or,by as sr,bz as lr,bA as cr,bB as fr,bC as ur,bD as dr,bE as pr,bF as hr,bG as mr,bH as _r,bI as gr,bJ as vr,bK as Sr,bL as Er,bM as Mr,bN as xr,bO as Tr,bP as pi,bQ as Ar,bR as Ma,bS as Rr,bT as xa,bU as Ta,bV as Aa,bW as br,bX as St,bY as fs,bZ as Ra,b_ as ba,b$ as Ca,c0 as La,c1 as Pa,c2 as wa,c3 as Da,c4 as Bn,c5 as Gn,c6 as us,c7 as ds,c8 as ps,c9 as hs,ca as ms,cb as _s,cc as gs,cd as vs,ce as Ss}from"./three-core-B3m0PQ8P.js";function Ua(){let e=null,n=!1,t=null,i=null;function a(r,s){i=e.requestAnimationFrame(a),t(r,s)}return{start:function(){n!==!0&&t!==null&&e!==null&&(i=e.requestAnimationFrame(a),n=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(r){t=r},setContext:function(r){e=r}}}function Es(e){const n=new WeakMap;function t(v,E){const _=v.array,g=v.usage,p=_.byteLength,A=e.createBuffer();e.bindBuffer(E,A),e.bufferData(E,_,g),v.onUploadCallback();let M;if(_ instanceof Float32Array)M=e.FLOAT;else if(typeof Float16Array<"u"&&_ instanceof Float16Array)M=e.HALF_FLOAT;else if(_ instanceof Uint16Array)M=e.UNSIGNED_SHORT;else if(_ instanceof Int16Array)M=e.SHORT;else if(_ instanceof Uint32Array)M=e.UNSIGNED_INT;else if(_ instanceof Int32Array)M=e.INT;else if(_ instanceof Int8Array)M=e.BYTE;else if(_ instanceof Uint8Array)M=e.UNSIGNED_BYTE;else if(_ instanceof Uint8ClampedArray)M=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+_);return{buffer:A,type:M,bytesPerElement:_.BYTES_PER_ELEMENT,version:v.version,size:p}}function i(v,E,_){const g=E.array,p=E.updateRanges;if(e.bindBuffer(_,v),p.length===0)e.bufferSubData(_,0,g);else{p.sort(a);let A=0;for(let M=1;M<p.length;M++){const L=p[A],u=p[M];u.start<=L.start+L.count+1?L.count=Math.max(L.count,u.start+u.count-L.start):(++A,p[A]=u)}p.length=A+1;for(let M=0,L=p.length;M<L;M++){const u=p[M];e.bufferSubData(_,u.start*g.BYTES_PER_ELEMENT,g,u.start,u.count)}E.clearUpdateRanges()}E.onUploadCallback()}function a(v,E){return v.start-E.start}function r(v){return v.isInterleavedBufferAttribute&&(v=v.data),n.get(v)}function s(v){v.isInterleavedBufferAttribute&&(v=v.data);const E=n.get(v);E&&(e.deleteBuffer(E.buffer),n.delete(v))}function S(v,E){if(v.isInterleavedBufferAttribute&&(v=v.data),v.isGLBufferAttribute){const g=n.get(v);(!g||g.version<v.version)&&n.set(v,{buffer:v.buffer,type:v.type,bytesPerElement:v.elementSize,version:v.version});return}const _=n.get(v);if(_===void 0)n.set(v,t(v,E));else if(_.version<v.version){if(_.size!==v.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(_.buffer,v,E),_.version=v.version}}return{get:r,remove:s,update:S}}var Ms=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,xs=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ts=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,As=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rs=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,bs=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Cs=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Ls=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ps=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,ws=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ds=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Us=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ns=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Is=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ys=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Fs=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Os=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Bs=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gs=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hs=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Vs=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ws=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,zs=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,ks=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Xs=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,qs=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ks=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ys=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zs=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$s="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qs=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Js=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,js=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,el=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,tl=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,nl=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,il=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rl=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,al=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ol=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,sl=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ll=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,cl=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,fl=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ul=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,dl=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,pl=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hl=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ml=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_l=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,gl=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,vl=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Sl=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,El=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ml=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,xl=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Tl=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Al=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,bl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Cl=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ll=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Pl=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,wl=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Dl=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ul=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Nl=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Il=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,yl=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fl=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ol=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bl=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Gl=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Hl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Wl=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,zl=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,kl=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xl=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ql=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Kl=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Yl=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Zl=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,$l=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ql=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jl=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,jl=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ec=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nc=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,ic=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,rc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ac=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,oc=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sc=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,lc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cc=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,fc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,uc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,pc=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,hc=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mc=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,_c=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,gc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Sc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ec=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Mc=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tc=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ac=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bc=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Cc=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Lc=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Pc=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,wc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Dc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Uc=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Nc=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ic=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,yc=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fc=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Oc=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bc=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Gc=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hc=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Vc=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Wc=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,zc=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kc=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xc=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qc=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kc=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yc=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Zc=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$c=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qc=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jc=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,jc=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ye={alphahash_fragment:Ms,alphahash_pars_fragment:xs,alphamap_fragment:Ts,alphamap_pars_fragment:As,alphatest_fragment:Rs,alphatest_pars_fragment:bs,aomap_fragment:Cs,aomap_pars_fragment:Ls,batching_pars_vertex:Ps,batching_vertex:ws,begin_vertex:Ds,beginnormal_vertex:Us,bsdfs:Ns,iridescence_fragment:Is,bumpmap_pars_fragment:ys,clipping_planes_fragment:Fs,clipping_planes_pars_fragment:Os,clipping_planes_pars_vertex:Bs,clipping_planes_vertex:Gs,color_fragment:Hs,color_pars_fragment:Vs,color_pars_vertex:Ws,color_vertex:zs,common:ks,defaultnormal_vertex:Xs,displacementmap_pars_vertex:qs,displacementmap_vertex:Ks,emissivemap_fragment:Ys,emissivemap_pars_fragment:Zs,colorspace_fragment:$s,colorspace_pars_fragment:Qs,envmap_fragment:Js,envmap_common_pars_fragment:js,envmap_pars_fragment:el,envmap_pars_vertex:tl,envmap_physical_pars_fragment:dl,envmap_vertex:nl,fog_vertex:il,fog_pars_vertex:rl,fog_fragment:al,fog_pars_fragment:ol,gradientmap_pars_fragment:sl,lightmap_pars_fragment:ll,lights_lambert_fragment:cl,lights_lambert_pars_fragment:fl,lights_pars_begin:ul,lights_toon_fragment:pl,lights_toon_pars_fragment:hl,lights_phong_fragment:ml,lights_phong_pars_fragment:_l,lights_physical_fragment:gl,lights_physical_pars_fragment:vl,lights_fragment_begin:Sl,lights_fragment_maps:El,lights_fragment_end:Ml,lightprobes_pars_fragment:xl,logdepthbuf_fragment:Tl,logdepthbuf_pars_fragment:Al,logdepthbuf_pars_vertex:Rl,logdepthbuf_vertex:bl,map_fragment:Cl,map_pars_fragment:Ll,map_particle_fragment:Pl,map_particle_pars_fragment:wl,metalnessmap_fragment:Dl,metalnessmap_pars_fragment:Ul,morphinstance_vertex:Nl,morphcolor_vertex:Il,morphnormal_vertex:yl,morphtarget_pars_vertex:Fl,morphtarget_vertex:Ol,normal_fragment_begin:Bl,normal_fragment_maps:Gl,normal_pars_fragment:Hl,normal_pars_vertex:Vl,normal_vertex:Wl,normalmap_pars_fragment:zl,clearcoat_normal_fragment_begin:kl,clearcoat_normal_fragment_maps:Xl,clearcoat_pars_fragment:ql,iridescence_pars_fragment:Kl,opaque_fragment:Yl,packing:Zl,premultiplied_alpha_fragment:$l,project_vertex:Ql,dithering_fragment:Jl,dithering_pars_fragment:jl,roughnessmap_fragment:ec,roughnessmap_pars_fragment:tc,shadowmap_pars_fragment:nc,shadowmap_pars_vertex:ic,shadowmap_vertex:rc,shadowmask_pars_fragment:ac,skinbase_vertex:oc,skinning_pars_vertex:sc,skinning_vertex:lc,skinnormal_vertex:cc,specularmap_fragment:fc,specularmap_pars_fragment:uc,tonemapping_fragment:dc,tonemapping_pars_fragment:pc,transmission_fragment:hc,transmission_pars_fragment:mc,uv_pars_fragment:_c,uv_pars_vertex:gc,uv_vertex:vc,worldpos_vertex:Sc,background_vert:Ec,background_frag:Mc,backgroundCube_vert:xc,backgroundCube_frag:Tc,cube_vert:Ac,cube_frag:Rc,depth_vert:bc,depth_frag:Cc,distance_vert:Lc,distance_frag:Pc,equirect_vert:wc,equirect_frag:Dc,linedashed_vert:Uc,linedashed_frag:Nc,meshbasic_vert:Ic,meshbasic_frag:yc,meshlambert_vert:Fc,meshlambert_frag:Oc,meshmatcap_vert:Bc,meshmatcap_frag:Gc,meshnormal_vert:Hc,meshnormal_frag:Vc,meshphong_vert:Wc,meshphong_frag:zc,meshphysical_vert:kc,meshphysical_frag:Xc,meshtoon_vert:qc,meshtoon_frag:Kc,points_vert:Yc,points_frag:Zc,shadow_vert:$c,shadow_frag:Qc,sprite_vert:Jc,sprite_frag:jc};class Ai extends zt{constructor(n=1,t={}){super(n,n,t),this.isWebGLCubeRenderTarget=!0;const i={width:n,height:n,depth:1},a=[i,i,i,i,i,i];this.texture=new va(a),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(n,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},a=new kn(5,5,5),r=new dn({name:"CubemapFromEquirect",uniforms:ui(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:At,blending:cn});r.uniforms.tEquirect.value=t;const s=new on(a,r),S=t.minFilter;return t.minFilter===Cn&&(t.minFilter=Ft),new Mi(1,10,this).update(n,s),t.minFilter=S,s.geometry.dispose(),s.material.dispose(),this}clear(n,t=!0,i=!0,a=!0){const r=n.getRenderTarget();for(let s=0;s<6;s++)n.setRenderTarget(this,s),n.clear(t,i,a);n.setRenderTarget(r)}}class Na{constructor(n,t){this._renderer=n,this._name=t,this._cubeCamera=new Mi(1,10,null),this._boxMesh=new on(new kn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(n,t){let i;return n.mapping===un||n.mapping===an?(this._cubemapMaterial===null&&(this._cubemapMaterial=Lr(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Cr(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=n,this.render(t,0,i),t}render(n,t,i){const a=this._boxMesh,r=this._cubeCamera;a.material=i,r.renderTarget=n,r.activeMipmapLevel=t;const s=n.width>>t;n.viewport.set(0,0,s,s),r.update(this._renderer,a),n.viewport.set(0,0,n.width,n.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Lr(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Cr(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(n){this._boxMesh.material=n,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Wn(e,n,t){return new Ai(e,{minFilter:Cn,generateMipmaps:n,type:Yt,colorSpace:ca,depthBuffer:t})}function _n(e,n,t){return new dn({name:e,uniforms:n,vertexShader:ye.cube_vert,fragmentShader:t,side:At,blending:cn,depthTest:!1,depthWrite:!1})}function Cr(e){return _n(e+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Lr(e){return _n(e+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const ef=256,Pr=256,tf=512;class nf{constructor(n){this._cubeMapGenerator=new Na(n,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(n,t,i=null){const a=t*9-1,r=(a<0?Math.max(a+1,0):Math.pow(2,a))/64,s=Math.min(Math.max(ci(6/r),16),ef),S=Math.min(2*s,Pr),v=2/S,E=2/s,_=Math.max(Math.sqrt(Math.max(r*r-E*E/3-v*v/6,0)),.25*E);i!==null&&i.width!==s&&(i.dispose(),i=null),i===null&&(i=Wn(s,!1,!1),i.texture.minFilter=Ft);const g=this._getSourceTarget(n);this._blurMaterial===null&&(this._blurMaterial=rf());const p=this._blurMaterial.uniforms;return p.envMap.value=g.texture,p.falloff.value=-.5/(_*_),p.level.value=Math.log2(g.width/S),p.sourceSize.value=S,p.radius.value=s>16?Math.ceil(4*_/v):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(n){const t=n.image,a=n.mapping===un||n.mapping===an?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ci(a),Pr),tf);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Wn(r,!0,!1)),this._cubeMapGenerator.fromTexture(n,this._sourceTarget),this._sourceTarget}}function rf(){return _n("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const he={common:{diffuse:{value:new et(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new Mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new et(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new et(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new et(16777215)},opacity:{value:1},center:{value:new Mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},Gt={basic:{uniforms:St([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.fog]),vertexShader:ye.meshbasic_vert,fragmentShader:ye.meshbasic_frag},lambert:{uniforms:St([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new et(0)},envMapIntensity:{value:1}}]),vertexShader:ye.meshlambert_vert,fragmentShader:ye.meshlambert_frag},phong:{uniforms:St([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new et(0)},specular:{value:new et(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ye.meshphong_vert,fragmentShader:ye.meshphong_frag},standard:{uniforms:St([he.common,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.roughnessmap,he.metalnessmap,he.fog,he.lights,{emissive:{value:new et(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag},toon:{uniforms:St([he.common,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.gradientmap,he.fog,he.lights,{emissive:{value:new et(0)}}]),vertexShader:ye.meshtoon_vert,fragmentShader:ye.meshtoon_frag},matcap:{uniforms:St([he.common,he.bumpmap,he.normalmap,he.displacementmap,he.fog,{matcap:{value:null}}]),vertexShader:ye.meshmatcap_vert,fragmentShader:ye.meshmatcap_frag},points:{uniforms:St([he.points,he.fog]),vertexShader:ye.points_vert,fragmentShader:ye.points_frag},dashed:{uniforms:St([he.common,he.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ye.linedashed_vert,fragmentShader:ye.linedashed_frag},depth:{uniforms:St([he.common,he.displacementmap]),vertexShader:ye.depth_vert,fragmentShader:ye.depth_frag},normal:{uniforms:St([he.common,he.bumpmap,he.normalmap,he.displacementmap,{opacity:{value:1}}]),vertexShader:ye.meshnormal_vert,fragmentShader:ye.meshnormal_frag},sprite:{uniforms:St([he.sprite,he.fog]),vertexShader:ye.sprite_vert,fragmentShader:ye.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ye.background_vert,fragmentShader:ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:ye.backgroundCube_vert,fragmentShader:ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ye.cube_vert,fragmentShader:ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ye.equirect_vert,fragmentShader:ye.equirect_frag},distance:{uniforms:St([he.common,he.displacementmap,{referencePosition:{value:new He},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ye.distance_vert,fragmentShader:ye.distance_frag},shadow:{uniforms:St([he.lights,he.fog,{color:{value:new et(0)},opacity:{value:1}}]),vertexShader:ye.shadow_vert,fragmentShader:ye.shadow_frag}};Gt.physical={uniforms:St([Gt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new Mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Be},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new et(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new Mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new et(0)},specularColor:{value:new et(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new Mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:ye.meshphysical_vert,fragmentShader:ye.meshphysical_frag};const In={r:0,b:0,g:0},af=new fn,Ia=new Be;Ia.set(-1,0,0,0,1,0,0,0,1);function of(e,n,t,i,a,r){const s=new et(0);let S=a===!0?0:1,v,E,_=null,g=0,p=null,A=new WeakMap,M=null;function L(b){let m=b.isScene===!0?b.background:null;if(m&&m.isTexture){const o=m.mapping;(o===un||o===an||o===Bn||o===Gn)&&b.backgroundBlurriness>0&&m.isPMREMTexture===!1?m=u(b):m=n.get(m)}return m}function u(b){const m=b.background;let o=A.get(b);o===void 0&&(o={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){o.texture.removeEventListener("dispose",o.onTextureDispose),o.texture=null,o.renderTarget.dispose(),o.renderTarget=null}},A.set(b,o));const d=b.backgroundBlurriness;if(o.texture!==m||o.version!==m.pmremVersion||o.blurriness!==d){const B=m.image;if(!(B&&(m.isCubeTexture===!0?B.length===6&&B.includes(void 0)===!1:B.height>0)))return null;M===null&&(M=new nf(e)),o.renderTarget=M.fromTexture(m,d,o.renderTarget),o.texture!==m&&(o.texture!==null&&o.texture.removeEventListener("dispose",o.onTextureDispose),m.addEventListener("dispose",o.onTextureDispose),o.texture=m),o.version=m.pmremVersion,o.blurriness=d}return o.renderTarget.texture}function f(b){let m=!1;const o=L(b);o===null?U(s,S):o&&o.isColor&&(U(o,1),m=!0);const d=e.xr.getEnvironmentBlendMode();d==="additive"?t.buffers.color.setClear(0,0,0,1,r):d==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(e.autoClear||m)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function T(b,m){const o=L(m);o&&o.isCubeTexture?(E===void 0&&(E=new on(new kn(1,1,1),new dn({name:"BackgroundCubeMaterial",uniforms:ui(Gt.backgroundCube.uniforms),vertexShader:Gt.backgroundCube.vertexShader,fragmentShader:Gt.backgroundCube.fragmentShader,side:At,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),E.geometry.deleteAttribute("normal"),E.geometry.deleteAttribute("uv"),E.onBeforeRender=function(d,B,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(E.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(E)),E.material.uniforms.envMap.value=o,E.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,E.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,E.material.uniforms.backgroundRotation.value.setFromMatrix4(af.makeRotationFromEuler(m.backgroundRotation)).transpose(),o.isRenderTargetTexture===!1&&E.material.uniforms.backgroundRotation.value.premultiply(Ia),E.material.toneMapped=tt.getTransfer(o.colorSpace)!==Ke,(_!==o||g!==o.version||p!==e.toneMapping)&&(E.material.needsUpdate=!0,_=o,g=o.version,p=e.toneMapping),E.layers.enableAll(),b.unshift(E,E.geometry,E.material,0,0,null)):o&&o.isTexture&&(v===void 0&&(v=new on(new _a(2,2),new dn({name:"BackgroundMaterial",uniforms:ui(Gt.background.uniforms),vertexShader:Gt.background.vertexShader,fragmentShader:Gt.background.fragmentShader,side:Ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),v.geometry.deleteAttribute("normal"),Object.defineProperty(v.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(v)),v.material.uniforms.t2D.value=o,v.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,v.material.toneMapped=tt.getTransfer(o.colorSpace)!==Ke,o.matrixAutoUpdate===!0&&o.updateMatrix(),v.material.uniforms.uvTransform.value.copy(o.matrix),(_!==o||g!==o.version||p!==e.toneMapping)&&(v.material.needsUpdate=!0,_=o,g=o.version,p=e.toneMapping),v.layers.enableAll(),b.unshift(v,v.geometry,v.material,0,0,null))}function U(b,m){b.getRGB(In,ga(e)),t.buffers.color.setClear(In.r,In.g,In.b,m,r)}function P(){E!==void 0&&(E.geometry.dispose(),E.material.dispose(),E=void 0),v!==void 0&&(v.geometry.dispose(),v.material.dispose(),v=void 0),A=new WeakMap,M!==null&&(M.dispose(),M=null)}return{getClearColor:function(){return s},setClearColor:function(b,m=1){s.set(b),S=m,U(s,S)},getClearAlpha:function(){return S},setClearAlpha:function(b){S=b,U(s,S)},render:f,addToRenderList:T,dispose:P}}function sf(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},a=p(null);let r=a,s=!1;function S(N,H,D,G,Y){let K=!1;const F=g(N,G,D,H);r!==F&&(r=F,E(r.object)),K=A(N,G,D,Y),K&&M(N,G,D,Y),Y!==null&&n.update(Y,e.ELEMENT_ARRAY_BUFFER),(K||s)&&(s=!1,P(N,H,D,G),Y!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(Y).buffer))}function v(){return e.createVertexArray()}function E(N){return e.bindVertexArray(N)}function _(N){return e.deleteVertexArray(N)}function g(N,H,D,G){const Y=G.wireframe===!0;let K=i[H.id];K===void 0&&(K={},i[H.id]=K);const F=N.isInstancedMesh===!0?N.id:0;let $=K[F];$===void 0&&($={},K[F]=$);let z=$[D.id];z===void 0&&(z={},$[D.id]=z);let ee=z[Y];return ee===void 0&&(ee=p(v()),z[Y]=ee),ee}function p(N){const H=[],D=[],G=[];for(let Y=0;Y<t;Y++)H[Y]=0,D[Y]=0,G[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:H,enabledAttributes:D,attributeDivisors:G,object:N,attributes:{},index:null}}function A(N,H,D,G){const Y=r.attributes,K=H.attributes;let F=0;const $=D.getAttributes();for(const z in $)if($[z].location>=0){const de=Y[z];let _e=K[z];if(_e===void 0&&(z==="instanceMatrix"&&N.instanceMatrix&&(_e=N.instanceMatrix),z==="instanceColor"&&N.instanceColor&&(_e=N.instanceColor)),de===void 0||de.attribute!==_e||_e&&de.data!==_e.data)return!0;F++}return r.attributesNum!==F||r.index!==G}function M(N,H,D,G){const Y={},K=H.attributes;let F=0;const $=D.getAttributes();for(const z in $)if($[z].location>=0){let de=K[z];de===void 0&&(z==="instanceMatrix"&&N.instanceMatrix&&(de=N.instanceMatrix),z==="instanceColor"&&N.instanceColor&&(de=N.instanceColor));const _e={};_e.attribute=de,de&&de.data&&(_e.data=de.data),Y[z]=_e,F++}r.attributes=Y,r.attributesNum=F,r.index=G}function L(){const N=r.newAttributes;for(let H=0,D=N.length;H<D;H++)N[H]=0}function u(N){f(N,0)}function f(N,H){const D=r.newAttributes,G=r.enabledAttributes,Y=r.attributeDivisors;D[N]=1,G[N]===0&&(e.enableVertexAttribArray(N),G[N]=1),Y[N]!==H&&(e.vertexAttribDivisor(N,H),Y[N]=H)}function T(){const N=r.newAttributes,H=r.enabledAttributes;for(let D=0,G=H.length;D<G;D++)H[D]!==N[D]&&(e.disableVertexAttribArray(D),H[D]=0)}function U(N,H,D,G,Y,K,F){F===!0?e.vertexAttribIPointer(N,H,D,Y,K):e.vertexAttribPointer(N,H,D,G,Y,K)}function P(N,H,D,G){L();const Y=G.attributes,K=D.getAttributes(),F=H.defaultAttributeValues;for(const $ in K){const z=K[$];if(z.location>=0){let ee=Y[$];if(ee===void 0&&($==="instanceMatrix"&&N.instanceMatrix&&(ee=N.instanceMatrix),$==="instanceColor"&&N.instanceColor&&(ee=N.instanceColor)),ee!==void 0){const de=ee.normalized,_e=ee.itemSize,Pe=n.get(ee);if(Pe===void 0)continue;const W=Pe.buffer,te=Pe.type,ge=Pe.bytesPerElement,Te=te===e.INT||te===e.UNSIGNED_INT||ee.gpuType===Ea;if(ee.isInterleavedBufferAttribute){const pe=ee.data,De=pe.isInterleavedBuffer===!0?pe.stride:pe.itemSize,st=ee.offset;if(pe.isInstancedInterleavedBuffer||pe.isInstancedBufferAttribute){for(let Re=0;Re<z.locationSize;Re++)f(z.location+Re,pe.meshPerAttribute);N.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let Re=0;Re<z.locationSize;Re++)u(z.location+Re);e.bindBuffer(e.ARRAY_BUFFER,W);for(let Re=0;Re<z.locationSize;Re++)U(z.location+Re,_e/z.locationSize,te,de,De*ge,(st+_e/z.locationSize*Re)*ge,Te)}else{if(ee.isInstancedBufferAttribute){for(let pe=0;pe<z.locationSize;pe++)f(z.location+pe,ee.meshPerAttribute);N.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let pe=0;pe<z.locationSize;pe++)u(z.location+pe);e.bindBuffer(e.ARRAY_BUFFER,W);for(let pe=0;pe<z.locationSize;pe++)U(z.location+pe,_e/z.locationSize,te,de,_e*ge,_e/z.locationSize*pe*ge,Te)}}else if(F!==void 0){const de=F[$];if(de!==void 0)switch(de.length){case 2:e.vertexAttrib2fv(z.location,de);break;case 3:e.vertexAttrib3fv(z.location,de);break;case 4:e.vertexAttrib4fv(z.location,de);break;default:e.vertexAttrib1fv(z.location,de)}}}}T()}function b(){B();for(const N in i){const H=i[N];for(const D in H){const G=H[D];for(const Y in G){const K=G[Y];for(const F in K)_(K[F].object),delete K[F];delete G[Y]}}delete i[N]}}function m(N){if(i[N.id]===void 0)return;const H=i[N.id];for(const D in H){const G=H[D];for(const Y in G){const K=G[Y];for(const F in K)_(K[F].object),delete K[F];delete G[Y]}}delete i[N.id]}function o(N){for(const H in i){const D=i[H];for(const G in D){const Y=D[G];if(Y[N.id]===void 0)continue;const K=Y[N.id];for(const F in K)_(K[F].object),delete K[F];delete Y[N.id]}}}function d(N){for(const H in i){const D=i[H],G=N.isInstancedMesh===!0?N.id:0,Y=D[G];if(Y!==void 0){for(const K in Y){const F=Y[K];for(const $ in F)_(F[$].object),delete F[$];delete Y[K]}delete D[G],Object.keys(D).length===0&&delete i[H]}}}function B(){x(),s=!0,r!==a&&(r=a,E(r.object))}function x(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:S,reset:B,resetDefaultState:x,dispose:b,releaseStatesOfGeometry:m,releaseStatesOfObject:d,releaseStatesOfProgram:o,initAttributes:L,enableAttribute:u,disableUnusedAttributes:T}}function lf(e,n,t){let i;function a(v){i=v}function r(v,E){e.drawArrays(i,v,E),t.update(E,i,1)}function s(v,E,_){_!==0&&(e.drawArraysInstanced(i,v,E,_),t.update(E,i,_))}function S(v,E,_){if(_===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,v,0,E,0,_);let p=0;for(let A=0;A<_;A++)p+=E[A];t.update(p,i,1)}this.setMode=a,this.render=r,this.renderInstances=s,this.renderMultiDraw=S}function cf(e,n,t,i){let a;function r(){if(a!==void 0)return a;if(n.has("EXT_texture_filter_anisotropic")===!0){const o=n.get("EXT_texture_filter_anisotropic");a=e.getParameter(o.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function s(o){return!(o!==jt&&i.convert(o)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function S(o){const d=o===Yt&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(o!==Ht&&o!==Vt&&!d&&i.convert(o)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function v(o){if(o==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";o="mediump"}return o==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let E=t.precision!==void 0?t.precision:"highp";const _=v(E);_!==E&&(ke("WebGLRenderer:",E,"not supported, using",_,"instead."),E=_);const g=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control"),p=t.logarithmicDepthBuffer===!0&&g===!1;t.reversedDepthBuffer===!0&&g===!1&&ke("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&g===!0&&ke("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const A=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),M=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),L=e.getParameter(e.MAX_TEXTURE_SIZE),u=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),f=e.getParameter(e.MAX_VERTEX_ATTRIBS),T=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),U=e.getParameter(e.MAX_VARYING_VECTORS),P=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),b=e.getParameter(e.MAX_SAMPLES),m=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:v,textureFormatReadable:s,textureTypeReadable:S,precision:E,logarithmicDepthBuffer:p,reversedDepthBuffer:g,maxTextures:A,maxVertexTextures:M,maxTextureSize:L,maxCubemapSize:u,maxAttributes:f,maxVertexUniforms:T,maxVaryings:U,maxFragmentUniforms:P,maxSamples:b,samples:m}}function ff(e){const n=this;let t=null,i=0,a=!1,r=!1;const s=new yo,S=new Be,v={value:null,needsUpdate:!1};this.uniform=v,this.numPlanes=0,this.numIntersection=0,this.init=function(g,p){const A=g.length!==0||p||i!==0||a;return a=p,i=g.length,A},this.beginShadows=function(){r=!0,_(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(g,p){t=_(g,p,0)},this.setState=function(g,p,A){const M=g.clippingPlanes,L=g.clipIntersection,u=g.clipShadows,f=e.get(g);if(!a||M===null||M.length===0||r&&!u)r?_(null):E();else{const T=r?0:i,U=T*4;let P=f.clippingState||null;v.value=P,P=_(M,p,U,A);for(let b=0;b!==U;++b)P[b]=t[b];f.clippingState=P,this.numIntersection=L?this.numPlanes:0,this.numPlanes+=T}};function E(){v.value!==t&&(v.value=t,v.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function _(g,p,A,M){const L=g!==null?g.length:0;let u=null;if(L!==0){if(u=v.value,M!==!0||u===null){const f=A+L*4,T=p.matrixWorldInverse;S.getNormalMatrix(T),(u===null||u.length<f)&&(u=new Float32Array(f));for(let U=0,P=A;U!==L;++U,P+=4)s.copy(g[U]).applyMatrix4(T,S),s.normal.toArray(u,P),u[P+3]=s.constant}v.value=u,v.needsUpdate=!0}return n.numPlanes=L,n.numIntersection=0,u}}const wr=256,uf=3,df=20,ya=256,Fa=16,pf=3,hf=new He,mf=new et;class zn{constructor(n){this._renderer=n,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Na(n,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(n,t=0,i=.1,a=100,r={}){const{size:s=256,position:S=hf}=r,v=this._renderer;this._setSize(s);const E=this._allocateTarget(),_=this._getSourceTarget(!0);t>0&&(_.texture.mipmapsAutoUpdate=!1);const g=v.autoClear,p=v.autoClearColor,A=v.autoClearDepth,M=v.autoClearStencil,L=n.background;v.autoClear=!0,v.autoClearColor=!0,v.autoClearDepth=!0,v.autoClearStencil=!0,L===null&&(n.background=v.getClearColor(mf));const u=new Mi(i,a,_);return u.position.copy(S),u.update(v,n),v.autoClear=g,v.autoClearColor=p,v.autoClearDepth=A,v.autoClearStencil=M,n.background=L,t>0&&(_.texture.mipmapsAutoUpdate=!0,this._blur(E,t)),this._applyPMREM(E),E}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(n,t){return t>0?1-Math.sqrt(1-n/t):0}_setSize(n){this._cubeSize=Math.max(wr,ci(n))}_fromTexture(n,t){n.mapping===un||n.mapping===an?this._setSize(n.image.length===0?wr:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4);const i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(n,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){const n=this._cubeSize,t=Wn(n,!1,!1),i=Math.log2(n)-uf;for(let a=0;a<=i;a++)t.texture.mipmaps.push({width:n>>a,height:n>>a});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(n=!1){const t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||n&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Wn(t,!0,n)),this._sourceTarget}_applyPMREM(n){this._ggxMaterial===null&&(this._ggxMaterial=_f(),this._integrationMaterial=gf());const t=this._cubeSize,i=n.texture.mipmaps.length-1,a=this._ggxMaterial.uniforms;a.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Fa);for(let s=0;s<=i;s++){const S=zn.lodToRoughness(s,i);if(s>i-pf)r.roughness.value=S,this._cubeMapGenerator.render(n,s,this._integrationMaterial);else{const v=S>0?Math.log2(t)+.5*Math.log2(6/(ya*Math.pow(S,4)))+.5:0;a.roughness.value=S,a.lodBias.value=v,this._cubeMapGenerator.render(n,s,this._ggxMaterial)}}}_blur(n,t){this._blurMaterial===null&&(this._blurMaterial=vf());const i=this._blurMaterial,a=i.uniforms,r=this._sourceTarget;a.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,a.envMap.value=r.texture,this._cubeMapGenerator.render(n,0,i),a.envMap.value=n.texture,this._cubeMapGenerator.render(r,0,i)}}function _f(){return _n("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ya}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function gf(){return _n("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Fa}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function vf(){return _n("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${df}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Sf(e){let n=new WeakMap,t=new WeakMap,i=null;function a(p,A=!1){return p==null?null:A?s(p):r(p)}function r(p){if(p&&p.isTexture){const A=p.mapping;if(A===Bn||A===Gn)if(n.has(p)){const M=n.get(p).texture;return S(M,p.mapping)}else{const M=p.image;if(M&&M.height>0){const L=new Ai(M.height);return L.fromEquirectangularTexture(e,p),n.set(p,L),p.addEventListener("dispose",E),S(L.texture,p.mapping)}else return null}}return p}function s(p){if(p&&p.isTexture&&p.isPMREMTexture!==!0){const A=p.mapping,M=A===Bn||A===Gn,L=A===un||A===an;if(M||L){let u=t.get(p);const f=u!==void 0?u.texture.pmremVersion:0;if(p.isRenderTargetTexture&&p.pmremVersion!==f)return i===null&&(i=new zn(e)),u=M?i.fromEquirectangular(p,u):i.fromCubemap(p,u),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),u.texture;if(u!==void 0)return u.texture;{const T=p.image;return M&&T&&T.height>0||L&&T&&v(T)?(i===null&&(i=new zn(e)),u=M?i.fromEquirectangular(p):i.fromCubemap(p),u.texture.pmremVersion=p.pmremVersion,t.set(p,u),p.addEventListener("dispose",_),u.texture):null}}}return p}function S(p,A){return A===Bn?p.mapping=un:A===Gn&&(p.mapping=an),p}function v(p){let A=0;const M=6;for(let L=0;L<M;L++)p[L]!==void 0&&A++;return A===M}function E(p){const A=p.target;A.removeEventListener("dispose",E);const M=n.get(A);M!==void 0&&(n.delete(A),M.dispose())}function _(p){const A=p.target;A.removeEventListener("dispose",_);const M=t.get(A);M!==void 0&&(t.delete(A),M.dispose())}function g(){n=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:a,dispose:g}}function Ef(e){const n={};function t(i){if(n[i]!==void 0)return n[i];const a=e.getExtension(i);return n[i]=a,a}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const a=t(i);return a===null&&fa("WebGLRenderer: "+i+" extension not supported."),a}}}function Mf(e,n,t,i){const a={},r=new WeakMap,s=new FinalizationRegistry(M=>delete a[M]);function S(M){v(M.target)}function v(M){M.index!==null&&n.remove(M.index);for(const u in M.attributes)n.remove(M.attributes[u]);M.removeEventListener("dispose",S),delete a[M.id],s.unregister(M);const L=r.get(M);L&&(n.remove(L),r.delete(M)),i.releaseStatesOfGeometry(M),M.isInstancedBufferGeometry===!0&&delete M._maxInstanceCount,t.memory.geometries--}function E(M,L){return a[L.id]!==void 0||(L.addEventListener("dispose",S),a[L.id]=new WeakRef(L),s.register(L,L.id,L),t.memory.geometries++),L}function _(M){const L=M.attributes;for(const u in L)n.update(L[u],e.ARRAY_BUFFER)}function g(M){const L=M.index,u=M.attributes.position;let f=0;if(u===void 0)return;const T=L!==null?L.count:u.count-1,U=u.count>=65535?Ta:Aa,P=new U(Math.ceil(T/3)*6,1),b=P.array;if(L!==null){const o=L.array;f=L.version;for(let d=0,B=0;d<T;d+=3){const x=o[d+0],N=o[d+1],H=o[d+2];b[B++]=x,b[B++]=N,b[B++]=N,b[B++]=H,b[B++]=H,b[B++]=x}}else{f=u.version;for(let o=0,d=0;o<T;o+=3){const B=o+0,x=o+1,N=o+2;b[d++]=B,b[d++]=x,b[d++]=x,b[d++]=N,b[d++]=N,b[d++]=B}}P.version=f;const m=r.get(M);m&&n.remove(m),r.set(M,P)}function p(M){const L=r.get(M);if(L){const u=M.index;u!==null&&L.version<u.version&&g(M)}else g(M);return r.get(M)}function A(){for(const M in a){const L=a[M].deref();L!==void 0&&v(L)}}return{get:E,update:_,getWireframeAttribute:p,dispose:A}}function xf(e,n,t){let i;function a(g){i=g}let r,s;function S(g){r=g.type,s=g.bytesPerElement}function v(g,p){e.drawElements(i,p,r,g*s),t.update(p,i,1)}function E(g,p,A){A!==0&&(e.drawElementsInstanced(i,p,r,g*s,A),t.update(p,i,A))}function _(g,p,A){if(A===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,g,0,A);let L=0;for(let u=0;u<A;u++)L+=p[u];t.update(L,i,1)}this.setMode=a,this.setIndex=S,this.render=v,this.renderInstances=E,this.renderMultiDraw=_}function Tf(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,s,S){switch(t.calls++,s){case e.TRIANGLES:t.triangles+=S*(r/3);break;case e.LINES:t.lines+=S*(r/2);break;case e.LINE_STRIP:t.lines+=S*(r-1);break;case e.LINE_LOOP:t.lines+=S*r;break;case e.POINTS:t.points+=S*r;break;default:je("WebGLInfo: Unknown draw mode:",s);break}}function a(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:a,update:i}}function Af(e,n,t){const i=new WeakMap,a=new Et;function r(s,S,v){const E=s.morphTargetInfluences,_=S.morphAttributes.position||S.morphAttributes.normal||S.morphAttributes.color,g=_!==void 0?_.length:0;let p=i.get(S);if(p===void 0||p.count!==g){let B=function(){o.dispose(),i.delete(S),S.removeEventListener("dispose",B)};p!==void 0&&p.texture.dispose();const A=S.morphAttributes.position!==void 0,M=S.morphAttributes.normal!==void 0,L=S.morphAttributes.color!==void 0,u=S.morphAttributes.position||[],f=S.morphAttributes.normal||[],T=S.morphAttributes.color||[];let U=0;A===!0&&(U=1),M===!0&&(U=2),L===!0&&(U=3);let P=S.attributes.position.count*U,b=1;P>n.maxTextureSize&&(b=Math.ceil(P/n.maxTextureSize),P=n.maxTextureSize);const m=new Float32Array(P*b*4*g),o=new Ma(m,P,b,g);o.type=Vt,o.needsUpdate=!0;const d=U*4;for(let x=0;x<g;x++){const N=u[x],H=f[x],D=T[x],G=P*b*4*x;for(let Y=0;Y<N.count;Y++){const K=Y*d;A===!0&&(a.fromBufferAttribute(N,Y),m[G+K+0]=a.x,m[G+K+1]=a.y,m[G+K+2]=a.z,m[G+K+3]=0),M===!0&&(a.fromBufferAttribute(H,Y),m[G+K+4]=a.x,m[G+K+5]=a.y,m[G+K+6]=a.z,m[G+K+7]=0),L===!0&&(a.fromBufferAttribute(D,Y),m[G+K+8]=a.x,m[G+K+9]=a.y,m[G+K+10]=a.z,m[G+K+11]=D.itemSize===4?a.w:1)}}p={count:g,texture:o,size:new Mt(P,b)},i.set(S,p),S.addEventListener("dispose",B)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)v.getUniforms().setValue(e,"morphTexture",s.morphTexture,t);else{let A=0;for(let L=0;L<E.length;L++)A+=E[L];const M=S.morphTargetsRelative?1:1-A;v.getUniforms().setValue(e,"morphTargetBaseInfluence",M),v.getUniforms().setValue(e,"morphTargetInfluences",E)}v.getUniforms().setValue(e,"morphTargetsTexture",p.texture,t),v.getUniforms().setValue(e,"morphTargetsTextureSize",p.size)}return{update:r}}function Rf(e,n,t,i,a){let r=new WeakMap;function s(E){const _=a.render.frame,g=E.geometry,p=n.get(E,g);if(r.get(p)!==_&&(n.update(p),r.set(p,_)),E.isInstancedMesh&&(E.hasEventListener("dispose",v)===!1&&E.addEventListener("dispose",v),r.get(E)!==_&&(t.update(E.instanceMatrix,e.ARRAY_BUFFER),E.instanceColor!==null&&t.update(E.instanceColor,e.ARRAY_BUFFER),r.set(E,_))),E.isSkinnedMesh){const A=E.skeleton;r.get(A)!==_&&(A.update(),r.set(A,_))}return p}function S(){r=new WeakMap}function v(E){const _=E.target;_.removeEventListener("dispose",v),i.releaseStatesOfObject(_),t.remove(_.instanceMatrix),_.instanceColor!==null&&t.remove(_.instanceColor)}return{update:s,dispose:S}}const bf={[Da]:"LINEAR_TONE_MAPPING",[wa]:"REINHARD_TONE_MAPPING",[Pa]:"CINEON_TONE_MAPPING",[La]:"ACES_FILMIC_TONE_MAPPING",[Ca]:"AGX_TONE_MAPPING",[ba]:"NEUTRAL_TONE_MAPPING",[Ra]:"CUSTOM_TONE_MAPPING"};function Cf(e,n,t,i,a,r){const s=new zt(n,t,{type:e,depthBuffer:a,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let S=null,v=null,E=null;const _=new xi;_.setAttribute("position",new zi([-1,3,0,-1,-1,0,3,-1,0],3)),_.setAttribute("uv",new zi([0,2,0,0,2,0],2));const g=new Go({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),p=new on(_,g),A=new Ho(-1,1,1,-1,0,1);let M=null,L=null,u=!1,f,T=null,U=[],P=!1,b=performance.now();this.setSize=function(m,o){s.setSize(m,o),S!==null&&S.setSize(m,o),v!==null&&v.setSize(m,o);for(let d=0;d<U.length;d++){const B=U[d];B.setSize&&B.setSize(m,o)}},this.setEffects=function(m){U=m,P=U.length>0&&U[0].isRenderPass===!0;const o=s.width,d=s.height;U.length>0&&S===null&&(S=new zt(o,d,{type:Yt,depthBuffer:!1,stencilBuffer:!1}),v=new zt(o,d,{type:Yt,depthBuffer:!1,stencilBuffer:!1}));const B=a===!0&&U.some(x=>x.needsDepthTexture===!0);B!==(s.depthTexture!==null)&&(B===!0&&E===null&&(E=new Pn(o,d),r===!0&&(E.format=Qt,E.type=mn)),s.dispose(),s.depthTexture=B?E:null,s.resolveDepthBuffer=B,s.storeMultisampledDepthBuffer=B);for(let x=0;x<U.length;x++){const N=U[x];N.setSize&&N.setSize(o,d),B&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(E)}},this.begin=function(m,o){if(u||m.toneMapping===Kt&&U.length===0)return!1;if(T=o,o!==null){const d=o.width,B=o.height;(s.width!==d||s.height!==B)&&this.setSize(d,B)}return P===!1&&m.setRenderTarget(s),f=m.toneMapping,m.toneMapping=Kt,!0},this.hasRenderPass=function(){return P},this.end=function(m){m.toneMapping=f,u=!0;const o=performance.now(),d=(o-b)/1e3;b=o;let B=s,x=S;for(let N=0;N<U.length;N++){const H=U[N];H.enabled!==!1&&(H.render(m,x,B,d),H.needsSwap!==!1&&(B=x,x=x===S?v:S))}if(M!==m.outputColorSpace||L!==m.toneMapping){M=m.outputColorSpace,L=m.toneMapping,g.defines={},tt.getTransfer(M)===Ke&&(g.defines.SRGB_TRANSFER="");const N=bf[L];N&&(g.defines[N]=""),g.needsUpdate=!0}g.uniforms.tDiffuse.value=B.texture,m.setRenderTarget(T),m.render(p,A),T=null,u=!1},this.isCompositing=function(){return u},this.dispose=function(){s.dispose(),S!==null&&S.dispose(),v!==null&&v.dispose(),E!==null&&E.dispose(),_.dispose(),g.dispose()}}const Oa=new _s,Ba=new Pn(1,1),Ga=new la(1),Ha=new Ma,Va=new ms,Wa=new va,Dr=[],Ur=[],Nr=new Float32Array(16),Ir=new Float32Array(9),yr=new Float32Array(4);function gn(e,n,t){const i=e[0];if(i<=0||i>0)return e;const a=n*t;let r=Dr[a];if(r===void 0&&(r=new Float32Array(a),Dr[a]=r),n!==0){i.toArray(r,0);for(let s=1,S=0;s!==n;++s)S+=t,e[s].toArray(r,S)}return r}function ut(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function dt(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function Xn(e,n){let t=Ur[n];t===void 0&&(t=new Int32Array(n),Ur[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function Lf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function Pf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ut(t,n))return;e.uniform2fv(this.addr,n),dt(t,n)}}function wf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(ut(t,n))return;e.uniform3fv(this.addr,n),dt(t,n)}}function Df(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ut(t,n))return;e.uniform4fv(this.addr,n),dt(t,n)}}function Uf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ut(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),dt(t,n)}else{if(ut(t,i))return;yr.set(i),e.uniformMatrix2fv(this.addr,!1,yr),dt(t,i)}}function Nf(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ut(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),dt(t,n)}else{if(ut(t,i))return;Ir.set(i),e.uniformMatrix3fv(this.addr,!1,Ir),dt(t,i)}}function If(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(ut(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),dt(t,n)}else{if(ut(t,i))return;Nr.set(i),e.uniformMatrix4fv(this.addr,!1,Nr),dt(t,i)}}function yf(e,n){const t=this.cache;n=Number(n),t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function Ff(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ut(t,n))return;e.uniform2iv(this.addr,n),dt(t,n)}}function Of(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(ut(t,n))return;e.uniform3iv(this.addr,n),dt(t,n)}}function Bf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ut(t,n))return;e.uniform4iv(this.addr,n),dt(t,n)}}function Gf(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function Hf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(ut(t,n))return;e.uniform2uiv(this.addr,n),dt(t,n)}}function Vf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(ut(t,n))return;e.uniform3uiv(this.addr,n),dt(t,n)}}function Wf(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(ut(t,n))return;e.uniform4uiv(this.addr,n),dt(t,n)}}function qn(e){return e.version===0&&(e.compareFunction=sa,e.needsUpdate=!0),e}function zf(e,n,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a);let r;this.type===e.SAMPLER_2D_SHADOW?r=qn(Ba):r=Oa,t.setTexture2D(n||r,a)}function kf(e,n,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a),t.setTexture3D(n||Va,a)}function Xf(e,n,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a);let r;this.type===e.SAMPLER_CUBE_SHADOW?r=qn(Ga):r=Wa,t.setTextureCube(n||r,a)}function qf(e,n,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(e.uniform1i(this.addr,a),i[0]=a),t.setTexture2DArray(n||Ha,a)}function Kf(e){switch(e){case 5126:return Lf;case 35664:return Pf;case 35665:return wf;case 35666:return Df;case 35674:return Uf;case 35675:return Nf;case 35676:return If;case 5124:case 35670:return yf;case 35667:case 35671:return Ff;case 35668:case 35672:return Of;case 35669:case 35673:return Bf;case 5125:return Gf;case 36294:return Hf;case 36295:return Vf;case 36296:return Wf;case 35678:case 36198:case 36298:case 36306:case 35682:return zf;case 35679:case 36299:case 36307:return kf;case 35680:case 36300:case 36308:case 36293:return Xf;case 36289:case 36303:case 36311:case 36292:return qf}}function Yf(e,n){e.uniform1fv(this.addr,n)}function Zf(e,n){const t=gn(n,this.size,2);e.uniform2fv(this.addr,t)}function $f(e,n){const t=gn(n,this.size,3);e.uniform3fv(this.addr,t)}function Qf(e,n){const t=gn(n,this.size,4);e.uniform4fv(this.addr,t)}function Jf(e,n){const t=gn(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function jf(e,n){const t=gn(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function eu(e,n){const t=gn(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function tu(e,n){e.uniform1iv(this.addr,n)}function nu(e,n){e.uniform2iv(this.addr,n)}function iu(e,n){e.uniform3iv(this.addr,n)}function ru(e,n){e.uniform4iv(this.addr,n)}function au(e,n){e.uniform1uiv(this.addr,n)}function ou(e,n){e.uniform2uiv(this.addr,n)}function su(e,n){e.uniform3uiv(this.addr,n)}function lu(e,n){e.uniform4uiv(this.addr,n)}function cu(e,n,t){const i=this.cache,a=n.length,r=Xn(t,a);ut(i,r)||(e.uniform1iv(this.addr,r),dt(i,r));let s;this.type===e.SAMPLER_2D_SHADOW?s=qn(Ba):s=Oa;for(let S=0;S!==a;++S)t.setTexture2D(n[S]||s,r[S])}function fu(e,n,t){const i=this.cache,a=n.length,r=Xn(t,a);ut(i,r)||(e.uniform1iv(this.addr,r),dt(i,r));for(let s=0;s!==a;++s)t.setTexture3D(n[s]||Va,r[s])}function uu(e,n,t){const i=this.cache,a=n.length,r=Xn(t,a);ut(i,r)||(e.uniform1iv(this.addr,r),dt(i,r));let s;this.type===e.SAMPLER_CUBE_SHADOW?s=qn(Ga):s=Wa;for(let S=0;S!==a;++S)t.setTextureCube(n[S]||s,r[S])}function du(e,n,t){const i=this.cache,a=n.length,r=Xn(t,a);ut(i,r)||(e.uniform1iv(this.addr,r),dt(i,r));for(let s=0;s!==a;++s)t.setTexture2DArray(n[s]||Ha,r[s])}function pu(e){switch(e){case 5126:return Yf;case 35664:return Zf;case 35665:return $f;case 35666:return Qf;case 35674:return Jf;case 35675:return jf;case 35676:return eu;case 5124:case 35670:return tu;case 35667:case 35671:return nu;case 35668:case 35672:return iu;case 35669:case 35673:return ru;case 5125:return au;case 36294:return ou;case 36295:return su;case 36296:return lu;case 35678:case 36198:case 36298:case 36306:case 35682:return cu;case 35679:case 36299:case 36307:return fu;case 35680:case 36300:case 36308:case 36293:return uu;case 36289:case 36303:case 36311:case 36292:return du}}class hu{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Kf(t.type)}}class mu{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=pu(t.type)}}class _u{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const a=this.seq;for(let r=0,s=a.length;r!==s;++r){const S=a[r];S.setValue(n,t[S.id],i)}}}const ri=/(\w+)(\])?(\[|\.)?/g;function Fr(e,n){e.seq.push(n),e.map[n.id]=n}function gu(e,n,t){const i=e.name,a=i.length;for(ri.lastIndex=0;;){const r=ri.exec(i),s=ri.lastIndex;let S=r[1];const v=r[2]==="]",E=r[3];if(v&&(S=S|0),E===void 0||E==="["&&s+2===a){Fr(t,E===void 0?new hu(S,e,n):new mu(S,e,n));break}else{let g=t.map[S];g===void 0&&(g=new _u(S),Fr(t,g)),t=g}}}class Hn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const S=n.getActiveUniform(t,s),v=n.getUniformLocation(t,S.name);gu(S,v,this)}const a=[],r=[];for(const s of this.seq)s.type===n.SAMPLER_2D_SHADOW||s.type===n.SAMPLER_CUBE_SHADOW||s.type===n.SAMPLER_2D_ARRAY_SHADOW?a.push(s):r.push(s);a.length>0&&(this.seq=a.concat(r))}setValue(n,t,i,a){const r=this.map[t];r!==void 0&&r.setValue(n,i,a)}setOptional(n,t,i){const a=t[i];a!==void 0&&this.setValue(n,i,a)}static upload(n,t,i,a){for(let r=0,s=t.length;r!==s;++r){const S=t[r],v=i[S.id];v.needsUpdate!==!1&&S.setValue(n,v.value,a)}}static seqWithValue(n,t){const i=[];for(let a=0,r=n.length;a!==r;++a){const s=n[a];s.id in t&&i.push(s)}return i}}function Or(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const vu=37297;let Su=0;function Eu(e,n){const t=e.split(`
`),i=[],a=Math.max(n-6,0),r=Math.min(n+6,t.length);for(let s=a;s<r;s++){const S=s+1;i.push(`${S===n?">":" "} ${S}: ${t[s]}`)}return i.join(`
`)}const Br=new Be;function Mu(e){tt._getMatrix(Br,tt.workingColorSpace,e);const n=`mat3( ${Br.elements.map(t=>t.toFixed(4))} )`;switch(tt.getTransfer(e)){case xa:return[n,"LinearTransferOETF"];case Ke:return[n,"sRGBTransferOETF"];default:return ke("WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function Gr(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),r=(e.getShaderInfoLog(n)||"").trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const S=parseInt(s[1]);return t.toUpperCase()+`

`+r+`

`+Eu(e.getShaderSource(n),S)}else return r}function xu(e,n){const t=Mu(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Tu={[Da]:"Linear",[wa]:"Reinhard",[Pa]:"Cineon",[La]:"ACESFilmic",[Ca]:"AgX",[ba]:"Neutral",[Ra]:"Custom"};function Au(e,n){const t=Tu[n];return t===void 0?(ke("WebGLProgram: Unsupported toneMapping:",n),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const yn=new He;function Ru(){tt.getLuminanceCoefficients(yn);const e=yn.x.toFixed(4),n=yn.y.toFixed(4),t=yn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function bu(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rn).join(`
`)}function Cu(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function Lu(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let a=0;a<i;a++){const r=e.getActiveAttrib(n,a),s=r.name;let S=1;r.type===e.FLOAT_MAT2&&(S=2),r.type===e.FLOAT_MAT3&&(S=3),r.type===e.FLOAT_MAT4&&(S=4),t[s]={type:r.type,location:e.getAttribLocation(n,s),locationSize:S}}return t}function Rn(e){return e!==""}function Hr(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,n.numSunLights).replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,n.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,n.numLightProbeGrids)}function Vr(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const Pu=/^[ \t]*#include +<([\w\d./]+)>/gm;function hi(e){return e.replace(Pu,wu)}function wu(e,n){const t=ye[n];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+n+">");return hi(t)}const Du=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wr(e){return e.replace(Du,Uu)}function Uu(e,n,t,i){let a="";for(let r=parseInt(n);r<parseInt(t);r++)a+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return a}function zr(e){let n=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}const Nu={[Fn]:"SHADOWMAP_TYPE_PCF",[An]:"SHADOWMAP_TYPE_VSM"};function Iu(e){return Nu[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const yu={[an]:"ENVMAP_MODE_REFRACTION"};function Fu(e){return e.envMap===!1?"ENVMAP_MODE_REFLECTION":yu[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Ou={[hs]:"ENVMAP_BLENDING_MULTIPLY",[ps]:"ENVMAP_BLENDING_MIX",[ds]:"ENVMAP_BLENDING_ADD"};function Bu(e){return e.envMap===!1?"ENVMAP_BLENDING_NONE":Ou[e.combine]||"ENVMAP_BLENDING_NONE"}function Gu(e,n,t,i){const a=e.getContext(),r=t.defines;let s=t.vertexShader,S=t.fragmentShader;const v=Iu(t),E=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",_=Fu(t),g=Bu(t),p=bu(t),A=Cu(r),M=a.createProgram();let L,u,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(L=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,A].filter(Rn).join(`
`),L.length>0&&(L+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,A].filter(Rn).join(`
`),u.length>0&&(u+=`
`)):(L=[zr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,A,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+_:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+v:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rn).join(`
`),u=[zr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,A,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+E:"",t.envMap?"#define "+_:"",t.envMap?"#define "+g:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+v:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Kt?"#define TONE_MAPPING":"",t.toneMapping!==Kt?ye.tonemapping_pars_fragment:"",t.toneMapping!==Kt?Au("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ye.colorspace_pars_fragment,xu("linearToOutputTexel",t.outputColorSpace),Ru(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Rn).join(`
`)),s=hi(s),s=Hr(s,t),s=Vr(s,t),S=hi(S),S=Hr(S,t),S=Vr(S,t),s=Wr(s),S=Wr(S),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,L=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+L,u=["#define varying in",t.glslVersion===br?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===br?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const T=f+L+s,U=f+u+S,P=Or(a,a.VERTEX_SHADER,T),b=Or(a,a.FRAGMENT_SHADER,U);a.attachShader(M,P),a.attachShader(M,b),t.index0AttributeName!==void 0?a.bindAttribLocation(M,0,t.index0AttributeName):t.hasPositionAttribute===!0&&a.bindAttribLocation(M,0,"position"),a.linkProgram(M);function m(x){if(e.debug.checkShaderErrors){const N=a.getProgramInfoLog(M)||"",H=a.getShaderInfoLog(P)||"",D=a.getShaderInfoLog(b)||"",G=N.trim(),Y=H.trim(),K=D.trim();let F=!0,$=!0;if(a.getProgramParameter(M,a.LINK_STATUS)===!1)if(F=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(a,M,P,b);else{const z=Gr(a,P,"vertex"),ee=Gr(a,b,"fragment");je("WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(M,a.VALIDATE_STATUS)+`

Material Name: `+x.name+`
Material Type: `+x.type+`

Program Info Log: `+G+`
`+z+`
`+ee)}else G!==""?ke("WebGLProgram: Program Info Log:",G):(Y===""||K==="")&&($=!1);$&&(x.diagnostics={runnable:F,programLog:G,vertexShader:{log:Y,prefix:L},fragmentShader:{log:K,prefix:u}})}a.deleteShader(P),a.deleteShader(b),o=new Hn(a,M),d=Lu(a,M)}let o;this.getUniforms=function(){return o===void 0&&m(this),o};let d;this.getAttributes=function(){return d===void 0&&m(this),d};let B=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return B===!1&&(B=a.getProgramParameter(M,vu)),B},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(M),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Su++,this.cacheKey=n,this.usedTimes=1,this.program=M,this.vertexShader=P,this.fragmentShader=b,this}let Hu=0;class Vu{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n,t,i){const a=this._getShaderCacheForMaterial(n);return a.has(t)===!1&&(a.add(t),t.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderStage(n){return this._getShaderStage(n.vertexShader)}getFragmentShaderStage(n){return this._getShaderStage(n.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new Wu(n),t.set(n,i)),i}}class Wu{constructor(n){this.id=Hu++,this.code=n,this.usedTimes=0}}function zu(e){return e===pn||e===di||e===pi}function ku(e,n,t,i,a,r){const s=new fs,S=new Vu,v=new Set,E=[],_=new Map,g=i.logarithmicDepthBuffer,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function A(o){return v.add(o),o===0?"uv":`uv${o}`}function M(o,d,B,x,N,H){const D=x.fog,G=N.geometry,Y=o.isMeshStandardMaterial||o.isMeshLambertMaterial||o.isMeshPhongMaterial?x.environment:null,K=o.isMeshStandardMaterial||o.isMeshLambertMaterial&&!o.envMap||o.isMeshPhongMaterial&&!o.envMap,F=n.get(o.envMap||Y,K),$=p[o.type];let z=i.precision;o.precision!==null&&(z=i.getMaxPrecision(o.precision),z!==o.precision&&ke("WebGLProgram.getParameters:",o.precision,"not supported, using",z,"instead."));const ee=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,de=ee!==void 0?ee.length:0;let _e=0;G.morphAttributes.position!==void 0&&(_e=1),G.morphAttributes.normal!==void 0&&(_e=2),G.morphAttributes.color!==void 0&&(_e=3);let Pe,W,te,ge;if($){const ue=Gt[$];Pe=ue.vertexShader,W=ue.fragmentShader}else{Pe=o.vertexShader,W=o.fragmentShader;const ue=S.getVertexShaderStage(o),Ie=S.getFragmentShaderStage(o);S.update(o,ue,Ie),te=ue.id,ge=Ie.id}const Te=e.getRenderTarget(),pe=e.state.buffers.depth.getReversed(),De=N.isInstancedMesh===!0,st=N.isBatchedMesh===!0,Re=!!o.map,Ve=!!o.matcap,ze=!!F,Ne=ze&&F.isPMREMTexture===!0,at=!!o.aoMap,nt=!!o.lightMap,Rt=!!o.bumpMap&&o.wireframe===!1,$e=!!o.normalMap,Ut=!!o.displacementMap,mt=!!o.emissiveMap,xt=!!o.metalnessMap,bt=!!o.roughnessMap,Ct=o.anisotropy>0,w=o.clearcoat>0,Lt=o.diffuseRoughness>0,Qe=o.dispersion>0,Je=o.retroreflectivity>0,ae=o.iridescence>0,lt=o.sheen>0,be=o.transmission>0,we=Ct&&!!o.anisotropyMap,h=w&&!!o.clearcoatMap,l=w&&!!o.clearcoatNormalMap,I=w&&!!o.clearcoatRoughnessMap,Q=Lt&&!!o.diffuseRoughnessMap,Z=ae&&!!o.iridescenceMap,ie=ae&&!!o.iridescenceThicknessMap,oe=lt&&!!o.sheenColorMap,X=lt&&!!o.sheenRoughnessMap,q=!!o.specularMap,re=!!o.specularColorMap,ve=!!o.specularIntensityMap,R=be&&!!o.transmissionMap,k=be&&!!o.thicknessMap,J=!!o.gradientMap,ne=!!o.alphaMap,ce=o.alphaTest>0,fe=!!o.alphaHash,Ce=!!o.extensions;let j=Kt;o.toneMapped&&(Te===null||Te.isXRRenderTarget===!0)&&(j=e.toneMapping);const Ue=Ne?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,xe={shaderID:$,shaderType:o.type,shaderName:o.name,vertexShader:Pe,fragmentShader:W,defines:o.defines,customVertexShaderID:te,customFragmentShaderID:ge,isRawShaderMaterial:o.isRawShaderMaterial===!0,glslVersion:o.glslVersion,precision:z,batching:st,batchingColor:st&&N._colorsTexture!==null,instancing:De,instancingColor:De&&N.instanceColor!==null,instancingMorph:De&&N.morphTexture!==null,outputColorSpace:Te===null?e.outputColorSpace:Te.isXRRenderTarget===!0?Te.texture.colorSpace:tt.workingColorSpace,alphaToCoverage:!!o.alphaToCoverage,map:Re,matcap:Ve,envMap:ze,envMapMode:ze&&F.mapping,envMapPMREM:Ne,envMapMaxLod:Ne?Ue.length-1:null,envMapSize:Ne?Ue[0].width:null,aoMap:at,lightMap:nt,bumpMap:Rt,normalMap:$e,displacementMap:Ut,emissiveMap:mt,normalMapObjectSpace:$e&&o.normalMapType===ns,normalMapTangentSpace:$e&&o.normalMapType===Yi,packedNormalMap:$e&&o.normalMapType===Yi&&zu(o.normalMap.format),metalnessMap:xt,roughnessMap:bt,anisotropy:Ct,anisotropyMap:we,clearcoat:w,clearcoatMap:h,clearcoatNormalMap:l,clearcoatRoughnessMap:I,diffuseRoughness:Lt,diffuseRoughnessMap:Q,dispersion:Qe,retroreflection:Je,iridescence:ae,iridescenceMap:Z,iridescenceThicknessMap:ie,sheen:lt,sheenColorMap:oe,sheenRoughnessMap:X,specularMap:q,specularColorMap:re,specularIntensityMap:ve,transmission:be,transmissionMap:R,thicknessMap:k,gradientMap:J,opaque:o.transparent===!1&&o.blending===On&&o.alphaToCoverage===!1,alphaMap:ne,alphaTest:ce,alphaHash:fe,combine:o.combine,mapUv:Re&&A(o.map.channel),aoMapUv:at&&A(o.aoMap.channel),lightMapUv:nt&&A(o.lightMap.channel),bumpMapUv:Rt&&A(o.bumpMap.channel),normalMapUv:$e&&A(o.normalMap.channel),displacementMapUv:Ut&&A(o.displacementMap.channel),emissiveMapUv:mt&&A(o.emissiveMap.channel),metalnessMapUv:xt&&A(o.metalnessMap.channel),roughnessMapUv:bt&&A(o.roughnessMap.channel),anisotropyMapUv:we&&A(o.anisotropyMap.channel),clearcoatMapUv:h&&A(o.clearcoatMap.channel),clearcoatNormalMapUv:l&&A(o.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:I&&A(o.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Q&&A(o.diffuseRoughnessMap.channel),iridescenceMapUv:Z&&A(o.iridescenceMap.channel),iridescenceThicknessMapUv:ie&&A(o.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&A(o.sheenColorMap.channel),sheenRoughnessMapUv:X&&A(o.sheenRoughnessMap.channel),specularMapUv:q&&A(o.specularMap.channel),specularColorMapUv:re&&A(o.specularColorMap.channel),specularIntensityMapUv:ve&&A(o.specularIntensityMap.channel),transmissionMapUv:R&&A(o.transmissionMap.channel),thicknessMapUv:k&&A(o.thicknessMap.channel),alphaMapUv:ne&&A(o.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&($e||Ct),vertexNormals:!!G.attributes.normal,vertexColors:o.vertexColors,vertexAlphas:o.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!G.attributes.uv&&(Re||ne),fog:!!D,useFog:o.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:o.wireframe===!1&&(o.flatShading===!0||G.attributes.normal===void 0&&$e===!1&&(o.isMeshLambertMaterial||o.isMeshPhongMaterial||o.isMeshStandardMaterial||o.isMeshPhysicalMaterial)),sizeAttenuation:o.sizeAttenuation===!0,logarithmicDepthBuffer:g,reversedDepthBuffer:pe,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:G.attributes.position!==void 0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:de,morphTextureStride:_e,numSunLights:d.sun.length,numDirLights:d.directional.length,numPointLights:d.point.length,numSpotLights:d.spot.length,numSpotLightMaps:d.spotLightMap.length,numRectAreaLights:d.rectArea.length,numHemiLights:d.hemi.length,numSunLightShadows:d.sunShadowMap.length,numDirLightShadows:d.directionalShadowMap.length,numPointLightShadows:d.pointShadowMap.length,numSpotLightShadows:d.spotShadowMap.length,numSpotLightShadowsWithMaps:d.numSpotLightShadowsWithMaps,numLightProbeGrids:H.filter(ue=>ue.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:o.dithering,shadowMapEnabled:e.shadowMap.enabled&&B.length>0,shadowMapType:e.shadowMap.type,toneMapping:j,decodeVideoTexture:Re&&o.map.isVideoTexture===!0&&tt.getTransfer(o.map.colorSpace)===Ke,decodeVideoTextureEmissive:mt&&o.emissiveMap.isVideoTexture===!0&&tt.getTransfer(o.emissiveMap.colorSpace)===Ke,premultipliedAlpha:o.premultipliedAlpha,doubleSided:o.side===qt,flipSided:o.side===At,useDepthPacking:o.depthPacking>=0,depthPacking:o.depthPacking||0,index0AttributeName:o.index0AttributeName,extensionClipCullDistance:Ce&&o.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ce&&o.extensions.multiDraw===!0||st)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:o.customProgramCacheKey()};return xe.vertexUv1s=v.has(1),xe.vertexUv2s=v.has(2),xe.vertexUv3s=v.has(3),v.clear(),xe}function L(o){const d=[];if(o.shaderID?d.push(o.shaderID):(d.push(o.customVertexShaderID),d.push(o.customFragmentShaderID)),o.defines!==void 0)for(const B in o.defines)d.push(B),d.push(o.defines[B]);return o.isRawShaderMaterial===!1&&(u(d,o),f(d,o)),d.push(o.customProgramCacheKey),d.join()}function u(o,d){o.push(d.precision),o.push(d.outputColorSpace),o.push(d.envMapMode),o.push(d.envMapPMREM),o.push(d.envMapMaxLod),o.push(d.envMapSize),o.push(d.mapUv),o.push(d.alphaMapUv),o.push(d.lightMapUv),o.push(d.aoMapUv),o.push(d.bumpMapUv),o.push(d.normalMapUv),o.push(d.displacementMapUv),o.push(d.emissiveMapUv),o.push(d.metalnessMapUv),o.push(d.roughnessMapUv),o.push(d.anisotropyMapUv),o.push(d.clearcoatMapUv),o.push(d.clearcoatNormalMapUv),o.push(d.clearcoatRoughnessMapUv),o.push(d.diffuseRoughnessMapUv),o.push(d.iridescenceMapUv),o.push(d.iridescenceThicknessMapUv),o.push(d.sheenColorMapUv),o.push(d.sheenRoughnessMapUv),o.push(d.specularMapUv),o.push(d.specularColorMapUv),o.push(d.specularIntensityMapUv),o.push(d.transmissionMapUv),o.push(d.thicknessMapUv),o.push(d.combine),o.push(d.fogExp2),o.push(d.sizeAttenuation),o.push(d.morphTargetsCount),o.push(d.numSunLights),o.push(d.numDirLights),o.push(d.numPointLights),o.push(d.numSpotLights),o.push(d.numSpotLightMaps),o.push(d.numHemiLights),o.push(d.numRectAreaLights),o.push(d.numSunLightShadows),o.push(d.numDirLightShadows),o.push(d.numPointLightShadows),o.push(d.numSpotLightShadows),o.push(d.numSpotLightShadowsWithMaps),o.push(d.numLightProbeGrids),o.push(d.shadowMapType),o.push(d.toneMapping),o.push(d.numClippingPlanes),o.push(d.numClipIntersection),o.push(d.depthPacking)}function f(o,d){s.disableAll(),d.instancing&&s.enable(0),d.instancingColor&&s.enable(1),d.instancingMorph&&s.enable(2),d.matcap&&s.enable(3),d.envMap&&s.enable(4),d.normalMapObjectSpace&&s.enable(5),d.normalMapTangentSpace&&s.enable(6),d.clearcoat&&s.enable(7),d.iridescence&&s.enable(8),d.alphaTest&&s.enable(9),d.vertexColors&&s.enable(10),d.vertexAlphas&&s.enable(11),d.vertexUv1s&&s.enable(12),d.vertexUv2s&&s.enable(13),d.vertexUv3s&&s.enable(14),d.vertexTangents&&s.enable(15),d.anisotropy&&s.enable(16),d.alphaHash&&s.enable(17),d.batching&&s.enable(18),d.dispersion&&s.enable(19),d.retroreflection&&s.enable(24),d.diffuseRoughness&&s.enable(25),d.batchingColor&&s.enable(20),d.gradientMap&&s.enable(21),d.packedNormalMap&&s.enable(22),d.vertexNormals&&s.enable(23),o.push(s.mask),s.disableAll(),d.fog&&s.enable(0),d.useFog&&s.enable(1),d.flatShading&&s.enable(2),d.logarithmicDepthBuffer&&s.enable(3),d.reversedDepthBuffer&&s.enable(4),d.skinning&&s.enable(5),d.morphTargets&&s.enable(6),d.morphNormals&&s.enable(7),d.morphColors&&s.enable(8),d.premultipliedAlpha&&s.enable(9),d.shadowMapEnabled&&s.enable(10),d.doubleSided&&s.enable(11),d.flipSided&&s.enable(12),d.useDepthPacking&&s.enable(13),d.dithering&&s.enable(14),d.transmission&&s.enable(15),d.sheen&&s.enable(16),d.opaque&&s.enable(17),d.pointsUvs&&s.enable(18),d.decodeVideoTexture&&s.enable(19),d.decodeVideoTextureEmissive&&s.enable(20),d.alphaToCoverage&&s.enable(21),d.numLightProbeGrids>0&&s.enable(22),d.hasPositionAttribute&&s.enable(23),o.push(s.mask)}function T(o){const d=p[o.type];let B;if(d){const x=Gt[d];B=ts.clone(x.uniforms)}else B=o.uniforms;return B}function U(o,d){let B=_.get(d);return B!==void 0?++B.usedTimes:(B=new Gu(e,d,o,a),E.push(B),_.set(d,B)),B}function P(o){if(--o.usedTimes===0){const d=E.indexOf(o);E[d]=E[E.length-1],E.pop(),_.delete(o.cacheKey),o.destroy()}}function b(o){S.remove(o)}function m(){S.dispose()}return{getParameters:M,getProgramCacheKey:L,getUniforms:T,acquireProgram:U,releaseProgram:P,releaseShaderCache:b,programs:E,dispose:m}}function Xu(){let e=new WeakMap;function n(s){return e.has(s)}function t(s){let S=e.get(s);return S===void 0&&(S={},e.set(s,S)),S}function i(s){e.delete(s)}function a(s,S,v){e.get(s)[S]=v}function r(){e=new WeakMap}return{has:n,get:t,remove:i,update:a,dispose:r}}function qu(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.materialVariant!==n.materialVariant?e.materialVariant-n.materialVariant:e.z!==n.z?e.z-n.z:e.id-n.id}function kr(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function Xr(){const e=[];let n=0;const t=[],i=[],a=[];function r(){n=0,t.length=0,i.length=0,a.length=0}function s(p){let A=0;return p.isInstancedMesh&&(A+=2),p.isSkinnedMesh&&(A+=1),A}function S(p,A,M,L,u,f){let T=e[n];return T===void 0?(T={id:p.id,object:p,geometry:A,material:M,materialVariant:s(p),groupOrder:L,renderOrder:p.renderOrder,z:u,group:f},e[n]=T):(T.id=p.id,T.object=p,T.geometry=A,T.material=M,T.materialVariant=s(p),T.groupOrder=L,T.renderOrder=p.renderOrder,T.z=u,T.group=f),n++,T}function v(p,A,M,L,u,f,T){T.reversedDepth===!0&&(u=-u);const U=S(p,A,M,L,u,f);M.transmission>0?i.push(U):M.transparent===!0?a.push(U):t.push(U)}function E(p,A,M,L,u,f){const T=S(p,A,M,L,u,f);M.transmission>0?i.unshift(T):M.transparent===!0?a.unshift(T):t.unshift(T)}function _(p,A){t.length>1&&t.sort(p||qu),i.length>1&&i.sort(A||kr),a.length>1&&a.sort(A||kr)}function g(){for(let p=n,A=e.length;p<A;p++){const M=e[p];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:t,transmissive:i,transparent:a,init:r,push:v,unshift:E,finish:g,sort:_}}function Ku(){let e=new WeakMap;function n(i,a){const r=e.get(i);let s;return r===void 0?(s=new Xr,e.set(i,[s])):a>=r.length?(s=new Xr,r.push(s)):s=r[a],s}function t(){e=new WeakMap}return{get:n,dispose:t}}function Yu(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"SunLight":case"DirectionalLight":t={direction:new He,color:new et};break;case"SpotLight":t={position:new He,direction:new He,color:new et,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new He,color:new et,distance:0,decay:0};break;case"HemisphereLight":t={direction:new He,skyColor:new et,groundColor:new et};break;case"RectAreaLight":t={color:new et,position:new He,halfWidth:new He,halfHeight:new He};break}return e[n.id]=t,t}}}function Zu(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let $u=0;function Qu(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function Ju(e){const n=new Yu,t=Zu(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},a=new He,r=new fn,s=new fn;function S(E){let _=0,g=0,p=0,A=0,M=0,L=0,u=0,f=0,T=0,U=0,P=0,b=0,m=0,o=0,d=0,B=0;E.sort(Qu);for(let N=0,H=E.length;N<H;N++){const D=E[N],G=D.color,Y=D.intensity,K=D.distance;let F=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===pn?F=D.shadow.map.texture:F=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)_+=G.r*Y,g+=G.g*Y,p+=G.b*Y;else if(D.isSunLight){const $=n.get(D);if($.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const z=D.shadow,ee=t.get(D);ee.shadowIntensity=z.intensity,ee.shadowBias=z.bias,ee.shadowNormalBias=z.normalBias,ee.shadowRadius=z.radius,ee.shadowMapSize.copy(z.mapSize).multiply(z.getFrameExtents()),i.sunShadow[M]=ee,i.sunShadowMap[M]=F;const de=z.getViewportCount();for(let _e=0;_e<de;_e++)i.sunShadowMatrix[L+_e]=z.getMatrix(_e),i.sunShadowCascade[L+_e]=z._cascadeData[_e];L+=de,M++}i.sun[A]=$,A++}else if(D.isDirectionalLight){const $=n.get(D);if($.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const z=D.shadow,ee=t.get(D);ee.shadowIntensity=z.intensity,ee.shadowBias=z.bias,ee.shadowNormalBias=z.normalBias,ee.shadowRadius=z.radius,ee.shadowMapSize=z.mapSize,i.directionalShadow[u]=ee,i.directionalShadowMap[u]=F,i.directionalShadowMatrix[u]=D.shadow.matrix,b++}i.directional[u]=$,u++}else if(D.isSpotLight){const $=n.get(D);$.position.setFromMatrixPosition(D.matrixWorld),$.color.copy(G).multiplyScalar(Y),$.distance=K,$.coneCos=Math.cos(D.angle),$.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),$.decay=D.decay,i.spot[T]=$;const z=D.shadow;if(D.map&&(i.spotLightMap[d]=D.map,d++,z.updateMatrices(D),D.castShadow&&B++),i.spotLightMatrix[T]=z.matrix,D.castShadow){const ee=t.get(D);ee.shadowIntensity=z.intensity,ee.shadowBias=z.bias,ee.shadowNormalBias=z.normalBias,ee.shadowRadius=z.radius,ee.shadowMapSize=z.mapSize,i.spotShadow[T]=ee,i.spotShadowMap[T]=F,o++}T++}else if(D.isRectAreaLight){const $=n.get(D);$.color.copy(G).multiplyScalar(Y),$.halfWidth.set(D.width*.5,0,0),$.halfHeight.set(0,D.height*.5,0),i.rectArea[U]=$,U++}else if(D.isPointLight){const $=n.get(D);if($.color.copy(D.color).multiplyScalar(D.intensity),$.distance=D.distance,$.decay=D.decay,D.castShadow){const z=D.shadow,ee=t.get(D);ee.shadowIntensity=z.intensity,ee.shadowBias=z.bias,ee.shadowNormalBias=z.normalBias,ee.shadowRadius=z.radius,ee.shadowMapSize=z.mapSize,ee.shadowCameraNear=z.camera.near,ee.shadowCameraFar=z.camera.far,i.pointShadow[f]=ee,i.pointShadowMap[f]=F,i.pointShadowMatrix[f]=D.shadow.matrix,m++}i.point[f]=$,f++}else if(D.isHemisphereLight){const $=n.get(D);$.skyColor.copy(D.color).multiplyScalar(Y),$.groundColor.copy(D.groundColor).multiplyScalar(Y),i.hemi[P]=$,P++}}U>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=he.LTC_FLOAT_1,i.rectAreaLTC2=he.LTC_FLOAT_2):(i.rectAreaLTC1=he.LTC_HALF_1,i.rectAreaLTC2=he.LTC_HALF_2)),i.ambient[0]=_,i.ambient[1]=g,i.ambient[2]=p;const x=i.hash;(x.sunLength!==A||x.directionalLength!==u||x.pointLength!==f||x.spotLength!==T||x.rectAreaLength!==U||x.hemiLength!==P||x.numSunShadows!==M||x.numDirectionalShadows!==b||x.numPointShadows!==m||x.numSpotShadows!==o||x.numSpotMaps!==d)&&(i.sun.length=A,i.directional.length=u,i.spot.length=T,i.rectArea.length=U,i.point.length=f,i.hemi.length=P,i.sunShadow.length=M,i.sunShadowMap.length=M,i.sunShadowMatrix.length=L,i.sunShadowCascade.length=L,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.directionalShadowMatrix.length=b,i.pointShadow.length=m,i.pointShadowMap.length=m,i.pointShadowMatrix.length=m,i.spotShadow.length=o,i.spotShadowMap.length=o,i.spotLightMatrix.length=o+d-B,i.spotLightMap.length=d,i.numSpotLightShadowsWithMaps=B,x.sunLength=A,x.directionalLength=u,x.pointLength=f,x.spotLength=T,x.rectAreaLength=U,x.hemiLength=P,x.numSunShadows=M,x.numDirectionalShadows=b,x.numPointShadows=m,x.numSpotShadows=o,x.numSpotMaps=d,i.version=$u++)}function v(E,_){let g=0,p=0,A=0,M=0,L=0,u=0;const f=_.matrixWorldInverse;for(let T=0,U=E.length;T<U;T++){const P=E[T];if(P.isSunLight){const b=i.sun[g];b.direction.setFromMatrixPosition(P.matrixWorld),b.direction.transformDirection(f),g++}else if(P.isDirectionalLight){const b=i.directional[p];b.direction.setFromMatrixPosition(P.matrixWorld),a.setFromMatrixPosition(P.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(f),p++}else if(P.isSpotLight){const b=i.spot[M];b.position.setFromMatrixPosition(P.matrixWorld),b.position.applyMatrix4(f),b.direction.setFromMatrixPosition(P.matrixWorld),a.setFromMatrixPosition(P.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(f),M++}else if(P.isRectAreaLight){const b=i.rectArea[L];b.position.setFromMatrixPosition(P.matrixWorld),b.position.applyMatrix4(f),s.identity(),r.copy(P.matrixWorld),r.premultiply(f),s.extractRotation(r),b.halfWidth.set(P.width*.5,0,0),b.halfHeight.set(0,P.height*.5,0),b.halfWidth.applyMatrix4(s),b.halfHeight.applyMatrix4(s),L++}else if(P.isPointLight){const b=i.point[A];b.position.setFromMatrixPosition(P.matrixWorld),b.position.applyMatrix4(f),A++}else if(P.isHemisphereLight){const b=i.hemi[u];b.direction.setFromMatrixPosition(P.matrixWorld),b.direction.transformDirection(f),u++}}}return{setup:S,setupView:v,state:i}}function qr(e){const n=new Ju(e),t=[],i=[],a=[];function r(g){_.camera=g,t.length=0,i.length=0,a.length=0}function s(g){g.isLightProbeGrid?a.push(g):t.push(g)}function S(g){i.push(g)}function v(){n.setup(t),a.sort((g,p)=>g.priority-p.priority||g.id-p.id)}function E(g){n.setupView(t,g)}const _={lightsArray:t,shadowsArray:i,lightProbeGridArray:a,camera:null,lights:n,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:_,setupLights:v,setupLightsView:E,pushLight:s,pushShadow:S}}function ju(e){let n=new WeakMap;function t(a,r=0){const s=n.get(a);let S;return s===void 0?(S=new qr(e),n.set(a,[S])):r>=s.length?(S=new qr(e),s.push(S)):S=s[r],S}function i(){n=new WeakMap}return{get:t,dispose:i}}const ed=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,td=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,nd=[new He(1,0,0),new He(-1,0,0),new He(0,1,0),new He(0,-1,0),new He(0,0,1),new He(0,0,-1)],id=[new He(0,-1,0),new He(0,-1,0),new He(0,0,1),new He(0,0,-1),new He(0,-1,0),new He(0,-1,0)],Kr=new fn,En=new He,ai=new He;function rd(e,n,t){let i=new ra;const a=new Mt,r=new Mt,s=new Et,S=new Fo,v=new Oo,E={},_=t.maxTextureSize,g={[Ln]:At,[At]:Ln,[qt]:qt},p=new dn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Mt},radius:{value:4}},vertexShader:ed,fragmentShader:td}),A=p.clone();A.defines.HORIZONTAL_PASS=1;const M=new xi;M.setAttribute("position",new Ti(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const L=new on(M,p),u=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Fn;let f=this.type;this.render=function(m,o,d){if(u.enabled===!1||u.autoUpdate===!1&&u.needsUpdate===!1||m.length===0)return;this.type===Bo&&(ke("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Fn);const B=e.getRenderTarget(),x=e.getActiveCubeFace(),N=e.getActiveMipmapLevel(),H=e.state;H.setBlending(cn),H.buffers.depth.getReversed()===!0?H.buffers.color.setClear(0,0,0,0):H.buffers.color.setClear(1,1,1,1),H.buffers.depth.setTest(!0),H.setScissorTest(!1);const D=f!==this.type;D&&o.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(Y=>Y.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,Y=m.length;G<Y;G++){const K=m[G],F=K.shadow;if(F===void 0){ke("WebGLShadowMap:",K,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;a.copy(F.mapSize);const $=F.getFrameExtents();a.multiply($),r.copy(F.mapSize),(a.x>_||a.y>_)&&(a.x>_&&(r.x=Math.floor(_/$.x),a.x=r.x*$.x,F.mapSize.x=r.x),a.y>_&&(r.y=Math.floor(_/$.y),a.y=r.y*$.y,F.mapSize.y=r.y));const z=e.state.buffers.depth.getReversed();if(F.camera._reversedDepth=z,F.map===null||D===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===An){if(K.isPointLight){ke("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new zt(a.x,a.y,{format:pn,type:Yt,minFilter:Ft,magFilter:Ft,generateMipmaps:!1}),F.map.texture.name=K.name+".shadowMap",F.map.depthTexture=new Pn(a.x,a.y,Vt),F.map.depthTexture.name=K.name+".shadowMapDepth",F.map.depthTexture.format=hn,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=wt,F.map.depthTexture.magFilter=wt}else K.isPointLight?(F.map=new Ai(a.x),F.map.depthTexture=new la(a.x,sn)):(F.map=new zt(a.x,a.y),F.map.depthTexture=new Pn(a.x,a.y,sn)),F.map.depthTexture.name=K.name+".shadowMap",F.map.depthTexture.format=hn,this.type===Fn?(F.map.depthTexture.compareFunction=z?aa:oa,F.map.depthTexture.minFilter=Ft,F.map.depthTexture.magFilter=Ft):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=wt,F.map.depthTexture.magFilter=wt);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==a.x||F.map.height!==a.y)&&F.map.setSize(a.x,a.y);const ee=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();K.isPointLight!==!0&&F.updateMatrices(K,d);const de=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:d.layers;for(let _e=0;_e<ee;_e++){const Pe=F.getCamera(_e);if(K.isPointLight){const W=F.camera,te=F.matrix,ge=K.distance||W.far;ge!==W.far&&(W.far=ge,W.updateProjectionMatrix()),En.setFromMatrixPosition(K.matrixWorld),W.position.copy(En),ai.copy(W.position),ai.add(nd[_e]),W.up.copy(id[_e]),W.lookAt(ai),W.updateMatrixWorld(),te.makeTranslation(-En.x,-En.y,-En.z),Kr.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),F._frustum.setFromProjectionMatrix(Kr,W.coordinateSystem,W.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)e.setRenderTarget(F.map,_e),e.clear();else{_e===0&&(e.setRenderTarget(F.map),e.clear());const W=F.getViewport(_e);s.set(r.x*W.x,r.y*W.y,r.x*W.z,r.y*W.w),H.viewport(s)}i=F.getFrustum(_e),P(o,d,Pe,K,de,this.type)}F.isPointLightShadow!==!0&&this.type===An&&T(F,d),F.needsUpdate=!1}f=this.type,u.needsUpdate=!1,e.setRenderTarget(B,x,N)};function T(m,o){const d=n.update(L);p.defines.VSM_SAMPLES!==m.blurSamples&&(p.defines.VSM_SAMPLES=m.blurSamples,A.defines.VSM_SAMPLES=m.blurSamples,p.needsUpdate=!0,A.needsUpdate=!0),m.mapPass===null?m.mapPass=new zt(a.x,a.y,{format:pn,type:Yt}):(m.mapPass.width!==m.map.width||m.mapPass.height!==m.map.height)&&m.mapPass.setSize(m.map.width,m.map.height),p.uniforms.shadow_pass.value=m.map.depthTexture,p.uniforms.resolution.value.set(m.map.width,m.map.height),p.uniforms.radius.value=m.radius,e.setRenderTarget(m.mapPass),e.clear(),e.renderBufferDirect(o,null,d,p,L,null),A.uniforms.shadow_pass.value=m.mapPass.texture,A.uniforms.resolution.value.set(m.map.width,m.map.height),A.uniforms.radius.value=m.radius,e.setRenderTarget(m.map),e.clear(),e.renderBufferDirect(o,null,d,A,L,null)}function U(m,o,d,B){let x=null;const N=d.isPointLight===!0?m.customDistanceMaterial:m.customDepthMaterial;if(N!==void 0)x=N;else if(x=d.isPointLight===!0?v:S,e.localClippingEnabled&&o.clipShadows===!0&&Array.isArray(o.clippingPlanes)&&o.clippingPlanes.length!==0||o.displacementMap&&o.displacementScale!==0||o.alphaMap&&o.alphaTest>0||o.map&&o.alphaTest>0||o.alphaToCoverage===!0){const H=x.uuid,D=o.uuid;let G=E[H];G===void 0&&(G={},E[H]=G);let Y=G[D];Y===void 0&&(Y=x.clone(),G[D]=Y,o.addEventListener("dispose",b)),x=Y}if(x.visible=o.visible,x.wireframe=o.wireframe,B===An?x.side=o.shadowSide!==null?o.shadowSide:o.side:x.side=o.shadowSide!==null?o.shadowSide:g[o.side],x.alphaMap=o.alphaMap,x.alphaTest=o.alphaToCoverage===!0?.5:o.alphaTest,x.map=o.map,x.clipShadows=o.clipShadows,x.clippingPlanes=o.clippingPlanes,x.clipIntersection=o.clipIntersection,x.displacementMap=o.displacementMap,x.displacementScale=o.displacementScale,x.displacementBias=o.displacementBias,x.wireframeLinewidth=o.wireframeLinewidth,x.linewidth=o.linewidth,d.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const H=e.properties.get(x);H.light=d}return x}function P(m,o,d,B,x,N){if(m.visible===!1)return;if(m.layers.test(x)&&(m.isMesh||m.isLine||m.isPoints)&&(m.castShadow||m.receiveShadow&&N===An)&&(!m.frustumCulled||m.intersectsFrustum(i))){m.modelViewMatrix.multiplyMatrices(d.matrixWorldInverse,m.matrixWorld);const G=n.update(m),Y=m.material;if(Array.isArray(Y)){const K=G.groups;for(let F=0,$=K.length;F<$;F++){const z=K[F],ee=Y[z.materialIndex];if(ee&&ee.visible){const de=U(m,ee,B,N);m.onBeforeShadow(e,m,o,d,G,de,z),e.renderBufferDirect(d,null,G,de,m,z),m.onAfterShadow(e,m,o,d,G,de,z)}}}else if(Y.visible){const K=U(m,Y,B,N);m.onBeforeShadow(e,m,o,d,G,K,null),e.renderBufferDirect(d,null,G,K,m,null),m.onAfterShadow(e,m,o,d,G,K,null)}}const D=m.children;for(let G=0,Y=D.length;G<Y;G++)P(D[G],o,d,B,x,N)}function b(m){m.target.removeEventListener("dispose",b);for(const d in E){const B=E[d],x=m.target.uuid;x in B&&(B[x].dispose(),delete B[x])}}}function ad(e,n){function t(){let R=!1;const k=new Et;let J=null;const ne=new Et(0,0,0,0);return{setMask:function(ce){J!==ce&&!R&&(e.colorMask(ce,ce,ce,ce),J=ce)},setLocked:function(ce){R=ce},setClear:function(ce,fe,Ce,j,Ue){Ue===!0&&(ce*=j,fe*=j,Ce*=j),k.set(ce,fe,Ce,j),ne.equals(k)===!1&&(e.clearColor(ce,fe,Ce,j),ne.copy(k))},reset:function(){R=!1,J=null,ne.set(-1,0,0,0)}}}function i(){let R=!1,k=!1,J=null,ne=null,ce=null;return{setReversed:function(fe){if(k!==fe){const Ce=n.get("EXT_clip_control");fe?Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT):Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT),k=fe;const j=ce;ce=null,this.setClear(j)}},getReversed:function(){return k},setTest:function(fe){fe?pe(e.DEPTH_TEST):De(e.DEPTH_TEST)},setMask:function(fe){J!==fe&&!R&&(e.depthMask(fe),J=fe)},setFunc:function(fe){if(k&&(fe=gs[fe]),ne!==fe){switch(fe){case Qo:e.depthFunc(e.NEVER);break;case $o:e.depthFunc(e.ALWAYS);break;case Zo:e.depthFunc(e.LESS);break;case Vi:e.depthFunc(e.LEQUAL);break;case Yo:e.depthFunc(e.EQUAL);break;case Ko:e.depthFunc(e.GEQUAL);break;case qo:e.depthFunc(e.GREATER);break;case Xo:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}ne=fe}},setLocked:function(fe){R=fe},setClear:function(fe){ce!==fe&&(ce=fe,k&&(fe=1-fe),e.clearDepth(fe))},reset:function(){R=!1,J=null,ne=null,ce=null,k=!1}}}function a(){let R=!1,k=null,J=null,ne=null,ce=null,fe=null,Ce=null,j=null,Ue=null;return{setTest:function(xe){R||(xe?pe(e.STENCIL_TEST):De(e.STENCIL_TEST))},setMask:function(xe){k!==xe&&!R&&(e.stencilMask(xe),k=xe)},setFunc:function(xe,ue,Ie){(J!==xe||ne!==ue||ce!==Ie)&&(e.stencilFunc(xe,ue,Ie),J=xe,ne=ue,ce=Ie)},setOp:function(xe,ue,Ie){(fe!==xe||Ce!==ue||j!==Ie)&&(e.stencilOp(xe,ue,Ie),fe=xe,Ce=ue,j=Ie)},setLocked:function(xe){R=xe},setClear:function(xe){Ue!==xe&&(e.clearStencil(xe),Ue=xe)},reset:function(){R=!1,k=null,J=null,ne=null,ce=null,fe=null,Ce=null,j=null,Ue=null}}}const r=new t,s=new i,S=new a;let v={};const E=new WeakMap;let _={},g={},p={},A=new WeakMap,M=[],L=null,u=!1,f=null,T=null,U=null,P=null,b=null,m=null,o=null,d=new et(0,0,0),B=0,x=!1,N=null,H=null,D=null,G=null,Y=null;const K=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let F=!1,$=0;const z=e.getParameter(e.VERSION);z.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(z)[1]),F=$>=1):z.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),F=$>=2);let ee=null,de={};const _e=e.getParameter(e.SCISSOR_BOX),Pe=e.getParameter(e.VIEWPORT),W=new Et().fromArray(_e),te=new Et().fromArray(Pe);function ge(R,k,J,ne){const ce=new Uint8Array(4),fe=e.createTexture();e.bindTexture(R,fe),e.texParameteri(R,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(R,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Ce=0;Ce<J;Ce++)R===e.TEXTURE_3D||R===e.TEXTURE_2D_ARRAY?e.texImage3D(k,0,e.RGBA,1,1,ne,0,e.RGBA,e.UNSIGNED_BYTE,ce):e.texImage2D(k+Ce,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,ce);return fe}const Te={};Te[e.TEXTURE_2D]=ge(e.TEXTURE_2D,e.TEXTURE_2D,1),Te[e.TEXTURE_CUBE_MAP]=ge(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),Te[e.TEXTURE_2D_ARRAY]=ge(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),Te[e.TEXTURE_3D]=ge(e.TEXTURE_3D,e.TEXTURE_3D,1,1),r.setClear(0,0,0,1),s.setClear(1),S.setClear(0),pe(e.DEPTH_TEST),s.setFunc(Vi),$e(!1),Ut(ki),pe(e.CULL_FACE),nt(cn);function pe(R){_[R]!==!0&&(e.enable(R),_[R]=!0)}function De(R){_[R]!==!1&&(e.disable(R),_[R]=!1)}function st(R,k){return R===e.FRAMEBUFFER?p[e.DRAW_FRAMEBUFFER]===k&&p[e.READ_FRAMEBUFFER]===k?!1:(e.bindFramebuffer(e.FRAMEBUFFER,k),p[e.DRAW_FRAMEBUFFER]=k,p[e.READ_FRAMEBUFFER]=k,!0):p[R]===k?!1:(e.bindFramebuffer(R,k),p[R]=k,!0)}function Re(R){return R===e.FRAMEBUFFER&&(R=e.DRAW_FRAMEBUFFER),p[R]||null}function Ve(R,k){let J=M,ne=!1;if(R){J=A.get(k),J===void 0&&(J=[],A.set(k,J));const ce=R.textures;if(J.length!==ce.length||J[0]!==e.COLOR_ATTACHMENT0){for(let fe=0,Ce=ce.length;fe<Ce;fe++)J[fe]=e.COLOR_ATTACHMENT0+fe;J.length=ce.length,ne=!0}}else J[0]!==e.BACK&&(J[0]=e.BACK,ne=!0);ne&&e.drawBuffers(J)}function ze(R){return L!==R?(e.useProgram(R),L=R,!0):!1}const Ne={[Sn]:e.FUNC_ADD,[fo]:e.FUNC_SUBTRACT,[co]:e.FUNC_REVERSE_SUBTRACT};Ne[vs]=e.MIN,Ne[Ss]=e.MAX;const at={[bo]:e.ZERO,[Ro]:e.ONE,[Ao]:e.SRC_COLOR,[To]:e.SRC_ALPHA,[xo]:e.SRC_ALPHA_SATURATE,[Mo]:e.DST_COLOR,[Eo]:e.DST_ALPHA,[So]:e.ONE_MINUS_SRC_COLOR,[vo]:e.ONE_MINUS_SRC_ALPHA,[go]:e.ONE_MINUS_DST_COLOR,[_o]:e.ONE_MINUS_DST_ALPHA,[mo]:e.CONSTANT_COLOR,[ho]:e.ONE_MINUS_CONSTANT_COLOR,[po]:e.CONSTANT_ALPHA,[uo]:e.ONE_MINUS_CONSTANT_ALPHA};function nt(R,k,J,ne,ce,fe,Ce,j,Ue,xe){if(R===cn){u===!0&&(De(e.BLEND),u=!1);return}if(u===!1&&(pe(e.BLEND),u=!0),R!==es){if(R!==f||xe!==x){if((T!==Sn||b!==Sn)&&(e.blendEquation(e.FUNC_ADD),T=Sn,b=Sn),xe)switch(R){case On:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ki:e.blendFunc(e.ONE,e.ONE);break;case qi:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case Xi:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:je("WebGLState: Invalid blending: ",R);break}else switch(R){case On:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ki:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case qi:je("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Xi:je("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:je("WebGLState: Invalid blending: ",R);break}U=null,P=null,m=null,o=null,d.set(0,0,0),B=0,f=R,x=xe}return}ce=ce||k,fe=fe||J,Ce=Ce||ne,(k!==T||ce!==b)&&(e.blendEquationSeparate(Ne[k],Ne[ce]),T=k,b=ce),(J!==U||ne!==P||fe!==m||Ce!==o)&&(e.blendFuncSeparate(at[J],at[ne],at[fe],at[Ce]),U=J,P=ne,m=fe,o=Ce),(j.equals(d)===!1||Ue!==B)&&(e.blendColor(j.r,j.g,j.b,Ue),d.copy(j),B=Ue),f=R,x=!1}function Rt(R,k){R.side===qt?De(e.CULL_FACE):pe(e.CULL_FACE);let J=R.side===At;k&&(J=!J),$e(J),R.blending===On&&R.transparent===!1?nt(cn):nt(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),s.setFunc(R.depthFunc),s.setTest(R.depthTest),s.setMask(R.depthWrite),r.setMask(R.colorWrite);const ne=R.stencilWrite;S.setTest(ne),ne&&(S.setMask(R.stencilWriteMask),S.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),S.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),xt(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?pe(e.SAMPLE_ALPHA_TO_COVERAGE):De(e.SAMPLE_ALPHA_TO_COVERAGE)}function $e(R){N!==R&&(R?e.frontFace(e.CW):e.frontFace(e.CCW),N=R)}function Ut(R){R!==Jo?(pe(e.CULL_FACE),R!==H&&(R===ki?e.cullFace(e.BACK):R===jo?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):De(e.CULL_FACE),H=R}function mt(R){R!==D&&(F&&e.lineWidth(R),D=R)}function xt(R,k,J){R?(pe(e.POLYGON_OFFSET_FILL),(G!==k||Y!==J)&&(G=k,Y=J,s.getReversed()&&(k=-k,J=-J),e.polygonOffset(k,J))):De(e.POLYGON_OFFSET_FILL)}function bt(R){R?pe(e.SCISSOR_TEST):De(e.SCISSOR_TEST)}function Ct(R){R===void 0&&(R=e.TEXTURE0+K-1),ee!==R&&(e.activeTexture(R),ee=R)}function w(R,k,J){J===void 0&&(ee===null?J=e.TEXTURE0+K-1:J=ee);let ne=de[J];ne===void 0&&(ne={type:void 0,texture:void 0},de[J]=ne),(ne.type!==R||ne.texture!==k)&&(ee!==J&&(e.activeTexture(J),ee=J),e.bindTexture(R,k||Te[R]),ne.type=R,ne.texture=k)}function Lt(){const R=de[ee];R!==void 0&&R.type!==void 0&&(e.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function Qe(){try{e.compressedTexImage2D(...arguments)}catch(R){je("WebGLState:",R)}}function Je(){try{e.compressedTexImage3D(...arguments)}catch(R){je("WebGLState:",R)}}function ae(){try{e.texSubImage2D(...arguments)}catch(R){je("WebGLState:",R)}}function lt(){try{e.texSubImage3D(...arguments)}catch(R){je("WebGLState:",R)}}function be(){try{e.compressedTexSubImage2D(...arguments)}catch(R){je("WebGLState:",R)}}function we(){try{e.compressedTexSubImage3D(...arguments)}catch(R){je("WebGLState:",R)}}function h(){try{e.texStorage2D(...arguments)}catch(R){je("WebGLState:",R)}}function l(){try{e.texStorage3D(...arguments)}catch(R){je("WebGLState:",R)}}function I(){try{e.texImage2D(...arguments)}catch(R){je("WebGLState:",R)}}function Q(){try{e.texImage3D(...arguments)}catch(R){je("WebGLState:",R)}}function Z(R){return g[R]!==void 0?g[R]:e.getParameter(R)}function ie(R,k){g[R]!==k&&(e.pixelStorei(R,k),g[R]=k)}function oe(R){W.equals(R)===!1&&(e.scissor(R.x,R.y,R.z,R.w),W.copy(R))}function X(R){te.equals(R)===!1&&(e.viewport(R.x,R.y,R.z,R.w),te.copy(R))}function q(R,k){let J=E.get(k);J===void 0&&(J=new WeakMap,E.set(k,J));let ne=J.get(R);ne===void 0&&(ne=e.getUniformBlockIndex(k,R.name),e.uniformBlockBinding(k,ne,ne),J.set(R,ne))}function re(R,k,J){const ce=E.get(k).get(R);v[ce]!==J&&(e.bindBufferBase(e.UNIFORM_BUFFER,ce,J),v[ce]=J)}function ve(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),s.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),_={},g={},ee=null,de={},p={},v={},A=new WeakMap,M=[],L=null,u=!1,f=null,T=null,U=null,P=null,b=null,m=null,o=null,d=new et(0,0,0),B=0,x=!1,N=null,H=null,D=null,G=null,Y=null,W.set(0,0,e.canvas.width,e.canvas.height),te.set(0,0,e.canvas.width,e.canvas.height),r.reset(),s.reset(),S.reset()}return{buffers:{color:r,depth:s,stencil:S},enable:pe,disable:De,bindFramebuffer:st,getBoundFramebuffer:Re,drawBuffers:Ve,useProgram:ze,setBlending:nt,setMaterial:Rt,setFlipSided:$e,setCullFace:Ut,setLineWidth:mt,setPolygonOffset:xt,setScissorTest:bt,activeTexture:Ct,bindTexture:w,unbindTexture:Lt,compressedTexImage2D:Qe,compressedTexImage3D:Je,texImage2D:I,texImage3D:Q,pixelStorei:ie,getParameter:Z,updateUBOMapping:q,uniformBlockBinding:re,texStorage2D:h,texStorage3D:l,texSubImage2D:ae,texSubImage3D:lt,compressedTexSubImage2D:be,compressedTexSubImage3D:we,scissor:oe,viewport:X,reset:ve}}function od(e,n,t,i,a,r,s){const S=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,v=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),E=new Mt,_=new WeakMap,g=new Set;let p;const A=new WeakMap,M=new Set,L=new FinalizationRegistry(h=>M.delete(h));let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(h,l){return u?new OffscreenCanvas(h,l):us("canvas")}function T(h,l,I){let Q=1;const Z=we(h);if((Z.width>I||Z.height>I)&&(Q=I/Math.max(Z.width,Z.height)),Q<1)if(typeof HTMLImageElement<"u"&&h instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&h instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&h instanceof ImageBitmap||typeof VideoFrame<"u"&&h instanceof VideoFrame){const ie=Math.floor(Q*Z.width),oe=Math.floor(Q*Z.height);p===void 0&&(p=f(ie,oe));const X=l?f(ie,oe):p;return X.width=ie,X.height=oe,X.getContext("2d").drawImage(h,0,0,ie,oe),ke("WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+ie+"x"+oe+")."),X}else return"data"in h&&ke("WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),h;return h}function U(h){return h.type===Vt&&(n.has("OES_texture_float_linear")===!1||n.has("EXT_color_buffer_float")===!1)?!1:h.generateMipmaps}function P(h){e.generateMipmap(h)}function b(h){return h.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:h.isWebGL3DRenderTarget?e.TEXTURE_3D:h.isWebGLArrayRenderTarget||h.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function m(h,l,I,Q,Z,ie=!1){if(h!==null){if(e[h]!==void 0)return e[h];ke("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+h+"'")}let oe;Q&&(oe=n.get("EXT_texture_norm16"),oe||ke("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=l;if(l===e.RED&&(I===e.FLOAT&&(X=e.R32F),I===e.HALF_FLOAT&&(X=e.R16F),I===e.UNSIGNED_BYTE&&(X=e.R8),I===e.UNSIGNED_SHORT&&oe&&(X=oe.R16_EXT),I===e.SHORT&&oe&&(X=oe.R16_SNORM_EXT)),l===e.RED_INTEGER&&(I===e.UNSIGNED_BYTE&&(X=e.R8UI),I===e.UNSIGNED_SHORT&&(X=e.R16UI),I===e.UNSIGNED_INT&&(X=e.R32UI),I===e.BYTE&&(X=e.R8I),I===e.SHORT&&(X=e.R16I),I===e.INT&&(X=e.R32I)),l===e.RG&&(I===e.FLOAT&&(X=e.RG32F),I===e.HALF_FLOAT&&(X=e.RG16F),I===e.UNSIGNED_BYTE&&(X=e.RG8),I===e.UNSIGNED_SHORT&&oe&&(X=oe.RG16_EXT),I===e.SHORT&&oe&&(X=oe.RG16_SNORM_EXT)),l===e.RG_INTEGER&&(I===e.UNSIGNED_BYTE&&(X=e.RG8UI),I===e.UNSIGNED_SHORT&&(X=e.RG16UI),I===e.UNSIGNED_INT&&(X=e.RG32UI),I===e.BYTE&&(X=e.RG8I),I===e.SHORT&&(X=e.RG16I),I===e.INT&&(X=e.RG32I)),l===e.RGB_INTEGER&&(I===e.UNSIGNED_BYTE&&(X=e.RGB8UI),I===e.UNSIGNED_SHORT&&(X=e.RGB16UI),I===e.UNSIGNED_INT&&(X=e.RGB32UI),I===e.BYTE&&(X=e.RGB8I),I===e.SHORT&&(X=e.RGB16I),I===e.INT&&(X=e.RGB32I)),l===e.RGBA_INTEGER&&(I===e.UNSIGNED_BYTE&&(X=e.RGBA8UI),I===e.UNSIGNED_SHORT&&(X=e.RGBA16UI),I===e.UNSIGNED_INT&&(X=e.RGBA32UI),I===e.BYTE&&(X=e.RGBA8I),I===e.SHORT&&(X=e.RGBA16I),I===e.INT&&(X=e.RGBA32I)),l===e.RGB&&(I===e.UNSIGNED_SHORT&&oe&&(X=oe.RGB16_EXT),I===e.SHORT&&oe&&(X=oe.RGB16_SNORM_EXT),I===e.UNSIGNED_INT_5_9_9_9_REV&&(X=e.RGB9_E5),I===e.UNSIGNED_INT_10F_11F_11F_REV&&(X=e.R11F_G11F_B10F)),l===e.RGBA){const q=ie?xa:tt.getTransfer(Z);I===e.FLOAT&&(X=e.RGBA32F),I===e.HALF_FLOAT&&(X=e.RGBA16F),I===e.UNSIGNED_BYTE&&(X=q===Ke?e.SRGB8_ALPHA8:e.RGBA8),I===e.UNSIGNED_SHORT&&oe&&(X=oe.RGBA16_EXT),I===e.SHORT&&oe&&(X=oe.RGBA16_SNORM_EXT),I===e.UNSIGNED_SHORT_4_4_4_4&&(X=e.RGBA4),I===e.UNSIGNED_SHORT_5_5_5_1&&(X=e.RGB5_A1)}return(X===e.R16F||X===e.R32F||X===e.RG16F||X===e.RG32F||X===e.RGBA16F||X===e.RGBA32F)&&n.get("EXT_color_buffer_float"),X}function o(h,l){let I;return h?l===null||l===sn||l===mn?I=e.DEPTH24_STENCIL8:l===Vt?I=e.DEPTH32F_STENCIL8:l===Vn&&(I=e.DEPTH24_STENCIL8,ke("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):l===null||l===sn||l===mn?I=e.DEPTH_COMPONENT24:l===Vt?I=e.DEPTH_COMPONENT32F:l===Vn&&(I=e.DEPTH_COMPONENT16),I}function d(h,l){return U(h)===!0||h.isFramebufferTexture&&h.minFilter!==wt&&h.minFilter!==Ft?Math.log2(Math.max(l.width,l.height))+1:h.mipmaps.length>0?h.mipmaps.length:h.isCompressedTexture&&Array.isArray(h.image)?l.mipmaps.length:1}function B(h){const l=new WeakRef(h);i.get(h).__ref=l,M.add(l),L.register(h,l,l)}function x(h){const l=i.get(h).__ref;l!==void 0&&(M.delete(l),L.unregister(l))}function N(h){D(h.target)}function H(h){G(h.target)}function D(h){h.removeEventListener("dispose",N),x(h),K(h),h.isVideoTexture&&_.delete(h),h.isHTMLTexture&&g.delete(h)}function G(h){h.removeEventListener("dispose",H),x(h),$(h)}function Y(){for(const h of M){const l=h.deref();l!==void 0&&(l.isRenderTarget===!0?G(l):D(l))}M.clear(),g.clear()}function K(h){const l=i.get(h);if(l.__webglInit===void 0)return;const I=h.source,Q=A.get(I);if(Q){const Z=Q[l.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&F(h),Object.keys(Q).length===0&&A.delete(I)}i.remove(h)}function F(h){const l=i.get(h);e.deleteTexture(l.__webglTexture);const I=h.source,Q=A.get(I);delete Q[l.__cacheKey],s.memory.textures--}function $(h){const l=i.get(h);l.__depthDisposeCallback&&l.__depthDisposeCallback();const I=h.depthTexture;if(I&&I.renderTarget===h&&D(I),h.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(l.__webglFramebuffer[Z]))for(let ie=0;ie<l.__webglFramebuffer[Z].length;ie++)e.deleteFramebuffer(l.__webglFramebuffer[Z][ie]);else e.deleteFramebuffer(l.__webglFramebuffer[Z]);l.__webglDepthbuffer&&e.deleteRenderbuffer(l.__webglDepthbuffer[Z])}else{if(Array.isArray(l.__webglFramebuffer))for(let Z=0;Z<l.__webglFramebuffer.length;Z++)e.deleteFramebuffer(l.__webglFramebuffer[Z]);else e.deleteFramebuffer(l.__webglFramebuffer);if(l.__webglDepthbuffer&&e.deleteRenderbuffer(l.__webglDepthbuffer),l.__webglMultisampledFramebuffer&&e.deleteFramebuffer(l.__webglMultisampledFramebuffer),l.__webglColorRenderbuffer)for(let Z=0;Z<l.__webglColorRenderbuffer.length;Z++)l.__webglColorRenderbuffer[Z]&&e.deleteRenderbuffer(l.__webglColorRenderbuffer[Z]);l.__webglDepthRenderbuffer&&e.deleteRenderbuffer(l.__webglDepthRenderbuffer)}const Q=h.textures;for(let Z=0,ie=Q.length;Z<ie;Z++){const oe=i.get(Q[Z]);oe.__webglTexture&&(e.deleteTexture(oe.__webglTexture),s.memory.textures--),i.remove(Q[Z])}i.remove(h)}let z=0;function ee(){z=0}function de(){return z}function _e(h){z=h}function Pe(){const h=z;return h>=a.maxTextures&&ke("WebGLTextures: Trying to use "+(h+1)+" texture units while this GPU supports only "+a.maxTextures),z+=1,h}function W(h){const l=[];return l.push(h.wrapS),l.push(h.wrapT),l.push(h.wrapR||0),l.push(h.magFilter),l.push(h.minFilter),l.push(h.anisotropy),l.push(h.internalFormat),l.push(h.format),l.push(h.type),l.push(h.generateMipmaps),l.push(h.mipmapsAutoUpdate),l.push(h.premultiplyAlpha),l.push(h.flipY),l.push(h.unpackAlignment),l.push(h.colorSpace),l.join()}function te(h,l){const I=i.get(h);if(h.isVideoTexture&&lt(h),h.isRenderTargetTexture===!1&&h.isExternalTexture!==!0&&h.version>0&&I.__version!==h.version){const Q=h.image;if(Q===null)ke("WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)ke("WebGLRenderer: Texture marked for update but image is incomplete");else{nt(I,h,l);return}}else h.isExternalTexture&&(I.__webglTexture=h.sourceTexture?h.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,I.__webglTexture,e.TEXTURE0+l)}function ge(h,l){const I=i.get(h);if(h.isRenderTargetTexture===!1&&h.version>0&&I.__version!==h.version){nt(I,h,l);return}else h.isExternalTexture&&(I.__webglTexture=h.sourceTexture?h.sourceTexture:null);t.bindTexture(e.TEXTURE_2D_ARRAY,I.__webglTexture,e.TEXTURE0+l)}function Te(h,l){const I=i.get(h);if(h.isRenderTargetTexture===!1&&h.version>0&&I.__version!==h.version){nt(I,h,l);return}t.bindTexture(e.TEXTURE_3D,I.__webglTexture,e.TEXTURE0+l)}function pe(h,l){const I=i.get(h);if(h.version>0&&I.__version!==h.version){Rt(I,h,l);return}t.bindTexture(e.TEXTURE_CUBE_MAP,I.__webglTexture,e.TEXTURE0+l)}const De={[Lo]:e.REPEAT,[fi]:e.CLAMP_TO_EDGE,[Co]:e.MIRRORED_REPEAT},st={[wt]:e.NEAREST,[Qn]:e.NEAREST_MIPMAP_NEAREST,[Wi]:e.NEAREST_MIPMAP_LINEAR,[Ft]:e.LINEAR,[Po]:e.LINEAR_MIPMAP_NEAREST,[Cn]:e.LINEAR_MIPMAP_LINEAR},Re={[Io]:e.NEVER,[sa]:e.ALWAYS,[No]:e.LESS,[oa]:e.LEQUAL,[Uo]:e.EQUAL,[aa]:e.GEQUAL,[Do]:e.GREATER,[wo]:e.NOTEQUAL};function Ve(h,l){let I=l.magFilter,Q=l.minFilter;if(l.type===Vt&&l.format!==hn&&l.format!==Qt&&n.has("OES_texture_float_linear")===!1&&((I!==wt||Q!==wt&&Q!==Qn)&&fa("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),I=wt,Q=Q!==wt&&Q!==Ft&&l.mipmaps.length>0?Qn:wt),e.texParameteri(h,e.TEXTURE_WRAP_S,De[l.wrapS]),e.texParameteri(h,e.TEXTURE_WRAP_T,De[l.wrapT]),(h===e.TEXTURE_3D||h===e.TEXTURE_2D_ARRAY)&&e.texParameteri(h,e.TEXTURE_WRAP_R,De[l.wrapR]),e.texParameteri(h,e.TEXTURE_MAG_FILTER,st[I]),e.texParameteri(h,e.TEXTURE_MIN_FILTER,st[Q]),l.compareFunction&&(e.texParameteri(h,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(h,e.TEXTURE_COMPARE_FUNC,Re[l.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(l.magFilter===wt||l.minFilter!==Wi&&l.minFilter!==Cn||l.type===Vt&&n.has("OES_texture_float_linear")===!1)return;if(l.anisotropy>1||i.get(l).__currentAnisotropy){const Z=n.get("EXT_texture_filter_anisotropic");e.texParameterf(h,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(l.anisotropy,a.getMaxAnisotropy())),i.get(l).__currentAnisotropy=l.anisotropy}}}function ze(h,l){let I=!1;h.__webglInit===void 0&&(h.__webglInit=!0,l.addEventListener("dispose",N),B(l));const Q=l.source;let Z=A.get(Q);Z===void 0&&(Z={},A.set(Q,Z));const ie=W(l);if(ie!==h.__cacheKey){Z[ie]===void 0&&(Z[ie]={texture:e.createTexture(),usedTimes:0},s.memory.textures++,I=!0),Z[ie].usedTimes++;const oe=Z[h.__cacheKey];oe!==void 0&&(Z[h.__cacheKey].usedTimes--,oe.usedTimes===0&&F(l)),h.__cacheKey=ie,h.__webglTexture=Z[ie].texture}return I}function Ne(h,l,I){return Math.floor(Math.floor(h/I)/l)}function at(h,l,I,Q){const ie=h.updateRanges;if(ie.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,l.width,l.height,I,Q,l.data);else{ie.sort((ve,R)=>ve.start-R.start);let oe=0;for(let ve=1;ve<ie.length;ve++){const R=ie[oe],k=ie[ve],J=R.start+R.count,ne=Ne(k.start,l.width,4),ce=Ne(R.start,l.width,4);k.start<=J+1&&ne===ce&&Ne(k.start+k.count-1,l.width,4)===ne?R.count=Math.max(R.count,k.start+k.count-R.start):(++oe,ie[oe]=k)}ie.length=oe+1;const X=t.getParameter(e.UNPACK_ROW_LENGTH),q=t.getParameter(e.UNPACK_SKIP_PIXELS),re=t.getParameter(e.UNPACK_SKIP_ROWS);t.pixelStorei(e.UNPACK_ROW_LENGTH,l.width);for(let ve=0,R=ie.length;ve<R;ve++){const k=ie[ve],J=Math.floor(k.start/4),ne=Math.ceil(k.count/4),ce=J%l.width,fe=Math.floor(J/l.width),Ce=ne,j=1;t.pixelStorei(e.UNPACK_SKIP_PIXELS,ce),t.pixelStorei(e.UNPACK_SKIP_ROWS,fe),t.texSubImage2D(e.TEXTURE_2D,0,ce,fe,Ce,j,I,Q,l.data)}h.clearUpdateRanges(),t.pixelStorei(e.UNPACK_ROW_LENGTH,X),t.pixelStorei(e.UNPACK_SKIP_PIXELS,q),t.pixelStorei(e.UNPACK_SKIP_ROWS,re)}}function nt(h,l,I){let Q=e.TEXTURE_2D;(l.isDataArrayTexture||l.isCompressedArrayTexture)&&(Q=e.TEXTURE_2D_ARRAY),l.isData3DTexture&&(Q=e.TEXTURE_3D);const Z=ze(h,l),ie=l.source;t.bindTexture(Q,h.__webglTexture,e.TEXTURE0+I);const oe=i.get(ie);if(ie.version!==oe.__version||Z===!0){if(t.activeTexture(e.TEXTURE0+I),(typeof ImageBitmap<"u"&&l.image instanceof ImageBitmap)===!1){const j=tt.getPrimaries(tt.workingColorSpace),Ue=l.colorSpace===ln?null:tt.getPrimaries(l.colorSpace),xe=l.colorSpace===ln||j===Ue?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,l.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,l.premultiplyAlpha),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe)}t.pixelStorei(e.UNPACK_ALIGNMENT,l.unpackAlignment);let q=T(l.image,!1,a.maxTextureSize);q=be(l,q);const re=r.convert(l.format,l.colorSpace),ve=r.convert(l.type);let R=m(l.internalFormat,re,ve,l.normalized,l.colorSpace,l.isVideoTexture);Ve(Q,l);let k;const J=l.mipmaps,ne=l.isVideoTexture!==!0,ce=oe.__version===void 0||Z===!0,fe=ie.dataReady,Ce=d(l,q);if(l.isDepthTexture)R=o(l.format===Qt,l.type),ce&&(ne?t.texStorage2D(e.TEXTURE_2D,1,R,q.width,q.height):t.texImage2D(e.TEXTURE_2D,0,R,q.width,q.height,0,re,ve,null));else if(l.isDataTexture)if(J.length>0){ne&&ce&&t.texStorage2D(e.TEXTURE_2D,Ce,R,J[0].width,J[0].height);for(let j=0,Ue=J.length;j<Ue;j++)k=J[j],ne?fe&&t.texSubImage2D(e.TEXTURE_2D,j,0,0,k.width,k.height,re,ve,k.data):t.texImage2D(e.TEXTURE_2D,j,R,k.width,k.height,0,re,ve,k.data);l.generateMipmaps=!1}else ne?(ce&&t.texStorage2D(e.TEXTURE_2D,Ce,R,q.width,q.height),fe&&at(l,q,re,ve)):t.texImage2D(e.TEXTURE_2D,0,R,q.width,q.height,0,re,ve,q.data);else if(l.isCompressedTexture)if(l.isCompressedArrayTexture){ne&&ce&&t.texStorage3D(e.TEXTURE_2D_ARRAY,Ce,R,J[0].width,J[0].height,q.depth);for(let j=0,Ue=J.length;j<Ue;j++)if(k=J[j],l.format!==jt)if(re!==null)if(ne){if(fe)if(l.layerUpdates.size>0){const xe=Rr(k.width,k.height,l.format,l.type);for(const ue of l.layerUpdates){const Ie=k.data.subarray(ue*xe/k.data.BYTES_PER_ELEMENT,(ue+1)*xe/k.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,j,0,0,ue,k.width,k.height,1,re,Ie)}}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,j,0,0,0,k.width,k.height,q.depth,re,k.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,j,R,k.width,k.height,q.depth,0,k.data,0,0);else ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ne?fe&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,j,0,0,0,k.width,k.height,q.depth,re,ve,k.data):t.texImage3D(e.TEXTURE_2D_ARRAY,j,R,k.width,k.height,q.depth,0,re,ve,k.data);l.layerUpdates.size>0&&l.clearLayerUpdates()}else{ne&&ce&&t.texStorage2D(e.TEXTURE_2D,Ce,R,J[0].width,J[0].height);for(let j=0,Ue=J.length;j<Ue;j++)k=J[j],l.format!==jt?re!==null?ne?fe&&t.compressedTexSubImage2D(e.TEXTURE_2D,j,0,0,k.width,k.height,re,k.data):t.compressedTexImage2D(e.TEXTURE_2D,j,R,k.width,k.height,0,k.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?fe&&t.texSubImage2D(e.TEXTURE_2D,j,0,0,k.width,k.height,re,ve,k.data):t.texImage2D(e.TEXTURE_2D,j,R,k.width,k.height,0,re,ve,k.data)}else if(l.isDataArrayTexture)if(ne){if(ce&&t.texStorage3D(e.TEXTURE_2D_ARRAY,Ce,R,q.width,q.height,q.depth),fe)if(l.layerUpdates.size>0){const j=Rr(q.width,q.height,l.format,l.type);for(const Ue of l.layerUpdates){const xe=q.data.subarray(Ue*j/q.data.BYTES_PER_ELEMENT,(Ue+1)*j/q.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,Ue,q.width,q.height,1,re,ve,xe)}l.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,re,ve,q.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,R,q.width,q.height,q.depth,0,re,ve,q.data);else if(l.isData3DTexture)ne?(ce&&t.texStorage3D(e.TEXTURE_3D,Ce,R,q.width,q.height,q.depth),fe&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,re,ve,q.data)):t.texImage3D(e.TEXTURE_3D,0,R,q.width,q.height,q.depth,0,re,ve,q.data);else if(l.isFramebufferTexture){if(ce)if(ne)t.texStorage2D(e.TEXTURE_2D,Ce,R,q.width,q.height);else{let j=q.width,Ue=q.height;for(let xe=0;xe<Ce;xe++)t.texImage2D(e.TEXTURE_2D,xe,R,j,Ue,0,re,ve,null),j>>=1,Ue>>=1}}else if(l.isHTMLTexture){if(typeof e.texElementSubImage2D=="function"){const j=e.canvas;if(j.getAttribute("content")!=="drawable"&&j.setAttribute("content","drawable"),q.hasAttribute("drawable")||q.setAttribute("drawable",""),q.parentNode!==j){j.appendChild(q),g.add(l),j.onpaint=Ie=>{const ot=Ie.changedElements;for(const Nt of g)ot.includes(Nt.image)&&(Nt.needsUpdate=!0)},j.requestPaint();return}let Ue;try{Ue=j.getElementImageDefaultSize(q)}catch(Ie){if(Ie.name!=="InvalidStateError")throw Ie;j.requestPaint();return}const xe=Math.ceil(Ue.width),ue=Math.ceil(Ue.height);if(xe===0||ue===0)return;(ce||h.__width!==xe||h.__height!==ue)&&(t.texImage2D(e.TEXTURE_2D,0,e.RGBA8,xe,ue,0,e.RGBA,e.UNSIGNED_BYTE,null),h.__width=xe,h.__height=ue),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,q,{width:xe,height:ue}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(J.length>0){if(ne&&ce){const j=we(J[0]);t.texStorage2D(e.TEXTURE_2D,Ce,R,j.width,j.height)}for(let j=0,Ue=J.length;j<Ue;j++)k=J[j],ne?fe&&t.texSubImage2D(e.TEXTURE_2D,j,0,0,re,ve,k):t.texImage2D(e.TEXTURE_2D,j,R,re,ve,k);l.generateMipmaps=!1}else if(ne){if(ce){const j=we(q);t.texStorage2D(e.TEXTURE_2D,Ce,R,j.width,j.height)}fe&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,re,ve,q)}else t.texImage2D(e.TEXTURE_2D,0,R,re,ve,q);U(l)&&l.mipmapsAutoUpdate===!0&&P(Q),oe.__version=ie.version,l.onUpdate&&l.onUpdate(l)}h.__version=l.version}function Rt(h,l,I){if(l.image.length!==6)return;const Q=ze(h,l),Z=l.source;t.bindTexture(e.TEXTURE_CUBE_MAP,h.__webglTexture,e.TEXTURE0+I);const ie=i.get(Z);if(Z.version!==ie.__version||Q===!0){t.activeTexture(e.TEXTURE0+I);const oe=tt.getPrimaries(tt.workingColorSpace),X=l.colorSpace===ln?null:tt.getPrimaries(l.colorSpace),q=l.colorSpace===ln||oe===X?e.NONE:e.BROWSER_DEFAULT_WEBGL;t.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,l.flipY),t.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,l.premultiplyAlpha),t.pixelStorei(e.UNPACK_ALIGNMENT,l.unpackAlignment),t.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);const re=l.isCompressedTexture||l.image[0].isCompressedTexture,ve=l.image[0]&&l.image[0].isDataTexture,R=[];for(let ue=0;ue<6;ue++)!re&&!ve?R[ue]=T(l.image[ue],!0,a.maxCubemapSize):R[ue]=ve?l.image[ue].image:l.image[ue],R[ue]=be(l,R[ue]);const k=R[0],J=r.convert(l.format,l.colorSpace),ne=r.convert(l.type);let ce=m(l.internalFormat,J,ne,l.normalized,l.colorSpace);const fe=l.isVideoTexture!==!0,Ce=ie.__version===void 0||Q===!0,j=Z.dataReady;let Ue=d(l,k);Ve(e.TEXTURE_CUBE_MAP,l);let xe;if(l.isDepthTexture){if(ce=o(l.format===Qt,l.type),Ce)if(fe)t.texStorage2D(e.TEXTURE_CUBE_MAP,1,ce,k.width,k.height);else for(let ue=0;ue<6;ue++)t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,ce,k.width,k.height,0,J,ne,null)}else if(re){fe&&Ce&&t.texStorage2D(e.TEXTURE_CUBE_MAP,Ue,ce,k.width,k.height);for(let ue=0;ue<6;ue++){xe=R[ue].mipmaps;for(let Ie=0;Ie<xe.length;Ie++){const ot=xe[Ie];l.format!==jt?J!==null?fe?j&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie,0,0,ot.width,ot.height,J,ot.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie,ce,ot.width,ot.height,0,ot.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):fe?j&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie,0,0,ot.width,ot.height,J,ne,ot.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie,ce,ot.width,ot.height,0,J,ne,ot.data)}}}else{if(xe=l.mipmaps,fe&&Ce){xe.length>0&&Ue++;const ue=we(R[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,Ue,ce,ue.width,ue.height)}for(let ue=0;ue<6;ue++)if(ve){fe?j&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,0,0,R[ue].width,R[ue].height,J,ne,R[ue].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,ce,R[ue].width,R[ue].height,0,J,ne,R[ue].data);for(let Ie=0;Ie<xe.length;Ie++){const Nt=xe[Ie].image[ue].image;fe?j&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie+1,0,0,Nt.width,Nt.height,J,ne,Nt.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie+1,ce,Nt.width,Nt.height,0,J,ne,Nt.data)}}else{fe?j&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,0,0,J,ne,R[ue]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,ce,J,ne,R[ue]);for(let Ie=0;Ie<xe.length;Ie++){const ot=xe[Ie];fe?j&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie+1,0,0,J,ne,ot.image[ue]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ue,Ie+1,ce,J,ne,ot.image[ue])}}}U(l)&&l.mipmapsAutoUpdate===!0&&P(e.TEXTURE_CUBE_MAP),ie.__version=Z.version,l.onUpdate&&l.onUpdate(l)}h.__version=l.version}function $e(h,l,I,Q,Z,ie){const oe=r.convert(I.format,I.colorSpace),X=r.convert(I.type),q=m(I.internalFormat,oe,X,I.normalized,I.colorSpace),re=i.get(l),ve=i.get(I);if(ve.__renderTarget=l,!re.__hasExternalTextures){const R=Math.max(1,l.width>>ie),k=Math.max(1,l.height>>ie);Z===e.TEXTURE_3D||Z===e.TEXTURE_2D_ARRAY?t.texImage3D(Z,ie,q,R,k,l.depth,0,oe,X,null):t.texImage2D(Z,ie,q,R,k,0,oe,X,null)}t.bindFramebuffer(e.FRAMEBUFFER,h),ae(l)?S.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,Q,Z,ve.__webglTexture,0,Je(l)):(Z===e.TEXTURE_2D||Z>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,Q,Z,ve.__webglTexture,ie),t.bindFramebuffer(e.FRAMEBUFFER,null)}function Ut(h,l,I){if(e.bindRenderbuffer(e.RENDERBUFFER,h),l.depthBuffer){const Q=l.depthTexture,Z=Q&&Q.isDepthTexture?Q.type:null,ie=o(l.stencilBuffer,Z),oe=l.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ae(l)?S.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Je(l),ie,l.width,l.height):I?e.renderbufferStorageMultisample(e.RENDERBUFFER,Je(l),ie,l.width,l.height):e.renderbufferStorage(e.RENDERBUFFER,ie,l.width,l.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,oe,e.RENDERBUFFER,h)}else{const Q=l.textures;for(let Z=0;Z<Q.length;Z++){const ie=Q[Z],oe=r.convert(ie.format,ie.colorSpace),X=r.convert(ie.type),q=m(ie.internalFormat,oe,X,ie.normalized,ie.colorSpace);ae(l)?S.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Je(l),q,l.width,l.height):I?e.renderbufferStorageMultisample(e.RENDERBUFFER,Je(l),q,l.width,l.height):e.renderbufferStorage(e.RENDERBUFFER,q,l.width,l.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function mt(h,l,I){const Q=l.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(e.FRAMEBUFFER,h),!(l.depthTexture&&l.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Z=i.get(l.depthTexture);Z.__renderTarget=l;const ie=Q?l.depthTexture.image[0]:l.depthTexture.image;(!Z.__webglTexture||ie.width!==l.width||ie.height!==l.height)&&(ie.width=l.width,ie.height=l.height,l.depthTexture.needsUpdate=!0),Q?pe(l.depthTexture,0):te(l.depthTexture,0);const oe=Z.__webglTexture,X=Je(l),q=Q?e.TEXTURE_CUBE_MAP_POSITIVE_X+I:e.TEXTURE_2D,re=l.depthTexture.format===Qt?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(l.depthTexture.format===hn)ae(l)?S.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,re,q,oe,0,X):e.framebufferTexture2D(e.FRAMEBUFFER,re,q,oe,0);else if(l.depthTexture.format===Qt)ae(l)?S.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,re,q,oe,0,X):e.framebufferTexture2D(e.FRAMEBUFFER,re,q,oe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function xt(h){const l=i.get(h),I=h.isWebGLCubeRenderTarget===!0;if(l.__boundDepthTexture!==h.depthTexture){const Q=h.depthTexture;if(l.__depthDisposeCallback&&l.__depthDisposeCallback(),Q){const Z=()=>{delete l.__boundDepthTexture,delete l.__depthDisposeCallback,Q.removeEventListener("dispose",Z)};Q.addEventListener("dispose",Z),l.__depthDisposeCallback=Z}l.__boundDepthTexture=Q}if(h.depthTexture&&!l.__autoAllocateDepthBuffer)if(I)for(let Q=0;Q<6;Q++)mt(l.__webglFramebuffer[Q],h,Q);else h.texture.mipmaps.length>0?mt(l.__webglFramebuffer[0],h,0):mt(l.__webglFramebuffer,h,0);else if(I){l.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(t.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer[Q]),l.__webglDepthbuffer[Q]===void 0)l.__webglDepthbuffer[Q]=e.createRenderbuffer(),Ut(l.__webglDepthbuffer[Q],h,!1);else{const Z=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ie=l.__webglDepthbuffer[Q];e.bindRenderbuffer(e.RENDERBUFFER,ie),e.framebufferRenderbuffer(e.FRAMEBUFFER,Z,e.RENDERBUFFER,ie)}}else if(h.texture.mipmaps.length>0?t.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),l.__webglDepthbuffer===void 0)l.__webglDepthbuffer=e.createRenderbuffer(),Ut(l.__webglDepthbuffer,h,!1);else{const Z=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ie=l.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,ie),e.framebufferRenderbuffer(e.FRAMEBUFFER,Z,e.RENDERBUFFER,ie)}t.bindFramebuffer(e.FRAMEBUFFER,null)}function bt(h,l,I){const Q=i.get(h);l!==void 0&&$e(Q.__webglFramebuffer,h,h.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),I!==void 0&&xt(h)}function Ct(h){const l=h.texture,I=i.get(h),Q=i.get(l);h.addEventListener("dispose",H),B(h);const Z=h.textures,ie=h.isWebGLCubeRenderTarget===!0,oe=Z.length>1;if(oe||(Q.__webglTexture===void 0&&(Q.__webglTexture=e.createTexture()),Q.__version=l.version,s.memory.textures++),ie){I.__webglFramebuffer=[];for(let X=0;X<6;X++)if(l.mipmaps.length>0){I.__webglFramebuffer[X]=[];for(let q=0;q<l.mipmaps.length;q++)I.__webglFramebuffer[X][q]=e.createFramebuffer()}else I.__webglFramebuffer[X]=e.createFramebuffer()}else{if(l.mipmaps.length>0){I.__webglFramebuffer=[];for(let X=0;X<l.mipmaps.length;X++)I.__webglFramebuffer[X]=e.createFramebuffer()}else I.__webglFramebuffer=e.createFramebuffer();if(oe)for(let X=0,q=Z.length;X<q;X++){const re=i.get(Z[X]);re.__webglTexture===void 0&&(re.__webglTexture=e.createTexture(),s.memory.textures++)}if(h.samples>0&&ae(h)===!1){I.__webglMultisampledFramebuffer=e.createFramebuffer(),I.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let X=0;X<Z.length;X++){const q=Z[X];I.__webglColorRenderbuffer[X]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,I.__webglColorRenderbuffer[X]);const re=r.convert(q.format,q.colorSpace),ve=r.convert(q.type),R=m(q.internalFormat,re,ve,q.normalized,q.colorSpace,h.isXRRenderTarget===!0),k=Je(h);e.renderbufferStorageMultisample(e.RENDERBUFFER,k,R,h.width,h.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+X,e.RENDERBUFFER,I.__webglColorRenderbuffer[X])}e.bindRenderbuffer(e.RENDERBUFFER,null),h.depthBuffer&&(I.__webglDepthRenderbuffer=e.createRenderbuffer(),Ut(I.__webglDepthRenderbuffer,h,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(ie){t.bindTexture(e.TEXTURE_CUBE_MAP,Q.__webglTexture),Ve(e.TEXTURE_CUBE_MAP,l);for(let X=0;X<6;X++)if(l.mipmaps.length>0)for(let q=0;q<l.mipmaps.length;q++)$e(I.__webglFramebuffer[X][q],h,l,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+X,q);else $e(I.__webglFramebuffer[X],h,l,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);U(l)?P(e.TEXTURE_CUBE_MAP):l.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,l.mipmaps.length-1),t.unbindTexture()}else if(oe){for(let X=0,q=Z.length;X<q;X++){const re=Z[X],ve=i.get(re);let R=e.TEXTURE_2D;(h.isWebGL3DRenderTarget||h.isWebGLArrayRenderTarget)&&(R=h.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(R,ve.__webglTexture),Ve(R,re),$e(I.__webglFramebuffer,h,re,e.COLOR_ATTACHMENT0+X,R,0),U(re)&&P(R)}t.unbindTexture()}else{let X=e.TEXTURE_2D;if((h.isWebGL3DRenderTarget||h.isWebGLArrayRenderTarget)&&(X=h.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(X,Q.__webglTexture),Ve(X,l),l.mipmaps.length>0)for(let q=0;q<l.mipmaps.length;q++)$e(I.__webglFramebuffer[q],h,l,e.COLOR_ATTACHMENT0,X,q);else $e(I.__webglFramebuffer,h,l,e.COLOR_ATTACHMENT0,X,0);U(l)?P(X):l.mipmaps.length>0&&e.texParameteri(X,e.TEXTURE_MAX_LEVEL,l.mipmaps.length-1),t.unbindTexture()}h.depthBuffer&&xt(h)}function w(h){const l=h.textures;for(let I=0,Q=l.length;I<Q;I++){const Z=l[I];if(U(Z)&&Z.mipmapsAutoUpdate===!0){const ie=b(h),oe=i.get(Z).__webglTexture;t.bindTexture(ie,oe),P(ie),t.unbindTexture()}}}const Lt=[];function Qe(h){if(h.samples>0){if(ae(h)===!1){const l=h.textures,I=h.width,Q=h.height;let Z=e.COLOR_BUFFER_BIT;const ie=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,oe=i.get(h),X=l.length>1;if(X)for(let re=0;re<l.length;re++)t.bindFramebuffer(e.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,oe.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,oe.__webglMultisampledFramebuffer),h.texture.mipmaps.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,oe.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,oe.__webglFramebuffer);for(let re=0;re<l.length;re++){if(h.resolveDepthBuffer&&(h.depthBuffer&&(Z|=e.DEPTH_BUFFER_BIT),h.stencilBuffer&&h.resolveStencilBuffer&&(Z|=e.STENCIL_BUFFER_BIT)),X){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const ve=i.get(l[re]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,ve,0)}e.blitFramebuffer(0,0,I,Q,0,0,I,Q,Z,e.NEAREST),v===!0&&(Lt.length=0,Lt.push(e.COLOR_ATTACHMENT0+re),h.depthBuffer&&h.storeMultisampledDepthBuffer===!1&&Lt.push(ie),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Lt))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),X)for(let re=0;re<l.length;re++){t.bindFramebuffer(e.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.RENDERBUFFER,oe.__webglColorRenderbuffer[re]);const ve=i.get(l[re]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,oe.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+re,e.TEXTURE_2D,ve,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,oe.__webglMultisampledFramebuffer)}else if(h.depthBuffer&&h.storeMultisampledDepthBuffer===!1&&v){const l=h.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[l])}}}function Je(h){return Math.min(a.maxSamples,h.samples)}function ae(h){const l=i.get(h);return h.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&l.__useRenderToTexture!==!1}function lt(h){const l=s.render.frame;_.get(h)!==l&&(_.set(h,l),h.update())}function be(h,l){const I=h.colorSpace,Q=h.format,Z=h.type;return h.isCompressedTexture===!0||h.isVideoTexture===!0||I!==ca&&I!==ln&&(tt.getTransfer(I)===Ke?(Q!==jt||Z!==Ht)&&ke("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):je("WebGLTextures: Unsupported texture color space:",I)),l}function we(h){return typeof HTMLImageElement<"u"&&h instanceof HTMLImageElement?(E.width=h.naturalWidth||h.width,E.height=h.naturalHeight||h.height):typeof VideoFrame<"u"&&h instanceof VideoFrame?(E.width=h.displayWidth,E.height=h.displayHeight):(E.width=h.width,E.height=h.height),E}this.allocateTextureUnit=Pe,this.resetTextureUnits=ee,this.getTextureUnits=de,this.setTextureUnits=_e,this.setTexture2D=te,this.setTexture2DArray=ge,this.setTexture3D=Te,this.setTextureCube=pe,this.rebindTextures=bt,this.setupRenderTarget=Ct,this.updateRenderTargetMipmap=w,this.updateMultisampleRenderTarget=Qe,this.setupDepthRenderbuffer=xt,this.setupFrameBufferTexture=$e,this.useMultisampledRTT=ae,this.dispose=Y}function sd(e,n){function t(i,a=ln){let r;const s=tt.getTransfer(a);if(i===Ht)return e.UNSIGNED_BYTE;if(i===ha)return e.UNSIGNED_SHORT_4_4_4_4;if(i===ma)return e.UNSIGNED_SHORT_5_5_5_1;if(i===is)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===rs)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===as)return e.BYTE;if(i===os)return e.SHORT;if(i===Vn)return e.UNSIGNED_SHORT;if(i===Ea)return e.INT;if(i===sn)return e.UNSIGNED_INT;if(i===Vt)return e.FLOAT;if(i===Yt)return e.HALF_FLOAT;if(i===ss)return e.ALPHA;if(i===ls)return e.RGB;if(i===jt)return e.RGBA;if(i===hn)return e.DEPTH_COMPONENT;if(i===Qt)return e.DEPTH_STENCIL;if(i===cs)return e.RED;if(i===pa)return e.RED_INTEGER;if(i===pn)return e.RG;if(i===da)return e.RG_INTEGER;if(i===ua)return e.RGBA_INTEGER;if(i===ei||i===ti||i===ni||i===ii)if(s===Ke)if(r=n.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ei)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ti)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ni)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ii)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=n.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ei)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ti)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ni)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ii)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Zi||i===$i||i===Qi||i===Ji)if(r=n.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Zi)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===$i)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Qi)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ji)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ji||i===er||i===tr||i===nr||i===ir||i===di||i===rr)if(r=n.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ji||i===er)return s===Ke?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===tr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===nr)return r.COMPRESSED_R11_EAC;if(i===ir)return r.COMPRESSED_SIGNED_R11_EAC;if(i===di)return r.COMPRESSED_RG11_EAC;if(i===rr)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===ar||i===or||i===sr||i===lr||i===cr||i===fr||i===ur||i===dr||i===pr||i===hr||i===mr||i===_r||i===gr||i===vr)if(r=n.get("WEBGL_compressed_texture_astc"),r!==null){if(i===ar)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===or)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===sr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===lr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===cr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===fr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ur)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===dr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===pr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===hr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===mr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===_r)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===gr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===vr)return s===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Sr||i===Er||i===Mr)if(r=n.get("EXT_texture_compression_bptc"),r!==null){if(i===Sr)return s===Ke?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Er)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Mr)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===xr||i===Tr||i===pi||i===Ar)if(r=n.get("EXT_texture_compression_rgtc"),r!==null){if(i===xr)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Tr)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===pi)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ar)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===mn?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const ld=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,cd=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class fd{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new Sa(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new dn({vertexShader:ld,fragmentShader:cd,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new on(new _a(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ud extends Vo{constructor(n,t){super();const i=this;let a=null,r=1,s=null,S="local-floor",v=1,E=null,_=null,g=null,p=null,A=null,M=null;const L=typeof XRWebGLBinding<"u",u=new fd,f={},T=t.getContextAttributes();let U=null,P=null;const b=[],m=[],o=new Mt;let d=null,B=null;const x=new Jn;x.viewport=new Et;const N=new Jn;N.viewport=new Et;const H=[x,N],D=new Wo;let G=null,Y=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let te=b[W];return te===void 0&&(te=new jn,b[W]=te),te.getTargetRaySpace()},this.getControllerGrip=function(W){let te=b[W];return te===void 0&&(te=new jn,b[W]=te),te.getGripSpace()},this.getHand=function(W){let te=b[W];return te===void 0&&(te=new jn,b[W]=te),te.getHandSpace()};function K(W){const te=m.indexOf(W.inputSource);if(te===-1)return;const ge=b[te];ge!==void 0&&(ge.update(W.inputSource,W.frame,E||s),ge.dispatchEvent({type:W.type,data:W.inputSource}))}function F(){a.removeEventListener("select",K),a.removeEventListener("selectstart",K),a.removeEventListener("selectend",K),a.removeEventListener("squeeze",K),a.removeEventListener("squeezestart",K),a.removeEventListener("squeezeend",K),a.removeEventListener("end",F),a.removeEventListener("inputsourceschange",$);for(let W=0;W<b.length;W++){const te=m[W];te!==null&&(m[W]=null,b[W].disconnect(te))}G=null,Y=null,u.reset();for(const W in f)delete f[W];if(n.setRenderTarget(U),A=null,p=null,g=null,a=null,P=null,Pe.stop(),i.isPresenting=!1,n.setPixelRatio(d),n.setSize(o.width,o.height,!1),B!==null){const W=B.camera;W.fov=B.fov,W.zoom=B.zoom,W.updateProjectionMatrix(),B=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,i.isPresenting===!0&&ke("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){S=W,i.isPresenting===!0&&ke("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return E||s},this.setReferenceSpace=function(W){E=W},this.getBaseLayer=function(){return p!==null?p:A},this.getBinding=function(){return g===null&&L&&(g=new XRWebGLBinding(a,t)),g},this.getFrame=function(){return M},this.getSession=function(){return a},this.setSession=async function(W){if(a=W,a!==null){if(U=n.getRenderTarget(),a.addEventListener("select",K),a.addEventListener("selectstart",K),a.addEventListener("selectend",K),a.addEventListener("squeeze",K),a.addEventListener("squeezestart",K),a.addEventListener("squeezeend",K),a.addEventListener("end",F),a.addEventListener("inputsourceschange",$),T.xrCompatible!==!0&&await t.makeXRCompatible(),d=n.getPixelRatio(),n.getSize(o),L&&"createProjectionLayer"in XRWebGLBinding.prototype){let ge=null,Te=null,pe=null;T.depth&&(pe=T.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ge=T.stencil?Qt:hn,Te=T.stencil?mn:sn);const De={colorFormat:t.RGBA8,depthFormat:pe,scaleFactor:r};g=this.getBinding(),p=g.createProjectionLayer(De),a.updateRenderState({layers:[p]}),n.setPixelRatio(1),n.setSize(p.textureWidth,p.textureHeight,!1),P=new zt(p.textureWidth,p.textureHeight,{format:jt,type:Ht,depthTexture:new Pn(p.textureWidth,p.textureHeight,Te,void 0,void 0,void 0,void 0,void 0,void 0,ge),stencilBuffer:T.stencil,colorSpace:n.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{const ge={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:r};A=new XRWebGLLayer(a,t,ge),a.updateRenderState({baseLayer:A}),n.setPixelRatio(1),n.setSize(A.framebufferWidth,A.framebufferHeight,!1),P=new zt(A.framebufferWidth,A.framebufferHeight,{format:jt,type:Ht,colorSpace:n.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:A.ignoreDepthValues===!1,resolveStencilBuffer:A.ignoreDepthValues===!1,storeMultisampledDepthBuffer:A.ignoreDepthValues===!1,storeMultisampledStencilBuffer:A.ignoreDepthValues===!1})}P.isXRRenderTarget=!0,this.setFoveation(v),E=null,s=await a.requestReferenceSpace(S),Pe.setContext(a),Pe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(a!==null)return a.environmentBlendMode},this.getDepthTexture=function(){return u.getDepthTexture()};function $(W){for(let te=0;te<W.removed.length;te++){const ge=W.removed[te],Te=m.indexOf(ge);Te>=0&&(m[Te]=null,b[Te].disconnect(ge))}for(let te=0;te<W.added.length;te++){const ge=W.added[te];let Te=m.indexOf(ge);if(Te===-1){for(let De=0;De<b.length;De++)if(De>=m.length){m.push(ge),Te=De;break}else if(m[De]===null){m[De]=ge,Te=De;break}if(Te===-1)break}const pe=b[Te];pe&&pe.connect(ge)}}function z(W,te){te===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(te.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(a===null)return;let te=W.near,ge=W.far;u.texture!==null&&(u.depthNear>0&&(te=u.depthNear),u.depthFar>0&&(ge=u.depthFar)),D.near=N.near=x.near=te,D.far=N.far=x.far=ge,(G!==D.near||Y!==D.far)&&(a.updateRenderState({depthNear:D.near,depthFar:D.far}),G=D.near,Y=D.far),D.layers.mask=W.layers.mask|6,x.layers.mask=D.layers.mask&-5,N.layers.mask=D.layers.mask&-3;const Te=W.parent,pe=D.cameras;z(D,Te);for(let De=0;De<pe.length;De++)z(pe[De],Te);D.projectionMatrix.copy(x.projectionMatrix),D.projectionMatrixInverse.copy(x.projectionMatrixInverse),B===null&&W.isPerspectiveCamera&&(B={camera:W,fov:W.fov,zoom:W.zoom}),ee(W,D,Te)};function ee(W,te,ge){ge===null?W.matrix.copy(te.matrixWorld):(W.matrix.copy(ge.matrixWorld),W.matrix.invert(),W.matrix.multiply(te.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(te.projectionMatrix),W.projectionMatrixInverse.copy(te.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=zo*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(p===null&&A===null))return v},this.setFoveation=function(W){v=W,p!==null&&(p.fixedFoveation=W),A!==null&&A.fixedFoveation!==void 0&&(A.fixedFoveation=W)},this.hasDepthSensing=function(){return u.texture!==null},this.getDepthSensingMesh=function(){return u.getMesh(D)},this.getCameraTexture=function(W){return f[W]};let de=null;function _e(W,te){if(_=te.getViewerPose(E||s),M=te,_!==null){const ge=_.views;A!==null&&(n.setRenderTargetFramebuffer(P,A.framebuffer),n.setRenderTarget(P));let Te=!1;ge.length!==D.cameras.length&&(D.cameras.length=0,Te=!0);for(let Re=0;Re<ge.length;Re++){const Ve=ge[Re];let ze=null;if(A!==null)ze=A.getViewport(Ve);else{const at=g.getViewSubImage(p,Ve);ze=at.viewport,Re===0&&(n.setRenderTargetTextures(P,at.colorTexture,at.depthStencilTexture),n.setRenderTarget(P))}let Ne=H[Re];Ne===void 0&&(Ne=new Jn,Ne.layers.enable(Re),Ne.viewport=new Et,H[Re]=Ne),Ne.matrix.fromArray(Ve.transform.matrix),Ne.matrix.decompose(Ne.position,Ne.quaternion,Ne.scale),Ne.projectionMatrix.fromArray(Ve.projectionMatrix),Ne.projectionMatrixInverse.copy(Ne.projectionMatrix).invert(),Ne.viewport.set(ze.x,ze.y,ze.width,ze.height),Re===0&&(D.matrix.copy(Ne.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Te===!0&&D.cameras.push(Ne)}const pe=a.enabledFeatures;if(pe&&pe.includes("depth-sensing")&&a.depthUsage=="gpu-optimized"&&L){g=i.getBinding();const Re=g.getDepthInformation(ge[0]);Re&&Re.isValid&&Re.texture&&u.init(Re,a.renderState)}if(pe&&pe.includes("camera-access")&&L){n.state.unbindTexture(),g=i.getBinding();for(let Re=0;Re<ge.length;Re++){const Ve=ge[Re].camera;if(Ve){let ze=f[Ve];ze||(ze=new Sa,f[Ve]=ze);const Ne=g.getCameraImage(Ve);ze.sourceTexture=Ne}}}}for(let ge=0;ge<b.length;ge++){const Te=m[ge],pe=b[ge];Te!==null&&pe!==void 0&&pe.update(Te,te,E||s)}de&&de(W,te),te.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:te}),M=null}const Pe=new Ua;Pe.setAnimationLoop(_e),this.setAnimationLoop=function(W){de=W},this.dispose=function(){}}}const dd=new fn,za=new Be;za.set(-1,0,0,0,1,0,0,0,1);function pd(e,n){function t(u,f){u.matrixAutoUpdate===!0&&u.updateMatrix(),f.value.copy(u.matrix)}function i(u,f){f.color.getRGB(u.fogColor.value,ga(e)),f.isFog?(u.fogNear.value=f.near,u.fogFar.value=f.far):f.isFogExp2&&(u.fogDensity.value=f.density)}function a(u,f,T,U,P){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(u,f):f.isMeshLambertMaterial?(r(u,f),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(u,f),g(u,f)):f.isMeshPhongMaterial?(r(u,f),_(u,f),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(u,f),p(u,f),f.isMeshPhysicalMaterial&&A(u,f,P)):f.isMeshMatcapMaterial?(r(u,f),M(u,f)):f.isMeshDepthMaterial?r(u,f):f.isMeshDistanceMaterial?(r(u,f),L(u,f)):f.isMeshNormalMaterial?r(u,f):f.isLineBasicMaterial?(s(u,f),f.isLineDashedMaterial&&S(u,f)):f.isPointsMaterial?v(u,f,T,U):f.isSpriteMaterial?E(u,f):f.isShadowMaterial?(u.color.value.copy(f.color),u.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(u,f){u.opacity.value=f.opacity,f.color&&u.diffuse.value.copy(f.color),f.emissive&&u.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(u.map.value=f.map,t(f.map,u.mapTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.bumpMap&&(u.bumpMap.value=f.bumpMap,t(f.bumpMap,u.bumpMapTransform),u.bumpScale.value=f.bumpScale,f.side===At&&(u.bumpScale.value*=-1)),f.normalMap&&(u.normalMap.value=f.normalMap,t(f.normalMap,u.normalMapTransform),u.normalScale.value.copy(f.normalScale),f.side===At&&u.normalScale.value.negate()),f.displacementMap&&(u.displacementMap.value=f.displacementMap,t(f.displacementMap,u.displacementMapTransform),u.displacementScale.value=f.displacementScale,u.displacementBias.value=f.displacementBias),f.emissiveMap&&(u.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,u.emissiveMapTransform)),f.specularMap&&(u.specularMap.value=f.specularMap,t(f.specularMap,u.specularMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest);const T=n.get(f),U=T.envMap,P=T.envMapRotation;U&&(u.envMap.value=U,u.envMapRotation.value.setFromMatrix4(dd.makeRotationFromEuler(P)).transpose(),U.isCubeTexture&&U.isRenderTargetTexture===!1&&u.envMapRotation.value.premultiply(za),u.reflectivity.value=f.reflectivity,u.ior.value=f.ior,u.refractionRatio.value=f.refractionRatio),f.lightMap&&(u.lightMap.value=f.lightMap,u.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,u.lightMapTransform)),f.aoMap&&(u.aoMap.value=f.aoMap,u.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,u.aoMapTransform))}function s(u,f){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,f.map&&(u.map.value=f.map,t(f.map,u.mapTransform))}function S(u,f){u.dashSize.value=f.dashSize,u.totalSize.value=f.dashSize+f.gapSize,u.scale.value=f.scale}function v(u,f,T,U){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,u.size.value=f.size*T,u.scale.value=U*.5,f.map&&(u.map.value=f.map,t(f.map,u.uvTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest)}function E(u,f){u.diffuse.value.copy(f.color),u.opacity.value=f.opacity,u.rotation.value=f.rotation,f.map&&(u.map.value=f.map,t(f.map,u.mapTransform)),f.alphaMap&&(u.alphaMap.value=f.alphaMap,t(f.alphaMap,u.alphaMapTransform)),f.alphaTest>0&&(u.alphaTest.value=f.alphaTest)}function _(u,f){u.specular.value.copy(f.specular),u.shininess.value=Math.max(f.shininess,1e-4)}function g(u,f){f.gradientMap&&(u.gradientMap.value=f.gradientMap)}function p(u,f){u.metalness.value=f.metalness,f.metalnessMap&&(u.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,u.metalnessMapTransform)),u.roughness.value=f.roughness,f.roughnessMap&&(u.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,u.roughnessMapTransform)),f.envMap&&(u.envMapIntensity.value=f.envMapIntensity)}function A(u,f,T){u.ior.value=f.ior,f.diffuseRoughness>0&&(u.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(u.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,u.diffuseRoughnessMapTransform))),f.sheen>0&&(u.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),u.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(u.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,u.sheenColorMapTransform)),f.sheenRoughnessMap&&(u.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,u.sheenRoughnessMapTransform))),f.clearcoat>0&&(u.clearcoat.value=f.clearcoat,u.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(u.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,u.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(u.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,u.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(u.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,u.clearcoatNormalMapTransform),u.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===At&&u.clearcoatNormalScale.value.negate())),f.dispersion>0&&(u.dispersion.value=f.dispersion),f.retroreflectivity>0&&(u.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(u.iridescence.value=f.iridescence,u.iridescenceIOR.value=f.iridescenceIOR,u.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,u.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(u.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,u.iridescenceMapTransform)),f.iridescenceThicknessMap&&(u.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,u.iridescenceThicknessMapTransform))),f.transmission>0&&(u.transmission.value=f.transmission,u.transmissionSamplerMap.value=T.texture,u.transmissionSamplerSize.value.set(T.width,T.height),f.transmissionMap&&(u.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,u.transmissionMapTransform)),u.thickness.value=f.thickness,f.thicknessMap&&(u.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,u.thicknessMapTransform)),u.attenuationDistance.value=f.attenuationDistance,u.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(u.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(u.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,u.anisotropyMapTransform))),u.specularIntensity.value=f.specularIntensity,u.specularColor.value.copy(f.specularColor),f.specularColorMap&&(u.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,u.specularColorMapTransform)),f.specularIntensityMap&&(u.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,u.specularIntensityMapTransform))}function M(u,f){f.matcap&&(u.matcap.value=f.matcap)}function L(u,f){const T=n.get(f).light;u.referencePosition.value.setFromMatrixPosition(T.matrixWorld),u.nearDistance.value=T.shadow.camera.near,u.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:a}}function hd(e,n,t,i){let a={},r={};function s(T,U){const P=U.program;i.uniformBlockBinding(T,P,a[T.id])}function S(T,U){let P=a[T.id];P===void 0&&(M(T),P=v(T),a[T.id]=P,T.addEventListener("dispose",u));const b=U.program;i.updateUBOMapping(T,b);const m=n.render.frame;r[T.id]!==m&&(E(T),r[T.id]=m)}function v(T){const U=e.createBuffer(),P=T.__size,b=T.usage;return e.bindBuffer(e.UNIFORM_BUFFER,U),e.bufferData(e.UNIFORM_BUFFER,P,b),e.bindBuffer(e.UNIFORM_BUFFER,null),U}function E(T){const U=a[T.id],P=T.uniforms,b=T.__cache;e.bindBuffer(e.UNIFORM_BUFFER,U);for(let m=0,o=P.length;m<o;m++){const d=P[m];if(Array.isArray(d))for(let B=0,x=d.length;B<x;B++)_(d[B],m,B,b);else _(d,m,0,b)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function _(T,U,P,b){if(p(T,U,P,b)===!0){const m=T.__offset,o=T.value;if(Array.isArray(o)){let d=0;for(let B=0;B<o.length;B++){const x=o[B],N=L(x,!0);g(x,T.__data,d),d+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else g(o,T.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,m,T.__data)}}function g(T,U,P){typeof T=="number"||typeof T=="boolean"?U[P]=T:T.isMatrix3?(U[P]=T.elements[0],U[P+1]=T.elements[1],U[P+2]=T.elements[2],U[P+3]=0,U[P+4]=T.elements[3],U[P+5]=T.elements[4],U[P+6]=T.elements[5],U[P+7]=0,U[P+8]=T.elements[6],U[P+9]=T.elements[7],U[P+10]=T.elements[8],U[P+11]=0):ArrayBuffer.isView(T)?U.set(T.subarray(0,U.length-P),P):T.toArray(U,P)}function p(T,U,P,b){const m=T.value,o=U+"_"+P;if(Array.isArray(m)){b[o]===void 0&&(b[o]=[]);const d=b[o];let B=!1;for(let x=0;x<m.length;x++)A(m[x],d,x)===!0&&(B=!0);return B}return A(m,b,o)}function A(T,U,P){if(U[P]===void 0)return typeof T=="number"||typeof T=="boolean"?U[P]=T:ArrayBuffer.isView(T)?U[P]=T.slice():U[P]=T.clone(),!0;{const b=U[P];if(typeof T=="number"||typeof T=="boolean"){if(b!==T)return U[P]=T,!0}else{if(ArrayBuffer.isView(T))return!0;if(b.equals(T)===!1)return b.copy(T),!0}}return!1}function M(T){const U=T.uniforms;let P=0;const b=16;for(let o=0,d=U.length;o<d;o++){const B=Array.isArray(U[o])?U[o]:[U[o]];for(let x=0,N=B.length;x<N;x++){const H=B[x],D=Array.isArray(H.value)?H.value:[H.value],G=Array.isArray(U[o])||Array.isArray(H.value);let Y=P;for(let F=0,$=D.length;F<$;F++){const z=D[F],ee=L(z,G),de=P%b,_e=de%ee.boundary,Pe=de+_e;P+=_e,Pe!==0&&b-Pe<ee.storage&&(P+=b-Pe),F===0&&(Y=P),P+=ee.storage}const K=H.type==="int"?Int32Array:H.type==="uint"?Uint32Array:Float32Array;H.__data=new K((P-Y)/Float32Array.BYTES_PER_ELEMENT),H.__offset=Y}}const m=P%b;return m>0&&(P+=b-m),T.__size=P,T.__cache={},this}function L(T,U){const P={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(P.boundary=4,P.storage=4):T.isVector2?(P.boundary=8,P.storage=8):T.isVector3||T.isColor?(P.boundary=16,P.storage=12):T.isVector4?(P.boundary=16,P.storage=16):T.isMatrix3?(P.boundary=16,P.storage=48):T.isMatrix4?(P.boundary=16,P.storage=64):T.isTexture?ke("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(T)?(P.boundary=16,P.storage=T.byteLength):ke("WebGLRenderer: Unsupported uniform value type.",T),U===!0&&(P.boundary=16,P.storage=Math.ceil(P.storage/16)*16),P}function u(T){const U=T.target;U.removeEventListener("dispose",u),e.deleteBuffer(a[U.id]),delete a[U.id],delete r[U.id]}function f(){for(const T in a)e.deleteBuffer(a[T]);a={},r={}}return{bind:s,update:S,dispose:f}}const md=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Bt=null;function _d(){return Bt===null&&(Bt=new ko(md,16,16,pn,Yt),Bt.name="DFG_LUT",Bt.minFilter=Ft,Bt.magFilter=Ft,Bt.wrapS=fi,Bt.wrapT=fi,Bt.generateMipmaps=!1,Bt.needsUpdate=!0),Bt}class Wd{constructor(n={}){const{canvas:t=ro(),context:i=null,depth:a=!0,stencil:r=!1,alpha:s=!1,antialias:S=!1,premultipliedAlpha:v=!0,preserveDrawingBuffer:E=!1,powerPreference:_="default",failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:p=!1,outputBufferType:A=Ht}=n;this.isWebGLRenderer=!0;let M;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");M=i.getContextAttributes().alpha}else M=s;const L=A,u=new Set([ua,da,pa]),f=new Set([Ht,sn,Vn,mn,ha,ma]),T=new Uint32Array(4),U=new Int32Array(4),P={textures:[],min:[],max:[],resolution:[],intensity:[]};let b=null,m=null;const o=[],d=[];let B=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Kt,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let N=!1,H=null,D=null,G=null,Y=null;this._outputColorSpace=ao;let K=0,F=0,$=null,z=-1,ee=null;const de=new Et,_e=new Et;let Pe=null;const W=new et(0);let te=0,ge=t.width,Te=t.height,pe=1,De=null,st=null;const Re=new Et(0,0,ge,Te),Ve=new Et(0,0,ge,Te);let ze=!1;const Ne=new ra,at=new so;let nt=!1,Rt=!1;const $e=new fn,Ut=new He,mt=new Et,xt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let bt=!1;function Ct(){return $===null?pe:1}let w=i;function Lt(c,C){return t.getContext(c,C)}let Qe,Je,ae,lt,be,we,h,l,I,Q,Z,ie,oe,X,q,re,ve,R,k,J,ne,ce,fe;try{const c={alpha:!0,depth:a,stencil:r,antialias:S,premultipliedAlpha:v,preserveDrawingBuffer:E,powerPreference:_,failIfMajorPerformanceCaveat:g};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${oo}`),t.addEventListener("webglcontextlost",Ue,!1),t.addEventListener("webglcontextrestored",xe,!1),t.addEventListener("webglcontextcreationerror",ue,!1),w===null){const C="webgl2";if(w=Lt(C,c),w===null)throw Lt(C)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ce()}catch(c){throw t.removeEventListener("webglcontextlost",Ue,!1),t.removeEventListener("webglcontextrestored",xe,!1),t.removeEventListener("webglcontextcreationerror",ue,!1),je("WebGLRenderer: "+c.message),c}function Ce(){Qe=new Ef(w),Qe.init(),ne=new sd(w,Qe),Je=new cf(w,Qe,n,ne),ae=new ad(w,Qe),Je.reversedDepthBuffer&&p&&ae.buffers.depth.setReversed(!0),D=w.createFramebuffer(),G=w.createFramebuffer(),Y=w.createFramebuffer(),lt=new Tf(w),be=new Xu,we=new od(w,Qe,ae,be,Je,ne,lt),h=new Sf(x),l=new Es(w),ce=new sf(w,l),I=new Mf(w,l,lt,ce),Q=new Rf(w,I,l,ce,lt),R=new Af(w,Je,we),q=new ff(be),Z=new ku(x,h,Qe,Je,ce,q),ie=new pd(x,be),oe=new Ku,X=new ju(Qe),ve=new of(x,h,ae,Q,M,v),re=new rd(x,Q,Je),fe=new hd(w,lt,Je,ae),k=new lf(w,Qe,lt),J=new xf(w,Qe,lt),lt.programs=Z.programs,x.capabilities=Je,x.extensions=Qe,x.properties=be,x.renderLists=oe,x.shadowMap=re,x.state=ae,x.info=lt}L!==Ht&&(B=new Cf(L,t.width,t.height,S,a,r));const j=new ud(x,w);this.xr=j,this.getContext=function(){return w},this.getContextAttributes=function(){return w.getContextAttributes()},this.forceContextLoss=function(){const c=Qe.get("WEBGL_lose_context");c&&c.loseContext()},this.forceContextRestore=function(){const c=Qe.get("WEBGL_lose_context");c&&c.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(c){c===void 0||c===pe||(pe=c,this.setSize(ge,Te,!1))},this.getSize=function(c){return c.set(ge,Te)},this.setSize=function(c,C,V=!0){if(j.isPresenting){ke("WebGLRenderer: Can't change size while VR device is presenting.");return}ge=c,Te=C,t.width=Math.floor(c*pe),t.height=Math.floor(C*pe),V===!0&&(t.style.width=c+"px",t.style.height=C+"px"),B!==null&&B.setSize(t.width,t.height),this.setViewport(0,0,c,C)},this.getDrawingBufferSize=function(c){return c.set(ge*pe,Te*pe).floor()},this.setDrawingBufferSize=function(c,C,V){ge=c,Te=C,pe=V,t.width=Math.floor(c*V),t.height=Math.floor(C*V),B!==null&&B.setSize(t.width,t.height),this.setViewport(0,0,c,C)},this.setEffects=function(c){if(L===Ht){je("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(c){for(let C=0;C<c.length;C++)if(c[C].isOutputPass===!0){ke("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}B.setEffects(c||[])},this.getCurrentViewport=function(c){return c.copy(de)},this.getViewport=function(c){return c.copy(Re)},this.setViewport=function(c,C,V,y){c.isVector4?Re.set(c.x,c.y,c.z,c.w):Re.set(c,C,V,y),ae.viewport(de.copy(Re).multiplyScalar(Ct()).round())},this.getScissor=function(c){return c.copy(Ve)},this.setScissor=function(c,C,V,y){c.isVector4?Ve.set(c.x,c.y,c.z,c.w):Ve.set(c,C,V,y),ae.scissor(_e.copy(Ve).multiplyScalar(Ct()).round())},this.getScissorTest=function(){return ze},this.setScissorTest=function(c){ae.setScissorTest(ze=c)},this.setOpaqueSort=function(c){De=c},this.setTransparentSort=function(c){st=c},this.getClearColor=function(c){return c.copy(ve.getClearColor())},this.setClearColor=function(){ve.setClearColor(...arguments)},this.getClearAlpha=function(){return ve.getClearAlpha()},this.setClearAlpha=function(){ve.setClearAlpha(...arguments)},this.clear=function(c=!0,C=!0,V=!0){let y=0;if(c){let O=!1;if($!==null){const se=$.texture.format;O=u.has(se)}if(O){const se=$.texture.type,Se=f.has(se),le=ve.getClearColor(),me=ve.getClearAlpha(),Ae=le.r,Le=le.g,Oe=le.b;Se?(T[0]=Ae,T[1]=Le,T[2]=Oe,T[3]=me,w.clearBufferuiv(w.COLOR,0,T)):(U[0]=Ae,U[1]=Le,U[2]=Oe,U[3]=me,w.clearBufferiv(w.COLOR,0,U))}else y|=w.COLOR_BUFFER_BIT}C&&(y|=w.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),V&&(y|=w.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),y!==0&&w.clear(y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(c){c.setRenderer(this),H=c},this.dispose=function(){t.removeEventListener("webglcontextlost",Ue,!1),t.removeEventListener("webglcontextrestored",xe,!1),t.removeEventListener("webglcontextcreationerror",ue,!1),B!==null&&B.dispose(),ve.dispose(),oe.dispose(),X.dispose(),we.dispose(),be.dispose(),h.dispose(),Q.dispose(),I.dispose(),ce.dispose(),fe.dispose(),Z.dispose(),j.dispose(),j.removeEventListener("sessionstart",Pi),j.removeEventListener("sessionend",wi),tn.stop()};function Ue(c){c.preventDefault(),Gi("WebGLRenderer: Context Lost."),N=!0}function xe(){Gi("WebGLRenderer: Context Restored."),N=!1;const c=lt.autoReset,C=re.enabled,V=re.autoUpdate,y=re.needsUpdate,O=re.type;Ce(),lt.autoReset=c,re.enabled=C,re.autoUpdate=V,re.needsUpdate=y,re.type=O}function ue(c){je("WebGLRenderer: A WebGL context could not be created. Reason: ",c.statusMessage)}function Ie(c){const C=c.target;C.removeEventListener("dispose",Ie),ot(C)}function ot(c){Nt(c),be.remove(c)}function Nt(c){const C=be.get(c).programs;C!==void 0&&(C.forEach(function(V){Z.releaseProgram(V)}),(c.isShaderMaterial||c.isNodeMaterial)&&Z.releaseShaderCache(c))}this.renderBufferDirect=function(c,C,V,y,O,se){C===null&&(C=xt);const Se=O.isMesh&&O.matrixWorld.determinantAffine()<0,le=to(c,C,V,y,O);ae.setMaterial(y,Se);let me=V.index,Ae=1;if(y.wireframe===!0){if(me=I.getWireframeAttribute(V),me===void 0)return;Ae=2}const Le=V.drawRange,Oe=V.attributes.position;let Me=Le.start*Ae,Fe=(Le.start+Le.count)*Ae;se!==null&&(Me=Math.max(Me,se.start*Ae),Fe=Math.min(Fe,(se.start+se.count)*Ae)),me!==null?(Me=Math.max(Me,0),Fe=Math.min(Fe,me.count)):Oe!=null&&(Me=Math.max(Me,0),Fe=Math.min(Fe,Oe.count));const it=Fe-Me;if(it<0||it===1/0)return;ce.setup(O,y,le,V,me);let qe,Xe=k;if(me!==null&&(qe=l.get(me),Xe=J,Xe.setIndex(qe)),O.isMesh)y.wireframe===!0?(ae.setLineWidth(y.wireframeLinewidth*Ct()),Xe.setMode(w.LINES)):Xe.setMode(w.TRIANGLES);else if(O.isLine){let _t=y.linewidth;_t===void 0&&(_t=1),ae.setLineWidth(_t*Ct()),O.isLineSegments?Xe.setMode(w.LINES):O.isLineLoop?Xe.setMode(w.LINE_LOOP):Xe.setMode(w.LINE_STRIP)}else O.isPoints?Xe.setMode(w.POINTS):O.isSprite&&Xe.setMode(w.TRIANGLES);if(O.isBatchedMesh)if(Qe.get("WEBGL_multi_draw"))Xe.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const _t=O._multiDrawStarts,Ee=O._multiDrawCounts,vt=O._multiDrawCount,We=me?l.get(me).bytesPerElement:1,nn=be.get(y).currentProgram.getUniforms();for(let gt=0;gt<vt;gt++)nn.setValue(w,"_gl_DrawID",gt),Xe.render(_t[gt]/We,Ee[gt])}else if(O.isInstancedMesh)Xe.renderInstances(Me,it,O.count);else if(V.isInstancedBufferGeometry){const _t=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Ee=Math.min(V.instanceCount,_t);Xe.renderInstances(Me,it,Ee)}else Xe.render(Me,it)};function Li(c,C,V,y){H!==null&&c.isNodeMaterial&&H.setObject(y,c),nt===!0&&q.setState(c,V,!1),c.transparent===!0&&c.side===qt&&c.forceSinglePass===!1?(c.side=At,c.needsUpdate=!0,vn(c,C,y),c.side=Ln,c.needsUpdate=!0,vn(c,C,y),c.side=qt):vn(c,C,y)}this.compile=function(c,C,V=null){V===null&&(V=c),H!==null&&H.renderStart(c,C,V),m=X.get(V),m.init(C),d.push(m),V.traverseVisible(function(O){O.isLight&&O.layers.test(C.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),c!==V&&c.traverseVisible(function(O){O.isLight&&O.layers.test(C.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),m.setupLights(),H!==null&&H.updateLights(m.state.lightsArray),Rt=this.localClippingEnabled,nt=q.init(this.clippingPlanes,Rt),nt===!0&&q.setGlobalState(this.clippingPlanes,C),H!==null&&re.render(m.state.shadowsArray,V,C);const y=new Set;return c.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const se=O.material;if(se)if(Array.isArray(se))for(let Se=0;Se<se.length;Se++){const le=se[Se];Li(le,V,C,O),y.add(le)}else Li(se,V,C,O),y.add(se)}),m=d.pop(),H!==null&&H.renderEnd(),y},this.compileAsync=function(c,C,V=null){const y=this.compile(c,C,V);return new Promise(O=>{function se(){if(y.forEach(function(Se){const me=be.get(Se).currentProgram;(me===void 0||me.isReady())&&y.delete(Se)}),y.size===0){O(c);return}setTimeout(se,10)}Qe.get("KHR_parallel_shader_compile")!==null?se():setTimeout(se,10)})};let Zn=null;function ja(c){Zn&&Zn(c)}function Pi(){tn.stop()}function wi(){tn.start()}const tn=new Ua;tn.setAnimationLoop(ja),typeof self<"u"&&tn.setContext(self),this.setAnimationLoop=function(c){Zn=c,j.setAnimationLoop(c),c===null?tn.stop():tn.start()},j.addEventListener("sessionstart",Pi),j.addEventListener("sessionend",wi),this.render=function(c,C){if(C!==void 0&&C.isCamera!==!0){je("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;H!==null&&H.renderStart(c,C);const V=j.enabled===!0&&j.isPresenting===!0,y=B!==null&&($===null||V)&&B.begin(x,$);if(c.matrixWorldAutoUpdate===!0&&c.updateMatrixWorld(),C.parent===null&&C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),j.enabled===!0&&j.isPresenting===!0&&(B===null||B.isCompositing()===!1)&&(j.cameraAutoUpdate===!0&&j.updateCamera(C),C=j.getCamera()),c.isScene===!0&&c.onBeforeRender(x,c,C,$),m=X.get(c,d.length),m.init(C),m.state.textureUnits=we.getTextureUnits(),d.push(m),$e.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse),C.isArrayCamera?at.setFromArrayCamera(C):Ne.setFromProjectionMatrix($e,Hi,C.reversedDepth),Rt=this.localClippingEnabled,nt=q.init(this.clippingPlanes,Rt),b=oe.get(c,o.length),b.init(),o.push(b),this.info.render.frame++,j.enabled===!0&&j.isPresenting===!0){const Se=x.xr.getDepthSensingMesh();Se!==null&&$n(Se,C,-1/0,x.sortObjects)}$n(c,C,0,x.sortObjects),b.finish(),H!==null&&H.updateLights(m.state.lightsArray),x.sortObjects===!0&&b.sort(De,st),bt=j.enabled===!1||j.isPresenting===!1||j.hasDepthSensing()===!1,bt&&ve.addToRenderList(b,c),this.info.autoReset===!0&&this.info.reset(),nt===!0&&q.beginShadows();const O=m.state.shadowsArray;if(re.render(O,c,C),nt===!0&&q.endShadows(),(y&&B.hasRenderPass())===!1){const Se=b.opaque,le=b.transmissive;if(m.setupLights(),C.isArrayCamera){const me=C.cameras;if(le.length>0)for(let Ae=0,Le=me.length;Ae<Le;Ae++){const Oe=me[Ae];Ui(Se,le,c,Oe)}bt&&ve.render(c);for(let Ae=0,Le=me.length;Ae<Le;Ae++){const Oe=me[Ae];Di(b,c,Oe,Oe.viewport)}}else le.length>0&&Ui(Se,le,c,C),bt&&ve.render(c),Di(b,c,C)}$!==null&&F===0&&(we.updateMultisampleRenderTarget($),we.updateRenderTargetMipmap($)),y&&B.end(x),c.isScene===!0&&c.onAfterRender(x,c,C),ce.resetDefaultState(),z=-1,ee=null,d.pop(),d.length>0?(m=d[d.length-1],we.setTextureUnits(m.state.textureUnits),nt===!0&&q.setGlobalState(x.clippingPlanes,m.state.camera)):m=null,o.pop(),o.length>0?b=o[o.length-1]:b=null,H!==null&&H.renderEnd()};function $n(c,C,V,y){if(c.visible===!1)return;if(c.layers.test(C.layers)){if(c.isGroup)V=c.renderOrder;else if(c.isLOD)c.autoUpdate===!0&&c.update(C);else if(c.isLight)m.pushLight(c),c.castShadow&&m.pushShadow(c);else if(c.isSprite){const Se=C.isArrayCamera?at:Ne;if(!c.frustumCulled||c.intersectsFrustum(Se)){y&&mt.setFromMatrixPosition(c.matrixWorld).applyMatrix4($e);const le=Q.update(c),me=c.material;me.visible&&b.push(c,le,me,V,mt.z,null,C)}}else if(c.isMesh||c.isLine||c.isPoints){const Se=C.isArrayCamera?at:Ne;if(!c.frustumCulled||c.intersectsFrustum(Se)){const le=Q.update(c),me=c.material;if(y&&(c.boundingSphere!==void 0?(c.boundingSphere===null&&c.computeBoundingSphere(),mt.copy(c.boundingSphere.center)):(le.boundingSphere===null&&le.computeBoundingSphere(),mt.copy(le.boundingSphere.center)),mt.applyMatrix4(c.matrixWorld).applyMatrix4($e)),Array.isArray(me)){const Ae=le.groups;for(let Le=0,Oe=Ae.length;Le<Oe;Le++){const Me=Ae[Le],Fe=me[Me.materialIndex];Fe&&Fe.visible&&b.push(c,le,Fe,V,mt.z,Me,C)}}else me.visible&&b.push(c,le,me,V,mt.z,null,C)}}}const se=c.children;for(let Se=0,le=se.length;Se<le;Se++)$n(se[Se],C,V,y)}function Di(c,C,V,y){const{opaque:O,transmissive:se,transparent:Se}=c;m.setupLightsView(V),nt===!0&&q.setGlobalState(x.clippingPlanes,V),y&&ae.viewport(de.copy(y)),O.length>0&&Un(O,C,V),se.length>0&&Un(se,C,V),Se.length>0&&Un(Se,C,V),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function Ui(c,C,V,y){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(m.state.transmissionRenderTarget[y.id]===void 0){const Me=Qe.has("EXT_color_buffer_half_float")||Qe.has("EXT_color_buffer_float");m.state.transmissionRenderTarget[y.id]=new zt(1,1,{generateMipmaps:!0,type:Me?Yt:Ht,minFilter:Cn,samples:Math.max(4,Je.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:tt.workingColorSpace})}const se=m.state.transmissionRenderTarget[y.id],Se=y.viewport||de;se.setSize(Se.z*x.transmissionResolutionScale,Se.w*x.transmissionResolutionScale);const le=x.getRenderTarget(),me=x.getActiveCubeFace(),Ae=x.getActiveMipmapLevel();x.setRenderTarget(se),x.getClearColor(W),te=x.getClearAlpha(),te<1&&x.setClearColor(16777215,.5),x.clear(),bt&&ve.render(V);const Le=x.toneMapping;x.toneMapping=Kt;const Oe=y.viewport;if(y.viewport!==void 0&&(y.viewport=void 0),m.setupLightsView(y),nt===!0&&q.setGlobalState(x.clippingPlanes,y),Un(c,V,y),we.updateMultisampleRenderTarget(se),we.updateRenderTargetMipmap(se),Qe.has("WEBGL_multisampled_render_to_texture")===!1){let Me=!1;for(let Fe=0,it=C.length;Fe<it;Fe++){const qe=C[Fe],{object:Xe,geometry:_t,material:Ee,group:vt}=qe;if(Ee.side===qt&&Xe.layers.test(y.layers)){const We=Ee.side;Ee.side=At,Ee.needsUpdate=!0,Ni(Xe,V,y,_t,Ee,vt),Ee.side=We,Ee.needsUpdate=!0,Me=!0}}Me===!0&&(we.updateMultisampleRenderTarget(se),we.updateRenderTargetMipmap(se))}x.setRenderTarget(le,me,Ae),x.setClearColor(W,te),Oe!==void 0&&(y.viewport=Oe),x.toneMapping=Le}function Un(c,C,V){const y=C.isScene===!0?C.overrideMaterial:null;for(let O=0,se=c.length;O<se;O++){const Se=c[O],{object:le,geometry:me,group:Ae}=Se;let Le=Se.material;Le.allowOverride===!0&&y!==null&&(Le=y),le.layers.test(V.layers)&&Ni(le,C,V,me,Le,Ae)}}function Ni(c,C,V,y,O,se){H!==null&&O.isNodeMaterial&&H.setObject(c,O),c.onBeforeRender(x,C,V,y,O,se),c.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,c.matrixWorld),c.normalMatrix.getNormalMatrix(c.modelViewMatrix),O.onBeforeRender(x,C,V,y,c,se),O.transparent===!0&&O.side===qt&&O.forceSinglePass===!1?(O.side=At,O.needsUpdate=!0,x.renderBufferDirect(V,C,y,O,c,se),O.side=Ln,O.needsUpdate=!0,x.renderBufferDirect(V,C,y,O,c,se),O.side=qt):x.renderBufferDirect(V,C,y,O,c,se),c.onAfterRender(x,C,V,y,O,se)}function Ii(c){let C=0;for(const V of c)V.texture!==null&&C++;return C}function vn(c,C,V){C.isScene!==!0&&(C=xt);const y=be.get(c),O=m.state.lights,se=m.state.shadowsArray,Se=O.state.version,le=Z.getParameters(c,O.state,se,C,V,m.state.lightProbeGridArray),me=Z.getProgramCacheKey(le);let Ae=y.programs;y.environment=c.isMeshStandardMaterial||c.isMeshLambertMaterial||c.isMeshPhongMaterial?C.environment:null,y.fog=C.fog;const Le=c.isMeshStandardMaterial||c.isMeshLambertMaterial&&!c.envMap||c.isMeshPhongMaterial&&!c.envMap;y.envMap=h.get(c.envMap||y.environment,Le),y.envMapRotation=y.environment!==null&&c.envMap===null?C.environmentRotation:c.envMapRotation,Ae===void 0&&(c.addEventListener("dispose",Ie),Ae=new Map,y.programs=Ae,y.programVariants=new Map);let Oe=Ae.get(me);if(Oe!==void 0){if(y.currentProgram===Oe&&y.lightsStateVersion===Se)return Fi(c,le),Oe}else le.uniforms=Z.getUniforms(c),H!==null&&c.isNodeMaterial&&H.build(c,V,le),c.onBeforeCompile(le,x),Oe=Z.acquireProgram(le,me),Ae.set(me,Oe),y.uniforms=le.uniforms;const Me=y.uniforms;return(!c.isShaderMaterial&&!c.isRawShaderMaterial||c.clipping===!0)&&(Me.clippingPlanes=q.uniform),Fi(c,le),y.needsLights=io(c),y.lightsStateVersion=Se,y.needsLights&&(Me.ambientLightColor.value=O.state.ambient,Me.sunLights.value=O.state.sun,Me.sunLightShadows.value=O.state.sunShadow,Me.directionalLights.value=O.state.directional,Me.directionalLightShadows.value=O.state.directionalShadow,Me.spotLights.value=O.state.spot,Me.spotLightShadows.value=O.state.spotShadow,Me.rectAreaLights.value=O.state.rectArea,Me.ltc_1.value=O.state.rectAreaLTC1,Me.ltc_2.value=O.state.rectAreaLTC2,Me.pointLights.value=O.state.point,Me.pointLightShadows.value=O.state.pointShadow,Me.hemisphereLights.value=O.state.hemi,Me.sunShadowMatrix.value=O.state.sunShadowMatrix,Me.sunShadowCascade.value=O.state.sunShadowCascade,Me.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Me.spotLightMatrix.value=O.state.spotLightMatrix,Me.spotLightMap.value=O.state.spotLightMap,Me.pointShadowMatrix.value=O.state.pointShadowMatrix),y.numLightProbeGrids=Ii(m.state.lightProbeGridArray),y.currentProgram=Oe,y.uniformsList=null,Oe}function eo(c,C,V,y,O){const se=be.get(c),Se=se.currentProgram.id+","+y+","+O;let le=se.programVariants.get(Se);return le===void 0?(le=vn(c,C,V),se.programVariants.set(Se,le)):(se.currentProgram=le,se.uniformsList=null,se.outputColorSpace=y,se.toneMapping=O),le}function yi(c){if(c.uniformsList===null){const C=c.currentProgram.getUniforms();c.uniformsList=Hn.seqWithValue(C.seq,c.uniforms)}return c.uniformsList}function Fi(c,C){const V=be.get(c);V.outputColorSpace=C.outputColorSpace,V.batching=C.batching,V.batchingColor=C.batchingColor,V.instancing=C.instancing,V.instancingColor=C.instancingColor,V.instancingMorph=C.instancingMorph,V.skinning=C.skinning,V.morphTargets=C.morphTargets,V.morphNormals=C.morphNormals,V.morphColors=C.morphColors,V.morphTargetsCount=C.morphTargetsCount,V.numClippingPlanes=C.numClippingPlanes,V.numIntersection=C.numClipIntersection,V.vertexAlphas=C.vertexAlphas,V.vertexTangents=C.vertexTangents,V.toneMapping=C.toneMapping}function to(c,C,V,y,O){C.isScene!==!0&&(C=xt),we.resetTextureUnits();const se=C.fog,Se=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?C.environment:null,le=$===null?x.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:tt.workingColorSpace,me=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,Ae=h.get(y.envMap||Se,me),Le=y.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Oe=!!V.attributes.tangent&&(!!y.normalMap||y.anisotropy>0),Me=!!V.morphAttributes.position,Fe=!!V.morphAttributes.normal,it=!!V.morphAttributes.color;let qe=Kt;y.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(qe=x.toneMapping);const Xe=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,_t=Xe!==void 0?Xe.length:0,Ee=be.get(y),vt=m.state.lights;if(nt===!0&&(Rt===!0||c!==ee)){const Ye=c===ee&&y.id===z;q.setState(y,c,Ye)}let We=!1,nn=!1;y.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==vt.state.version||O.isBatchedMesh&&Ee.batching===!1||!O.isBatchedMesh&&Ee.batching===!0||O.isBatchedMesh&&Ee.batchingColor===!0&&O._colorsTexture===null||O.isBatchedMesh&&Ee.batchingColor===!1&&O._colorsTexture!==null||O.isInstancedMesh&&Ee.instancing===!1||!O.isInstancedMesh&&Ee.instancing===!0||O.isSkinnedMesh&&Ee.skinning===!1||!O.isSkinnedMesh&&Ee.skinning===!0||O.isInstancedMesh&&Ee.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ee.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ee.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ee.instancingMorph===!1&&O.morphTexture!==null||Ee.envMap!==Ae||y.fog===!0&&Ee.fog!==se||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==q.numPlanes||Ee.numIntersection!==q.numIntersection)||Ee.vertexAlphas!==Le||Ee.vertexTangents!==Oe||Ee.morphTargets!==Me||Ee.morphNormals!==Fe||Ee.morphColors!==it||Ee.morphTargetsCount!==_t||Ee.numLightProbeGrids!==Ii(m.state.lightProbeGridArray)?We=!0:(Ee.outputColorSpace!==le||Ee.toneMapping!==qe)&&(nn=!0):(We=!0,Ee.__version=y.version);let gt=Ee.currentProgram;(We===!0||nn===!0)&&(gt=nn===!0?eo(y,C,O,le,qe):vn(y,C,O),H&&y.isNodeMaterial&&H.onUpdateProgram(y,gt,Ee));let Nn=!1,Zt=!1,rn=!1;const Ge=gt.getUniforms(),pt=Ee.uniforms;if(ae.useProgram(gt.program)&&(Nn=!0,Zt=!0,rn=!0),y.id!==z&&(z=y.id,Zt=!0),Nn||ee!==c){ae.buffers.depth.getReversed()&&c.reversedDepth!==!0&&(c._reversedDepth=!0,c.updateProjectionMatrix()),Ge.setValue(w,"projectionMatrix",c.projectionMatrix),Ge.setValue(w,"viewMatrix",c.matrixWorldInverse);const ct=Ge.map.cameraPosition;ct!==void 0&&ct.setValue(w,Ut.setFromMatrixPosition(c.matrixWorld)),Je.logarithmicDepthBuffer&&Ge.setValue(w,"logDepthBufFC",2/(Math.log(c.far+1)/Math.LN2)),(y.isMeshPhongMaterial||y.isMeshToonMaterial||y.isMeshLambertMaterial||y.isMeshBasicMaterial||y.isMeshStandardMaterial||y.isShaderMaterial)&&Ge.setValue(w,"isOrthographic",c.isOrthographicCamera===!0),ee!==c&&(ee=c,Zt=!0,rn=!0)}if(Ee.needsLights&&(vt.state.sunShadowMap.length>0&&Ge.setValue(w,"sunShadowMap",vt.state.sunShadowMap,we),vt.state.directionalShadowMap.length>0&&Ge.setValue(w,"directionalShadowMap",vt.state.directionalShadowMap,we),vt.state.spotShadowMap.length>0&&Ge.setValue(w,"spotShadowMap",vt.state.spotShadowMap,we),vt.state.pointShadowMap.length>0&&Ge.setValue(w,"pointShadowMap",vt.state.pointShadowMap,we)),O.isSkinnedMesh){Ge.setOptional(w,O,"bindMatrix"),Ge.setOptional(w,O,"bindMatrixInverse");const Ye=O.skeleton;Ye&&(Ye.boneTexture===null&&Ye.computeBoneTexture(),Ge.setValue(w,"boneTexture",Ye.boneTexture,we))}O.isBatchedMesh&&(Ge.setOptional(w,O,"batchingTexture"),Ge.setValue(w,"batchingTexture",O._matricesTexture,we),Ge.setOptional(w,O,"batchingIdTexture"),Ge.setValue(w,"batchingIdTexture",O._indirectTexture,we),Ge.setOptional(w,O,"batchingColorTexture"),O._colorsTexture!==null&&Ge.setValue(w,"batchingColorTexture",O._colorsTexture,we));const It=V.morphAttributes;if((It.position!==void 0||It.normal!==void 0||It.color!==void 0)&&R.update(O,V,gt),(Zt||Ee.receiveShadow!==O.receiveShadow)&&(Ee.receiveShadow=O.receiveShadow,Ge.setValue(w,"receiveShadow",O.receiveShadow)),(y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial)&&y.envMap===null&&C.environment!==null&&(pt.envMapIntensity.value=C.environmentIntensity),pt.dfgLUT!==void 0&&(pt.dfgLUT.value=_d()),Zt){if(Ge.setValue(w,"toneMappingExposure",x.toneMappingExposure),Ee.needsLights&&no(pt,rn),se&&y.fog===!0&&ie.refreshFogUniforms(pt,se),ie.refreshMaterialUniforms(pt,y,pe,Te,m.state.transmissionRenderTarget[c.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){const Ye=P;let ct=0;for(const Ot of m.state.lightProbeGridArray)Ot.texture!==null&&(Ye.textures[ct]=Ot.texture,Ye.min[ct]=Ot.boundingBox.min,Ye.max[ct]=Ot.boundingBox.max,Ye.resolution[ct]=Ot.resolution,Ye.intensity[ct]=Ot.intensity,ct++);for(const Ot in Ye)Ye[Ot].length=ct;pt.probesSH.value=Ye.textures,pt.probesMin.value=Ye.min,pt.probesMax.value=Ye.max,pt.probesResolution.value=Ye.resolution,pt.probesIntensity.value=Ye.intensity}Hn.upload(w,yi(Ee),pt,we)}if(y.isShaderMaterial&&y.uniformsNeedUpdate===!0&&(Hn.upload(w,yi(Ee),pt,we),y.uniformsNeedUpdate=!1),y.isSpriteMaterial&&Ge.setValue(w,"center",O.center),Ge.setValue(w,"modelViewMatrix",O.modelViewMatrix),Ge.setValue(w,"normalMatrix",O.normalMatrix),Ge.setValue(w,"modelMatrix",O.matrixWorld),y.uniformsGroups!==void 0){const Ye=y.uniformsGroups;for(let ct=0,Ot=Ye.length;ct<Ot;ct++){const Bi=Ye[ct];fe.update(Bi,gt),fe.bind(Bi,gt)}}return gt}function no(c,C){c.ambientLightColor.needsUpdate=C,c.sunLights.needsUpdate=C,c.sunLightShadows.needsUpdate=C,c.directionalLights.needsUpdate=C,c.directionalLightShadows.needsUpdate=C,c.pointLights.needsUpdate=C,c.pointLightShadows.needsUpdate=C,c.spotLights.needsUpdate=C,c.spotLightShadows.needsUpdate=C,c.rectAreaLights.needsUpdate=C,c.hemisphereLights.needsUpdate=C}function io(c){return c.isMeshLambertMaterial||c.isMeshToonMaterial||c.isMeshPhongMaterial||c.isMeshStandardMaterial||c.isShadowMaterial||c.isShaderMaterial&&c.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return $},this.setRenderTargetTextures=function(c,C,V){const y=be.get(c);y.__autoAllocateDepthBuffer=c.resolveDepthBuffer===!1,y.__autoAllocateDepthBuffer===!1&&(y.__useRenderToTexture=!1),be.get(c.texture).__webglTexture=C,be.get(c.depthTexture).__webglTexture=y.__autoAllocateDepthBuffer?void 0:V,y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(c,C){const V=be.get(c);V.__webglFramebuffer=C,V.__useDefaultFramebuffer=C===void 0},this.setRenderTarget=function(c,C=0,V=0){$=c,K=C,F=V;let y=null,O=!1,se=!1;if(c){const le=be.get(c);if(le.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(w.FRAMEBUFFER,le.__webglFramebuffer),de.copy(c.viewport),_e.copy(c.scissor),Pe=c.scissorTest,ae.viewport(de),ae.scissor(_e),ae.setScissorTest(Pe),z=-1;return}else if(le.__webglFramebuffer===void 0)we.setupRenderTarget(c);else if(le.__hasExternalTextures)we.rebindTextures(c,be.get(c.texture).__webglTexture,be.get(c.depthTexture).__webglTexture);else if(c.depthBuffer){const Le=c.depthTexture;if(le.__boundDepthTexture!==Le){if(Le!==null&&be.has(Le)&&(c.width!==Le.image.width||c.height!==Le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");we.setupDepthRenderbuffer(c)}}const me=c.texture;(me.isData3DTexture||me.isDataArrayTexture||me.isCompressedArrayTexture)&&(se=!0);const Ae=be.get(c).__webglFramebuffer;c.isWebGLCubeRenderTarget?(Array.isArray(Ae[C])?y=Ae[C][V]:y=Ae[C],O=!0):c.samples>0&&we.useMultisampledRTT(c)===!1?y=be.get(c).__webglMultisampledFramebuffer:Array.isArray(Ae)?y=Ae[V]:y=Ae,de.copy(c.viewport),_e.copy(c.scissor),Pe=c.scissorTest}else de.copy(Re).multiplyScalar(pe).round(),_e.copy(Ve).multiplyScalar(pe).round(),Pe=ze;if(V!==0&&(y=D),ae.bindFramebuffer(w.FRAMEBUFFER,y)&&ae.drawBuffers(c,y),ae.viewport(de),ae.scissor(_e),ae.setScissorTest(Pe),O){const le=be.get(c.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_CUBE_MAP_POSITIVE_X+C,le.__webglTexture,V)}else if(se){const le=C;for(let me=0;me<c.textures.length;me++){const Ae=be.get(c.textures[me]);w.framebufferTextureLayer(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0+me,Ae.__webglTexture,V,le)}}else if(c!==null&&V!==0){const le=be.get(c.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,le.__webglTexture,V)}z=-1};function Oi(c){const C=be.get(c);return(C.__readFormat!==c.format||C.__readType!==c.type)&&(C.__readFormat=c.format,C.__readType=c.type,C.__formatReadable=Je.textureFormatReadable(c.format),C.__typeReadable=Je.textureTypeReadable(c.type)),C}this.readRenderTargetPixels=function(c,C,V,y,O,se,Se,le=0){if(!(c&&c.isWebGLRenderTarget)){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let me=be.get(c).__webglFramebuffer;if(c.isWebGLCubeRenderTarget&&Se!==void 0&&(me=me[Se]),Array.isArray(me)&&(me=me[0]),me){const Ae=ae.getBoundFramebuffer(w.READ_FRAMEBUFFER);ae.bindFramebuffer(w.READ_FRAMEBUFFER,me);try{const Le=c.textures[le],Oe=Le.format,Me=Le.type;c.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+le);const Fe=Oi(Le);if(Fe.__formatReadable===!1){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Fe.__typeReadable===!1){je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}C>=0&&C<=c.width-y&&V>=0&&V<=c.height-O&&w.readPixels(C,V,y,O,ne.convert(Oe),ne.convert(Me),se)}finally{ae.bindFramebuffer(w.READ_FRAMEBUFFER,Ae)}}},this.readRenderTargetPixelsAsync=async function(c,C,V,y,O,se,Se,le=0){if(!(c&&c.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let me=be.get(c).__webglFramebuffer;if(c.isWebGLCubeRenderTarget&&Se!==void 0&&(me=me[Se]),Array.isArray(me)&&(me=me[0]),me)if(C>=0&&C<=c.width-y&&V>=0&&V<=c.height-O){const Ae=ae.getBoundFramebuffer(w.READ_FRAMEBUFFER);ae.bindFramebuffer(w.READ_FRAMEBUFFER,me);const Le=c.textures[le],Oe=Le.format,Me=Le.type;c.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+le);const Fe=Oi(Le);if(Fe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Fe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const it=w.createBuffer();w.bindBuffer(w.PIXEL_PACK_BUFFER,it),w.bufferData(w.PIXEL_PACK_BUFFER,se.byteLength,w.STREAM_READ),w.readPixels(C,V,y,O,ne.convert(Oe),ne.convert(Me),0),w.bindBuffer(w.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(w.READ_FRAMEBUFFER,Ae);const qe=w.fenceSync(w.SYNC_GPU_COMMANDS_COMPLETE,0);return w.flush(),await lo(w,qe,4),w.bindBuffer(w.PIXEL_PACK_BUFFER,it),w.getBufferSubData(w.PIXEL_PACK_BUFFER,0,se),w.bindBuffer(w.PIXEL_PACK_BUFFER,null),w.deleteBuffer(it),w.deleteSync(qe),se}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(c,C=null,V=0){const y=Math.pow(2,-V),O=Math.floor(c.image.width*y),se=Math.floor(c.image.height*y),Se=C!==null?C.x:0,le=C!==null?C.y:0;we.setTexture2D(c,0),ae.activeTexture(w.TEXTURE0),w.copyTexSubImage2D(w.TEXTURE_2D,V,0,0,Se,le,O,se),ae.unbindTexture()},this.copyTextureToTexture=function(c,C,V=null,y=null,O=0,se=0){let Se,le,me,Ae,Le,Oe,Me,Fe,it;const qe=c.isCompressedTexture?c.mipmaps[se]:c.image;if(V!==null)Se=V.max.x-V.min.x,le=V.max.y-V.min.y,me=V.isBox3?V.max.z-V.min.z:1,Ae=V.min.x,Le=V.min.y,Oe=V.isBox3?V.min.z:0;else{const Ge=Math.pow(2,-O);Se=Math.floor(c.width*Ge),le=Math.floor(c.height*Ge),c.isDataArrayTexture?me=qe.depth:c.isData3DTexture?me=Math.floor(qe.depth*Ge):me=1,Ae=0,Le=0,Oe=0}y!==null?(Me=y.x,Fe=y.y,it=y.z):(Me=0,Fe=0,it=0);const Xe=ne.convert(C.format),_t=ne.convert(C.type);let Ee;C.isData3DTexture?(we.setTexture3D(C,0),Ee=w.TEXTURE_3D):C.isDataArrayTexture||C.isCompressedArrayTexture?(we.setTexture2DArray(C,0),Ee=w.TEXTURE_2D_ARRAY):(we.setTexture2D(C,0),Ee=w.TEXTURE_2D),ae.activeTexture(w.TEXTURE0),ae.pixelStorei(w.UNPACK_FLIP_Y_WEBGL,C.flipY),ae.pixelStorei(w.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),ae.pixelStorei(w.UNPACK_ALIGNMENT,C.unpackAlignment);const vt=ae.getParameter(w.UNPACK_ROW_LENGTH),We=ae.getParameter(w.UNPACK_IMAGE_HEIGHT),nn=ae.getParameter(w.UNPACK_SKIP_PIXELS),gt=ae.getParameter(w.UNPACK_SKIP_ROWS),Nn=ae.getParameter(w.UNPACK_SKIP_IMAGES);ae.pixelStorei(w.UNPACK_ROW_LENGTH,qe.width),ae.pixelStorei(w.UNPACK_IMAGE_HEIGHT,qe.height),ae.pixelStorei(w.UNPACK_SKIP_PIXELS,Ae),ae.pixelStorei(w.UNPACK_SKIP_ROWS,Le),ae.pixelStorei(w.UNPACK_SKIP_IMAGES,Oe);const Zt=c.isDataArrayTexture||c.isData3DTexture,rn=C.isDataArrayTexture||C.isData3DTexture;if(c.isDepthTexture){const Ge=be.get(c),pt=be.get(C),It=be.get(Ge.__renderTarget),Ye=be.get(pt.__renderTarget);ae.bindFramebuffer(w.READ_FRAMEBUFFER,It.__webglFramebuffer),ae.bindFramebuffer(w.DRAW_FRAMEBUFFER,Ye.__webglFramebuffer);for(let ct=0;ct<me;ct++)Zt&&(w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,be.get(c).__webglTexture,O,Oe+ct),w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,be.get(C).__webglTexture,se,it+ct)),w.blitFramebuffer(Ae,Le,Ae+Se,Le+le,Me,Fe,Me+Se,Fe+le,w.DEPTH_BUFFER_BIT,w.NEAREST);ae.bindFramebuffer(w.READ_FRAMEBUFFER,null),ae.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else if(O!==0||c.isRenderTargetTexture||be.has(c)){const Ge=be.get(c),pt=be.get(C);ae.bindFramebuffer(w.READ_FRAMEBUFFER,G),ae.bindFramebuffer(w.DRAW_FRAMEBUFFER,Y);for(let It=0;It<me;It++)Zt?w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Ge.__webglTexture,O,Oe+It):w.framebufferTexture2D(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Ge.__webglTexture,O),rn?w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,pt.__webglTexture,se,it+It):w.framebufferTexture2D(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,pt.__webglTexture,se),O!==0?w.blitFramebuffer(Ae,Le,Ae+Se,Le+le,Me,Fe,Me+Se,Fe+le,w.COLOR_BUFFER_BIT,w.NEAREST):rn?w.copyTexSubImage3D(Ee,se,Me,Fe,it+It,Ae,Le,Se,le):w.copyTexSubImage2D(Ee,se,Me,Fe,Ae,Le,Se,le);ae.bindFramebuffer(w.READ_FRAMEBUFFER,null),ae.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else rn?c.isDataTexture||c.isData3DTexture?w.texSubImage3D(Ee,se,Me,Fe,it,Se,le,me,Xe,_t,qe.data):C.isCompressedArrayTexture?w.compressedTexSubImage3D(Ee,se,Me,Fe,it,qe.width,qe.height,me,Xe,qe.data):w.texSubImage3D(Ee,se,Me,Fe,it,Se,le,me,Xe,_t,qe):c.isDataTexture?w.texSubImage2D(w.TEXTURE_2D,se,Me,Fe,Se,le,Xe,_t,qe.data):c.isCompressedTexture?w.compressedTexSubImage2D(w.TEXTURE_2D,se,Me,Fe,qe.width,qe.height,Xe,qe.data):w.texSubImage2D(w.TEXTURE_2D,se,Me,Fe,Se,le,Xe,_t,qe);ae.pixelStorei(w.UNPACK_ROW_LENGTH,vt),ae.pixelStorei(w.UNPACK_IMAGE_HEIGHT,We),ae.pixelStorei(w.UNPACK_SKIP_PIXELS,nn),ae.pixelStorei(w.UNPACK_SKIP_ROWS,gt),ae.pixelStorei(w.UNPACK_SKIP_IMAGES,Nn),se===0&&C.generateMipmaps===!0&&C.mipmapsAutoUpdate===!0&&w.generateMipmap(Ee),ae.unbindTexture()},this.initRenderTarget=function(c){be.get(c).__webglFramebuffer===void 0&&we.setupRenderTarget(c)},this.initTexture=function(c){c.isCubeTexture?we.setTextureCube(c,0):c.isData3DTexture?we.setTexture3D(c,0):c.isDataArrayTexture||c.isCompressedArrayTexture?we.setTexture2DArray(c,0):we.setTexture2D(c,0),ae.unbindTexture()},this.resetState=function(){K=0,F=0,$=null,ae.reset(),ce.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Hi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=tt._getDrawingBufferColorSpace(n),t.unpackColorSpace=tt._getUnpackColorSpace()}}function zd(e,n=!1){const t=e[0].index!==null,i=new Set(Object.keys(e[0].attributes)),a=new Set(Object.keys(e[0].morphAttributes)),r={},s={},S=e[0].morphTargetsRelative,v=new xi;v.morphTargetsRelative=S;let E=0;for(let _=0;_<e.length;++_){const g=e[_];let p=0,A=0;if(t!==(g.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const M in g.attributes){if(!i.has(M))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+'. All geometries must have compatible attributes; make sure "'+M+'" attribute exists among all geometries, or in none of them.'),null;r[M]===void 0&&(r[M]=[]),r[M].push(g.attributes[M]),p++}if(p!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". Make sure all geometries have the same number of attributes."),null;if(S!==g.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const M in g.morphAttributes){if(!a.has(M))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+".  .morphAttributes must be consistent throughout all geometries."),null;if(g.morphAttributes[M].length!==e[0].morphAttributes[M].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+'. All geometries must have the same number of morph targets for the "'+M+'" morph attribute.'),null;s[M]===void 0&&(s[M]=[]),s[M].push(g.morphAttributes[M]),A++}if(A!==a.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". Make sure all geometries have the same number of morph attributes."),null;if(n){let M;if(t)M=g.index.count;else if(g.attributes.position!==void 0)M=g.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+_+". The geometry must have either an index or a position attribute"),null;v.addGroup(E,M,_),E+=M}}if(t){let _=0;const g=[];for(let p=0;p<e.length;++p){const A=e[p].index;for(let M=0;M<A.count;++M)g.push(A.getX(M)+_);_+=e[p].attributes.position.count}v.setIndex(g)}for(const _ in r){const g=Yr(r[_]);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+_+" attribute."),null;v.setAttribute(_,g)}for(const _ in s){const g=s[_][0].length;if(g!==0){v.morphAttributes=v.morphAttributes||{},v.morphAttributes[_]=[];for(let p=0;p<g;++p){const A=[];for(let L=0;L<s[_].length;++L)A.push(s[_][L][p]);const M=Yr(A);if(!M)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+_+" morphAttribute."),null;v.morphAttributes[_].push(M)}}}return v}function Yr(e){let n,t,i,a=-1,r=0;for(let E=0;E<e.length;++E){const _=e[E];if(n===void 0&&(n=_.array.constructor),n!==_.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=_.itemSize),t!==_.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=_.normalized),i!==_.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const g=_.isInterleavedBufferAttribute?Vt:_.gpuType;if(a===-1&&(a=g),a!==g)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=_.count*t}const s=new n(r),S=new Ti(s,t,i);let v=0;for(let E=0;E<e.length;++E){const _=e[E];if(_.isInterleavedBufferAttribute){const g=v/t;for(let p=0,A=_.count;p<A;p++)for(let M=0;M<t;M++){const L=_.getComponent(p,M);S.setComponent(p+g,M,L)}}else s.set(_.array,v);v+=_.count*t}return a!==void 0&&(S.gpuType=a),S}const ka=new Float64Array(1),Zr=new Int32Array(ka.buffer);function kd(e,n=1e-4){n=Math.max(n,Number.EPSILON);const t=e.getIndex(),i=Object.values(e.attributes);let a=0;for(const m of i)a+=m.itemSize;const r=i.length>0?i[0].count:0,s=t?t.count:r,S=n*.5,v=Math.pow(10,Math.log10(1/n)),E=S*v,_=new Float64Array(r*a);let g=0;for(const m of i){const o=m.itemSize;for(let d=0;d<r;d++)for(let B=0;B<o;B++){const x=Math.trunc(m.getComponent(d,B)*v+E)+0;_[d*a+g+B]=x===x?x:.5}g+=o}let p=1;for(;p<r*2;)p<<=1;const A=p-1,M=new Uint32Array(p).fill(4294967295),L=new Uint32Array(r).fill(4294967295),u=new Uint32Array(r),f=new Uint32Array(s);let T=0;for(let m=0;m<s;m++){const o=t?t.getX(m):m;let d=L[o];if(d===4294967295){const B=o*a;let x=-2128831035;for(let H=0;H<a;H++)ka[0]=_[B+H],x^=Zr[0]^Zr[1],x=Math.imul(x,2654435761),x^=x>>>16;x=Math.imul(x,2246822507),x^=x>>>13,x=Math.imul(x,3266489909),x^=x>>>16;let N=x&A;for(;;){const H=M[N];if(H===4294967295){u[T]=o,d=T++,M[N]=o;break}const D=H*a;let G=!0;for(let Y=0;Y<a;Y++)if(_[D+Y]!==_[B+Y]){G=!1;break}if(G){d=L[H];break}N=N+1&A}L[o]=d}f[m]=d}const U=u.subarray(0,T),P=new Map,b=e.clone();for(const m in e.attributes)b.setAttribute(m,$r(e.attributes[m],U,P));for(const m in e.morphAttributes)b.morphAttributes[m]=e.morphAttributes[m].map(o=>$r(o,U,P));return b.setIndex(T>65535?new Ta(f.buffer,1):new Aa(f,1)),b}function Xd(e,n=Math.PI/3,t=1e-4){t=Math.max(t,Number.EPSILON);const i=e.index?e.toNonIndexed():e,a=i.attributes.position,r=a.count;let s;if(a.isBufferAttribute===!0&&a.itemSize===3&&a.normalized===!1)s=a.array;else{s=new Float64Array(r*3);for(let b=0;b<r;b++)s[3*b+0]=a.getX(b),s[3*b+1]=a.getY(b),s[3*b+2]=a.getZ(b)}const S=Math.cos(n),v=(1+1e-10)/t,E=r/3,_=new Float64Array(E*3);for(let b=0;b<E;b++){const m=9*b,o=s[m+0],d=s[m+1],B=s[m+2],x=s[m+3],N=s[m+4],H=s[m+5],D=s[m+6],G=s[m+7],Y=s[m+8],K=D-x,F=G-N,$=Y-H,z=o-x,ee=d-N,de=B-H,_e=F*de-$*ee,Pe=$*z-K*de,W=K*ee-F*z,te=1/(Math.sqrt(_e*_e+Pe*Pe+W*W)||1);_[3*b+0]=_e*te,_[3*b+1]=Pe*te,_[3*b+2]=W*te}const g=new Int32Array(r),p=new Float64Array(r*3);let A=1;for(;A<r*2;)A<<=1;const M=A-1,L=new Int32Array(A);let u=0;for(let b=0;b<r;b++){const m=3*b,o=Math.trunc(s[m+0]*v),d=Math.trunc(s[m+1]*v),B=Math.trunc(s[m+2]*v);let x=(Math.imul(o,73856093)^Math.imul(d,19349663)^Math.imul(B,83492791))&M;for(;;){const N=L[x];if(N===0){const D=3*u;p[D+0]=o,p[D+1]=d,p[D+2]=B,L[x]=u+1,g[b]=u++;break}const H=3*(N-1);if(p[H+0]===o&&p[H+1]===d&&p[H+2]===B){g[b]=N-1;break}x=x+1&M}}const f=new Int32Array(u+1);for(let b=0;b<r;b++)f[g[b]+1]++;for(let b=0;b<u;b++)f[b+1]+=f[b];const T=new Int32Array(r),U=f.slice(0,u);for(let b=0;b<E;b++){const m=3*b;T[U[g[m+0]]++]=b,T[U[g[m+1]]++]=b,T[U[g[m+2]]++]=b}const P=new Float32Array(r*3);for(let b=0;b<E;b++){const m=3*b,o=_[m+0],d=_[m+1],B=_[m+2];for(let x=0;x<3;x++){const N=m+x,H=g[N];let D=0,G=0,Y=0;for(let F=f[H],$=f[H+1];F<$;F++){const z=3*T[F],ee=_[z+0],de=_[z+1],_e=_[z+2];o*ee+d*de+B*_e>S&&(D+=ee,G+=de,Y+=_e)}const K=1/(Math.sqrt(D*D+G*G+Y*Y)||1);P[3*N+0]=D*K,P[3*N+1]=G*K,P[3*N+2]=Y*K}}return i.setAttribute("normal",new Ti(P,3,!1)),i}function $r(e,n,t=new Map){const i=e.isInterleavedBufferAttribute,a=i?e.data:e,r=i?a.stride:e.itemSize;let s=i?t.get(a):void 0;if(s===void 0){const v=new a.array.constructor(n.length*r);for(let E=0;E<n.length;E++)for(let _=0;_<r;_++)v[E*r+_]=a.array[n[E]*r+_];s=i?new a.constructor(v,r,a.meshPerAttribute):new e.constructor(v,e.itemSize,e.normalized,e.meshPerAttribute),s.setUsage(a.usage),i&&t.set(a,s)}const S=i?new e.constructor(s,e.itemSize,e.offset,e.normalized):s;return S.name=e.name,i||(S.gpuType=e.gpuType),S}const Mn=new He;function Pt(e,n,t,i,a,r){const s=2*Math.PI*a/4,S=Math.max(r-2*a,0),v=Math.PI/4;Mn.copy(n),Mn[i]=0,Mn.normalize();const E=.5*s/(s+S),_=1-Mn.angleTo(e)/v;return Math.sign(Mn[t])===1?_*E:S/(s+S)+E+E*(1-_)}class Xa extends kn{constructor(n=1,t=1,i=1,a=2,r=.1){const s=a*2+1;if(r=Math.min(n/2,t/2,i/2,r),super(1,1,1,s,s,s),this.type="RoundedBoxGeometry",this.parameters={width:n,height:t,depth:i,segments:a,radius:r},s===1)return;const S=this.toNonIndexed();this.index=null,this.attributes.position=S.attributes.position,this.attributes.normal=S.attributes.normal,this.attributes.uv=S.attributes.uv;const v=new He,E=new He,_=new He(n,t,i).divideScalar(2).subScalar(r),g=this.attributes.position.array,p=this.attributes.normal.array,A=this.attributes.uv.array,M=g.length/6,L=new He,u=.5/s;for(let f=0,T=0;f<g.length;f+=3,T+=2)switch(v.fromArray(g,f),E.copy(v),E.x-=Math.sign(E.x)*u,E.y-=Math.sign(E.y)*u,E.z-=Math.sign(E.z)*u,E.normalize(),g[f+0]=_.x*Math.sign(v.x)+E.x*r,g[f+1]=_.y*Math.sign(v.y)+E.y*r,g[f+2]=_.z*Math.sign(v.z)+E.z*r,p[f+0]=E.x,p[f+1]=E.y,p[f+2]=E.z,Math.floor(f/M)){case 0:L.set(1,0,0),A[T+0]=Pt(L,E,"z","y",r,i),A[T+1]=1-Pt(L,E,"y","z",r,t);break;case 1:L.set(-1,0,0),A[T+0]=1-Pt(L,E,"z","y",r,i),A[T+1]=1-Pt(L,E,"y","z",r,t);break;case 2:L.set(0,1,0),A[T+0]=1-Pt(L,E,"x","z",r,n),A[T+1]=Pt(L,E,"z","x",r,i);break;case 3:L.set(0,-1,0),A[T+0]=1-Pt(L,E,"x","z",r,n),A[T+1]=1-Pt(L,E,"z","x",r,i);break;case 4:L.set(0,0,1),A[T+0]=1-Pt(L,E,"x","y",r,n),A[T+1]=1-Pt(L,E,"y","x",r,t);break;case 5:L.set(0,0,-1),A[T+0]=Pt(L,E,"x","y",r,n),A[T+1]=1-Pt(L,E,"y","x",r,t);break}}static fromJSON(n){return new Xa(n.width,n.height,n.depth,n.segments,n.radius)}}var rt=Uint8Array,Tt=Uint16Array,Ri=Int32Array,Kn=new rt([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Yn=new rt([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),mi=new rt([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),qa=function(e,n){for(var t=new Tt(31),i=0;i<31;++i)t[i]=n+=1<<e[i-1];for(var a=new Ri(t[30]),i=1;i<30;++i)for(var r=t[i];r<t[i+1];++r)a[r]=r-t[i]<<5|i;return{b:t,r:a}},Ka=qa(Kn,2),Ya=Ka.b,_i=Ka.r;Ya[28]=258,_i[258]=28;var Za=qa(Yn,0),gd=Za.b,Qr=Za.r,gi=new Tt(32768);for(var Ze=0;Ze<32768;++Ze){var $t=(Ze&43690)>>1|(Ze&21845)<<1;$t=($t&52428)>>2|($t&13107)<<2,$t=($t&61680)>>4|($t&3855)<<4,gi[Ze]=(($t&65280)>>8|($t&255)<<8)>>1}var kt=(function(e,n,t){for(var i=e.length,a=0,r=new Tt(n);a<i;++a)e[a]&&++r[e[a]-1];var s=new Tt(n);for(a=1;a<n;++a)s[a]=s[a-1]+r[a-1]<<1;var S;if(t){S=new Tt(1<<n);var v=15-n;for(a=0;a<i;++a)if(e[a])for(var E=a<<4|e[a],_=n-e[a],g=s[e[a]-1]++<<_,p=g|(1<<_)-1;g<=p;++g)S[gi[g]>>v]=E}else for(S=new Tt(i),a=0;a<i;++a)e[a]&&(S[a]=gi[s[e[a]-1]++]>>15-e[a]);return S}),en=new rt(288);for(var Ze=0;Ze<144;++Ze)en[Ze]=8;for(var Ze=144;Ze<256;++Ze)en[Ze]=9;for(var Ze=256;Ze<280;++Ze)en[Ze]=7;for(var Ze=280;Ze<288;++Ze)en[Ze]=8;var wn=new rt(32);for(var Ze=0;Ze<32;++Ze)wn[Ze]=5;var vd=kt(en,9,0),Sd=kt(en,9,1),Ed=kt(wn,5,0),Md=kt(wn,5,1),oi=function(e){for(var n=e[0],t=1;t<e.length;++t)e[t]>n&&(n=e[t]);return n},yt=function(e,n,t){var i=n/8|0;return(e[i]|e[i+1]<<8)>>(n&7)&t},si=function(e,n){var t=n/8|0;return(e[t]|e[t+1]<<8|e[t+2]<<16)>>(n&7)},bi=function(e){return(e+7)/8|0},Dn=function(e,n,t){return(n==null||n<0)&&(n=0),(t==null||t>e.length)&&(t=e.length),new rt(e.subarray(n,t))},xd=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],ht=function(e,n,t){var i=new Error(n||xd[e]);if(i.code=e,Error.captureStackTrace&&Error.captureStackTrace(i,ht),!t)throw i;return i},Td=function(e,n,t,i){var a=e.length,r=i?i.length:0,s=a*8,S=!t,v=n.i,E=S||v!=2,_=n.f||0,g=n.p||0,p=n.b||0,A=n.l,M=n.d,L=n.m,u=n.n;if(!a||_&&!A)return S?new rt(0):t.subarray(0,n.b||0);S&&(t=new rt(a*3));var f=function(Re){var Ve=t.length;if(Re>Ve){var ze=new rt(Math.max(Ve*2,Re));ze.set(t),t=ze}};do{if(!A){_=yt(e,g,1);var T=yt(e,g+1,3);if(g+=3,T)if(T==1)A=Sd,M=Md,L=9,u=5;else if(T==2){var m=yt(e,g,31)+257,o=yt(e,g+10,15)+4,d=m+yt(e,g+5,31)+1;g+=14;for(var B=new rt(d),x=new rt(19),N=0;N<o;++N)x[mi[N]]=yt(e,g+N*3,7);g+=o*3;for(var H=oi(x),D=(1<<H)-1,G=kt(x,H,1),N=0;N<d;){var Y=G[yt(e,g,D)];g+=Y&15;var U=Y>>4;if(U<16)B[N++]=U;else{var K=0,F=0;for(U==16?(F=3+yt(e,g,3),g+=2,K=B[N-1]):U==17?(F=3+yt(e,g,7),g+=3):U==18&&(F=11+yt(e,g,127),g+=7);F--;)B[N++]=K}}var $=B.subarray(0,m),z=B.subarray(m);L=oi($),u=oi(z),A=kt($,L,1),M=kt(z,u,1)}else ht(1);else{var U=bi(g)+4,P=e[U-4]|e[U-3]<<8,b=U+P;if(b>a){ht(0);break}E&&f(p+P),t.set(e.subarray(U,Math.min(b,U+t.length-p)),p),n.b=p+=P,n.p=g=b*8,n.f=_;continue}if(g>s){ht(0);break}}E&&f(p+131072);for(var ee=(1<<L)-1,de=(1<<u)-1,_e=g;;_e=g){var K=A[si(e,g)&ee],Pe=K>>4;if(g+=K&15,g>s){ht(0);break}if(K||ht(2),Pe<256)t[p++]=Pe;else if(Pe==256){_e=g,A=null;break}else{var W=Pe-254;if(Pe>264){var N=Pe-257,te=Kn[N];W=yt(e,g,(1<<te)-1)+Ya[N],g+=te}var ge=M[si(e,g)&de],Te=ge>>4;ge||ht(3),g+=ge&15;var z=gd[Te];if(Te>3){var te=Yn[Te];z+=si(e,g)&(1<<te)-1,g+=te}if(g>s){ht(0);break}E&&f(p+131072);var pe=p+W;if(p<z){var De=r-z,st=Math.min(z,pe);for(De+p<0&&ht(3);p<st;++p)t[p]=i[De+p]}for(;p<pe;++p)t[p]=t[p-z]}}n.l=A,n.p=_e,n.b=p,n.f=_,A&&(_=1,n.m=L,n.d=M,n.n=u)}while(!_&&(E||p<t.length));return p!=t.length&&S?Dn(t,0,p):t.subarray(0,p)},Xt=function(e,n,t){t<<=n&7;var i=n/8|0;e[i]|=t,e[i+1]|=t>>8},xn=function(e,n,t){t<<=n&7;var i=n/8|0;e[i]|=t,e[i+1]|=t>>8,e[i+2]|=t>>16},li=function(e,n){for(var t=[],i=0;i<e.length;++i)e[i]&&t.push({s:i,f:e[i]});var a=t.length,r=t.slice();if(a<=1){var s=a&&t[0].s,S=new rt(s+1);return S[s]=1,{t:S,l:1}}t.sort(function(m,o){return m.f-o.f}),t.push({s:-1,f:25001});var v=t[0],E=t[1],_=0,g=1,p=2;for(t[0]={s:-1,f:v.f+E.f,l:v,r:E};g!=a-1;)v=t[t[_].f<t[p].f?_++:p++],E=t[_!=g&&t[_].f<t[p].f?_++:p++],t[g++]={s:-1,f:v.f+E.f,l:v,r:E};for(var A=r[0].s,i=1;i<a;++i)r[i].s>A&&(A=r[i].s);var M=new Tt(A+1),L=vi(t[g-1],M,0);if(L>n){var i=0,u=0,f=L-n,T=1<<f;for(r.sort(function(o,d){return M[d.s]-M[o.s]||o.f-d.f});i<a;++i){var U=r[i].s;if(M[U]>n)u+=T-(1<<L-M[U]),M[U]=n;else break}for(u>>=f;u>0;){var P=r[i].s;M[P]<n?u-=1<<n-M[P]++-1:++i}for(;i>=0&&u;--i){var b=r[i].s;M[b]==n&&(--M[b],++u)}L=n}return{t:new rt(M),l:L}},vi=function(e,n,t){return e.s==-1?Math.max(vi(e.l,n,t+1),vi(e.r,n,t+1)):n[e.s]=t},Jr=function(e){for(var n=e.length;n&&!e[--n];);for(var t=new Tt(++n),i=0,a=e[0],r=1,s=function(v){t[i++]=v},S=1;S<=n;++S)if(e[S]==a&&S!=n)++r;else{if(!a&&r>2){for(;r>138;r-=138)s(32754);r>2&&(s(r>10?r-11<<5|28690:r-3<<5|12305),r=0)}else if(r>3){for(s(a),--r;r>6;r-=6)s(8304);r>2&&(s(r-3<<5|8208),r=0)}for(;r--;)s(a);r=1,a=e[S]}return{c:t.subarray(0,i),n}},Tn=function(e,n){for(var t=0,i=0;i<n.length;++i)t+=e[i]*n[i];return t},$a=function(e,n,t){var i=t.length,a=bi(n+2);e[a]=i,e[a+1]=i>>8,e[a+2]=e[a]^255,e[a+3]=e[a+1]^255;for(var r=0;r<i;++r)e[a+r+4]=t[r];return(a+4+i)*8},jr=function(e,n,t,i,a,r,s,S,v,E,_){Xt(n,_++,t),++a[256];for(var g=li(a,15),p=g.t,A=g.l,M=li(r,15),L=M.t,u=M.l,f=Jr(p),T=f.c,U=f.n,P=Jr(L),b=P.c,m=P.n,o=new Tt(19),d=0;d<T.length;++d)++o[T[d]&31];for(var d=0;d<b.length;++d)++o[b[d]&31];for(var B=li(o,7),x=B.t,N=B.l,H=19;H>4&&!x[mi[H-1]];--H);var D=E+5<<3,G=Tn(a,en)+Tn(r,wn)+s,Y=Tn(a,p)+Tn(r,L)+s+14+3*H+Tn(o,x)+2*o[16]+3*o[17]+7*o[18];if(v>=0&&D<=G&&D<=Y)return $a(n,_,e.subarray(v,v+E));var K,F,$,z;if(Xt(n,_,1+(Y<G)),_+=2,Y<G){K=kt(p,A,0),F=p,$=kt(L,u,0),z=L;var ee=kt(x,N,0);Xt(n,_,U-257),Xt(n,_+5,m-1),Xt(n,_+10,H-4),_+=14;for(var d=0;d<H;++d)Xt(n,_+3*d,x[mi[d]]);_+=3*H;for(var de=[T,b],_e=0;_e<2;++_e)for(var Pe=de[_e],d=0;d<Pe.length;++d){var W=Pe[d]&31;Xt(n,_,ee[W]),_+=x[W],W>15&&(Xt(n,_,Pe[d]>>5&127),_+=Pe[d]>>12)}}else K=vd,F=en,$=Ed,z=wn;for(var d=0;d<S;++d){var te=i[d];if(te>255){var W=te>>18&31;xn(n,_,K[W+257]),_+=F[W+257],W>7&&(Xt(n,_,te>>23&31),_+=Kn[W]);var ge=te&31;xn(n,_,$[ge]),_+=z[ge],ge>3&&(xn(n,_,te>>5&8191),_+=Yn[ge])}else xn(n,_,K[te]),_+=F[te]}return xn(n,_,K[256]),_+F[256]},Ad=new Ri([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),Rd=new rt(0),bd=function(e,n,t,i,a,r){var s=r.z==null?e.length:r.z,S=new rt(i+s+5*(1+Math.ceil(s/7e3))+a),v=S.subarray(i,S.length-a),E=r.l,_=(r.r||0)&7,g=r.w||0;if(n){_&&(v[0]=r.r>>3);for(var p=Ad[n-1],A=p>>13,M=p&8191,L=(1<<t)-1,u=r.p||new Tt(32768),f=r.h||new Tt(L+1),T=Math.ceil(t/3),U=2*T,P=function(at){return(e[at]^e[at+1]<<T^e[at+2]<<U)&L},b=new Ri(25e3),m=new Tt(288),o=new Tt(32),d=0,B=0,x=r.i||0,N=0,H=g;x+2<s;++x){var D=P(x),G=x&32767,Y=f[D];if(u[G]=Y,f[D]=G,g<=x){var K=s-x;if((d>7e3||N>24576)&&(K>423||!E)){_=jr(e,v,0,b,m,o,B,N,H,x-H,_),N=d=B=0,H=x;for(var F=0;F<286;++F)m[F]=0;for(var F=0;F<30;++F)o[F]=0}var $=2,z=0,ee=M,de=G-Y&32767;if(K>2&&D==P(x-de))for(var _e=Math.min(A,K)-1,Pe=Math.min(32767,x),W=Math.min(258,K);de<=Pe&&--ee&&G!=Y;){if(e[x+$]==e[x+$-de]){for(var te=0;te<W&&e[x+te]==e[x+te-de];++te);if(te>$){if($=te,z=de,te>_e)break;for(var ge=Math.min(de,te-2),Te=0,F=0;F<ge;++F){var pe=x-de+F&32767,De=u[pe],st=pe-De&32767;st>Te&&(Te=st,Y=pe)}}}G=Y,Y=u[G],de+=G-Y&32767}if(z){b[N++]=268435456|_i[$]<<18|Qr[z];var Re=_i[$]&31,Ve=Qr[z]&31;B+=Kn[Re]+Yn[Ve],++m[257+Re],++o[Ve],g=x+$,++d}else b[N++]=e[x],++m[e[x]]}}for(x=Math.max(x,g);x<s;++x)b[N++]=e[x],++m[e[x]];_=jr(e,v,E,b,m,o,B,N,H,x-H,_),E||(r.r=_&7|v[_/8|0]<<3,_-=7,r.h=f,r.p=u,r.i=x)}else{for(var ze=Math.max(s,g+E),x=g;x<ze;x+=65535){var Ne=x+65535;Ne>=s&&(v[_/8|0]=E,Ne=s),_=$a(v,_+1,e.subarray(x,Ne))}r.i=s}return Dn(S,0,i+bi(_)+a)},Cd=(function(){for(var e=new Int32Array(256),n=0;n<256;++n){for(var t=n,i=9;--i;)t=(t&1&&-306674912)^t>>>1;e[n]=t}return e})(),Ld=function(){var e=-1;return{p:function(n){for(var t=e,i=0;i<n.length;++i)t=Cd[t&255^n[i]]^t>>>8;e=t},d:function(){return~e}}},Pd=function(e,n,t,i,a){if(!a&&(a={l:1},n.dictionary)){var r=n.dictionary.subarray(-32768),s=new rt(r.length+e.length);s.set(r),s.set(e,r.length),e=s,a.w=r.length}return bd(e,n.level==null?6:n.level,n.mem==null?a.l?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):20:12+n.mem,t,i,a)},Ci=function(e,n){var t={};for(var i in e)t[i]=e[i];for(var i in n)t[i]=n[i];return t},Wt=function(e,n){return e[n]|e[n+1]<<8},Dt=function(e,n){return(e[n]|e[n+1]<<8|e[n+2]<<16|e[n+3]<<24)>>>0},bn=function(e,n){return Dt(e,n)+Dt(e,n+4)*4294967296},ft=function(e,n,t){for(;t;++n)e[n]=t,t>>>=8},Jt=function(e,n,t){for(;t;++n)t-=e[n]=t%256,t/=256};function wd(e,n){return Pd(e,n||{},0,0)}function Dd(e,n){return Td(e,{i:2},n&&n.out,n&&n.dictionary)}var Qa=function(e,n,t,i){for(var a in e){var r=e[a],s=n+a,S=i;Array.isArray(r)&&(S=Ci(i,r[1]),r=r[0]),ArrayBuffer.isView(r)?t[s]=[r,S]:(t[s+="/"]=[new rt(0),S],Qa(r,s,t,i))}},ea=typeof TextEncoder<"u"&&new TextEncoder,Si=typeof TextDecoder<"u"&&new TextDecoder,Ud=0;try{Si.decode(Rd,{stream:!0}),Ud=1}catch{}var Nd=function(e){for(var n="",t=0;;){var i=e[t++],a=(i>127)+(i>223)+(i>239);if(t+a>e.length)return{s:n,r:Dn(e,t-1)};a?a==3?(i=((i&15)<<18|(e[t++]&63)<<12|(e[t++]&63)<<6|e[t++]&63)-65536,n+=String.fromCharCode(55296|i>>10,56320|i&1023)):a&1?n+=String.fromCharCode((i&31)<<6|e[t++]&63):n+=String.fromCharCode((i&15)<<12|(e[t++]&63)<<6|e[t++]&63):n+=String.fromCharCode(i)}};function ta(e,n){var t;if(ea)return ea.encode(e);for(var i=e.length,a=new rt(e.length+(e.length>>1)),r=0,s=function(E){a[r++]=E},t=0;t<i;++t){if(r+5>a.length){var S=new rt(r+8+(i-t<<1));S.set(a),a=S}var v=e.charCodeAt(t);v<128||n?s(v):v<2048?(s(192|v>>6),s(128|v&63)):v>55295&&v<57344?(v=65536+((v&1023)<<10)|e.charCodeAt(++t)&1023,s(240|v>>18),s(128|v>>12&63),s(128|v>>6&63),s(128|v&63)):(s(224|v>>12),s(128|v>>6&63),s(128|v&63))}return Dn(a,0,r)}function na(e,n){if(n){for(var t="",i=0;i<e.length;i+=16384)t+=String.fromCharCode.apply(null,e.subarray(i,i+16384));return t}else{if(Si)return Si.decode(e);var a=Nd(e),r=a.s,t=a.r;return t.length&&ht(8),r}}var Id=function(e,n){return n+30+Wt(e,n+26)+Wt(e,n+28)},yd=function(e,n,t){return n?na(e):t?t(e):na(e,!0)},Fd=function(e){return new Date((e>>25)+1980,(e>>21&15)-1,e>>16&31,e>>11&31,e>>5&63,(e&31)<<1)},Od=function(e,n,t){var i=Wt(e,n+28),a=Wt(e,n+30),r=yd(e.subarray(n+46,n+46+i),Wt(e,n+8)&2048,t),s=n+46+i,S=Bd(e,s,a,Dt(e,n+20),Dt(e,n+24),Dt(e,n+42)),v=S[0],E=S[1],_=S[2];return[Wt(e,n+10),Fd(Dt(e,n+12)),v,E,r,s+a+Wt(e,n+32),Dt(e,n+38),_]},Bd=function(e,n,t,i,a,r){var s=i==4294967295,S=a==4294967295,v=r==4294967295,E=n+t,_=s+S+v;if(_){for(;n+4<E;n+=4+Wt(e,n+2))if(Wt(e,n)==1)return[s?bn(e,n+4+8*S):i,S?bn(e,n+4):a,v?bn(e,n+4+8*(S+s)):r,1]}return[i,a,r,0]},Ja=function(e){var n=0;if(e)for(var t in e){var i=e[t].length;n+=i+4}return n>65535&&ht(9),n},Ei=function(e,n,t){return Math.max(e,n,t)>4294967295?t<0?20:28:0},ia=function(e,n,t,i,a,r,s,S){var v=i.length,E=S&&S.length,_=t.extra,g=t.size;_&&_[1]&&ht(9),ft(e,n,s>=0?33639248:67324752),n+=4,s>=0&&(e[n++]=20,e[n++]=t.os),e[n]=20,n+=2,e[n++]=t.flag<<1|(r<0&&8),e[n++]=a&&8,e[n++]=t.compression,e[n++]=t.compression>>8;var p=new Date(t.mtime==null?Date.now():t.mtime),A=p.getFullYear()-1980;if((A<0||A>119)&&ht(10),ft(e,n,A<<25|p.getMonth()+1<<21|p.getDate()<<16|p.getHours()<<11|p.getMinutes()<<5|p.getSeconds()>>1),n+=4,r>=0){var M=Ei(g,r,s);if(M){var L=new rt(M-4);_=Ci(_||{},{1:L}),Jt(L,0,g),Jt(L,8,r),s>=0&&(Jt(L,16,s),s=4294967295),g=r=4294967295}ft(e,n,t.crc),ft(e,n+4,r),ft(e,n+8,g)}ft(e,n+12,v),ft(e,n+14,Ja(_)),n+=16,s>=0&&(ft(e,n,E),ft(e,n+6,t.attrs),ft(e,n+10,s),n+=14),e.set(i,n),n+=v;for(var u in _){var f=_[u],T=f.length;ft(e,n,+u),ft(e,n+2,T),e.set(f,n+4),n+=4+T}return E&&(e.set(S,n),n+=E),n},Gd=function(e,n){return e>65535||n>4294967295?98:22},Hd=function(e,n,t,i,a,r){(i>65535||r>4294967295)&&(ft(e,n,101075792),e[n+4]=44,e[n+12]=e[n+14]=45,Jt(e,n+24,i),Jt(e,n+32,i),Jt(e,n+40,a),Jt(e,n+48,r),ft(e,n+56,117853008),Jt(e,n+64,n+t),e[n+72]=1,i=65535,a=r=4294967295,n+=76),ft(e,n,101010256),ft(e,n+8,i),ft(e,n+10,i),ft(e,n+12,a),ft(e,n+16,r)};function qd(e,n){n||(n={});var t=Object.create(null),i=[];Qa(e,"",t,n);var a=0,r=0;for(var s in t){var S=t[s],v=S[0],E=S[1],_=E.level==0?0:8,g=ta(s),p=g.length,A=E.comment,M=A&&ta(A),L=M?M.length:0,u=Ja(E.extra);p>65535&&ht(11),L>65535&&ht(15);var f=_?wd(v,E):v,T=f.length,U=Ld();U.p(v),i.push(Ci(E,{size:v.length,crc:U.d(),c:f,f:g,m:M,u:p!=s.length||M&&A.length!=L,o:a,compression:_}));var P=30+p+u+Ei(v.length,T,-1)+T;r+=P+46+p+u+Ei(v.length,T,a)+L,a+=P}for(var b=new rt(r+Gd(i.length,a)),m=a,o=r-a,d=0;d<i.length;++d){var g=i[d];b.set(g.c,ia(b,g.o,g,g.f,g.u,g.c.length,-1)),a=ia(b,a,g,g.f,g.u,g.c.length,g.o,g.m)}return Hd(b,a,0,i.length,o,m),b}function Kd(e,n){for(var t=Object.create(null),i=e.length,a=i-22;Dt(e,a)!=101010256;--a)(a<0||i-a>65558)&&ht(13);var r=Wt(e,a+8),s=Dt(e,a+16);if(Dt(e,a-20)==117853008){var S=bn(e,a-12);Dt(e,S)==101075792&&(r=Dt(e,S+32),s=bn(e,S+48))}if(!r)return t;for(var v=n&&n.filter,E=n&&n.filenameDecoder,_=0;_<r;++_){var g=Od(e,s,E),p=g[0],A=g[1],M=g[2],L=g[3],u=g[4],f=g[5],T=g[6],U=g[7],P=Id(e,U);s=f,(s>i||P+M>i||p==8&&L>M*1032)&&ht(13),(!v||v({name:u,compression:p,mtime:A,attrs:T,size:M,originalSize:L}))&&(p?p==8?t[u]=Dd(e.subarray(P,P+M),{out:new rt(L)}):ht(14,"unknown compression type "+p):t[u]=Dn(e,P,P+M))}return t}export{zn as P,Xa as R,he as U,Wd as W,kd as a,zd as m,ta as s,Xd as t,Kd as u,qd as z};
