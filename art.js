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
const chev = tex(cvs(64, 64, g => { g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); g.moveTo(8, 46); g.lineTo(32, 20); g.lineTo(56, 46); g.stroke(); }));

/* ----- matériau peint ----- */
const U = ART.U = { t: { value: 0 }, b: { value: brush }, rA: { value: new THREE.Color('#5cf0a8') }, rF: { value: new THREE.Color('#ff5a30') }, fr: { value: new THREE.Vector4(0, 0, 0, 0) }, fg: { value: null }, fo: { value: 0 }, zo: { value: 0 }, te: { value: null }, tk: { value: 0 }, tw: { value: 1 } };
const FN = 128; ART.isle = { d: new Uint8Array(256 * 256 * 4) }; { const x = new THREE.DataTexture(ART.isle.d, 256, 256, THREE.RGBAFormat); x.magFilter = x.minFilter = THREE.LinearFilter; ART.isle.t = x; } U.ws = { value: 1 }; ART.fog = { n: FN, d: new Uint8Array(FN * FN * 4) }; { const x = new THREE.DataTexture(ART.fog.d, FN, FN, THREE.RGBAFormat); x.magFilter = x.minFilter = THREE.LinearFilter; ART.fog.t = U.fg.value = x; }
const FOGF = `uniform sampler2D uFg; uniform float uFo, uWs, uZo;\nvec3 veil(vec3 c, vec3 w, sampler2D b, float t){ if(uFo<.5) return c; vec4 f=texture2D(uFg,w.xz/(128.*uWs)+.5); float n=texture2D(b,w.xz*.021+vec2(t*.006,t*.003)).r+texture2D(b,w.zx*.05-vec2(t*.004,0.)).r-1.; float e=smoothstep(.22,.72,f.r+n*.35); vec3 g=vec3(dot(c,vec3(.3,.59,.11)))*vec3(.50,.57,.66); float hi=smoothstep(.6,5.5,w.y); vec3 k=mix(vec3(.17,.19,.205)*(1.+n*.7),vec3(.085,.098,.112),hi)+vec3(.05,.045,.03)*smoothstep(5.,12.,w.y)*dot(c,vec3(.33)); float vu=smoothstep(.16,.62,f.g+n*.12); vec3 seenC=mix(mix(g*vec3(.82,.95,1.14),c,.20)*mix(.36,.44,uZo),c*mix(1.,1.10,uZo),vu); seenC+=vec3(.30,.21,.09)*(1.-abs(vu*2.-1.))*.30*smoothstep(.5,0.,abs(vu-.5)); return mix(k,seenC,e); }`;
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
// le souffle : le corps et son contour passent par la même fonction
float souffle(float y){ return y*(1.+sin(uT*3.+anim.w*30.)*.012); }
#endif
mat3 RX(float a){float S=sin(a),C=cos(a);return mat3(1.,0.,0.,0.,C,S,0.,-S,C);} mat3 RY(float a){float S=sin(a),C=cos(a);return mat3(C,0.,-S,0.,1.,0.,S,0.,C);} mat3 RZ(float a){float S=sin(a),C=cos(a);return mat3(C,S,0.,-S,C,0.,0.,0.,1.);}
void tourne(inout vec3 p, vec3 o, mat3 m){ p=m*(p-o)+o; lM=m*lM; }
// corps souples : hanches, genoux, coudes, buste, chevelure et tissus. Le poids de chaque sommet est dans la partie décimale du type.
// pas d'une jambe : x = hanche, y = genou. Les tissus relisent la même fonction, ils ne sont donc jamais traversés.
vec2 pas(float g, float s, float co, float mv, float fen){ float q=s*g, r=co*g, rep=1.-mv; return vec2(q*.44*mv-.06*mv+fen*(g>0.?-.42:.30)-rep*(g>0.?.15:-.02), (.12+.72*max(0.,-r)*(.55+.45*max(0.,1.-abs(q))))*mv+rep*(1.-fen)*(g>0.?.22:.02)+fen*(g>0.?.42:.12)); }
// recul ou avance d'une jambe à une hauteur donnée
float ou_(vec2 j, float H){ float d=max(0.,1.17-H), c=min(d,.51); return -tan(j.x)*c-tan(clamp(j.x+j.y,-1.1,1.1))*max(0.,d-.51); }
void corps(inout vec3 p, inout vec3 n, float ty){ float bo=floor(ty)-20., we=min(1.,fract(ty)/.96), f=0., mv=0., k=0., id=0.;
#ifdef ANIM
  f=anim.x; mv=anim.y; k=anim.z; id=anim.w*20.;
#endif
  float t=uT+id, s=sin(f), co=cos(f), H=p.y, rep=(1.-mv);
  float frap=(1.-smoothstep(.62,.86,k))*smoothstep(0.,.5,k), arme=smoothstep(.62,.86,k)*(1.-smoothstep(.92,1.,k)); // k part de 1 : le bras se lève, frappe, puis revient en garde
  float fen=max(frap,arme*.35);
  if(bo>.5&&bo<2.5){ float g=bo<1.5?1.:-1.; vec2 j=pas(g,s,co,mv,fen); vec3 ge=vec3(limb.y*1.08,.66,.02); float kn=smoothstep(ge.y+.10,ge.y-.09,H);
    if(H<.17) tourne(p,vec3(ge.x,.13,-.02),RX(-(j.x*.35+j.y*.25)*.8)); if(kn>0.) tourne(p,ge,RX(j.y*kn)); tourne(p,limb.yzw,RX(j.x*we)*RZ((bo<1.5?-.07:.04)*rep*we)); }
  bool haut=(bo<.5||bo>2.5)&&abs(bo-10.)>.5;
  if(bo>2.5&&bo<4.5||bo>13.5&&bo<15.5){ bool dr=bo<4.5?bo>3.5:bo<14.5; float sg=dr?1.:-1., W=bo>13.?1.:we, st=floor(limb.w*1000.+.5); vec3 e=vec3(limb.y*1.42,limb.z-.37,-.03); float el=bo>13.?1.:smoothstep(e.y+.09,e.y-.08,H);
    float a=(dr?s:-s)*.28*mv+.04+sin(t*1.7)*.03*rep, c2=-.22-mv*.30-sin(t*1.7+1.)*.04, z=sg*(.05+.05*mv), w=dr?.04+.16*mv:0.; vec3 A, F; if(!dr&&st>2.5){ a=-.42-.10*mv+sin(t*1.3)*.05; c2=-1.05+sin(t*1.3+.8)*.07; } else if(!dr&&st<1.5){ a=a*.55-.06; c2=c2*.6-.30; } float zA=0.;
    if(dr){ if(st<.5){ A=vec3(.62,-1.55,1.22); F=vec3(-1.38,-.12,1.36); zA=.20; } else if(st<1.5){ A=vec3(-1.95,-.95,-.75); F=vec3(-.92,-.18,.98); zA=.16; } else if(st<2.5){ A=vec3(-1.05,-1.75,0.); F=vec3(-.75,-1.30,0.); zA=.45; } else { A=vec3(-1.70,-.55,-.18); F=vec3(-1.42,-.16,.42); zA=.10; } }
    else { if(st>1.5&&st<2.5){ A=vec3(-1.46,-.06,0.); F=A; } else if(st>2.5){ A=vec3(-.70,-.60,0.); F=vec3(-1.25,-.25,0.); zA=.25; } else { A=vec3(-.30,-.77,0.); F=vec3(.22,-.30,0.); } }
    a=mix(mix(a,A.x,arme),F.x,frap); c2=mix(mix(c2,A.y,arme),F.y,frap); w=mix(mix(w,A.z,arme),F.z,frap); z=mix(z,zA*sg,max(arme,st>1.5?frap:0.));
    if(bo>14.&&st<1.5) tourne(p,vec3(limb.y*1.50,1.13,.10),RY(mix(-1.32,-.42,fen))); // le bouclier repose contre le flanc, il ne vient devant que pour le coup
    if(bo>13.) tourne(p,vec3(limb.y*1.62,1.11,.13),RX(dr||st>1.5&&st<2.5?w-a-c2:-(a+c2)*.92));
    if(el>0.) tourne(p,e,RX(c2*el)); tourne(p,vec3(limb.yz,0.),RX(a*W)*RZ(z*W)); }
  if(bo>5.5&&bo<7.5){ float g=bo<6.5?-1.:1., d=abs(p.x-limb.y), v=.10+.16*mv+.22*fen; tourne(p,limb.yzw,RY(g*(.32-.20*mv))*RZ(g*(.10+sin(t*(2.2+3.*mv)-d*.9)*v))); }
  if(bo>7.5&&bo<8.5) tourne(p,limb.yzw,RY((sin(t*.55)*.26*rep-.04*s*mv)*we)*RX((-.06*mv+sin(t*1.3)*.035)*we)*RZ(sin(t*.8)*.04*we));
  if(bo>8.5&&bo<9.5){ float d=max(0.,limb.z-H); p.z-=d*d*(.10+.34*mv)*step(p.z,.02); p.x+=(sin(t*2.1-d*3.)*.030+sin(f-d*2.2)*.05*mv)*d; p.y+=d*d*.10*mv; }
  if(bo>4.5&&bo<5.5||bo>9.5&&bo<10.5){ // tissus : le devant suit la jambe qui avance, l'arrière celle qui recule
    float d=max(0.,limb.z-H), x=p.x, L=ou_(pas(1.,s,co,mv,fen),H)*smoothstep(.20,-.03,x), R=ou_(pas(-1.,s,co,mv,fen),H)*smoothstep(-.20,.03,x), av=max(max(L,R),0.), ar=min(min(L,R),0.), cote=x<0.?L:R;
    if(bo<6.){ p.z+=ar*1.06-d*d*(.05+.20*mv)-d*(.5+.5*sin(t*2.4-d*3.4+p.x*3.))*(.03+.04*mv); p.x+=d*sin(t*1.5-d*2.)*.035; p.y+=d*d*.08*mv; }
    else { float q=smoothstep(-.13,.13,p.z), l=mix(ar,av,q); p.z+=mix(l,mix(l,cote,.5),4.*q*(1.-q))*1.08+(q-.5)*(.03*mv+.02*fen)*smoothstep(0.,.3,d); p.x*=1.+.05*mv*smoothstep(0.,.4,d); p.z+=d*sin(t*2.-d*3.+x*4.)*.010; p.x+=d*sin(t*1.4-d*2.4)*.014; } }
  float tw=bo<.5?we:1.; if(haut){ if(bo<.5) p.z+=sin(t*1.7)*.010*rep*we*smoothstep(.0,.12,p.z);
    mat3 m=RY((.11*s*mv+ -.34*arme+.38*frap)*tw)*RX((.05*mv-.08*arme+.20*frap)*tw)*RZ((-.03*s*mv+.06*rep)*tw); tourne(p,vec3(0.,1.29,0.),m); }
  p.y-=.07*fen*smoothstep(.2,1.1,H); p.x+=(.022*s*mv+(.035+sin(t*.9)*.008)*rep)*smoothstep(.15,1.2,H)-.014*rep*smoothstep(1.35,1.9,H); n=lM*n; }
// bêtes : trot en diagonale, tête vivante, queue souple, corps qui bondit pour mordre
void bete(inout vec3 p, inout vec3 n, float ty){ float bo=floor(ty)-40., we=min(1.,fract(ty)/.96), f=0., mv=0., k=0., id=0.;
#ifdef ANIM
  f=anim.x; mv=anim.y; k=anim.z; id=anim.w*20.;
#endif
  float t=uT+id, frap=(1.-smoothstep(.62,.86,k))*smoothstep(0.,.5,k), arme=smoothstep(.62,.86,k)*(1.-smoothstep(.92,1.,k)), H=p.y;
  if(bo>.5&&bo<4.5){ float g=(bo<1.5||bo>3.5)?1.:-1., av=bo<2.5?1.:-1., s=sin(f+(av<0.?.35:0.))*g, r=cos(f+(av<0.?.35:0.))*g, y=limb.z*.52, kn=smoothstep(y+.08,y-.08,H);
    if(kn>0.) tourne(p,vec3(limb.y,y,limb.w),RX(av*(.10+.62*max(0.,-r))*mv*kn)); tourne(p,limb.yzw,RX((s*.42*mv-(av>0.?frap*.45:-frap*.25))*we)); }
  else if(bo>7.5&&bo<8.5) tourne(p,limb.yzw,RY((sin(t*.7+limb.y*6.)*.20*(1.-mv)+sin(t*1.6+limb.y*9.)*.06)*we)*RX((sin(t*1.5+limb.y*5.)*.05+.06*sin(f*2.)*mv-.30*arme+.34*frap)*we));
  else if(bo>8.5&&bo<9.5){ float d=max(0.,limb.w-p.z); p.x+=sin(t*2.3-d*2.6)*d*(.12+.05*mv); p.y+=sin(t*1.5-d*2.)*d*.05+d*.10*mv; }
  else if(bo<.5) p.x*=1.+sin(t*1.8)*.012;
  tourne(p,vec3(0.,.8,-.4),RX(-.05*sin(f*2.)*mv-.12*arme+.10*frap)); p.z+=-.12*arme+.30*frap; n=lM*n; }
void bend(inout vec3 p, inout vec3 n, vec3 w){ float ty=limb.x; if(ty<.5) return; if(ty>39.5){ bete(p,n,ty); return; } if(ty>19.5){ corps(p,n,ty); return; } float a=0.,b=0.,c=0.;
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
    Object.assign(s.uniforms, { uT: U.t, uB: U.b, uRA: U.rA, uRF: U.rF, uFr: U.fr, uFg: U.fg, uFo: U.fo, uWs: U.ws, uZo: U.zo }); if (at) Object.assign(s.uniforms, { uA: { value: FORGE.tex[at + 'c'] }, uN: { value: FORGE.tex[at + 'n'] } }); if (road) Object.assign(s.uniforms, { uG: { value: FORGE.tex.road }, uS: { value: FORGE.tex.snow }, uD: { value: FORGE.tex.dirt } }); if (ground) Object.assign(s.uniforms, { uTe: U.te, uTk: U.tk, uTw: U.tw, uG: { value: FORGE.tex.grass }, uS: { value: FORGE.tex.snow }, uD: { value: FORGE.tex.dirt } });
    s.vertexShader = (road ? 'attribute vec3 ng; varying vec3 vNg;\n' : '') + LIMB + s.vertexShader.replace('#include <beginnormal_vertex>', `vec3 lp=vec3(position); vec3 objectNormal=vec3(normal); vec3 iw=vec3(modelMatrix[3]);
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
 lp.y=souffle(lp.y);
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
 vW=(modelMatrix*q4).xyz;
#ifdef ROAD
 vNg=ng;
#endif`).replace('#include <project_vertex>', `#include <project_vertex>
#ifdef GROUND
 // le sol recule d'une main, jamais plus : les routes restent nettes et la mer reste a sa place
 { float l=length(mvPosition.xyz); vec4 r=projectionMatrix*vec4(mvPosition.xyz*(1.+(.32+l*.0012)/l),1.); gl_Position.z=r.z/r.w*gl_Position.w; }
#endif`);
    s.fragmentShader = `varying vec3 vFx, vWN, vW;
#ifdef TEX
varying mat3 vM; varying vec2 vT; uniform sampler2D uA, uN;
#else
varying vec3 vO, vLN;
#endif
#if defined(GROUND) || defined(ROAD)
uniform sampler2D uG, uS, uD;
#endif
#ifdef ROAD
varying vec3 vNg;
#endif
#ifdef GROUND
uniform sampler2D uTe; uniform float uTk, uTw;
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
 { float m1=texture2D(uB,vW.xz*.0135+.4).r, m2=texture2D(uB,vW.zx*.052).r, st=texture2D(uB,vec2(vW.x*.7+vW.z*.35,vW.z*.09)*.5).r; float bl=smoothstep(.40,.60,m1*.6+m2*.4); vec3 ca=mix(mix(vec3(.62,1.02,.78),vec3(1.32,1.10,.70),bl),mix(vec3(.74,.96,1.16),vec3(1.10,1.10,1.12),bl),smoothstep(.3,.7,wt.x)); diffuseColor.rgb*=mix(ca,vec3(1.),ro*.6)*(1.+(st-.5)*.55);
 float iso=abs(fract(vW.y*.85+m2*.5)-.5), sl=smoothstep(.985,.90,vWN.y); diffuseColor.rgb*=1.-.62*smoothstep(.10,.02,iso)*sl; }
 if(uTk>.01){ vec2 q=vW.xz/uTw; vec4 te=texture2D(uTe,vec2(q.x+.5,.5-q.y)); float tb=smoothstep(.62,.9,te.a); diffuseColor.rgb=mix(diffuseColor.rgb,te.rgb*(.55+br*.8),tb*uTk); }
#else
#ifdef ROAD
 // la route : une bande de terre battue qui prend la couleur du pays, deux ornières, de l'herbe au milieu
 float b1=texture2D(uB,vW.xz*.05).r, b2=texture2D(uB,vW.xz*.17).r, b3=texture2D(uB,vW.zx*.42).r, br=(b1-.5)*.7; vec3 di=mix(texture2D(uD,vW.xz*.10,4.5).rgb,texture2D(uD,vW.xz*.10).rgb,.26); float li=dot(di,vec3(.33));
 vec3 te=mix(vec3(li),di,.8)*vec3(1.62,1.34,1.0)+vec3(.05,.035,.015); te=mix(te,mix(vec3(li)*vec3(1.35,1.32,1.28),texture2D(uG,vW.xz*.16).rgb*1.05,.4),vNg.y); te=mix(te,te*vec3(.66,.66,.56),vNg.z*step(vNg.z,1.5));
 float u=vUv.x, ou=vNg.z>1.5?0.:smoothstep(.085,.02,abs(abs(u-.5)-.155)+(b3-.5)*.05), mi=vNg.z>1.5?0.:smoothstep(.10,.0,abs(u-.5)+(b2-.5)*.16);
 te=mix(te,te*vec3(.72,.86,.46)+vec3(.02,.05,.0),mi*.75*(1.-vNg.x)*(1.-vNg.y*.7)); te*=1.-.30*ou; vec3 ne=texture2D(uS,vW.xz*.12).rgb*vec3(.86,.92,1.02); te=mix(te,mix(ne,te*.95,clamp(ou*.75+(b2-.55)*.9,0.,.8)),vNg.x);
 float ed=min(u,1.-u), ha=ed+(b2-.5)*.20+(b1-.5)*.12; te*=mix(.62,1.,smoothstep(.10,.25,ha)); diffuseColor.rgb=te*(1.+br)*(.86+b3*.28); diffuseColor.a=smoothstep(.075,.17,ha); specularStrength=.04;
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
 { // la lumière des cartes : une moitié claire, une moitié d'ombre, séparées net
 float nl=dot(wn,vec3(-.729,.611,.306)), gr=texture2D(uB,vW.xz*.23+vW.y*.17).r-.5;
#if defined(GROUND)
 float cut=smoothstep(.42,.60,nl+gr*.22); outgoingLight*=mix(vec3(.60,.70,.86),vec3(1.10,1.05,.98),cut);
#elif !defined(ROAD)
 float cut=smoothstep(-.03,.09,nl+gr*.20); outgoingLight*=mix(vec3(.46,.53,.70),vec3(1.30,1.20,1.04),cut); outgoingLight*=1.-.55*smoothstep(.02,.0,abs(nl+gr*.20+.045))*(1.-glw);
 float go=smoothstep(.10,.30,alb.r-alb.b)*smoothstep(.0,.08,alb.r-alb.g)*smoothstep(.22,.40,alb.g)*vFx.x; vec3 hv=normalize(vd+vec3(-.729,.611,.306)); outgoingLight+=vec3(1.,.74,.34)*pow(max(0.,dot(hv,wn)),14.)*go*1.1;
#endif
 }
 float lu=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(vec3(lu),outgoingLight,1.02); float pk=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(pk>.62) outgoingLight*=(.62+(pk-.62)/(1.+(pk-.62)*1.9))/pk; vec3 q=clamp(outgoingLight,0.,1.); outgoingLight=mix(outgoingLight,q*q*(3.-2.*q),.45);
 { // passage à l'encre : couleurs un peu éteintes, ombres froides, hachures de plume dans le sombre
 float l2=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(vec3(l2),outgoingLight,.80)*mix(vec3(.86,.95,1.08),vec3(1.03,1.,.95),smoothstep(.05,.55,l2));
 float hd=1.-smoothstep(26.,62.,length(cameraPosition-vW)); if(hd>.01){ float hs=(vW.x*.62+vW.z*.62+vW.y*1.1)*3.4+texture2D(uB,vW.xz*.09).r*2.2, ht=abs(fract(hs)-.5); outgoingLight*=1.-.42*hd*smoothstep(.34,.14,ht)*smoothstep(.36,.10,l2); } }
 gl_FragColor=vec4(veil(outgoingLight,vW,uB,uT),diffuseColor.a);`);
  };
  return m;
};
// contour à l'encre : la même forme, retournée et à peine gonflée
ART.ink = anim => { const m = new THREE.ShaderMaterial({ side: THREE.BackSide, defines: anim ? { ANIM: 1 } : {}, uniforms: { uT: U.t, uB: U.b, uFg: U.fg, uFo: U.fo, uWs: U.ws, uZo: U.zo }, vertexShader: LIMB.replace(/#ifdef TEX[\s\S]*?#endif/, 'varying vec3 vO, vLN;') + `
void main(){ vec3 lp=position, n=normal, iw=vec3(modelMatrix[3]);
#ifdef USE_INSTANCING
 iw=vec3(instanceMatrix[3]);
#endif
 bend(lp,n,iw);
#ifdef ANIM
 lp.y=souffle(lp.y);
#endif
 vFx=fx; vTeam=0.; vO=lp; vLN=n; vec4 q=vec4(lp,1.);
#ifdef USE_INSTANCING
 q=instanceMatrix*q; n=mat3(instanceMatrix)*n;
#endif
 q=modelMatrix*q; vWN=normalize(mat3(modelMatrix)*n); float d=length(cameraPosition-q.xyz); float fin=(abs(fx.x-.04)<.015||abs(fx.x-.95)<.015)?.28:1.; q.xyz+=vWN*clamp(d*.00135,.012,.13)*fin*(1.-smoothstep(84.,126.,d)); vW=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`, fragmentShader: `varying vec3 vFx, vWN, vW; uniform float uT; uniform sampler2D uB; ${FOGF}
void main(){ if(vFx.y>.5) discard; gl_FragColor=vec4(veil(vec3(.018,.010,.009),vW,uB,uT),1.); }` }); return m; };
ART.road = () => ART.paint({ road: 1, map: FORGE.tex.road, transparent: true, depthWrite: false, side: THREE.DoubleSide });
ART.add = (color, map, o = 1) => { const m = new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uFg: U.fg, uFo: U.fo, uWs: U.ws, uZo: U.zo }); s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
 vec4 q4=vec4(transformed,1.);
#ifdef USE_INSTANCING
 q4=instanceMatrix*q4;
#endif
 vW=(modelMatrix*q4).xyz;`); s.fragmentShader = 'varying vec3 vW; uniform sampler2D uFg; uniform float uFo, uWs;\n' + s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'float ff=uFo<.5?1.:smoothstep(.15,.8,texture2D(uFg,vW.xz/(128.*uWs)+.5).r); gl_FragColor=vec4(outgoingLight,diffuseColor.a*ff);'); }; return m; };
Object.assign(ART, { T: { brush, cobble, glow, shock, slash, rune, halo, beam, chev } });
// décalque peint au sol, éclairé d'un ton et voilé par le brouillard
ART.decal = (map, dark = 1) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { map: { value: map }, k: { value: new THREE.Color(dark, dark, dark) }, uT: U.t, uB: U.b, uFg: U.fg, uFo: U.fo, uWs: U.ws, uZo: U.zo }, vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `varying vec2 u; varying vec3 w; uniform sampler2D map, uB; uniform vec3 k; uniform float uT; ${FOGF}
void main(){ vec4 c=texture2D(map,u); if(c.a<.02) discard; gl_FragColor=vec4(veil(c.rgb*k,w,uB,uT),c.a); }` }); return m; };
ART.plane = () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

/* ----- mer ----- */
ART.sea = () => new THREE.ShaderMaterial({ uniforms: { uT: U.t, uB: U.b, uFg: U.fg, uFo: U.fo, uWs: U.ws, uZo: U.zo, uI: { value: ART.isle.t } }, vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', fragmentShader: `varying vec3 w; uniform float uT; uniform sampler2D uB, uI; ${FOGF}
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
const src = {}; for (const k of ['hades', 'hel', 'zeus', 'odin', 'poseidon', 'thor', 'medee', 'brynhild', 'skadi', 'ulysse', 'ajax', 'hogni', 'ares', 'loki', 'circe', 'starkad', 'achille', 'sigurd', 'heracles', 'hera', 'freyja', 'jason', 'hervor']) src[k] = `art/${k}.webp`; ART.portrait = src;
ART.img = (g, crop) => { const i = new Image(); i.alt = ''; i.src = src[g]; i.className = crop ? 'fc' : 'pt'; return i; };
}
