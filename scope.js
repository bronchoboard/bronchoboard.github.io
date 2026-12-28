/* Airway data, scope physics and the endoscopic image. World units are mm: x = patient left, y = posterior, z = superior. */
const Airway = {
  async load(onProgress) {
    const get = async (u, share, base) => {
      const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status);
      if (!r.body) return new Uint8Array(await r.arrayBuffer());
      const rd = r.body.getReader(), parts = []; let n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProgress(n); }
      const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
    };
    const raw = JSON.parse(new TextDecoder().decode(await get('airway.json')));
    const un = async b => new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const [p, a, i, s, su] = await Promise.all([un(raw.pos), un(raw.att), un(raw.idx), un(raw.sdf), un(raw.sdfU)]);
    const dp = new Int32Array(p.buffer), di = new Int32Array(i.buffer), nv = raw.nv;
    const pos = new Float32Array(nv * 3), att = new Uint8Array(nv * 4), lat = new Uint8Array(nv * 4), rad = new Uint8Array(nv * 4), idx = new Uint32Array(di.length);
    for (let c = 0; c < 3; c++) { let v = 0; for (let k = 0; k < nv; k++) { v += dp[c * nv + k]; pos[k * 3 + c] = v / raw.scale; } }
    for (let c = 0; c < 4; c++) for (let k = 0; k < nv; k++) att[k * 4 + c] = a[c * nv + k];
    for (let c = 0; c < 4; c++) for (let k = 0; k < nv; k++) lat[k * 4 + c] = a[(c + 4) * nv + k];
    for (let c = 0; c < 3; c++) for (let k = 0; k < nv; k++) rad[k * 4 + c] = a[(c + 8) * nv + k];
    for (let k = 0, v = 0; k < di.length; k++) { v += di[k]; idx[k] = v; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('att', new THREE.BufferAttribute(att, 4, true));
    g.setAttribute('lat', new THREE.BufferAttribute(lat, 4, true)); g.setAttribute('rad', new THREE.BufferAttribute(rad, 4, true));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingBox();
    this.geo = g; this.low = { s, dim: raw.dim, org: raw.org, h: 1 }; this.up = { s: su, dim: raw.dimU, org: raw.orgU, h: .6 }; this.head = raw.head; this.off = raw.off; this.tree = raw.tree;
    this.by = Object.fromEntries(raw.tree.map(b => [b.id, b]));
    this.by['0'].par = 'U'; this.side = s => { this.by.U.par = s; };
    this.pts = []; raw.tree.forEach(b => b.p.forEach((q, j) => this.pts.push({ b, j, x: q[0], y: q[1], z: q[2], r: q[3] })));
  },
  /* distance to the wall in mm, positive inside the lumen */
  d(x, y, z) {
    const G = z > 231 ? this.up : this.low, [nz, ny, nx] = G.dim, s = G.s; x = (x - G.org[0]) / G.h; y = (y - G.org[1]) / G.h; z = (z - G.org[2]) / G.h;
    x = Math.min(Math.max(x, 0), nx - 1.001); y = Math.min(Math.max(y, 0), ny - 1.001); z = Math.min(Math.max(z, 0), nz - 1.001);
    const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, o = (k * ny + j) * nx + i, r = nx, t = nx * ny;
    const a = (s[o] * (1 - u) + s[o + 1] * u) * (1 - v) + (s[o + r] * (1 - u) + s[o + r + 1] * u) * v;
    const b = (s[o + t] * (1 - u) + s[o + t + 1] * u) * (1 - v) + (s[o + t + r] * (1 - u) + s[o + t + r + 1] * u) * v;
    return (a * (1 - w) + b * w - 40) / 24;
  },
  grad(p, out) {
    const e = .7; out.set(this.d(p.x + e, p.y, p.z) - this.d(p.x - e, p.y, p.z), this.d(p.x, p.y + e, p.z) - this.d(p.x, p.y - e, p.z), this.d(p.x, p.y, p.z + e) - this.d(p.x, p.y, p.z - e));
    return out.lengthSq() > 1e-9 ? out.normalize() : out;
  },
  nearest(p) { let m = 1e9, q; for (const a of this.pts) { const e = (a.x - p.x) ** 2 + (a.y - p.y) ** 2 + (a.z - p.z) ** 2 - a.r * a.r * .35; if (e < m) { m = e; q = a; } } return q; },
  clear(a, b) { const n = Math.ceil(a.distanceTo(b)); for (let i = 1; i < n; i++) { const t = i / n; if (this.d(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t) < .15) return false; } return true; }
};

/* A flexible scope: shaft frame Q, tip flexion f. Camera = Q * rotX(f). */
class Scope {
  constructor() {
    this.pos = new THREE.Vector3(); this.Q = new THREE.Quaternion(); this.C = new THREE.Quaternion(); this.f = 0; this.roll = 0; this.trail = []; this.R = 1.45; this.inserted = 0; this.press = 0;
    this._f = new THREE.Vector3(); this._g = new THREE.Vector3(); this._n = new THREE.Vector3(); this._q = new THREE.Quaternion(); this._X = new THREE.Vector3(1, 0, 0); this._Y = new THREE.Vector3(0, 1, 0); this._Z = new THREE.Vector3(0, 0, 1);
  }
  look(pos, target, up) { this.pos.copy(pos); const m = new THREE.Matrix4().lookAt(pos, target, up || new THREE.Vector3(0, -1, 0)); this.Q.setFromRotationMatrix(m); this.f = 0; this.sync(); }
  sync() { this.Q.normalize(); this.C.copy(this.Q).multiply(this._q.setFromAxisAngle(this._X, this.f)); }
  fwd(q, o) { return o.set(0, 0, -1).applyQuaternion(q); }
  flex(a) { this.f = Math.min(Math.PI, Math.max(-2.27, this.f + a)); this.sync(); }
  rotate(a) { this.Q.multiply(this._q.setFromAxisAngle(this._Z, -a)); this.roll += a; this.sync(); }
  yaw(a) { this._n.copy(this._Y).applyQuaternion(this.C); this.Q.premultiply(this._q.setFromAxisAngle(this._n, -a)); this.sync(); }
  neutral(k) { this.f *= 1 - k; this.sync(); }
  advance(ds) {
    let hit = 0; this.graze = 0; this.end = null;
    while (ds > 1e-4) {
      const st = Math.min(.3, ds); ds -= st; { const z = this.pos.z; this.R = Oe.inn ? 1.45 : z > 245.5 && z < 254.5 ? 2.9 : z > 327 && this.pos.y < Airway.head[1] + 78 ? .75 : 1.45; }
      this.trail.push([this.pos.x, this.pos.y, this.pos.z, this.Q.x, this.Q.y, this.Q.z, this.Q.w, st]);
      const f = this.fwd(this.C, this._f), n = this._n.copy(this.pos).addScaledVector(f, st);
      /* the last branching: its openings are smaller than the scope */
      if (window.Ends_on && Ends.near.length && Ends.ahead(this.pos.x, this.pos.y, this.pos.z) < Ends.STOP && f.dot(Ends.hit.dir) > .2) { hit = 1; this.end = Ends.hit; this.trail.pop(); this.touch(f); break; }
      for (let i = 0; i < 4; i++) { const d = Airway.d(n.x, n.y, n.z); if (d >= this.R) break; const g = Airway.grad(n, this._g); if (i === 0) this.graze = Math.max(this.graze, -g.dot(f)); n.addScaledVector(g, Math.min(.35, this.R - d)); }
      const prog = n.clone().sub(this.pos);
      if (Airway.d(n.x, n.y, n.z) < this.R - .25 || prog.dot(f) < st * .5) { hit = 1; this.trail.pop(); this.touch(f); if (window.Ends_on && Ends.near.length && Ends.ahead(this.pos.x, this.pos.y, this.pos.z) < 9 && f.dot(Ends.hit.dir) > .4) { this.end = Ends.hit; this.square = Math.max(this.square, .8); } break; }
      this.pos.copy(n); this.inserted += st;
      const df = this.f * (1 - Math.exp(-st / 11)); this.f -= df; this.Q.multiply(this._q.setFromAxisAngle(this._X, df));
      const L = prog.length(); if (L > .05) { prog.multiplyScalar(1 / L); if (prog.dot(f) < .995) { this._q.setFromUnitVectors(f, prog); const id = new THREE.Quaternion().slerp(this._q, .12); this.Q.premultiply(id); } }
      this.sync();
    }
    if (!hit && this.graze > .3) { this.touch(this.fwd(this.C, this._f)); this.square = this.graze; }
    return hit;
  }
  /* where the tip meets the mucosa, and how square the blow is (0 glancing, 1 head-on) */
  touch(f) { const p = this.hitPos = (this.hitPos || new THREE.Vector3()).copy(this.pos); const d = f.clone(); for (let i = 0; i < 40 && Airway.d(p.x, p.y, p.z) > .12; i++) p.addScaledVector(d, .15); this.square = Math.abs(d.dot(Airway.grad(p, this._g))); }
  withdraw(ds) {
    while (ds > 0 && this.trail.length) {
      const t = this.trail.pop(); ds -= t[7]; this.inserted -= t[7]; this.pos.set(t[0], t[1], t[2]);
      const a = this.fwd(this.Q, this._f), b = this.fwd(new THREE.Quaternion(t[3], t[4], t[5], t[6]), this._n);
      this._q.setFromUnitVectors(a, b); this.Q.premultiply(new THREE.Quaternion().slerp(this._q, .3)); this.f *= .985; this.sync();
    }
  }
}

const NOISE = `
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}
`;
class Endoscope {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.r.autoClear = true; this.cam = new THREE.PerspectiveCamera(104, 1, .25, 260); this.scene = new THREE.Scene();
    this.mat = new THREE.ShaderMaterial({
      extensions: { derivatives: true }, side: THREE.FrontSide,
      uniforms: { eye: { value: new THREE.Vector3() }, right: { value: new THREE.Vector3() }, E: { value: 100 }, K: { value: 50 }, t: { value: 0 }, bulge: { value: 0 }, beat: { value: 0 }, heart: { value: new THREE.Vector3() }, W: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) }, B: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) }, nW: { value: 0 }, edac: { value: 0 }, op: { value: new THREE.Vector3(1, 1, 0) }, M: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, Mk: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, nM: { value: 0 }, ta: { value: null }, tb: { value: null }, flow: { value: 0 }, up: { value: new THREE.Vector3() }, cgh: { value: 0 }, nar: { value: 0 }, hitc: { value: new THREE.Vector4(0, 0, 0, 0) }, oek: { value: 0 }, oel: { value: 0 } },
      vertexShader: `attribute vec4 tnt;attribute vec4 les;attribute vec4 mt;varying vec4 T,S,Q;uniform float edac,cgh,nar;attribute vec4 att;attribute vec4 lat;attribute vec4 rad;varying vec4 U;varying vec3 Z;uniform float bulge,beat;uniform vec3 heart,op;uniform vec4 hitc;uniform float oek;varying vec3 P,N;varying vec4 A;uniform float t;
        /* cords follow op.x (left) and op.y (right); op.z squeezes the false cords */
        vec3 larynx(vec3 p){float s=p.z-230.;if(s<13.||s>40.)return p;float u=p.x-71.7,a=abs(u),sg=u<0.?-1.:1.,v=p.y-(126.-.25*s),o=u>0.?op.x:op.y;
          float hw=v<3.?max(0.,v+12.)/3.:5.-1.5*smoothstep(3.,8.8,v);float w=smoothstep(14.2,17.4,s)*(1.-smoothstep(21.5,24.8,s));
          float in_=a<hw?a*(1.-o):hw*(1.-o)*(1.-smoothstep(hw+.3,8.6,a));p.x-=sg*in_*w;p.z+=.5*(1.-o)*w*(1.-smoothstep(hw,8.,a))*step(19.6,s);
          {/* a bruised cord swells */float b=u>0.?hitc.x:hitc.y,bv=v-(u>0.?hitc.z:hitc.w);p.x-=sg*1.25*smoothstep(.34,1.,b)*exp(-bv*bv/18.)*w*(1.-smoothstep(0.,3.8,max(0.,a-hw)))*min(1.,.15+o*1.5);p.z+=.7*smoothstep(.34,1.,b)*exp(-bv*bv/18.)*w*(1.-smoothstep(1.,3.8,max(0.,a-hw)))*step(19.6,s);}
          float f=op.z*smoothstep(22.5,24.6,s)*(1.-smoothstep(25.8,29.,s));p.x-=sg*f*3.9*min(1.,a/3.)*(1.-smoothstep(6.,11.,a));
          float ar=smoothstep(25.5,29.5,s)*(1.-smoothstep(36.,40.,s))*smoothstep(1.,5.,v)*(1.-smoothstep(8.5,12.5,a))*(1.-smoothstep(13.4,14.2,v));p.x-=sg*ar*2.3*(1.-min(o,1.))*min(1.,a/2.6);p.y-=ar*1.1*(1.-min(o,1.));{/* the crease behind the larynx opens for a swallow and for the scope */float cw=smoothstep(17.,22.,s)*(1.-smoothstep(10.,16.,a));p.y-=oek*2.7*cw*(1.-smoothstep(33.,40.,s))*smoothstep(8.8,11.6,v)*(1.-smoothstep(13.4,14.4,v));p.y+=oek*.7*cw*(1.-smoothstep(33.,40.,s))*smoothstep(13.4,14.6,v);}return p;}
        void main(){T=tnt;S=les;Q=vec4(mt.xyz,0.);A=att;U=vec4((lat.x-.502)*25.5,dot(rad.xyz,vec3(1.))<.01?vec3(0.):(rad.xyz-.502)*2.12);Z=vec3(lat.y,lat.z,abs(lat.w-.502)*2.1);N=normal;P=position;vec3 q=position+normal*sin(t*1.45)*.14*tnt.w*(1.-step(232.,position.z));
          if(position.z>243.&&position.z<275.){float ride=mt.w<.5?1.:0.;if(ride>.5){vec3 r=vec3(71.7+sign(position.x-71.7)*2.6,position.y,249.5);q.x+=(larynx(r)-r).x;}else q=larynx(q);}
          q.y-=att.y*(bulge+edac*smoothstep(150.,164.,position.z)*(1.-smoothstep(216.,230.,position.z)));{float cz=smoothstep(105.,172.,position.z)*(1.-smoothstep(232.,240.,position.z)),wz=1.-smoothstep(232.,240.,position.z);q+=normal*wz*(cgh*mix(.80,2.0,cz)+nar*mix(1.15,.25,cz))*step(.02,cgh+nar);q.y-=att.y*cgh*mix(1.6,5.6,cz)*wz;}vec3 hd=position-heart;q+=vec3(-.5,-.2,.6)*beat*exp(-dot(hd,hd)/160.);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader: `precision highp float;varying vec4 T,S,Q;varying vec3 P,N;varying vec4 A;varying vec4 U;varying vec3 Z;uniform vec3 eye,right,up;uniform float E,K,flow;uniform vec4 hitc;uniform float oel,oek;uniform vec4 W[12],B[12],M[14],Mk[14];uniform int nW,nM;uniform sampler2D ta,tb;` + NOISE + `
        vec3 bump(vec3 p,vec3 n,float h){vec3 dx=dFdx(p),dy=dFdy(p);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
          vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}
        float web(vec3 p,float w){float n=vn(p)+.45*vn(p*2.03+7.);return 1.-smoothstep(0.,w,abs(n));}
        vec3 ramp(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}
        void main(){
          vec3 toE=eye-P;float D=length(toE);vec3 V=toE/D;vec3 n0=normalize(N),n=n0;
          float ring=(A.x-.502)*2.32,mem=A.y,spur=A.z,near=1.-smoothstep(12.,55.,D);
          /* photographed tissue, projected on three axes. ta: mucosa, cord, inflamed; tb: slough, infiltrated, soft */
          vec3 bw=pow(abs(n0),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 tp=P+.9*vec3(vn(P*.21),vn(P*.21+9.),vn(P*.21+27.));
          float gz=smoothstep(.0,.45,dot(n0,V)),bs=mix(2.2,.9,gz)*(1.-step(243.,P.z))*(1.-min(1.,S.x+Q.x+Q.y+Q.z));vec3 a1=texture2D(ta,tp.zy/15.,bs).rgb*bw.x+texture2D(ta,tp.xz/15.,bs).rgb*bw.y+texture2D(ta,tp.xy/15.,bs).rgb*bw.z;
          vec3 b1=texture2D(tb,tp.zy/13.).rgb*bw.x+texture2D(tb,tp.xz/13.).rgb*bw.y+texture2D(tb,tp.xy/13.).rgb*bw.z;
          float mott=vn(P*.10+3.)*.75+vn(P*.43)*.25;
          float fold=mem*(vn(vec3(U.x*.95,P.yz*.09))*.65+vn(vec3(U.x*2.1+9.,P.yz*.13))*.35);
          /* fine longitudinal folds: noise that depends on the direction from the axis and hardly changes along it */
          float rl=length(U.yzw),str=0.;if(rl>.3&&P.z<243.){vec3 rd=U.yzw/rl;str=(vn(rd*7.+P*.03)*.5+vn(rd*15.+P*.04+11.)*.5)*(.35+.65*smoothstep(-.3,.3,mott))*smoothstep(.35,.9,rl)*mix(.45,1.,max(mem,1.-smoothstep(150.,120.,P.z)*0.-smoothstep(120.,150.,P.z)))*(1.-smoothstep(30.,60.,D));}
          float ridge=smoothstep(.45,.95,spur);float cd=0.;if(mem>.03&&P.z<236.){float ux=U.x+1.1*vn(vec3(U.x*.18,P.yz*.045))+.35*vn(P*.35);cd=(sin(ux*2.05)*.62+sin(ux*3.7+1.7)*.38)*mem*(.45+.55*smoothstep(-.45,.35,vn(vec3(U.x*.28+7.,P.yz*.035))))*(1.-smoothstep(48.,85.,D));}
          float ery=0.,abr=0.,bld=0.,clot=0.,pit=0.,lip=0.,sm=0.,sr=0.;
          for(int i=0;i<12;i++){ if(i>=nW)break; vec3 d=P-W[i].xyz;float rr=W[i].w;if(dot(d,d)>900.)continue;
            float wob=vn(P*.9+float(i)*7.)*.35+vn(P*2.2+float(i)*3.)*.18,l=length(d)/rr;
            ery+=B[i].x*(1.-smoothstep(.6,2.6,l+wob*.8));
            if(B[i].y>1.5){/* a suction mark: a round, slightly raised patch of small bleeds with a darker rim */float q=l+wob*.30,k=min(1.,(B[i].y-1.5)*2.);sm=max(sm,k*(1.-smoothstep(.80,1.02,q))*(.42+.58*smoothstep(-.12,.30,vn(P*3.4+float(i)*4.))));sr=max(sr,k*smoothstep(.55,.84,q)*(1.-smoothstep(.90,1.14,q)));}else if(B[i].y>1.1){/* a bite: a small punched hole with a torn, pale edge */float q=l+wob*.62;pit=max(pit,1.-smoothstep(.50,.66,q));lip=max(lip,smoothstep(.50,.64,q)*(1.-smoothstep(.70,.98,q)));}else abr=max(abr,B[i].y*(1.-smoothstep(.55,1.05,l+wob)));
            float run=d.y,side=length(d.xz-vec2(vn(vec3(run*.22,float(i),2.))*1.6,vn(vec3(run*.2,float(i),9.))*1.6));
            float len=B[i].z*15.,wd=rr*(.35+.55*B[i].z)*(1.+.5*vn(vec3(run*.6,float(i)*3.,1.)));
            float st=(1.-smoothstep(wd*.35,wd*1.15,side+wob*.4))*step(0.,run)*(1.-smoothstep(len*.8,len+.1,run+wob));
            float core=(1.-smoothstep(.35,1.05,l/(.45+1.25*B[i].z)+wob*.75))*mix(smoothstep(-.35,.25,vn(P*1.9+float(i)*5.)),1.,smoothstep(.2,.55,B[i].z));
            float pool=smoothstep(len*.35,len*.8,run)*(1.-smoothstep(wd*1.5,wd*3.0,side+wob*1.5))*smoothstep(.25,.8,-n.y)*step(.45,B[i].z)*step(run,30.);
            float b=max(max(st,core),pool)*smoothstep(.02,.12,B[i].z);if(b>bld){bld=b;clot=B[i].w;} }
          ery=min(ery+S.x,1.);
          /* secretions: thickness of the pool, its kind and its bubbles */
          float mu=0.,mk=0.,mb=0.;vec3 fp=P+vec3(0.,0.,flow);
          for(int i=0;i<14;i++){ if(i>=nM)break; vec3 d=P-M[i].xyz;float rr=M[i].w;if(dot(d,d)>rr*rr*9.)continue;d.z*=.5;d.y*=.8;
            float l=length(d)/rr+.55*vn(fp*.42+float(i)*5.)+.30*vn(vec3(fp.xy*1.35,fp.z*.34)+float(i)*9.);float h=Mk[i].x*(1.-smoothstep(.25,1.05,l));if(h>mu){mu=h;mk=Mk[i].y;mb=Mk[i].z;} }
          float film=smoothstep(.03,.30,mu),tk=smoothstep(.16,.75,mu);
          /* the larynx. cs height, cv behind the axis, ca from the midline, ce from the free edge of the cord. The cord is a narrow band; beside it lies the dark slit of the ventricle, under the false cord */
          float cs=P.z-230.,cv=P.y-(126.-.25*cs),ca=abs(P.x-71.7),ch=cv<3.?max(0.,cv+12.)/3.:5.-1.5*smoothstep(3.,8.8,cv),ce=ca-ch,lar=step(7.,cs)*(1.-step(26.,cs))*step(ca,12.)*step(-13.5,cv)*step(cv,12.);
          float cordw=lar*smoothstep(15.4,17.6,cs)*(1.-smoothstep(21.9,23.4,cs))*(1.-smoothstep(1.5,3.1,ce+.45*vn(vec3(P.y*.35,P.z*.5,ca*.2))))*(1.-smoothstep(1.8,6.2,cv+.6*ce)),ven=lar*smoothstep(1.8,3.7,ce)*smoothstep(18.4,20.2,cs)*(1.-smoothstep(23.4,25.8,cs)),sub=lar*(1.-smoothstep(14.5,18.4,cs))*smoothstep(7.,14.5,cs),epi=Z.y*(1.-step(.004,Z.z));
          if(cordw>.01){vec3 up1=vec3(0.,-.243,.970);n0=normalize(mix(n0,normalize(up1*((cs-18.6)/1.5+.30)+vec3(-sign(P.x-71.7),0.,0.)*(1.-smoothstep(-.3,1.8,ce))),cordw*.75));n=n0;}
          float wi=max(smoothstep(.15,.7,ery),Q.x),ws=Q.y,wf=Q.z;
          float L=mix(mix(mix(a1.r,a1.g,cordw),a1.b,wi*(1.-ws)*(1.-wf)*.85),b1.g,wf);L=mix(L,b1.r,ws);
          float lxz=smoothstep(251.5,255.5,P.z)*(1.-smoothstep(281.,300.,P.z))*(1.-cordw);L=mix(L,.5+(L-.5)*.40,lxz);L=mix(L,.5+(L-.5)*mix(.17,.30,smoothstep(3.,14.,D))*(1.-.5*spur),(1.-cordw)*(1.-lxz)*(1.-wi)*(1.-max(ws,wf)));L=mix(L,.5+(L-.5)*.22,cordw);L=mix(L,.5+(L-.5)*.55,epi);float hgt=(L-.5)*(.10+.10*wi+.45*ws+.22*wf-.085*cordw)*near+fold*.18+str*.055+cd*.13+vn(P*.8)*.035+S.z*near*(vn(P*1.7+3.)*.16+vn(P*3.9)*.07);if(P.z<243.)hgt*=mix(.25,1.,gz)*mix(.16,1.,smoothstep(1.6,6.,D));hgt*=(1.-.70*lxz)*(1.-.62*epi);/* the tongue: rounded nodules of the lingual tonsil at its base, fine papillae and a pale coat further forward */float tgy=min(107.5,107.5-(P.z-293.)*.9),tg=smoothstep(269.,277.,P.z)*(1.-smoothstep(322.,332.,P.z))*(1.-smoothstep(tgy-1.2,tgy+1.2,P.y))*smoothstep(-.05,.35,dot(n0,vec3(0.,.6,.8)))*(1.-smoothstep(.02,.2,epi))*(1.-smoothstep(15.,19.,ca)),nod=0.,tgb=1.-smoothstep(296.,306.,P.z);if(tg>.01){nod=smoothstep(-.42,.40,vn(P*.62+70.)+.35*vn(P*1.25+11.));hgt=mix(hgt,(nod*.36*tgb+.06*vn(P*2.3)*(1.-.5*tgb))*(1.-smoothstep(9.,30.,D)),tg);}{float ary=lxz*smoothstep(4.5,8.,cv)*(1.-smoothstep(12.5,16.,cv));hgt+=near*(ary*(.10*vn(P*1.25+9.)+.05*vn(P*vec3(2.9,2.9,1.3)))+cordw*(.030*vn(vec3((ca-ch)*3.4,P.y*.55,P.z*2.6))+.016*vn(P*2.3)));}
          hgt=mix(hgt,vn(P*.7)*.03,bld)-abr*.12*vn(P*3.3)*(1.-bld)+((lip*.16+(sm*.09+sr*.07)*smoothstep(1.6,6.,D))-pit*(.20+.10*vn(P*4.3)))*(1.-.6*bld);
          /* bubbles sit in the pool */
          vec3 bp=fp*.95+3.,bi=floor(bp),bf=fract(bp)-.5;float bh=h31(bi),br=.10+.30*h31(bi+7.);vec3 bc=(vec3(h31(bi+1.),h31(bi+2.),h31(bi+3.))-.5)*(1.-2.*br)*.9;float bd=length(bf-bc)/br;
          vec3 bp2=fp*2.3+9.,bi2=floor(bp2),bf2=fract(bp2)-.5;float br2=.14+.26*h31(bi2+7.);vec3 bc2=(vec3(h31(bi2+1.),h31(bi2+2.),h31(bi2+3.))-.5)*(1.-2.*br2)*.9;float bd2=length(bf2-bc2)/br2;
          float on1=step(1.-.42*mb,bh)*film*near,on2=step(1.-.55*mb,h31(bi2))*film*near;float bub=on1*(1.-smoothstep(.93,1.,bd)),bu2=on2*(1.-smoothstep(.9,1.,bd2))*(1.-bub);
          float tm=smoothstep(.22,1.,mu)*step(.5,mk),stk=vn(vec3(fp.xy*2.1,fp.z*.5)+5.);float mh=(mu*mix(.62,.42,step(.5,mk))+.42*tm+.05*vn(fp*.9)*film+.07*stk*tm)*mix(.2,1.,gz);
          vec3 nb=bump(P,n0,mix(hgt,mh,film*(.45+.55*tk))+smoothstep(.0,.8,bld)*.22);n=nb;
          if(bub>.01)n=normalize(mix(n,normalize(n0*sqrt(max(0.,1.-min(bd,1.)*min(bd,1.)))+(bf-bc)/br),bub));if(bu2>.01)n=normalize(mix(n,normalize(n0*sqrt(max(0.,1.-min(bd2,1.)*min(bd2,1.)))+(bf2-bc2)/br2),bu2));
          vec3 col=ramp(vec3(.44,.060,.070),vec3(.655,.205,.218),vec3(.87,.42,.435),L);
          float vs=b1.b*(1.-smoothstep(16.,42.,D))*(.35+.65*smoothstep(-.45,.35,mott))*(1.-lxz*.85)*(1.-.8*epi);col=mix(col,vec3(.50,.055,.075),vs*.62*(1.-.55*spur)*(1.-.4*smoothstep(.25,.6,ring)));
          /* slow drift of tone: paler and yellower here, rosier there */
          float dr=mott*1.1;col*=mix(vec3(1.),mix(vec3(1.03,.86,.90),vec3(1.02,1.16,1.05),smoothstep(-.45,.45,dr)),.8*(1.-cordw));
          col*=1.+.07*mott;
          col=mix(col,vec3(.93,.57,.53)*(.86+.28*L),smoothstep(-.1,.75,ring)*.20);col=mix(col,vec3(.40,.085,.085)*(.75+.5*L),smoothstep(.1,-.75,ring)*mix(.14,.62,smoothstep(12.,60.,D)));
          col=mix(col,vec3(.70,.235,.235)*(.8+.4*L)*(1.+.25*fold),mem*.6);col=mix(col,vec3(.92,.57,.50)*(.85+.3*L),(.30*smoothstep(0.,.6,spur)+.52*ridge)*(1.-step(243.,P.z)));col=mix(col,vec3(.90,.52,.49)*(.9+.2*L),smoothstep(.10,.62,str)*.17*(1.-step(243.,P.z)));col*=1.-.10*smoothstep(.05,.5,-str);col=mix(col,vec3(.90,.56,.50)*(.9+.2*L),smoothstep(.12,.85,cd)*.27);col*=mix(vec3(1.),vec3(.74,.62,.60),smoothstep(.10,.85,-cd)*.55);
          {float tan_=smoothstep(-.30,.42,vn(P*vec3(.15,.13,.20)+31.)+.35*vn(P*.41+5.))*(1.-smoothstep(6.,11.,cv));col=mix(col,mix(mix(vec3(.72,.225,.195),vec3(.80,.375,.275),tan_),vec3(.74,.215,.185),.65*smoothstep(5.,9.,cv)*smoothstep(26.,30.,cs)*(1.-smoothstep(38.,45.,cs)))*(.72+.56*L)*(1.+.10*mott),lxz*.80);}
          if(tg>.01){vec3 tc=mix(mix(vec3(.60,.185,.175),vec3(.765,.345,.310),nod),mix(vec3(.66,.300,.280),vec3(.78,.500,.450),smoothstep(-.35,.45,vn(P*1.9+3.)+.6*vn(P*.24+21.))),1.-tgb)*(.72+.56*L);col=mix(col,tc,tg*.88);}
          if(epi>.01){float ev=smoothstep(.62,.95,1.-abs(vn(P*vec3(.42,.42,.30)+.9*vec3(vn(P*.5),vn(P*.5+9.),vn(P*.5+19.))))*6.)*smoothstep(-.3,.25,vn(P*.19+3.));col=mix(col,mix(vec3(.74,.315,.235),vec3(.66,.215,.185),smoothstep(-.3,.4,mott))*(.72+.56*L),epi*.85);col=mix(col,vec3(.50,.07,.07),ev*epi*.42*near);}
          if(lar>.5){/* the slit of the ventricle, and the shaded wall below the cords */col=mix(col,vec3(.52,.175,.135)*(.8+.4*L),ven*.8);col=mix(col,vec3(.46,.165,.125)*(.8+.4*L),sub*.7);}
          if(cordw>.004){float fib=vn(vec3((ca-ch)*2.6,P.y*.16,P.z*2.2)),fi2=vn(vec3((ca-ch)*6.5+5.,P.y*.30,P.z*5.));
            /* ivory, not white: palest along the free edge, pinker towards the ventricle and the back */
            vec3 cc=mix(vec3(.585,.425,.352),vec3(.480,.278,.224),smoothstep(.2,2.3,ce))*(.93+.14*L)*(1.+.07*mott);cc*=1.+near*(.075*fib+.050*fi2)+.10*vn(P*.55+17.);cc*=1.+.16*exp(-(ce-.15)*(ce-.15)*9.);
            cc=mix(cc,vec3(.70,.44,.25),.40*exp(-(cv-1.6)*(cv-1.6)/3.)*(1.-smoothstep(.3,1.8,ce)));cc=mix(cc,vec3(.70,.44,.26),.30*exp(-(cv+9.6)*(cv+9.6)/2.));
            /* fine vessels that run along the cord */
            float ves=smoothstep(.55,.95,1.-abs(vn(vec3((ca-ch)*1.7+.8*vn(vec3(P.y*.35,1.,4.)),P.y*.13,P.z*1.1+7.)))*8.)*smoothstep(-.25,.35,vn(P*.23+13.))*smoothstep(.3,1.3,ce);cc=mix(cc,vec3(.47,.12,.095),ves*.42*near);cc=mix(cc,vec3(.52,.24,.19),.30*smoothstep(.0,.5,vn(P*.33+41.))*smoothstep(.2,1.6,ce));cc*=.90;
            col=mix(col,cc,cordw*.97);}
          /* hits by the scope: first redness, then blood under the surface */
          if(lar>.5){float bq=P.x>71.7?hitc.x:hitc.y,bv=P.x>71.7?hitc.z:hitc.w;if(bq>.01){float q=length(vec2((cv-bv)/(2.4+2.8*bq),(ce-1.1)/2.7))+.42*vn(P*vec3(.62,.34,.62)+9.)+.12*vn(P*1.3),hh=(1.-smoothstep(.40,1.05,q))*smoothstep(15.5,17.8,cs)*(1.-smoothstep(22.6,25.,cs))*smoothstep(.34,.60,bq),of=(1.-smoothstep(7.5,11.2,ca))*(1.-smoothstep(21.5,25.6,cs)),rr=(1.-smoothstep(.5,2.6,q))*smoothstep(0.,.36,bq)*of;
            col=mix(col,col*vec3(1.02,.50,.47),rr*.85);col=mix(col,mix(vec3(.36,.030,.045),vec3(.13,.010,.030),smoothstep(-.1,.8,.5*vn(P*.6+3.)+.6-q)),hh*(.66+.30*bq));float pt=smoothstep(.36,.62,vn(P*vec3(3.4,3.4,2.2)+21.))*(1.-smoothstep(.7,1.45,q))*of*smoothstep(.34,.6,bq);col=mix(col,vec3(.36,.025,.035),pt*.5);}}
          vec3 sk=mix(vec3(.66,.37,.25),vec3(.76,.47,.335),smoothstep(-.6,.6,mott))*(1.+.10*vn(P*3.1)*near);col=mix(col,sk,Z.x);
          float pet=smoothstep(.55,.25,a1.b)*ery;col=mix(col,ramp(vec3(.30,.022,.020),vec3(.56,.085,.06),vec3(.74,.24,.15),L),ery*.78);col=mix(col,vec3(.33,.02,.025),pet*.35);
          col=mix(col,vec3(.46,.05,.045)*(1.+.35*vn(P*4.)),abr*.85);col=mix(col,vec3(.33,.022,.022)*(1.+.45*vn(P*3.7+9.)),pit*.93);col=mix(col,mix(vec3(.80,.50,.44),vec3(.60,.12,.10),smoothstep(-.2,.4,vn(P*2.9+3.))),lip*.62);
          col=mix(col,vec3(.36,.018,.035)*(1.+.4*vn(P*5.1+3.)),sm*.80);col=mix(col,vec3(.42,.035,.05),sr*.55*(1.-sm*.5));
          float am=1.-T.a;if(am>.004){float e=smoothstep(.12,.72,am+(.24*(L-.5)+.16*vn(P*1.1+61.)+.10*vn(P*3.1))*step(am,.93));e=mix(am*smoothstep(0.,.35,am+.1*vn(P*2.3)),e,smoothstep(.04,.22,dot(T.rgb,vec3(.4))));float dl=mix(.62+.76*L,.45+1.1*L,max(ws,max(wf,Q.x)));vec3 tc=T.rgb*dl;tc=mix(tc,tc*vec3(1.05,.62,.55),wf*smoothstep(.42,.12,L));tc*=1.+.10*vn(P*.9+7.);col=mix(col,tc,e*.96);}
          if(S.y>.01){float tv=smoothstep(.40,.10,b1.g);float t2=web(P*.55+1.1*vec3(vn(P*.4+4.),vn(P*.4+14.),vn(P*.4+24.)),.07)*smoothstep(-.4,.3,vn(P*.33+77.));col=mix(col,vec3(.42,.035,.045),max(tv*.75,t2)*S.y*.72);}
          /* secretion colour: clear pools darken and gloss, mucoid and purulent ones cover */
          vec3 mc=mk<.5?vec3(.78,.62,.54):mk<1.5?vec3(.79,.70,.55):mk<2.5?vec3(.73,.62,.29):vec3(.36,.22,.07);float cov=mk<.5?.10+.12*tk:mk<1.5?.12+.20*tk+.52*tm*(.80+.45*stk):.16+.26*tk+.50*tm*(.85+.35*stk);
          mc*=.86+.22*vn(fp*.8+31.)+.14*vn(fp*2.6);col=mix(col,mix(col*.95,mc,cov),film);
          col=mix(col,mix(col*1.10,vec3(.9,.85,.78),.10),max(bub,bu2));col*=1.-.55*(bub*smoothstep(.70,.95,bd)+bu2*smoothstep(.62,.95,bd2)*.7);
          float thin=smoothstep(.02,.35,bld),thick=smoothstep(.25,.85,bld+.12*vn(P*1.7));
          col=mix(col,col*vec3(.80,.16,.13)+vec3(.05,.0,.0),thin);col=mix(col,mix(vec3(.205,.0035,.005),vec3(.075,.006,.008),clot)*(1.+.3*vn(P*.9+4.)),thick*.96);
          vec3 L1=normalize(toE+right*1.1-up*.5),L2=normalize(toE-right*1.1-up*.3);
          float nl=.62*max(dot(n,L1),0.)+.38*max(dot(n,L2),0.);
          float wrap=.5*(max((dot(n0,L1)+.4)/1.4,0.)+max((dot(n0,L2)+.4)/1.4,0.));
          vec3 g1=toE+right*1.5-up*.9,g2=toE-right*1.3-up*.5;float fall=E*(.66/(dot(g1,g1)+K)+.34/(dot(g2,g2)+K));
          vec3 dif=col*(vec3(nl)*.70+vec3(wrap)*vec3(.46,.17,.14));
          dif*=exp(-D*vec3(.004,.0085,.0075));
          float gl=max(film,smoothstep(.1,.6,bld));
          float wet=mix(.35,1.,gz)*mix((.62+.38*vn(P*.45+31.))*(1.-.93*Z.x)*S.w*(1.+.4*step(.004,am)),2.2*(1.-.6*clot*step(.1,bld)),gl);
          /* two wet layers: broken glints from the tissue relief, soft blobs from the film lying on it */
          vec3 nf=normalize(mix(n,n0,.45)+.16*vec3(vn(P*.85+51.),vn(P*.85+67.),vn(P*.85+83.)));
          float s1=pow(max(dot(n,normalize(L1+V)),0.),190.)+pow(max(dot(n,normalize(L2+V)),0.),190.);
          float s2=pow(max(dot(nf,normalize(L1+V)),0.),520.)+pow(max(dot(nf,normalize(L2+V)),0.),520.);
          float sh=pow(max(dot(nf,V),0.),22.);
          vec3 gp=P*1.25+17.,gi=floor(gp),gf=fract(gp)-.5;float gr=.20+.26*h31(gi+5.);vec3 gc=(vec3(h31(gi+1.),h31(gi+2.),h31(gi+3.))-.5)*(1.-2.*gr);vec3 gd=(gf-gc)/gr;float gl2=length(gd),gm=(1.-smoothstep(.75,1.,gl2))*step(.45,h31(gi+8.))*smoothstep(5.,15.,D)*smoothstep(.02,.40,.25*mem-mott)*(1.-lxz*.5)*(1.-step(262.,P.z));
          if(gm>.01){vec3 gn=normalize(n0+1.1*(gd-n0*dot(gd,n0)));s1*=1.-gm;s2+=gm*.42*(pow(max(dot(gn,normalize(L1+V)),0.),160.)+pow(max(dot(gn,normalize(L2+V)),0.),160.));}
          float fr=pow(1.-max(dot(n,V),0.),4.);
          dif*=A.w*A.w;{/* little light reaches the closed crease behind the larynx */float cz=step(13.,cs)*smoothstep(10.6,12.6,cv)*(1.-smoothstep(11.,17.,ca))*(1.-smoothstep(24.-5.*oek,33.5-7.*oek,cs));dif*=1.-.93*cz*(1.-oel);wet*=1.-.95*cz*(1.-oel);}dif*=1.-.50*ven;dif*=1.-.40*sub;wet*=(1.-.86*cordw)*(1.-.75*ven)*(1.-.5*sub)*(1.-.72*lar*smoothstep(1.5,5.,cv)*smoothstep(16.,18.,cs));wet*=1.-.92*lar*smoothstep(1.5,2.5,ce)*(1.-smoothstep(5.5,7.,ce))*smoothstep(17.8,18.8,cs)*(1.-smoothstep(21.6,23.,cs));wet*=mix(.30,1.,smoothstep(2.,8.5,D));vec3 c=dif*fall+vec3(1.,.97,.95)*((s1*.45+s2*3.0)*wet+sh*.05*(1.-.6*Z.x)+(bub+bu2)*fr*.25)*sqrt(fall)*min(1.,fall*1.2+.15)+dif*fr*fall*.5;
          c*=mix(.0,1.,smoothstep(0.,.5,A.w));c+=vec3(.012,.002,.0022)*exp(-D*.03);
          gl_FragColor=vec4(c,D);}`
    });
    { const tl = new THREE.TextureLoader(), u = this.mat.uniforms; for (const k of ['ta', 'tb']) { const x = tl.load(k + '.jpg'); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = Math.min(4, this.r.capabilities.getMaxAnisotropy()); u[k].value = x; } }
    this.mesh = new THREE.Mesh(Airway.geo, this.mat); this.scene.add(this.mesh);
    /* strings of mucus between the cords; they stretch as the cords open */
    this.strand = 1; this.smat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { eye: this.mat.uniforms.eye, right: this.mat.uniforms.right, E: this.mat.uniforms.E, K: this.mat.uniforms.K, a: { value: 1 } }, vertexShader: 'varying vec3 P,N;void main(){P=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: 'precision highp float;varying vec3 P,N;uniform vec3 eye,right;uniform float E,K,a;void main(){vec3 e=eye-P;float D=length(e);vec3 V=e/D,n=normalize(N);float f=pow(1.-abs(dot(n,V)),1.6),F=E/(D*D+K);float s=pow(max(dot(n,normalize(normalize(e+right)+V)),0.),90.)+pow(max(dot(n,normalize(normalize(e-right)+V)),0.),90.);vec3 c=vec3(.82,.70,.62)*F*(.35+.5*f)+vec3(1.)*s*1.1*sqrt(F);gl_FragColor=vec4(c,clamp((.10+.62*f+s)*a,0.,1.));}' });
    this.strs = [[2.2, -.9, .16, .6], [4.6, .3, .10, 1.2]].map(d => { const g = new THREE.BufferGeometry(), n = 17, m = 6, I = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const p = i * m + j, q = i * m + (j + 1) % m; I.push(p, p + m, q, q, p + m, q + m); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3)); g.setIndex(I); const o = new THREE.Mesh(g, this.smat); o.frustumCulled = false; o.renderOrder = 5; this.scene.add(o); return { d, o, n, m }; });
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.post = new THREE.ShaderMaterial({
      depthTest: false, uniforms: { T: { value: this.rt.texture }, px: { value: 1 / 500 }, t: { value: 0 }, press: { value: 0 }, film: { value: 0 }, wash: { value: 0 }, mfilm: { value: 0 }, sub: { value: 0 }, pk: { value: 0 }, old: { value: 0 }, mv: { value: new THREE.Vector2() }, ln: { value: new THREE.Vector2(.671, 1.262) } },
      vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `precision highp float;varying vec2 u;uniform sampler2D T;uniform float px,t,press,film,wash,mfilm,old,sub,pk;uniform vec2 mv;
        float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        vec3 tm(vec3 x){x*=1.18;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
        uniform vec2 ln;vec2 lens(vec2 c,float k){float r2=dot(c,c);return .5+c*(ln.x+ln.y*r2);}
        vec3 S(vec2 c){vec2 a=lens(c,.62);float k=.0016*dot(c,c)*4.;return vec3(texture2D(T,a+c*k).r,texture2D(T,a).g,texture2D(T,a-c*k).b);}
        float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
        void main(){vec2 c=u-.5;float R=length(c);
          vec2 c0=c;float cover=smoothstep(.72-film*.55,1.05-film*.45,n2(c*3.4+3.)*.55+n2(vec2(c.x*11.,c.y*4.))*.28+R*.42)*step(.01,film);
          if(sub>.01){c+=(vec2(n2(c*5.+t*1.1),n2(c*5.-t*.9+7.))-.5)*.075*sub;}if(wash>.01){vec2 rip=vec2(n2(c*9.+t*5.)-.5,n2(c*9.-t*4.+9.)-.5);vec2 rl=vec2(n2(vec2(c.x*7.+3.,c.y*1.6+t*3.2))-.5,n2(vec2(c.x*7.+13.,c.y*1.6+t*3.2))-.5);c+=(rip*.05+rl*.11)*wash;}
          c+=(vec2(n2(c*14.),n2(c*14.+5.))-.5)*.05*cover;
          vec3 a=S(c);if(dot(mv,mv)>9e-6){vec3 q=a;for(int i=1;i<5;i++){q+=S(c+mv*float(i)*.25);}a=q/5.;}vec3 b=(texture2D(T,lens(c+vec2(px*(2.-old),0.),.62)).rgb+texture2D(T,lens(c-vec2(px*(2.-old),0.),.62)).rgb+texture2D(T,lens(c+vec2(0.,px*(2.-old)),.62)).rgb+texture2D(T,lens(c-vec2(0.,px*(2.-old)),.62)).rgb)*.25;
          {float d0=texture2D(T,lens(c,.62)).a,d1=texture2D(T,lens(c+vec2(px*1.5,0.),.62)).a,d2=texture2D(T,lens(c-vec2(px*1.5,0.),.62)).a,d3=texture2D(T,lens(c+vec2(0.,px*1.5),.62)).a,d4=texture2D(T,lens(c-vec2(0.,px*1.5),.62)).a;float jd=max(max(abs(d1-d0),abs(d2-d0)),max(abs(d3-d0),abs(d4-d0)))/max(1.,min(d0,min(min(d1,d2),min(d3,d4))));a=mix(a,b,.85*smoothstep(.05,.22,jd));}
          float dn=texture2D(T,lens(c,.62)).a,nb=1.-smoothstep(1.2,5.5,dn);vec3 w=vec3(0.);float mcov=0.;if(mfilm>.01){mcov=smoothstep(.62-mfilm*.5,.95-mfilm*.45,n2(c*2.6+17.)*.6+n2(vec2(c.x*5.,c.y*8.)+t*.05)*.3+R*.3);}float mc0=mcov;mcov=max(mcov,sub*.92);if(nb+mcov>.02){float q=px*(4.+9.*nb+14.*mcov);for(int i=0;i<8;i++){float an=float(i)*.785;w+=texture2D(T,lens(c+vec2(cos(an),sin(an))*q,.62)).rgb;}w/=8.;}vec3 x=mix(max(a+(a-b)*.10,a*.5),b*.55+a*.45,old);x=mix(x,b,min(1.,press*.75+cover));x=mix(x,w,clamp(nb*.85+mcov,0.,1.)*step(.02,nb+mcov));x+=max(b-vec3(1.1),0.)*.25;
          x=tm(x);x=pow(x,vec3(1./2.2));{float yl=dot(x,vec3(.36,.52,.12));x=max(mix(vec3(yl),x,mix(.50,1.10,smoothstep(.06,.42,yl))),0.);x*=mix(vec3(1.02,1.0,.93),vec3(1.),smoothstep(.02,.30,yl));}
          x*=1.-.18*smoothstep(.28,.5,R);x=mix(x,vec3(.55,.13,.10),press*.28);x=mix(x,x*vec3(.66,.10,.08)+vec3(.085,.004,.004),cover*.9);x=mix(x,x*vec3(.93,.98,1.)+.07,wash*.5);x=mix(x,x*vec3(.80,.76,.60)+vec3(.13,.115,.07),mc0*.8);if(sub>.01){x=mix(x,x*mix(vec3(.74,.78,.76),vec3(.80,.36,.32),pk)+mix(vec3(.13,.125,.115),vec3(.16,.03,.025),pk),sub*.85);for(int k=0;k<2;k++){float z=k==0?6.:13.;vec2 p=c0*z+vec2(0.,-t*(k==0?1.3:2.)),i=floor(p),f=fract(p)-.5;float h=r(i),Rr=.16+.24*r(i+9.);vec2 d=(f-(vec2(r(i+3.),r(i+6.))-.5)*(1.-2.*Rr))/Rr;float l=length(d),o=step(.74,h)*sub;x+=o*(smoothstep(.66,.95,l)*(1.-smoothstep(.95,1.02,l))*.17*(.2+.8*pow(.5+.5*dot(d/max(l,.01),vec2(-.6,.8)),2.))+(1.-smoothstep(.05,.2,length(d-vec2(-.35,.4))))*.4);}}
          {float g1=r(floor(u/px*.5)*.713+fract(t)),g2=r(floor(u/px*.5)*.391+fract(t*1.7)),g3=r(u*917.+fract(t));{float yh=dot(x,vec3(.35,.5,.15));x+=vec3(.05,.085,.08)*smoothstep(.60,.80,yh);}x=mix(x,vec3(.40,.31,.29),.075);if(old>.5){float yy=dot(x,vec3(.35,.5,.15));x*=mix(vec3(1.),mix(vec3(1.0,1.11,.82),vec3(1.05,1.05,.93),smoothstep(.55,.85,yy)),smoothstep(.02,.35,yy));x=mix(x,vec3(.36,.29,.24),.11*(1.-smoothstep(.15,.6,yy)));x+=vec3(.12,.11,.08)*smoothstep(.60,.80,yy);}x+=(g3-.5)*.014+(vec3(g1,g3,g2)-.5)*.013*(1.-x.g);}
          vec2 o=abs(c0);float oct=old>.5?length(c0):max(max(o.x,o.y),(o.x+o.y)*.735);
          gl_FragColor=vec4(x*(1.-smoothstep(.488,.494,oct)),1.);}`
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); this.quad.frustumCulled = false; this.ps = new THREE.Scene(); this.ps.add(this.quad); this.pc = new THREE.Camera(); this.E = 60;
  }
  size(css, dpr) { const n = Math.max(200, Math.min(900, Math.round(css * dpr))); if (n === this.n) return; this.n = n; this.r.setPixelRatio(1); this.r.setSize(n, n, false); this.rt.setSize(Math.round(n * 1.0), Math.round(n * 1.0)); this.post.uniforms.px.value = 1 / n; }
  /* where a 3D point lands on the lens-distorted picture, 0..1 from top left; null if behind */
  toScreen(p) { const v = p.clone().applyMatrix4(this.cam.matrixWorldInverse); if (v.z > -.4) return null; const k = .5 / Math.tan(this.cam.fov * Math.PI / 360), x = v.x / -v.z * k, y = v.y / -v.z * k, t = Math.hypot(x, y); if (t > .72) return null; const [A, B] = this.lens; let r = t / A; for (let i = 0; i < 7; i++) r -= (r * (A + B * r * r) - t) / (A + 3 * B * r * r); const s = t > 1e-6 ? r / t : 1 / A; return [.5 + x * s, .5 - y * s]; }
  range(s) { /* automatic exposure: how far the light travels, sampled over the field */
    let sum = 0, k = 0; const v = new THREE.Vector3(); Oe.look = true;
    for (const [a, b] of [[0, 0], [.45, 0], [-.45, 0], [0, .45], [0, -.45], [.8, .8], [-.8, .8], [.8, -.8], [-.8, -.8]]) {
      v.set(a, b, -1).normalize().applyQuaternion(s.C); let t = .4; for (let i = 0; i < 40 && t < 70; i++) { const d = Airway.d(s.pos.x + v.x * t, s.pos.y + v.y * t, s.pos.z + v.z * t); if (d < .12) break; t += Math.max(.35, d * .9); }
      sum += Math.log(t); k++;
    } Oe.look = false; return Math.exp(sum / k);
  }
  /* the lens. A modern bronchoscope sees 120 degrees from corner to corner (Olympus BF-H190); everything looks smaller and more of the wall is seen than with a narrow lens. The EBUS scope sees 80 degrees (Olympus BF-UC190F) */
  lens = [.671, 1.262, 117.3]; setLens() { const L = document.body.classList.contains('ebus') ? [.70, .62, 82] : [.671, 1.262, 117.3]; if (L[2] === this.lens[2] && this.cam.fov === L[2]) return; this.lens = L; this.post.uniforms.ln.value.set(L[0], L[1]); this.cam.fov = L[2]; this.cam.updateProjectionMatrix(); }
  draw(s, t, dt) { this.setLens();
    const g = this.range(s), want = Math.min(700, g * g + 3); this.E += (want * (Oe.inn ? .50 : s.pos.z > 247 && s.pos.z < 300 ? .74 : 1) - this.E) * Math.min(1, dt * 3.5);
    this.cam.position.copy(s.pos); this.cam.quaternion.copy(s.C);
    if (this.sway) { const h = Math.sin(t * 7.3), b = Math.sin(t * 1.45); this.cam.position.z += b * .28; this.cam.position.x += Math.max(0, h) ** 6 * .12; this.cam.rotateZ(b * .006); }
    if (this.lean > .01) { const q = new THREE.Vector3(0, 0, -this.lean).applyQuaternion(this.cam.quaternion).add(this.cam.position); if (Airway.d(q.x, q.y, q.z) > .45) this.cam.position.copy(q); }
    if (this.shake > 0) { this.cam.rotateX(Math.sin(t * 41) * .03 * this.shake); this.cam.rotateY(Math.sin(t * 33) * .03 * this.shake); this.shake = Math.max(0, this.shake - dt * 1.6); }
    { /* one bout of cough: a short breath in, glottis shut, then the burst. The tip is thrown back and the walls close on it */
      const ex = Larynx.burst || 0, z = s.pos.z; this.cg = 0; if (Larynx.cough > 0) { const p = this.cam.position, sm = this.sway ? 1 : .35, g = new THREE.Vector3(), q = p.clone(), b = new THREE.Vector3(0, 0, 1).applyQuaternion(this.cam.quaternion);
        q.addScaledVector(b, ex * 4.6 * sm - Larynx.inh * 1.3 * sm); if (Airway.d(q.x, q.y, q.z) > .8) p.copy(q);
        if (z < 238) { for (let i = 0; i < 6 && ex > .05; i++) { q.copy(p).addScaledVector(Airway.grad(p, g), .5 * ex); if (Airway.d(q.x, q.y, q.z) > Airway.d(p.x, p.y, p.z)) p.copy(q); } for (let i = 0; i < 9 * ex; i++) { if (Airway.d(p.x, p.y - .3, p.z) < 3) break; p.y -= .3; }
          const T = Math.min(1, Math.max(0, (z - 105) / 67)), cz = T * T * (3 - 2 * T), c = Airway.d(p.x, p.y, p.z); let h = 0; while (h < 16) { const d = Airway.d(p.x, p.y + h, p.z); if (d < .1) break; h += Math.max(.1, d * .8); }
          this.cg = ex * Math.min(1, Math.max(0, Math.min((h - 1.0) / (2.6 + 5.1 * cz), (c - .7) / (.9 + 1.25 * cz)))); }
        this.cam.rotateX(Math.sin(t * 47) * .13 * ex * sm + .09 * ex * sm); this.cam.rotateY(Math.sin(t * 39 + 1) * .11 * ex * sm); this.cam.rotateZ(Math.sin(t * 23) * .11 * ex * sm); this.flash = ex; } else this.flash = 0; }
    const ed = this.edac ? (this.sway ? 6.4 * Math.max(0, -Math.sin(t * 1.45)) ** .7 : 5) : 0; if (ed && !Oe.inn && s.pos.z > 152 && s.pos.z < 226) this.cam.position.y -= ed * .55; this.cam.updateMatrixWorld(); const u = this.mat.uniforms; u.eye.value.copy(this.cam.position); u.right.value.set(1, 0, 0).applyQuaternion(this.cam.quaternion); u.up.value.set(0, 1, 0).applyQuaternion(this.cam.quaternion); { const k = this.old ? .58 : .84; u.E.value = this.E * (this.old ? 1.5 : 1.78); u.K.value = this.E * k; } u.t.value = this.sway ? t : 0; u.bulge.value = this.sway ? .35 - .35 * Math.sin(t * 1.45) : 0; u.cgh.value = (this.cg || 0) * (1 - .45 * u.nar.value); u.nar.value += ((this.nar || 0) - u.nar.value) * Math.min(1, dt * 1.2); u.beat.value = this.sway ? Math.max(0, Math.sin(t * 7.3)) ** 3 * .9 : 0; u.edac.value = ed; u.op.value.set(Larynx.ol, Larynx.or, Larynx.fc); u.hitc.value.set(Larynx.bl, Larynx.bR, Larynx.vl, Larynx.vr); u.flow.value = this.sway ? .35 * Math.sin(t * 1.45) + 1.6 * (Larynx.burst || 0) : 0; Mucus.put(u, s.pos); if (window.Phlegm_on) Phlegm.draw(t, dt, this.cam.position, Larynx.burst || 0); if (window.Water_on) Water.draw(s, t, dt, this.cam); if (window.Tool_on) Tool.draw(s, t, dt, this.cam); { const near = Math.abs(s.pos.z - 256) < 34 && !Oe.inn; if (s.pos.z < 252) this.strand = 0; this.smat.uniforms.a.value += (this.strand - this.smat.uniforms.a.value) * Math.min(1, dt * 6); const A = this.smat.uniforms.a.value; for (const { d: [v, h, r, sag], o, n, m } of this.strs) { o.visible = near && A > .02; if (!o.visible) continue; const P = o.geometry.attributes.position.array, N = o.geometry.attributes.normal.array, L = Larynx.hw(v, Larynx.ol) + .5, R = Larynx.hw(v + h, Larynx.or) + .5, th = Math.max(r * Math.min(1.6, 3 / (L + R)), Math.abs(s.pos.z - 250.8) * .0065); for (let i = 0; i < n; i++) { const k = i / (n - 1), x = 71.7 + L - (L + R) * k, sg = Math.sin(Math.PI * k), y = 126 - 5.25 + v + h * k + sg * sag * .9, z = 250.8 - sg * sag * (1 - .5 * Larynx.open) + .12 * Math.sin(t * 5 + k * 4), rr = th * (1 + 2.6 * (2 * k - 1) ** 6 + .35 * Math.sin(k * 9 + v)); for (let j = 0; j < m; j++) { const q = j / m * 6.283, c = Math.cos(q), e = Math.sin(q), b = (i * m + j) * 3; P[b] = x; P[b + 1] = y + c * rr; P[b + 2] = z + e * rr; N[b] = 0; N[b + 1] = c; N[b + 2] = e; } } o.geometry.attributes.position.needsUpdate = o.geometry.attributes.normal.needsUpdate = true; } }
    const pu = this.post.uniforms; pu.film.value += ((this.film || 0) - pu.film.value) * Math.min(1, dt * 5); this.wash = Math.max(0, (this.wash || 0) - dt * .9); pu.mfilm.value += ((this.mfilm || 0) - pu.mfilm.value) * Math.min(1, dt * 4); pu.wash.value = Math.min(1, this.wash * 1.6); pu.sub.value = window.Water_on ? Water.sub : 0; pu.pk.value = window.Water_on ? Water.pink : 0; pu.old.value = this.old ? 1 : 0; { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(this.cam.quaternion), g = this.pf; let x = 0, y = 0; if (g && this.sway && dt > 0) { const l = g.clone().applyQuaternion(this.cam.quaternion.clone().invert()); if (l.z < -.5) { const k = .30 * Math.min(1, .033 / dt); x = l.x / -l.z * k; y = l.y / -l.z * k; const m = Math.hypot(x, y); if (m > .035) { x *= .035 / m; y *= .035 / m; } } } this.pf = f; pu.mv.value.set(x, y); } pu.t.value = t; this.post.uniforms.press.value += (Math.max(s.press || 0, .55 * (this.flash || 0)) - this.post.uniforms.press.value) * Math.min(1, dt * 11);
    this.r.setRenderTarget(this.rt); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); this.r.render(this.ps, this.pc);
  }
}
