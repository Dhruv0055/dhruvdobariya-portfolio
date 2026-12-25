export function mount(THREE, projects) {
const WORK = projects.map(p=>[p.title,p.previewVideoUrl,p.posterImage]);
const events = new AbortController();
const {signal} = events;
let frame, active = true;
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const out = t => 1 - (1 - t) ** 3;
const span = (p, a, b) => clamp((p - a) / (b - a));

/* ---------- renderer ---------- */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setClearColor(0, 0);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
const FOV = 35, camera = new THREE.PerspectiveCamera(FOV, 1, .1, 100);

/* ---------- ribbon path ---------- */
let path, PATH_L = 1;
const SAMPLES = 1200, pathP = [], pathT = [];
const PH0 = -1.5, PH1 = Math.PI * 2 + 1.35;
function buildPath() {
  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, ph = mix(PH0, PH1, t), cs = Math.cos(ph), u = 2 * t - 1;
    // a shallow arc close to the camera, then long runs far behind it
    const depth = cs > 0 ? 7.6 + 16.4 * cs ** .9 : 7.6 + 2.2 * cs;
    const edge = .84 + .5 * span(.14 - t, 0, .14) + .8 * span(t, .84, 1);
    pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * .561, .5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * .63, -depth));
  }
  path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  path.arcLengthDivisions = 1500;
  PATH_L = path.getLength(); pathP.length = pathT.length = 0;
  for (let i = 0; i <= SAMPLES; i++) { const u = i / SAMPLES; pathP.push(path.getPointAt(u)); pathT.push(path.getTangentAt(u)); }
}
const at = (s, op, ot) => {
  const f = clamp(s / PATH_L) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(f)), k = f - i;
  op.lerpVectors(pathP[i], pathP[i + 1], k); ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
};

/* ---------- cards ---------- */
const CARD_W = 2.1, CARD_H = 1.32, GAP = .03, STEP = CARD_W + GAP, NX = 28, NY = 3;
const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fs = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius,focusY;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5+vec2(0.,focusY*(1.-cover.y))).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;
const cards = WORK.map(([title, src, poster], i) => {
  const v = document.createElement('video');
  Object.assign(v, {crossOrigin:'anonymous', muted:true, loop:true, playsInline:true, preload:'none', src});
  v.setAttribute('playsinline', '');
  const tex = new THREE.VideoTexture(v);
  tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
  const mat = new THREE.ShaderMaterial({vertexShader:vs, fragmentShader:fs, transparent:true, side:THREE.DoubleSide,
    uniforms:{focusY:{value:[.21,.025,.08,.1,.08,.2,.08,.08][i]},map:{value:tex}, cover:{value:new THREE.Vector2(1, 1)}, aspect:{value:CARD_W / CARD_H}, ready:{value:0}, radius:{value:.018}}});
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
  const still = new THREE.TextureLoader().load(poster, image=>{
    if(v.readyState<2){
      const ratio=image.image.width/image.image.height/(CARD_W/CARD_H);
      mat.uniforms.cover.value.set(Math.min(1,1/ratio),Math.min(1,ratio));
      mat.uniforms.map.value=image;
      mat.uniforms.ready.value=1;
    }
  });
  const c = {still, i, title, v, tex, geo, mat, mesh, rect:null};
  v.addEventListener('loadeddata', () => {
    mat.uniforms.map.value=tex;
    const va = v.videoWidth / v.videoHeight, ca = CARD_W / CARD_H;
    mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
    mat.uniforms.ready.value = 1;
  });
  return c;
});

/* ---------- layout ---------- */
const GZ = 8;
let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = .3153;
function resize() {
  W = canvas.clientWidth; H = canvas.clientHeight; asp = W / H;
  renderer.setPixelRatio(Math.min(devicePixelRatio, W<760?1.5:1.75)); renderer.setSize(W, H, false);
  camera.aspect = asp; camera.fov = asp < 16 / 9 ? Math.atan(.561 / asp) * 360 / Math.PI : FOV; camera.updateProjectionMatrix();
  tanH = Math.tan(camera.fov * Math.PI / 360);
  cols = asp < .9 ? 2 : 3; rows = asp < .9 ? 3 : 2;
  }
addEventListener('resize', resize,{signal}); resize(); buildPath();
function grid(i) {
  const vh = 2 * GZ * tanH, vw = vh * asp, gw = Math.min(vw * (cols === 3 ? .74 : .88),vh * (cols===3?1.53:.66)), gap = gw * .017;
  const cw = (gw - gap * (cols - 1)) / cols, ch = cw / (CARD_W / CARD_H), gh = ch * rows + gap * 1.6 * (rows - 1);
  const c = i % cols, r = Math.floor(i / cols);
  return {x:-gw / 2 + cw / 2 + c * (cw + gap), y:gh / 2 - ch / 2 - r * (ch + gap * 1.6), w:cw, h:ch, vw, vh, c, r};
}

/* ---------- scroll ---------- */
let target = 0, p = 0, frozen = false;
const readScroll = () => { const t = $('track'); target = clamp(-t.getBoundingClientRect().top / (t.offsetHeight - H)); };
addEventListener('scroll', readScroll, {passive:true, signal}); readScroll();

/* ---------- pose ---------- */
const op = new THREE.Vector3(), ot = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();
function poseRibbon(c, head) {
  const pos = c.geo.attributes.position, centre = head - c.i * STEP;
  for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
    const k = iy * (NX + 1) + ix, lu = ix / NX - .5, lv = .5 - iy / NY;
    at(centre + lu * CARD_W, op, ot);
    // keep the sheet upright, leaning a little into the turn
        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
    vp.copy(op).addScaledVector(up, lv * CARD_H);
    pos.setXYZ(k, vp.x, vp.y, vp.z);
  }
  pos.needsUpdate = true;
}
function poseGrid(c, q) {
  const g = grid(c.i), pos = c.geo.attributes.position;
  const dx = (g.c - (cols - 1) / 2) * 1.2 + (cols === 3 && g.c === 1 ? 0 : 0), dy = g.r < rows / 2 ? 1 : -1;
  const ox = dx * g.vw * .62 * (1 - q), oy = dy * g.vh * (g.c === 1 ? .95 : .34) * (1 - q), tilt = (1 - q) * .22 * (g.c - 1 || .5) * dy;
  const cs = Math.cos(tilt), sn = Math.sin(tilt);
  for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
    const k = iy * (NX + 1) + ix, x = (ix / NX - .5) * g.w, y = (.5 - iy / NY) * g.h;
    pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - q) * .6 * Math.sin(ix / NX * Math.PI));
  }
  pos.needsUpdate = true;
  c.rect = g;
}

const RIB_A = .14, RIB_B = .63;

function render() {
  const pp = p;
  // headline runs right across the page in opposite directions
  $('l1').style.opacity=$('l2').style.opacity=1-span(pp,.51,.58);
  const rise = 1 - out(span(pp, 0, .12));
  const run = mix(-50, 76, span(pp, 0, .58));
  $('l1').style.transform = `translate3d(${run}vw,${rise * (W<760?27:31)}vh,0)`;
  $('l2').style.transform = `translate3d(${-run}vw,${rise * (W<760?27:31)}vh,0)`;
  const capA = 1 - span(pp, .52, .57);
  $('cap').style.opacity = capA; $('cap').style.transform = `translate(-50%,calc(-50% + ${rise * (W<760?27:31)}vh))`;
  const intro = 1 - span(pp, 0, .05);
  for (const id of ['hint', 'pager', 'cross', 'glow']) $(id).style.opacity = intro;
  $('rule').style.transform = `scaleX(${ease(span(pp, .72, .86))})`;
  $('rule').style.top = '50%';
  // ribbon, then the grid
  const pr = span(pp, RIB_A, RIB_B), head = mix(0, PATH_L + cards.length * STEP, pr);
  for (const c of cards) {
    const s = head - c.i * STEP, end = PATH_L - CARD_W;
    if (s < end) {
      c.mesh.visible = s > CARD_W; c.rect = null;
      if (c.mesh.visible) poseRibbon(c, head);
    } else if (c.i < cols * rows) {
      // each card flies to its slot the moment it leaves the rail
      const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP)), q = out(span(pp, st, st + .13));
      c.mesh.visible = q > .001;
      if (c.mesh.visible) poseGrid(c, q);
    } else { c.mesh.visible = false; c.rect = null; }
  }
  $('glow').style.visibility=$('hint').style.visibility=intro?'visible':'hidden';
  $('pager').style.visibility=intro?'visible':'hidden';
  const links=$('slots');
  links.hidden=p<.76;
  if(!links.hidden && links.dataset.size!==W+"x"+H){
    links.dataset.size=W+"x"+H;
    cards.slice(0,6).forEach((c,i)=>{
    const g=grid(i);
    Object.assign(links.children[i].style,{
      left:(.5+(g.x-g.w/2)/g.vw)*100+'%', top:(.5-(g.y+g.h/2)/g.vh)*100+'%',
      width:g.w/g.vw*100+'%',height:g.h/g.vh*100+'%'
    });
  });
  }
  renderer.render(scene, camera);
}


function loop(){
  if(!active || document.hidden) return;
  const now=performance.now();
  const factor=1-Math.pow(.91,Math.min(6,(now-(loop.last||now-16.67))/16.67));
  loop.last=now;
  p += (target-p)*factor;
  if(Math.abs(target-p)<.00005) p=target;
  render();
  for(const c of cards){
    const play=c.mesh.visible && !frozen;
    if(play!==c.playing){
      c.playing=play;
      if(play)c.v.play().catch(()=>{});
      else c.v.pause();
    }
  }
  if((p!==target || (!frozen && p>.14)) && active) frame=requestAnimationFrame(loop);
}
function wake(){
  cancelAnimationFrame(frame);
  if(active && !document.hidden) frame=requestAnimationFrame(loop);
  else cards.forEach(c=>{c.v.pause();c.playing=false});
}
$('pause').onclick=()=>{
  frozen=!frozen;
  $('pause').textContent=frozen?'▶ PLAY':'Ⅱ PAUSE';
  wake();
};
delete $("slots").dataset.size;
const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;wake()});
observer.observe($('track'));
document.addEventListener('visibilitychange',wake,{signal});
addEventListener('resize',()=>{readScroll();wake()},{signal});
addEventListener('scroll',wake,{signal,passive:true});
p=target;
loop();
return ()=>{
  events.abort();
  
  
  observer.disconnect();
  cancelAnimationFrame(frame);
  cards.forEach(c=>{
    c.v.pause();c.v.removeAttribute('src');c.v.load();
    c.still.dispose();c.tex.dispose();c.geo.dispose();c.mat.dispose();
  });
  renderer.dispose();
};
}
