// Direction artistique : textures peintes par le code, matériau « peinture », effets et portraits.
const ART = {}; {
const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, rep = true) => { const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

/* ----- textures ----- */
// coups de pinceau : gris moyen = neutre
const brush = tex(cvs(256, 256, (g, w) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 1500; i++) {
    const big = i < 260, x = r() * w, y = r() * w, l = (big ? 40 : 12) + r() * (big ? 60 : 26), a = -.6 + r() * .9 + (r() < .2 ? 1.5 : 0), v = r() < .5 ? 20 : 240;
    g.strokeStyle = `rgba(${v},${v},${v},${(big ? .05 : .1) + r() * .09})`; g.lineWidth = (big ? 14 : 2) + r() * (big ? 16 : 5); g.lineCap = 'round';
    for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { if (x + ox < -110 || x + ox > w + 110 || y + oy < -110 || y + oy > w + 110) continue; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l * .5 + 4, y + oy + Math.sin(a) * l * .5 - 4, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); }
  }
}));
// route pavée : chaque pierre a son ombre, sa face et son arête éclairée
const cobble = tex(cvs(512, 512, (g, w) => {
  g.fillStyle = '#221c16'; g.fillRect(0, 0, w, w); const R = 9, h = w / R;
  for (let j = 0; j < R; j++) { let x = -(j % 2) * 30 - r() * 12; const y0 = j * h; while (x < w + 20) { const bw = 46 + r() * 38, m = 3.5, v = 74 + r() * 46, e = Math.abs((x + bw / 2) / w - .5) * 2, k = e > .66 ? .7 : 1, y = y0 + r() * 3, hh = h - 2 - r() * 4, c = (q, o = 1) => `rgba(${v * q * k * 1.08 | 0},${v * q * k * .98 | 0},${v * q * k * .86 | 0},${o})`;
    const rr = (X, Y, W, H, q) => { g.beginPath(); g.moveTo(X + q, Y); g.arcTo(X + W, Y, X + W, Y + H, q); g.arcTo(X + W, Y + H, X, Y + H, q); g.arcTo(X, Y + H, X, Y, q); g.arcTo(X, Y, X + W, Y, q); g.closePath(); };
    g.fillStyle = c(.5); rr(x + m, y + m, bw - m, hh - m, 12); g.fill(); const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, c(1.5)); gr.addColorStop(.35, c(1.08)); gr.addColorStop(1, c(.74)); g.fillStyle = gr; rr(x + m, y + m, bw - m - 2, hh - m - 6, 11); g.fill();
    g.strokeStyle = c(2.1, .6); g.lineWidth = 2; g.beginPath(); g.moveTo(x + m + 10, y + m + 2); g.lineTo(x + bw - 14, y + m + 2); g.stroke(); for (let q = 0; q < 3; q++) { g.strokeStyle = c(r() < .5 ? .6 : 1.5, .3); g.lineWidth = 2 + r() * 3; const X = x + 12 + r() * (bw - 26), Y = y + 12 + r() * (hh - 24); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 8 + r() * 12, Y - 3 + r() * 6); g.stroke(); }
    x += bw; } }
}));
const glow = tex(cvs(128, 128, (g, w) => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, '#fff'); a.addColorStop(.18, 'rgba(255,255,255,.72)'); a.addColorStop(.5, 'rgba(255,255,255,.2)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, w, w); }), false);
const shock = tex(cvs(256, 256, (g, w) => { const a = g.createRadialGradient(128, 128, 60, 128, 128, 127); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(.72, 'rgba(255,255,255,.28)'); a.addColorStop(.88, '#fff'); a.addColorStop(.93, 'rgba(255,255,255,.5)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, w, w); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 46; i++) { const q = r() * 6.3; g.strokeStyle = `rgba(0,0,0,${r() * .5})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(128 + Math.cos(q) * 70, 128 + Math.sin(q) * 70); g.lineTo(128 + Math.cos(q + .06) * 128, 128 + Math.sin(q + .06) * 128); g.stroke(); } }), false);
const slash = tex(cvs(256, 256, (g, w) => { for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${.02 + i / 40 * .09})`; g.lineWidth = 34 - i * .8; g.beginPath(); g.arc(128, 128, 84 + i * .42, Math.PI * (1.02 + i * .004), Math.PI * (1.98 - i * .007)); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 104, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }), false);
const rune = tex(cvs(256, 256, (g, w) => { g.strokeStyle = g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 12; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 78, 0, 7); g.stroke(); g.lineWidth = 5; for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(0, -101); g.lineTo(0, -85); if (i % 3 === 0) { g.moveTo(0, -101); g.lineTo(7, -93); } if (i % 3 === 1) { g.moveTo(-6, -98); g.lineTo(6, -88); } if (i % 3 === 2) { g.moveTo(-6, -85); g.lineTo(0, -93); g.lineTo(6, -85); } g.stroke(); g.restore(); } g.lineWidth = 6; g.beginPath(); g.moveTo(128, 98); g.lineTo(128, 158); g.moveTo(98, 128); g.lineTo(158, 128); g.stroke(); }), false);
const halo = tex(cvs(256, 256, g => { g.strokeStyle = '#fff'; for (let i = 0; i < 12; i++) { g.globalAlpha = .09; g.lineWidth = 30 - i * 2.4; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 3; g.setLineDash([26, 8]); g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); }), false);
const beam = tex(cvs(64, 64, g => { const a = g.createLinearGradient(0, 0, 64, 0); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(.12, '#fff'); a.addColorStop(.3, 'rgba(255,255,255,.4)'); a.addColorStop(.7, 'rgba(255,255,255,.4)'); a.addColorStop(.88, '#fff'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); }));
const chev = tex(cvs(64, 64, g => { g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); g.moveTo(8, 18); g.lineTo(32, 44); g.lineTo(56, 18); g.stroke(); }));

/* ----- matériau peint ----- */
const U = ART.U = { t: { value: 0 }, b: { value: brush }, rA: { value: new THREE.Color('#5cf0a8') }, rF: { value: new THREE.Color('#ff5a30') }, fr: { value: new THREE.Vector4(0, 0, 0, 0) }, fg: { value: null }, fo: { value: 0 } };
const FN = 64; ART.isle = { d: new Uint8Array(128 * 128 * 4) }; { const x = new THREE.DataTexture(ART.isle.d, 128, 128, THREE.RGBAFormat); x.magFilter = x.minFilter = THREE.LinearFilter; ART.isle.t = x; } U.ws = { value: 1 }; ART.fog = { n: FN, d: new Uint8Array(FN * FN * 4) }; { const x = new THREE.DataTexture(ART.fog.d, FN, FN, THREE.RGBAFormat); x.magFilter = x.minFilter = THREE.LinearFilter; ART.fog.t = U.fg.value = x; }
const FOGF = `uniform sampler2D uFg; uniform float uFo, uWs;\nvec3 veil(vec3 c, vec3 w, sampler2D b, float t){ if(uFo<.5) return c; vec4 f=texture2D(uFg,w.xz/(128.*uWs)+.5); float n=texture2D(b,w.xz*.021+vec2(t*.006,t*.003)).r+texture2D(b,w.zx*.05-vec2(t*.004,0.)).r-1.; float e=smoothstep(.22,.72,f.r+n*.35); vec3 g=vec3(dot(c,vec3(.3,.59,.11)))*vec3(.50,.57,.66); vec3 k=vec3(.030,.044,.062)*(1.+n*2.2); return mix(k,mix(g,c,smoothstep(.1,.9,f.g)),e); }`;
const LIMB = `
attribute vec3 fx; attribute vec4 limb; varying vec3 vFx, vWN, vW;
#ifdef TEX
attribute float yaw; varying mat3 vM; varying vec2 vT;
#else
varying vec3 vO, vLN;
#endif
mat3 lM=mat3(1.);
 varying float vTeam; uniform float uT;
#ifdef ANIM
attribute vec4 anim;
#endif
void bend(inout vec3 p, inout vec3 n, vec3 w){ float ty=limb.x; if(ty<.5) return; float a=0.,b=0.,c=0.;
#ifdef ANIM
  float s=sin(anim.x), k=anim.z, mv=anim.y;
  if(ty<1.5) a=s*.95*mv; else if(ty<2.5) a=-s*.95*mv;
  else if(ty<3.5) a=-s*.5*mv-.12; else if(ty<4.5){ a=s*.45*mv; if(k>0.) a= k>.55? mix(.75,-2.5,(k-.55)/.45) : mix(a,.75,k/.55); }
  else if(ty<5.5) a=.12+mv*.55+sin(uT*7.+anim.x+p.x*2.)*.12;
  else if(ty<6.5) b=-.1-sin(uT*11.+anim.w*9.)*.75; else if(ty<7.5) b=.1+sin(uT*11.+anim.w*9.)*.75;
  else if(ty<8.5){ a=sin(uT*2.3+limb.y*5.+anim.w*9.)*.07; c=sin(uT*1.1+limb.y*7.+anim.w*20.)*.16; if(k>0.) a+=k>.5?-.6*(k-.5)*2.:.5*k*2.; }
  else if(ty<9.5) c=sin(uT*5.+anim.w*9.)*.35;
#endif
  if(ty>10.5&&ty<11.5) c=sin(uT*3.2+w.x*1.7+w.z+limb.y)*.38; else if(ty>11.5&&ty<12.5) b=uT*.7;
  else if(ty>12.5){ float q=sin(uT*1.3+w.x*.35+w.z*.2)*.028*p.y; p.x+=q*p.y; p.z+=q*.6; return; }
  vec3 o=limb.yzw; p-=o; float S,C;
  if(a!=0.){S=sin(a);C=cos(a);lM=mat3(1.,0.,0.,0.,C,S,0.,-S,C);}
  if(b!=0.){S=sin(b);C=cos(b);lM=mat3(C,S,0.,-S,C,0.,0.,0.,1.)*lM;}
  if(c!=0.){S=sin(c);C=cos(c);lM=mat3(C,0.,-S,0.,1.,0.,S,0.,C)*lM;}
  p=lM*p+o; n=lM*n; }
`;
ART.paint = (o = {}) => {
  const { anim, ground, road, tex: at, bk, ...rest } = o, m = new THREE.MeshPhongMaterial({ vertexColors: !road && !at, shininess: 26, specular: '#ffe3b8', ...rest }); m.defines = {}; if (anim) m.defines.ANIM = 1; if (ground) m.defines.GROUND = 1; if (road) m.defines.ROAD = 1; if (at) m.defines.TEX = 1; if (bk) m.defines.BK = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: U.t, uB: U.b, uRA: U.rA, uRF: U.rF, uFr: U.fr, uFg: U.fg, uFo: U.fo, uWs: U.ws }); if (at) Object.assign(s.uniforms, { uA: { value: FORGE.tex[at + 'c'] }, uN: { value: FORGE.tex[at + 'n'] } }); if (road) s.uniforms.uG = { value: FORGE.tex.road }; if (ground) Object.assign(s.uniforms, { uG: { value: FORGE.tex.grass }, uS: { value: FORGE.tex.snow }, uD: { value: FORGE.tex.dirt } });
    s.vertexShader = LIMB + s.vertexShader.replace('#include <beginnormal_vertex>', `vec3 lp=vec3(position); vec3 objectNormal=vec3(normal); vec3 iw=vec3(modelMatrix[3]);
#ifdef USE_INSTANCING
 iw=vec3(instanceMatrix[3]);
#endif
 bend(lp,objectNormal,iw); vFx=fx; vTeam=-1.;
#ifndef TEX
 vO=position; vLN=normal;
#endif
#ifdef ANIM
 vTeam=step(.5,anim.w);
#ifndef TEX
 vO+=fract(anim.w*7.3)*vec3(5.1,3.7,4.3);
#endif
 lp.y*=1.+sin(uT*3.+anim.w*30.)*.018;
#endif
 vWN=objectNormal;
#ifdef USE_INSTANCING
 vWN=mat3(instanceMatrix)*vWN;
#endif
 vWN=normalize(mat3(modelMatrix)*vWN);
#ifdef TEX
 vT=uv; { float C=cos(yaw),S=sin(yaw); vM=lM*mat3(C,0.,-S,0.,1.,0.,S,0.,C); }
#ifdef USE_INSTANCING
 vM=mat3(instanceMatrix)*vM;
#endif
 vM=mat3(modelMatrix)*vM;
#endif`).replace('#include <begin_vertex>', `vec3 transformed=lp; vec4 q4=vec4(lp,1.);
#ifdef USE_INSTANCING
 q4=instanceMatrix*q4;
#endif
 vW=(modelMatrix*q4).xyz;`);
    s.fragmentShader = `varying vec3 vFx, vWN, vW;
#ifdef TEX
varying mat3 vM; varying vec2 vT; uniform sampler2D uA, uN;
#else
varying vec3 vO, vLN;
#endif
#if defined(GROUND) || defined(ROAD)
uniform sampler2D uG, uS, uD;
#endif
vec3 wn; vec3 alb; float glw; varying float vTeam; uniform sampler2D uB; uniform vec4 uFr; ${FOGF} uniform float uT; uniform vec3 uRA, uRF;\n` + s.fragmentShader
      .replace('#include <specularmap_fragment>', `float specularStrength=.04+vFx.x*.95; wn=normalize(vWN); glw=vFx.y;
#ifdef TEX
 alb=texture2D(uA,vT).rgb; glw=smoothstep(.88,.95,max(alb.r,max(alb.g,alb.b))); wn=normalize(vM*(texture2D(uN,vT).xyz*2.-1.));
#ifdef USE_INSTANCING_COLOR
 alb*=vColor;
#endif
 diffuseColor.rgb=mix(vec3(dot(alb,vec3(.3,.59,.11))),alb,.88)*1.12; specularStrength=.05+vFx.x*1.1;
#else
#ifdef BK
 alb=vColor; diffuseColor.rgb=mix(vec3(dot(alb,vec3(.3,.59,.11))),alb,.88)*1.12;
#else
#ifdef GROUND
 float b1=texture2D(uB,vW.xz*.045).r, b2=texture2D(uB,vW.zx*.19).r; float br=(b1-.5)*.9; vec3 wt=vColor; vec2 g1=vW.xz*.105, g2=vW.zx*.037; vec3 tg=mix(texture2D(uG,g1).rgb,texture2D(uG,g2).rgb,.35)*vec3(1.16,1.06,1.02), ts=texture2D(uS,g2*1.6).rgb*.84, td=texture2D(uD,g1*.9).rgb*1.25; float ro=smoothstep(.35,.65,wt.y+(b2-.5)*.5); diffuseColor.rgb=mix(mix(tg,ts,smoothstep(.3,.7,wt.x+(b2-.5)*.6)),td,ro)*wt.z;
 float cl=texture2D(uB,vW.xz*.006+uT*.004).r; diffuseColor.rgb*=1.+br; diffuseColor.rgb*=mix(.62,1.12,smoothstep(.36,.62,cl)); diffuseColor.rgb*=mix(.55,1.06,smoothstep(.55,.97,vWN.y)); specularStrength=max(0.,br)*.25;
#else
#ifdef ROAD
 float br=(texture2D(uB,vW.xz*.05).r-.5)*1.1; diffuseColor.rgb=texture2D(uG,vW.xz*.142).rgb*(1.+br)*vec3(1.22,1.12,1.04); float ed=min(vUv.x,1.-vUv.x); diffuseColor.a=smoothstep(.0,.11,ed+(texture2D(uB,vW.xz*.16).r-.5)*.2); specularStrength=.05+max(0.,diffuseColor.r-.6)*.35;
#else
  vec3 an=abs(normalize(vLN)); vec2 bu=an.y>.65?vO.xz:(an.x>an.z?vO.zy:vO.xy); float br=(texture2D(uB,bu*.31).r-.5)*.8+(texture2D(uB,bu*.09+.3).r-.5)*.6;
 diffuseColor.rgb*=1.+br*mix(1.,.45,vFx.y); diffuseColor.rgb*=mix(.42,1.08,vWN.y*.5+.5);
#ifdef ANIM
 diffuseColor.rgb*=mix(.5,1.08,smoothstep(.0,1.25,vFx.z));
#else
 diffuseColor.rgb*=mix(.6,1.04,smoothstep(.0,1.7,vFx.z));
#endif
#endif
#endif
#endif
#endif`).replace('#include <normal_fragment_maps>', `#ifdef TEX
 normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
#endif`)
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
 vec3 vd=normalize(cameraPosition-vW); float fr=pow(1.-max(0.,dot(vd,wn)),2.6);
#if !defined(GROUND) && !defined(ROAD)
 vec3 rc=vTeam<-.5?vec3(.30,.50,.68):(vTeam>.5?uRF*.85:uRA*.42+.14); outgoingLight+=rc*fr*(.3+.75*max(0.,wn.y*.6+.4))*(vTeam<-.5?.5:1.05);
#if defined(TEX) || defined(BK)
 { vec3 rf=reflect(-vd,wn); float hz=smoothstep(-.25,.12,rf.y)*smoothstep(.75,.1,rf.y); vec3 sk=vec3(.05,.07,.09)+vec3(1.,.66,.36)*hz*smoothstep(.6,-.8,rf.x)*1.1+vec3(.30,.48,.62)*smoothstep(.2,1.,rf.y)*.75; outgoingLight+=alb*sk*vFx.x*1.15; }
 outgoingLight=mix(outgoingLight,alb*1.25+.06,glw*(.88+.12*sin(uT*7.+vFx.z*3.)));
#else
 outgoingLight=mix(outgoingLight,vColor*1.35+.08,vFx.y*(.86+.14*sin(uT*7.+vFx.z*3.)));
#endif
#endif
#if defined(GROUND) || defined(ROAD)
 float fd=length(vW.xz-uFr.xy)+(texture2D(uB,vW.xz*.07).r-.5)*9., fm=uFr.w*smoothstep(uFr.z,uFr.z-5.,fd); float cr=smoothstep(.56,.64,texture2D(uB,vW.zx*.11).r); outgoingLight=mix(outgoingLight,mix(vec3(.42,.66,.80),vec3(.80,.96,1.),cr),fm*.8)+vec3(.5,.9,1.)*uFr.w*smoothstep(3.,0.,abs(fd-uFr.z))*.7;
#endif
 float lu=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(vec3(lu),outgoingLight,1.02); float pk=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(pk>.62) outgoingLight*=(.62+(pk-.62)/(1.+(pk-.62)*1.9))/pk; vec3 q=clamp(outgoingLight,0.,1.); outgoingLight=mix(outgoingLight,q*q*(3.-2.*q),.45);
 gl_FragColor=vec4(veil(outgoingLight,vW,uB,uT),diffuseColor.a);`);
  };
  return m;
};
ART.road = () => ART.paint({ road: 1, map: FORGE.tex.road, transparent: true, depthWrite: false, side: THREE.DoubleSide });
ART.add = (color, map, o = 1) => { const m = new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uFg: U.fg, uFo: U.fo, uWs: U.ws }); s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
 vec4 q4=vec4(transformed,1.);
#ifdef USE_INSTANCING
 q4=instanceMatrix*q4;
#endif
 vW=(modelMatrix*q4).xyz;`); s.fragmentShader = 'varying vec3 vW; uniform sampler2D uFg; uniform float uFo, uWs;\n' + s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'float ff=uFo<.5?1.:smoothstep(.15,.8,texture2D(uFg,vW.xz/(128.*uWs)+.5).r); gl_FragColor=vec4(outgoingLight,diffuseColor.a*ff);'); }; return m; };
Object.assign(ART, { T: { brush, cobble, glow, shock, slash, rune, halo, beam, chev } });
ART.plane = () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

/* ----- mer ----- */
ART.sea = () => new THREE.ShaderMaterial({ uniforms: { uT: U.t, uB: U.b, uFg: U.fg, uFo: U.fo, uWs: U.ws, uI: { value: ART.isle.t } }, vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', fragmentShader: `varying vec3 w; uniform float uT; uniform sampler2D uB, uI; ${FOGF}
float wob(vec2 p){ return sin(p.x*.31+p.y*.17)*.5+sin(p.x*.13-p.y*.29+2.)*.5+sin(p.x*.71+1.)*sin(p.y*.63)*.3; }
void main(){ vec2 p=w.xz; float e=texture2D(uI,p/(160.*uWs)+.5).r*3.2-2.; e=mix(e,-2.,smoothstep(76.,80.,max(abs(p.x),abs(p.y))/uWs)); float a=texture2D(uB,p*.03+vec2(uT*.008,uT*.005)).r, b=texture2D(uB,p.yx*.071-vec2(uT*.011,-uT*.006)).r; float n=a+b-1.;
 vec3 c=mix(vec3(.018,.075,.105),vec3(.05,.27,.30),smoothstep(-2.2,.1,e)); c*=1.+n*1.7; float gl=smoothstep(.17,.34,n); c+=vec3(1.,.62,.32)*gl*.34*smoothstep(40.,-70.,p.x);
 float f=e+n*.25+sin(uT*.8+wob(p)*2.)*.05; c=mix(c,vec3(.55,.74,.76),(smoothstep(-.32,-.2,f)-smoothstep(-.16,-.06,f))*.6*smoothstep(-.12,.12,n+.05)); float d=length(cameraPosition-w); c=mix(c,vec3(.035,.10,.13),smoothstep(80.,230.,d)); gl_FragColor=vec4(veil(c,w,uB,uT),1.); }` });

/* ----- fleuve de feu ----- */
ART.fire = col => { const m = new THREE.ShaderMaterial({ uniforms: { uT: U.t, uB: U.b, o: { value: 1 }, c: { value: new THREE.Color(col) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float uT,o; uniform sampler2D uB; uniform vec3 c;
void main(){ float n=texture2D(uB,vec2(u.x*.6,u.y*.45-uT*.35)).r+texture2D(uB,vec2(u.x*.9+.3,u.y*.8+uT*.22)).r-1.; float e=1.-abs(u.x-.5)*2.; float h=e*1.25+n*1.5-.22-(1.-o)*.9; float a=smoothstep(0.,.22,h); vec3 k=mix(vec3(.01,.05,.035),c,smoothstep(.15,.6,h)); k=mix(k,vec3(.92,1.,.95),smoothstep(.72,1.25,h)); gl_FragColor=vec4(k*a*1.15,a*mix(.85,.25,smoothstep(.4,1.,h))); }` }); return m; };

/* ----- particules douces ----- */
ART.points = n => {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 4), S = new Float32Array(n); const at = (k, a, s) => { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }; const A = [at('position', P, 3), at('pc', C, 4), at('ps', S, 1)];
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { h: { value: 800 }, uB: U.b }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 pc; attribute float ps; varying vec4 c; varying float sd; uniform float h; void main(){ c=pc; sd=floor(pc.a*.5); c.a=pc.a-sd*2.; vec4 q=modelViewMatrix*vec4(position,1.); gl_PointSize=min(220.,ps*h/-q.z); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec4 c; varying float sd; uniform sampler2D uB; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float a=1.-d; if(c.a>.004){ float n=texture2D(uB,gl_PointCoord*.4+sd*.137).r; float k=smoothstep(.12,.62,a+(n-.5)*1.1); float l=.65+.75*smoothstep(.9,.1,gl_PointCoord.y+gl_PointCoord.x*.3+(n-.5)*.6); gl_FragColor=vec4(c.rgb*k*l,c.a*k); } else { float k=a*a+smoothstep(.62,1.,a)*1.2; gl_FragColor=vec4(c.rgb*k,0.); } }' }));
  m.frustumCulled = false; m.renderOrder = 5; let i = 0; m.begin = () => { i = 0; }; m.put = (x, y, z, s, r, g2, b, a = 0) => { if (i >= n) return; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; C[i * 4] = r; C[i * 4 + 1] = g2; C[i * 4 + 2] = b; C[i * 4 + 3] = a; S[i++] = s; }; m.end = () => { g.setDrawRange(0, i); for (const a of A) a.needsUpdate = true; }; return m;
};

/* ----- portraits peints (SVG) ----- */
const lg = (id, a, x1 = 0, y1 = 0, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${a.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (id, a, cx = .5, cy = .5, q = .6) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${q}">${a.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const FX = '<filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="b8" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter><filter id="pt" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".035 .075" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.200"/></filter>';
const strands = (list, w = 1.6) => list.map(([d, c, o = 1, k = w]) => `<path d="${d}" stroke="${c}" stroke-width="${k}" fill="none" stroke-linecap="round" opacity="${o}"/>`).join('');
const hades = () => {
  const beard = []; for (let i = 0; i < 26; i++) { const x = 108 + i * 3.4, m = 150, e = 150 + (x - 150) * .5; beard.push([`M${x} ${196 + Math.abs(x - 150) * -.35} Q${x + (x < 150 ? -5 : 5)} 236 ${e} ${288 - Math.abs(x - 150) * .5}`, i % 3 === 0 ? '#57786b' : i % 3 === 1 ? '#0b1513' : '#2c453d', i % 3 === 0 ? .55 : .9, i % 3 === 1 ? 3 : 1.3]); }
  const fl = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q-17-13-10-30-6-22-3-25-5-41 5-54 4-40 12-32 19-16 0 0Z" fill="#2ee59a" filter="url(#b8)" opacity=".9"/><path d="M0 0Q-15-12-9-28-6-20-2-24-4-38 5-50 4-37 11-30 17-14 0 0Z" fill="url(#fl)"/><path d="M0-3Q-7-11-2-19 1-14 4-22 9-11 0-3Z" fill="#f1fff8"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380"><defs>${FX}${rg('bg', [[0, '#2f8f6d'], [.45, '#12392f'], [1, '#040c0b']], .5, .34, .72)}${lg('sk', [[0, '#e9d8b4'], [.32, '#a9b79f'], [.62, '#53706a'], [1, '#1b302f']])}${lg('gd', [[0, '#fff0b4'], [.3, '#dc9f3f'], [.6, '#7a4517'], [1, '#2f1808']])}${lg('rb', [[0, '#4a6a5c'], [.35, '#172a26'], [1, '#050c0b']])}${lg('fl', [[0, '#c9ffe6'], [.5, '#3fecA4'], [1, '#0c7a55']], 0, 0, 0, 1)}${lg('ar', [[0, '#b9c4b4'], [.25, '#4d5f59'], [.7, '#16211f'], [1, '#060b0a']], 0, 0, 1, 1)}${lg('hr', [[0, '#3f5a50'], [.3, '#121d1a'], [1, '#040807']])}</defs>
<rect width="300" height="380" fill="url(#bg)"/><g filter="url(#b8)" opacity=".5"><path d="M20 380Q-10 250 50 170 40 260 90 300ZM280 380Q320 240 246 150 262 260 214 300Z" fill="#33d596"/></g>
<g filter="url(#pt)"><path d="M0 380V318Q30 262 92 252L150 290 208 252Q270 262 300 318V380Z" fill="url(#rb)"/><path d="M96 240L150 306 204 240 214 268 152 346 86 268Z" fill="#0a1412"/>
<path d="M6 322Q14 262 74 250 116 250 112 300 104 340 58 350 16 350 6 322Z" fill="url(#ar)"/><path d="M294 322Q286 262 226 250 184 250 188 300 196 340 242 350 284 350 294 322Z" fill="#0c1513"/><path d="M12 312Q24 266 76 256" stroke="#f0dcae" stroke-width="4" fill="none" opacity=".85"/><path d="M288 312Q276 266 226 256" stroke="#36d998" stroke-width="3.500" fill="none" opacity=".8"/><path d="M22 338Q60 318 108 316M30 290Q64 274 106 284" stroke="url(#gd)" stroke-width="7" fill="none"/><path d="M40 262L30 222 58 250ZM66 252L62 206 88 248ZM260 262L272 222 242 250ZM234 252L240 206 212 248Z" fill="url(#ar)"/><circle cx="60" cy="302" r="13" fill="url(#gd)"/><circle cx="60" cy="302" r="6.500" fill="#46efa8"/>
<path d="M92 124Q74 210 100 262L126 270 118 130ZM208 124Q226 210 200 262L174 270 182 130Z" fill="url(#hr)"/>
<path d="M104 112Q102 86 150 84 198 86 196 112L198 160Q194 196 172 214 150 226 128 214 106 196 102 160Z" fill="url(#sk)"/><path d="M150 84Q198 86 196 112L198 160Q194 196 172 214 160 220 150 221L156 180 150 150Z" fill="#0f2422" opacity=".34"/>
<path d="M104 128Q124 118 146 134L144 146Q124 146 106 142Z" fill="#23332f" opacity=".85"/><path d="M196 128Q176 118 154 134L156 146Q176 146 194 142Z" fill="#0b1614"/><path d="M106 124L144 135 142 126Q122 112 104 116Z" fill="#101a17"/><path d="M194 124L156 135 158 126Q178 112 196 116Z" fill="#070d0c"/>
<path d="M144 134Q140 164 132 174 136 184 150 184 162 184 167 174 160 162 156 134 150 128 144 134Z" fill="#8fa291"/><path d="M150 130Q156 160 152 184 162 184 167 174 160 162 156 134Z" fill="#26403b"/><path d="M146 136Q143 160 138 172" stroke="#fbeccb" stroke-width="3.500" fill="none"/><path d="M106 158Q118 176 122 194M194 158Q184 176 180 194" stroke="#1d302c" stroke-width="5" fill="none" opacity=".6"/><path d="M108 150Q114 164 124 168" stroke="#f3e2bd" stroke-width="4" fill="none" opacity=".6"/>
<path d="M102 162Q112 192 126 188 138 180 150 184 162 180 174 188 188 192 198 162 206 210 188 246 170 286 150 312 130 286 112 246 94 210 102 162Z" fill="url(#hr)"/>${strands(beard)}<path d="M132 200Q150 192 168 200 158 211 150 210 142 211 132 200Z" fill="#6e4640"/><path d="M134 200Q150 198 166 200" stroke="#210f0e" stroke-width="2.500" fill="none"/><path d="M122 190Q138 181 149 189M178 190Q162 181 151 189" stroke="#4f6c60" stroke-width="3" fill="none"/><path d="M142 296H158V308H142Z" fill="url(#gd)"/></g>
<path d="M112 137L140 142Q128 150 112 137ZM188 137L160 142Q172 150 188 137Z" fill="#2ff0a0" filter="url(#b8)"/><path d="M114 137L139 142Q128 148 114 137ZM186 137L161 142Q172 148 186 137Z" fill="#8dffcf"/><path d="M122 139L133 141M178 139L167 141" stroke="#fff" stroke-width="2"/>
<g filter="url(#pt)"><path d="M94 122L82 62 112 88 122 38 140 80 150 22 160 80 178 38 188 88 218 62 206 122Q150 100 94 122Z" fill="url(#gd)"/><path d="M96 118Q150 96 204 118L205 104Q150 82 94 104Z" fill="#c98a33"/><path d="M96 105Q124 92 150 92" stroke="#fff3c2" stroke-width="3" fill="none"/><path d="M84 66L96 112M123 44L118 92M150 28V84" stroke="#fff3c2" stroke-width="2.500" opacity=".8"/><path d="M150 90L160 104 150 118 140 104Z" fill="#0b5a40"/><path d="M150 92L157 104H143Z" fill="#7dffcb"/><circle cx="118" cy="107" r="5" fill="#46efa8"/><circle cx="182" cy="107" r="5" fill="#1c9d6d"/></g>
${fl(150, 26, .8)}${fl(82, 64, .56)}${fl(218, 64, .56)}<g fill="#7dffc4">${[[40, 120, 2], [58, 70, 1.5], [250, 100, 2.2], [268, 190, 1.6], [30, 210, 1.8], [236, 40, 1.4], [276, 60, 2]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('')}</g></svg>`;
};
const hel = () => {
  const L = [], D = []; for (let i = 0; i < 15; i++) { L.push([`M${146 - i * 2.4} ${70 + i * 1.6} Q${96 - i * 3.2} ${100 + i * 4} ${92 - i * 2.6 + (i % 2) * 6} ${230 + i * 6}`, ['#ffd08a', '#8c3413', '#e0702c'][i % 3], .85, i % 3 === 1 ? 4 : 2.2]); D.push([`M${154 + i * 2.4} ${70 + i * 1.6} Q${204 + i * 3.2} ${100 + i * 4} ${208 + i * 2.6 - (i % 2) * 6} ${230 + i * 6}`, ['#7fb6cc', '#05090d', '#24404f'][i % 3], .8, i % 3 === 1 ? 4 : 1.8]); }
  const fur = []; for (let i = 0; i < 30; i++) { const a = i / 29, x = 14 + a * 272, y = 306 - Math.sin(a * 3.14) * 36, h = 26 + (i * 7 % 13); fur.push(`<path d="M${x - 14} ${y + 26}Q${x - 6} ${y - h} ${x + 1} ${y - h * .72} ${x + 10} ${y - 6} ${x + 14} ${y + 28}Z" fill="${x < 150 ? ['#f5e9d6', '#cdb99e', '#8f7b66'][i % 3] : ['#8fb0bf', '#4c6a79', '#233743'][i % 3]}"/>`); }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380"><defs>${FX}${rg('bg', [[0, '#6fb4cb'], [.45, '#22485a'], [1, '#060d13']], .52, .34, .72)}${lg('sl', [[0, '#fff0d8'], [.45, '#eeb88e'], [1, '#a8603f']])}${lg('sr', [[0, '#5f8d9e'], [.5, '#2f5262'], [1, '#7fc4da']])}${lg('hl', [[0, '#ffc57a'], [.45, '#c5521d'], [1, '#5c1d0a']])}${lg('hr', [[0, '#0a1218'], [.6, '#152733'], [1, '#5c93a9']])}${lg('mt', [[0, '#ffffff'], [.35, '#a9c0ca'], [.65, '#4a6472'], [1, '#c5ecf8']])}${lg('cl', [[0, '#6b5a55'], [.45, '#231f26'], [1, '#101c25']])}${lg('bn', [[0, '#eef1e2'], [1, '#93a9a8']], 0, 0, 0, 1)}${lg('ic', [[0, '#ffffff'], [.5, '#8fe6ff'], [1, '#22789a']], 0, 0, 0, 1)}</defs>
<rect width="300" height="380" fill="url(#bg)"/><g filter="url(#b8)" opacity=".55"><path d="M0 60Q90 110 150 40 210-10 300 50V0H0Z" fill="#aef0ff"/><path d="M250 380Q320 240 238 140 268 260 210 320Z" fill="#7fe0ff"/></g>
<g filter="url(#pt)"><path d="M0 380V330Q60 270 150 274 240 270 300 330V380Z" fill="url(#cl)"/><path d="M96 92Q58 170 66 300L122 306V110Z" fill="url(#hl)"/><path d="M204 92Q242 170 234 300L178 306V110Z" fill="url(#hr)"/>
<path d="M126 210H174L180 276Q150 300 120 276Z" fill="#b87855"/><path d="M150 210H174L180 276Q165 288 150 289Z" fill="#27424f"/><path d="M126 224Q150 244 174 224V214H126Z" fill="#3b1b14" opacity=".6"/>
<path d="M150 80Q108 82 104 126 102 164 114 190 130 222 150 230Z" fill="url(#sl)"/><path d="M150 80Q192 82 196 126 198 164 186 190 170 222 150 230Z" fill="url(#sr)"/>
<path d="M108 152Q114 184 134 210 118 200 110 178Z" fill="#8c4a30" opacity=".5"/><path d="M112 166Q122 176 132 172" stroke="#ff9d78" stroke-width="7" fill="none" opacity=".45" filter="url(#b3)"/>
<path d="M112 138Q124 126 143 140 128 150 112 138Z" fill="#fff8ec"/><circle cx="129" cy="139" r="6.500" fill="#2f8f5f"/><circle cx="129" cy="139" r="3" fill="#07120d"/><circle cx="127" cy="136.500" r="1.800" fill="#fff"/><path d="M109 138Q124 121 145 140" stroke="#3a1409" stroke-width="3.500" fill="none"/><path d="M108 126Q124 112 144 124" stroke="#8a3512" stroke-width="5" fill="none"/>
<path d="M156 136Q168 120 190 132 194 150 180 158 162 158 156 136Z" fill="#04090d"/><path d="M157 134Q170 118 191 131" stroke="#a9d3df" stroke-width="3.500" fill="none"/>
<path d="M190 140Q200 168 186 190L170 214 178 180 184 160Z" fill="url(#bn)"/><path d="M186 162Q184 184 174 202" stroke="#17303c" stroke-width="3" fill="none"/>
<path d="M150 134L143 172 138 180 150 185Z" fill="#fff0d6"/><path d="M150 134L156 160 162 180 150 184Z" fill="#0a161d"/><path d="M139 180Q144 185 150 184" stroke="#8c4a30" stroke-width="2.500" fill="none"/>
<path d="M130 200Q140 193 150 197V210Q138 210 130 200Z" fill="#c23b35"/><path d="M130 200Q141 201 150 203" stroke="#57100f" stroke-width="2" fill="none"/><path d="M135 198Q142 195 148 198" stroke="#ff9f92" stroke-width="2" fill="none"/>
<path d="M150 194Q168 192 184 190L178 210Q164 214 150 214Z" fill="#071016"/>${[153, 160, 167, 174].map((x, i) => `<path d="M${x} ${194 - i * .6}H${x + 5.600}L${x + 5} ${202 - i * .4}H${x + .6}ZM${x + .5} ${204 - i * .4}H${x + 5}L${x + 4.600} ${211 - i * .8}H${x + 1}Z" fill="url(#bn)"/>`).join('')}
<path d="M150 70Q112 74 100 132 92 96 116 68 134 52 150 54Z" fill="url(#hl)"/><path d="M150 70Q188 74 200 132 208 96 184 68 166 52 150 54Z" fill="url(#hr)"/>${strands(L)}${strands(D)}
${fur.join('')}</g>
<circle cx="174" cy="141" r="9" fill="#58dcff" filter="url(#b8)"/><circle cx="174" cy="141" r="4.500" fill="#dffaff"/>
<g filter="url(#pt)"><path d="M96 112Q150 76 204 112L200 98Q150 62 100 98Z" fill="url(#mt)"/><path d="M104 98L92 46 120 80 130 34 143 70 150 12 157 70 170 34 180 80 208 46 196 98Q150 66 104 98Z" fill="url(#mt)"/><path d="M95 52L108 92M131 40L127 76M149 22L145 68" stroke="#fff" stroke-width="2.500"/></g><path d="M150 66L164 88 150 110 136 88Z" fill="#4fd8ff" filter="url(#b8)"/><path d="M150 68L162 88 150 108 138 88Z" fill="url(#ic)"/><path d="M150 68L156 88 150 108 138 88Z" fill="#fff" opacity=".45"/>
<g fill="#e6fbff">${[[34, 90, 2.4], [60, 40, 1.8], [250, 80, 2.6], [272, 150, 1.8], [24, 180, 2], [240, 28, 1.6], [280, 230, 2.4], [40, 250, 1.6]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('')}</g></svg>`;
};
const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s); const src = { hades: uri(hades()), hel: uri(hel()) }; ART.portrait = src;
ART.img = (g, crop) => { const i = new Image(); i.alt = ''; i.src = src[g]; i.className = crop ? 'fc' : 'pt'; return i; };
}
