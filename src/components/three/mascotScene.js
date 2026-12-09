import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* Rigged mecha model (CC-BY 4.0, see footer credit). Optimised copy of models-src/gundam.glb. */
const MECHA_URL = `${import.meta.env.BASE_URL}models/gundam.glb`;

/*
 * Scroll-driven 3D companion.
 *  - cyber theme : original neon hover-car ("aerodyne") with ducted fans, light bars and rain
 *  - manga theme : original cel-shaded mecha with ink outlines, V-fin and beam saber
 * One small renderer, procedural low-poly geometry (no model files to download),
 * render loop paused while the tab is hidden.
 */

const SECTIONS = ["home", "about", "skills", "projects", "achievements", "footer"];

/* Where the canvas sits (viewport fractions of its centre) and how the model is posed,
   one keyframe per section. Values are interpolated by scroll position. */
const KEYS = {
  cyber: [
    { x: 0.46, y: 0.63, s: 0.95, ry: -0.75, rx: 0.22, o: 1 },
    { x: 0.08, y: 0.62, s: 0.75, ry: -1.15, rx: 0.2, o: 0.9 },
    { x: 0.93, y: 0.55, s: 0.75, ry: -2.0, rx: 0.2, o: 0.9 },
    { x: 0.92, y: 0.3, s: 0.72, ry: -1.9, rx: 0.3, o: 0.9 },
    { x: 0.08, y: 0.6, s: 0.75, ry: -1.1, rx: 0.15, o: 0.9 },
    { x: 0.85, y: 0.45, s: 0.9, ry: -1.3, rx: 0.3, o: 1 },
  ],
  manga: [
    { x: 0.53, y: 0.6, s: 1.05, ry: 0.3, rx: 0.05, o: 1, pose: "idle" },
    { x: 0.08, y: 0.6, s: 0.8, ry: 0.55, rx: 0.02, o: 0.95, pose: "salute" },
    { x: 0.09, y: 0.58, s: 0.8, ry: 0.6, rx: 0.02, o: 0.95, pose: "saber" },
    { x: 0.92, y: 0.45, s: 0.8, ry: -0.9, rx: 0.1, o: 0.95, pose: "fly" },
    { x: 0.08, y: 0.58, s: 0.8, ry: 0.55, rx: 0.02, o: 0.95, pose: "victory" },
    { x: 0.85, y: 0.5, s: 0.95, ry: -0.5, rx: 0.05, o: 1, pose: "saber" },
  ],
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* Manga shading: hard light/shadow split with a 45° screentone in the shadows. */
const TONE_DPR = { value: 1 };
const HALFTONE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 base = diffuseColor.rgb;
  float ndl = dot(normalize(normal), directionalLights[0].direction);
  vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / (4.5 * uDpr);
  float d = length(fract(q) - 0.5);
  float dark = clamp(0.3 - ndl, 0.0, 1.0);
  float radius = 0.16 + dark * 0.36;
  float dotMask = 1.0 - smoothstep(radius - 0.07, radius + 0.07, d);
  vec3 shade = base * 0.74;
  vec3 ink = mix(base * 0.22, vec3(0.015), 0.35);
  vec3 col = mix(shade, ink, dotMask);
  float lit = smoothstep(0.22, 0.3, ndl);
  outgoingLight = mix(col, base, lit) + totalEmissiveRadiance;
}
#endif
`;

/* Ink outline for skinned meshes: extrude back faces along the normal in clip space,
   so the line keeps a constant pixel width at any size. */
const OUTLINE_RES = { value: new THREE.Vector2(1, 1) };
const OUTLINE_PX = { value: 2.4 };
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.BackSide });
OUTLINE.onBeforeCompile = (sh) => {
  sh.uniforms.uRes = OUTLINE_RES;
  sh.uniforms.uPx = OUTLINE_PX;
  sh.vertexShader =
    "uniform vec2 uRes;\nuniform float uPx;\n" +
    sh.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
  vec4 clipN = projectionMatrix * modelViewMatrix * vec4(objectNormal, 0.0);
  float nl = length(clipN.xy);
  vec2 ndir = nl > 1e-5 ? clipN.xy / nl : vec2(0.0);
  gl_Position.xy += ndir * uPx * gl_Position.w * 2.0 / uRes;`
    );
};
OUTLINE.customProgramCacheKey = () => "ink-outline";
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (t) => t * t * (3 - 2 * t);

/* ---------------------------------------------------------------- helpers */
function dirLight(light, x, y, z) {
  light.position.set(x, y, z);
  return light;
}

function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

function radialTexture(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowSprite(color, size) {
  const mat = new THREE.SpriteMaterial({
    map: radialTexture([
      [0, "rgba(255,255,255,1)"],
      [0.25, color],
      [1, "rgba(0,0,0,0)"],
    ]),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const s = new THREE.Sprite(mat);
  s.scale.setScalar(size);
  return s;
}

/* A tiny "night city" used only as a reflection map: neon signs and a dim sky,
   so the car's clear-coat picks up pink / cyan streaks instead of grey studio light. */
function neonCityEnv() {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x05070f);
  const panel = (hex, k, w, h, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(0x9fb7ff, 1.2, 14, 6, 0, 9, 0); // overcast sky glow
  panel(0xff2bd6, 9, 10, 0.9, -7, 2.5, -5); // long pink sign
  panel(0x22d3ee, 9, 10, 0.7, 7, 1.8, -4); // cyan sign
  panel(0x22d3ee, 6, 0.6, 5, -6, 2, 6); // vertical cyan
  panel(0xffb020, 7, 3, 1.4, 5, 3.5, 6); // amber billboard
  panel(0xff2bd6, 5, 0.5, 4, 8, 1, 2); // vertical pink
  panel(0x1a1f35, 1, 30, 30, 0, -6, 0); // wet street
  return env;
}

/* ================================================================ HOVER CAR */
function buildCar() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  /* ---------- materials ---------- */
  const paint = new THREE.MeshPhysicalMaterial({
    color: 0x1b2540,
    metalness: 0.6,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    iridescence: 0.4,
    iridescenceIOR: 1.5,
    envMapIntensity: 1.5,
  });
  const trim = new THREE.MeshStandardMaterial({ color: 0x0c1019, metalness: 0.8, roughness: 0.35, envMapIntensity: 1.2 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0x9aa7bd, metalness: 1, roughness: 0.12, envMapIntensity: 1.6 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x041820,
    metalness: 0.9,
    roughness: 0.03,
    clearcoat: 1,
    emissive: 0x0a5566,
    emissiveIntensity: 0.55,
    envMapIntensity: 2.2,
  });
  const cyan = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const pink = new THREE.MeshBasicMaterial({ color: 0xff2bd6 });
  const amber = new THREE.MeshBasicMaterial({ color: 0xffc04a });
  const white = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
  const red = new THREE.MeshBasicMaterial({ color: 0xff2040 });
  const blue = new THREE.MeshBasicMaterial({ color: 0x2060ff });

  /* ---------- hull: side profile extruded, then tapered and rounded ---------- */
  const W = 1.7;
  const halfW = (x) => (W / 2) * (x > 1.1 ? lerp(1, 0.66, clamp((x - 1.1) / 1.6, 0, 1)) : x < -1.7 ? lerp(1, 0.84, clamp((-1.7 - x) / 0.9, 0, 1)) : 1);
  const prof = new THREE.Shape();
  prof.moveTo(-2.45, -0.18);
  prof.lineTo(2.15, -0.22);
  prof.bezierCurveTo(2.6, -0.21, 2.78, -0.04, 2.64, 0.09);
  prof.bezierCurveTo(2.3, 0.2, 1.7, 0.3, 1.3, 0.36);
  prof.bezierCurveTo(0.5, 0.44, -1.0, 0.5, -1.95, 0.47);
  prof.bezierCurveTo(-2.4, 0.45, -2.58, 0.3, -2.52, 0.06);
  prof.closePath();
  let hullGeo = new THREE.ExtrudeGeometry(prof, {
    depth: W,
    curveSegments: 28,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.15,
    bevelSegments: 6,
  });
  hullGeo.translate(0, 0, -W / 2);
  const hp = hullGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i);
    let y = hp.getY(i);
    let z = hp.getZ(i);
    z *= halfW(x) / (W / 2);
    const e = Math.pow(Math.abs(z) / (halfW(x) + 0.22), 4);
    if (y > 0.05) y -= e * 0.16; // rounded shoulders
    hp.setXYZ(i, x, y, z);
  }
  hullGeo.deleteAttribute("normal");
  hullGeo.deleteAttribute("uv");
  hullGeo = mergeVertices(hullGeo, 1e-3);
  hullGeo.computeVertexNormals();
  body.add(new THREE.Mesh(hullGeo, paint));

  /* belly pan + side skirts */
  body.add(box(4.2, 0.16, 1.35, trim, -0.1, -0.34, 0));
  for (const s of [-1, 1]) {
    const skirt = box(3.0, 0.12, 0.08, trim, -0.25, -0.2, s * (halfW(0) + 0.19));
    body.add(skirt);
  }

  /* ---------- canopy: glossy bubble with a chrome frame ---------- */
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  canopy.scale.set(1.35, 0.46, 0.62);
  canopy.position.set(-0.05, 0.4, 0);
  body.add(canopy);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), chrome);
  frame.rotation.x = Math.PI / 2;
  frame.scale.set(1.37, 0.64, 1);
  frame.position.set(-0.05, 0.41, 0);
  body.add(frame);
  const spine = new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 6, 48, Math.PI), cyan);
  spine.scale.set(1.36, 0.47, 1);
  spine.position.set(-0.05, 0.4, 0);
  body.add(spine);

  /* ---------- neon contour lines (tubes that follow the body) ---------- */
  const tube = (pts, r, mat) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, r, 6), mat);
    m.userData.noPick = true;
    body.add(m);
    return m;
  };
  const beltline = [];
  const rocker = [];
  for (const s of [-1, 1]) {
    const a = [];
    const b = [];
    for (let i = 0; i <= 12; i++) {
      const x = lerp(2.5, -2.45, i / 12);
      a.push(new THREE.Vector3(x, lerp(0.02, 0.24, i / 12), s * (halfW(x) + 0.155)));
      if (x < 1.7 && x > -2.0) b.push(new THREE.Vector3(x, -0.12, s * (halfW(x) + 0.17)));
    }
    beltline.push(tube(a, 0.022, cyan));
    rocker.push(tube(b, 0.018, pink));
  }

  /* side intakes with chrome grille */
  for (const s of [-1, 1]) {
    const zz = s * (halfW(-0.9) + 0.13);
    body.add(box(0.75, 0.2, 0.06, trim, -0.95, 0.02, zz));
    for (let k = 0; k < 4; k++) body.add(box(0.7, 0.018, 0.02, chrome, -0.95, -0.05 + k * 0.045, zz + s * 0.035));
  }

  /* ---------- lights ---------- */
  for (const s of [-1, 1]) {
    const eye = box(0.06, 0.05, 0.38, white, 2.5, 0.06, s * 0.36);
    eye.rotation.y = s * 0.35;
    body.add(eye);
  }
  body.add(box(0.04, 0.025, 0.95, amber, 2.62, -0.04, 0)); // DRL strip
  const tail = box(0.05, 0.05, 1.45, red, -2.57, 0.27, 0); // full-width tail bar
  body.add(tail);
  for (const s of [-1, 1]) body.add(box(0.05, 0.22, 0.05, red, -2.56, 0.15, s * 0.7));
  const tailGlow = glowSprite("rgba(255,40,60,0.8)", 1.3);
  tailGlow.position.set(-2.7, 0.25, 0);
  body.add(tailGlow);

  /* rear twin fins + wing */
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.55, 0);
  finShape.lineTo(0.2, 0.5);
  finShape.lineTo(-0.12, 0.5);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  for (const s of [-1, 1]) {
    const fin = new THREE.Mesh(finGeo, paint);
    fin.position.set(-2.45, 0.38, s * 0.55 - 0.025);
    fin.rotation.x = s * -0.18;
    body.add(fin);
  }
  body.add(box(0.4, 0.045, 1.5, trim, -2.42, 0.88, 0));
  body.add(box(0.36, 0.012, 1.46, pink, -2.42, 0.905, 0));

  /* roof light bar (red / blue strobes) */
  const strobeR = box(0.16, 0.07, 0.32, red, -0.95, 0.86, -0.22);
  const strobeB = box(0.16, 0.07, 0.32, blue, -0.95, 0.86, 0.22);
  body.add(box(0.22, 0.05, 0.84, trim, -0.95, 0.81, 0), strobeR, strobeB);
  const glowR = glowSprite("rgba(255,40,70,0.9)", 1.4);
  const glowB = glowSprite("rgba(40,90,255,0.9)", 1.4);
  glowR.position.copy(strobeR.position);
  glowB.position.copy(strobeB.position);
  body.add(glowR, glowB);

  const head = glowSprite("rgba(255,210,120,0.9)", 1.5);
  head.position.set(2.75, 0.04, 0);
  body.add(head);

  /* ---------- glowing decals ---------- */
  const decal = (text, w, h, font, color) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    const g = c.getContext("2d");
    g.font = font;
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = color;
    g.shadowBlur = 12;
    g.fillText(text, c.width / 2, c.height / 2);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
    );
    m.userData.noPick = true;
    return m;
  };
  for (const s of [-1, 1]) {
    const side = decal("夜警 · DA-77", 1.5, 0.24, "bold 64px 'Arial Black', sans-serif", "#7df9ff");
    side.position.set(0.55, -0.02, s * (halfW(0.55) + 0.2));
    side.rotation.y = s > 0 ? 0 : Math.PI;
    body.add(side);
  }
  const plate = decal("DA-2077", 0.62, 0.16, "bold 84px monospace", "#ffd400");
  plate.position.set(-2.585, 0.06, 0);
  plate.rotation.y = -Math.PI / 2;
  body.add(box(0.03, 0.18, 0.66, trim, -2.57, 0.06, 0));
  body.add(plate);

  /* headlight beam, swept on click */
  const beamTex = (() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 128;
    const g = c.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 0, 128);
    grd.addColorStop(0, "rgba(255,200,90,0)");
    grd.addColorStop(1, "rgba(255,220,140,1)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 4, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const beamPivot = new THREE.Group();
  beamPivot.position.set(2.65, 0.04, 0);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 7, 24, 1, true),
    new THREE.MeshBasicMaterial({
      map: beamTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  beam.rotation.z = Math.PI / 2;
  beam.position.x = 3.5;
  beam.userData.noPick = true;
  beamPivot.add(beam);
  body.add(beamPivot);

  /* ---------- four ducted fans on swept arms ---------- */
  const fans = [];
  const ductGeo = new THREE.CylinderGeometry(0.47, 0.42, 0.24, 40, 1, true);
  const lipGeo = new THREE.TorusGeometry(0.47, 0.045, 10, 40);
  const ringGeo = new THREE.TorusGeometry(0.4, 0.016, 6, 40);
  const bladeGeo = new THREE.BoxGeometry(0.4, 0.012, 0.09);
  const hubGeo = new THREE.ConeGeometry(0.09, 0.16, 16);
  const ductMat = new THREE.MeshStandardMaterial({ color: 0x121826, metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide, envMapIntensity: 1.3 });
  for (const [x, z] of [
    [1.5, -1.22],
    [1.5, 1.22],
    [-1.5, -1.22],
    [-1.5, 1.22],
  ]) {
    const pivot = new THREE.Group();
    pivot.position.set(x, -0.08, z);
    const duct = new THREE.Mesh(ductGeo, ductMat);
    const lip = new THREE.Mesh(lipGeo, chrome);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = 0.12;
    const glowRing = new THREE.Mesh(ringGeo, z < 0 ? cyan : pink);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = -0.1;
    const rotor = new THREE.Group();
    for (let k = 0; k < 6; k++) {
      const b = new THREE.Mesh(bladeGeo, trim);
      b.position.x = 0.2;
      b.rotation.x = 0.35;
      const holder = new THREE.Group();
      holder.rotation.y = (k * Math.PI) / 3;
      holder.add(b);
      rotor.add(holder);
    }
    const hub = new THREE.Mesh(hubGeo, chrome);
    hub.rotation.x = Math.PI;
    hub.position.y = -0.02;
    rotor.add(hub);
    const jet = glowSprite(z < 0 ? "rgba(34,211,238,0.85)" : "rgba(255,43,214,0.85)", 1.1);
    jet.position.y = -0.28;
    const arm = box(0.62, 0.07, 0.16, paint, -Math.sign(x) * 0.12, 0.03, -Math.sign(z) * 0.42);
    arm.rotation.y = Math.sign(x) * Math.sign(z) * 0.35;
    pivot.add(duct, lip, glowRing, rotor, jet, arm);
    body.add(pivot);
    fans.push({ pivot, rotor, jet });
  }

  /* underglow + rain */
  const under = new THREE.Mesh(
    new THREE.PlaneGeometry(6.5, 3.6),
    new THREE.MeshBasicMaterial({
      map: radialTexture([
        [0, "rgba(34,211,238,0.55)"],
        [0.45, "rgba(255,43,214,0.18)"],
        [1, "rgba(0,0,0,0)"],
      ]),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  under.rotation.x = -Math.PI / 2;
  under.position.y = -1.1;
  under.userData.noPick = true;
  root.add(under);

  const RAIN = 220;
  const rainPos = new Float32Array(RAIN * 6);
  const rainSeed = new Float32Array(RAIN * 3);
  for (let i = 0; i < RAIN; i++) {
    rainSeed[i * 3] = (Math.random() - 0.5) * 9;
    rainSeed[i * 3 + 1] = Math.random() * 8;
    rainSeed[i * 3 + 2] = (Math.random() - 0.5) * 7;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(
    rainGeo,
    new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35, depthWrite: false })
  );
  rain.userData.noPick = true;
  root.add(rain);

  root.scale.setScalar(0.85);

  let speed = 0;
  let boostT = 0;
  let alertT = 0;
  const CYAN = cyan.color.clone();
  return {
    root,
    lights: [
      [new THREE.HemisphereLight(0x22d3ee, 0x2a0636, 0.9)],
      [dirLight(new THREE.DirectionalLight(0xff4fd8, 2.2), -4, 3, -3)],
      [dirLight(new THREE.DirectionalLight(0x9be7ff, 2.4), 4, 5, 4)],
    ],
    feetY: -0.95,
    ringColor: 0x22d3ee,
    scanW: 0,
    scanPitch: 0,
    boost() {
      boostT = 1;
    },
    alert() {
      alertT = 2.2;
    },
    update(t, dt, vel) {
      boostT = Math.max(0, boostT - dt);
      const bk = Math.sin(Math.min(1, boostT) * Math.PI);
      speed = damp(speed, Math.min(Math.abs(vel), 3) + bk * 3, 4, dt);
      body.position.x = bk * 0.7;
      alertT = Math.max(0, alertT - dt);
      const sw = this.scanW;
      beam.material.opacity = Math.max(bk * 0.55, sw * 0.42);
      beamPivot.rotation.y = boostT > 0 ? Math.sin((1 - boostT) * Math.PI * 2) * 0.45 : Math.sin(t * 3) * 0.12 * sw;
      const dir = Math.sign(vel) || 1;
      body.position.y = Math.sin(t * 1.6) * 0.12;
      body.rotation.z = damp(body.rotation.z, -dir * speed * 0.12 + Math.sin(t * 0.9) * 0.03 + this.scanPitch * sw, 5, dt);
      body.rotation.x = damp(body.rotation.x, dir * speed * 0.18 + Math.sin(t * 1.3) * 0.025, 5, dt);
      fans.forEach((f, i) => {
        f.rotor.rotation.y += dt * (18 + speed * 30) * (i % 2 ? 1 : -1);
        f.pivot.rotation.z = damp(f.pivot.rotation.z, -dir * speed * 0.35, 5, dt);
        f.jet.scale.setScalar(0.9 + speed * 0.5 + Math.sin(t * 30 + i) * 0.08);
      });
      const blink = Math.sin(t * (alertT > 0 ? 26 : 9)) > 0;
      const siren = alertT > 0 ? 2.2 : 1.4;
      glowR.scale.setScalar(siren);
      glowB.scale.setScalar(siren);
      glowR.visible = strobeR.visible = blink;
      glowB.visible = strobeB.visible = !blink;
      under.material.opacity = 0.75 + Math.sin(t * 2.2) * 0.25;
      /* a slightly faulty neon tube: the odd stutter */
      const stutter = t % 6.3 < 0.18 && Math.sin(t * 90) > 0;
      cyan.color.copy(CYAN).multiplyScalar(stutter ? 0.25 : 1);

      /* rain falls faster while scrolling */
      const fall = (t * (6 + speed * 6)) % 8;
      for (let i = 0; i < RAIN; i++) {
        const x = rainSeed[i * 3];
        const y = 4 - ((rainSeed[i * 3 + 1] + fall) % 8);
        const z = rainSeed[i * 3 + 2];
        const len = 0.35 + speed * 0.25;
        rainPos.set([x, y, z, x - 0.05, y - len, z], i * 6);
      }
      rainGeo.attributes.position.needsUpdate = true;
    },
  };
}

/* ================================================================ MECHA */
function buildMecha(gltf) {
  const grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  const toon = (c) => {
    const m = new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
    m.toneMapped = false;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uDpr = TONE_DPR;
      sh.fragmentShader = "uniform float uDpr;\n" + sh.fragmentShader.replace("#include <opaque_fragment>", HALFTONE + "\n#include <opaque_fragment>");
    };
    m.customProgramCacheKey = () => "manga-halftone";
    return m;
  };
  const WHITE = toon(0xf4f4f0);
  const BLUE = toon(0x1f4fd8);
  const RED = toon(0xe0182d);
  const YELLOW = toon(0xffd400);
  const GREY = toon(0x5b6270);
  const DARK = toon(0x23262d);
  const EYE = new THREE.MeshBasicMaterial({ color: 0x3dff8a });
  const INK = new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.BackSide });
  const EDGE = new THREE.LineBasicMaterial({ color: 0x111111 });

  const outlined = [];
  /* box with an ink outline: a thick silhouette (inverted hull, heavier on big parts)
     plus thin panel lines on every edge, like a pen-and-ink drawing */
  const part = (w, h, d, mat, x = 0, y = 0, z = 0, parent) => {
    const m = box(w, h, d, mat, x, y, z);
    const ink = new THREE.Mesh(m.geometry, INK);
    const t = 0.03 + 0.045 * Math.min(1, Math.max(w, h, d) / 1.1);
    ink.scale.set((w + t) / w, (h + t) / h, (d + t) / d);
    ink.userData.noPick = true;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), EDGE);
    edges.userData.noPick = true;
    m.add(ink, edges);
    outlined.push(ink);
    parent && parent.add(m);
    return m;
  };
  const joint = (parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  /* hand-built low-poly fallback (shown until / unless the rigged model loads) */
  const procedural = () => {
    const root = new THREE.Group();
    const hips = joint(root, 0, 0, 0);
    part(0.9, 0.35, 0.55, GREY, 0, 0, 0, hips);
    part(0.34, 0.4, 0.12, RED, 0, -0.08, 0.3, hips); // codpiece
    part(0.12, 0.12, 0.04, YELLOW, 0, -0.05, 0.37, hips);
    for (const s of [-1, 1]) {
      const skirt = part(0.42, 0.42, 0.08, WHITE, s * 0.32, -0.2, 0.3, hips);
      skirt.rotation.x = -0.2;
      part(0.3, 0.06, 0.02, YELLOW, 0, -0.12, 0.05, skirt);
    }

    /* torso */
    const torso = joint(hips, 0, 0.2, 0);
    part(0.62, 0.35, 0.45, WHITE, 0, 0.18, 0, torso); // abdomen
    part(0.5, 0.08, 0.02, GREY, 0, 0.2, 0.235, torso);
    const chest = part(1.25, 0.62, 0.7, BLUE, 0, 0.62, 0, torso);
    part(1.0, 0.18, 0.1, WHITE, 0, 0.32, 0.33, chest);
    part(0.18, 0.18, 0.06, RED, 0, 0.06, 0.37, chest); // cockpit hatch
    for (const s of [-1, 1]) {
      const vent = part(0.3, 0.18, 0.06, YELLOW, s * 0.36, 0.02, 0.36, chest);
      for (let k = 0; k < 3; k++) part(0.24, 0.025, 0.02, DARK, 0, -0.05 + k * 0.05, 0.035, vent);
    }
    /* backpack + saber hilts + thrusters */
    const pack = part(0.8, 0.7, 0.3, WHITE, 0, 0.6, -0.48, torso);
    const flames = [];
    for (const s of [-1, 1]) {
      const hilt = part(0.08, 0.42, 0.08, WHITE, s * 0.28, 0.5, -0.05, pack);
      hilt.rotation.z = s * -0.25;
      const noz = part(0.22, 0.26, 0.22, GREY, s * 0.22, -0.42, -0.05, pack);
      const flame = glowSprite("rgba(255,170,40,0.9)", 0.9);
      flame.position.set(0, -0.35, 0);
      noz.add(flame);
      flames.push(flame);
    }

    /* head */
    const neck = joint(torso, 0, 0.95, 0.02);
    const head = part(0.38, 0.36, 0.4, WHITE, 0, 0.2, 0, neck);
    part(0.26, 0.12, 0.06, RED, 0, -0.13, 0.2, head); // chin
    part(0.3, 0.1, 0.04, DARK, 0, 0.02, 0.2, head); // visor
    for (const s of [-1, 1]) {
      const e = box(0.1, 0.045, 0.02, EYE, s * 0.075, 0.02, 0.225);
      e.rotation.z = s * -0.15;
      head.add(e);
      part(0.06, 0.18, 0.16, RED, s * 0.21, -0.02, 0.02, head); // vulcans
      const fin = part(0.42, 0.05, 0.03, YELLOW, s * 0.19, 0.24, 0.2, head); // V-fin
      fin.rotation.z = s * 0.62;
    }
    part(0.07, 0.09, 0.05, RED, 0, 0.17, 0.2, head); // crest
    part(0.1, 0.16, 0.36, WHITE, 0, 0.22, -0.02, head); // mohawk
    const eyeGlow = glowSprite("rgba(80,255,150,0.8)", 0.45);
    eyeGlow.position.set(0, 0.02, 0.26);
    head.add(eyeGlow);

    /* arms */
    const arms = {};
    for (const s of [-1, 1]) {
      const sh = joint(torso, s * 0.78, 0.75, 0);
      const pad = part(0.5, 0.42, 0.55, WHITE, s * 0.1, 0.08, 0, sh);
      part(0.06, 0.3, 0.56, YELLOW, s * 0.2, 0, 0, pad);
      part(0.24, 0.34, 0.26, GREY, 0, -0.25, 0, sh); // upper arm
      const el = joint(sh, 0, -0.48, 0);
      part(0.3, 0.5, 0.32, WHITE, 0, -0.26, 0, el); // forearm
      part(0.32, 0.12, 0.34, RED, 0, -0.5, 0, el); // cuff
      const hand = joint(el, 0, -0.62, 0);
      part(0.2, 0.2, 0.22, DARK, 0, -0.06, 0, hand);
      arms[s] = { sh, el, hand };
    }
    /* shield on the left arm */
    const shield = part(0.08, 1.0, 0.55, RED, -0.24, -0.2, 0.05, arms[-1].el);
    part(0.02, 0.5, 0.2, WHITE, -0.05, 0.08, 0, shield);
    part(0.02, 0.12, 0.12, YELLOW, -0.05, -0.28, 0, shield);


    /* legs */
    const legs = {};
    for (const s of [-1, 1]) {
      const hip = joint(hips, s * 0.27, -0.18, 0);
      part(0.32, 0.6, 0.36, WHITE, 0, -0.32, 0, hip); // thigh
      const knee = joint(hip, 0, -0.66, 0);
      part(0.26, 0.2, 0.2, RED, 0, 0.02, 0.2, knee); // knee cap
      const shin = part(0.4, 0.82, 0.44, WHITE, 0, -0.42, 0, knee);
      part(0.3, 0.46, 0.04, BLUE, 0, 0.08, 0.23, shin);
      part(0.42, 0.08, 0.46, YELLOW, 0, -0.3, 0, shin);
      const ankle = joint(knee, 0, -0.88, 0);
      part(0.36, 0.16, 0.66, RED, 0, -0.06, 0.08, ankle); // foot
      part(0.3, 0.1, 0.3, WHITE, 0, 0.06, 0.05, ankle);
      legs[s] = { hip, knee, ankle };
    }
    return { root, hips, torso, neck, arms, legs, flames, eyeGlow, saberParent: arms[1].hand, applyRig: null };
  };

  /* rigged glTF model: same joint interface, driven through proxies on the real bones */
  const fromGltf = ({ scene: model, parser }) => {
    const root = new THREE.Group();
    const hips = new THREE.Group();
    root.add(hips);
    hips.add(model);

    const byIndex = {};
    const skinned = [];
    model.traverse((o) => {
      const a = parser.associations.get(o);
      if (a && a.nodes !== undefined) byIndex[a.nodes] = o;
      if (o.isSkinnedMesh) skinned.push(o);
    });
    const J = (i) => {
      if (!byIndex[i]) throw new Error("mecha rig: missing node " + i);
      return byIndex[i];
    };

    /* glTF skins ignore the mesh node's own transform (joint world × inverse-bind only).
       GLTFLoader binds with the mesh's world matrix instead, which for this export puts the
       visible geometry in a different space than the joints — rotations then pivot in the
       wrong place (that is also why the bundled clips looked "exploded"). Rebind per spec. */
    const IDENTITY = new THREE.Matrix4();
    for (const m of skinned) m.bind(m.skeleton, IDENTITY);

    /* manga materials + ink outline */
    for (const m of skinned) {
      const src = m.material;
      m.frustumCulled = false;
      if (!src.map) {
        m.visible = false;
        continue;
      }
      const mat = toon(0xffffff);
      mat.color.copy(src.color);
      mat.map = src.map;
      if (src.emissiveMap) {
        mat.emissiveMap = src.emissiveMap;
        mat.emissive.copy(src.emissive);
      }
      m.material = mat;
      /* plain (de-interleaved, de-quantised) copy for welding: smooth normals close the corners */
      const g = new THREE.BufferGeometry();
      const flat = (attr, Ctor) => {
        const out = new Ctor(attr.count * attr.itemSize);
        for (let v = 0; v < attr.count; v++) for (let c = 0; c < attr.itemSize; c++) out[v * attr.itemSize + c] = attr.getComponent(v, c);
        return new THREE.BufferAttribute(out, attr.itemSize);
      };
      g.setAttribute("position", flat(m.geometry.attributes.position, Float32Array));
      g.setAttribute("skinIndex", flat(m.geometry.attributes.skinIndex, Uint16Array));
      g.setAttribute("skinWeight", flat(m.geometry.attributes.skinWeight, Float32Array));
      if (m.geometry.index) g.setIndex(Array.from(m.geometry.index.array));
      const og = mergeVertices(g, 1e-4);
      og.computeVertexNormals();
      const ol = new THREE.SkinnedMesh(og, OUTLINE);
      ol.bind(m.skeleton, IDENTITY);
      ol.frustumCulled = false;
      ol.userData.noPick = true;
      m.parent.add(ol);
    }

    /* fit: same height and foot line as the hand-built mecha */
    model.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const m of skinned) {
      if (!m.visible) continue;
      m.skeleton.update();
      m.computeBoundingBox();
      box.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld));
    }
    const size = box.getSize(new THREE.Vector3());
    const k = 3.55 / 0.92 / size.y;
    model.scale.multiplyScalar(k);
    model.position.set(-((box.min.x + box.max.x) / 2) * k, -1.44 - box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
    model.updateMatrixWorld(true);

    /* The export's joints are ~20× too small for the armour (m vs cm), so every joint sits in
       a clump near the feet and rotations pivot in the wrong place. Rebuild the joint positions
       from the armour itself: each piece hinges where it meets its parent piece (top of a limb
       segment, bottom of the head / chest). Inverse binds are recomputed so the rest pose is unchanged. */
    {
      const sk = skinned.find((m) => m.visible).skeleton;
      const ref = sk.bones.indexOf(J(9));
      const C = new THREE.Matrix4().multiplyMatrices(sk.bones[ref].matrixWorld, sk.boneInverses[ref]);
      const boxes = new Map();
      const v = new THREE.Vector3();
      for (const m of skinned) {
        if (!m.visible) continue;
        const si = m.geometry.attributes.skinIndex;
        const sw = m.geometry.attributes.skinWeight;
        for (let i = 0; i < si.count; i++) {
          let best = 0;
          for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, best)) best = c;
          const bone = m.skeleton.bones[si.getComponent(i, best)];
          m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld);
          if (!boxes.has(bone)) boxes.set(bone, new THREE.Box3());
          boxes.get(bone).expandByPoint(v);
        }
      }
      const pieceOf = (b) => {
        for (let q = b.parent; q && q.isBone; q = q.parent) if (boxes.has(q)) return boxes.get(q);
        return null;
      };
      const fix = (b) => {
        const box = boxes.get(b);
        const parentBox = pieceOf(b);
        if (box && parentBox) {
          const c = box.getCenter(new THREE.Vector3());
          const pc = parentBox.getCenter(new THREE.Vector3());
          const pivot = new THREE.Vector3(c.x, THREE.MathUtils.clamp(pc.y, box.min.y, box.max.y), c.z);
          b.position.copy(b.parent.worldToLocal(pivot));
          b.updateMatrixWorld(true);
        }
        for (const ch of b.children) if (ch.isBone) fix(ch);
      };
      fix(J(6));
      const inv = new THREE.Matrix4();
      for (const m of skinned) {
        const s2 = m.skeleton;
        s2.bones.forEach((b, k) => s2.boneInverses[k].copy(inv.copy(b.matrixWorld).invert().multiply(C)));
      }
    }

    /* rifle / shield / spare sabers are parked on their own bones: tuck them away */
    for (const i of [66, 67, 68, 69]) J(i).scale.setScalar(1e-4);

    /* joint proxies: rotation deltas expressed in the model's own axes */
    const proxies = [];
    const proxy = (i) => {
      const bone = J(i);
      const p = new THREE.Object3D();
      p.bone = bone;
      p.rest = bone.quaternion.clone();
      p.wp = bone.parent.getWorldQuaternion(new THREE.Quaternion());
      p.wpInv = p.wp.clone().invert();
      proxies.push(p);
      return p;
    };
    const dq = new THREE.Quaternion();
    const applyRig = () => {
      for (const p of proxies) {
        dq.setFromEuler(p.rotation);
        p.bone.quaternion.copy(p.wpInv).multiply(dq).multiply(p.wp).multiply(p.rest);
      }
    };

    /* attach props to a bone but work in model units / axes */
    const anchor = (i, x, y, z) => {
      const bone = J(i);
      const a = new THREE.Object3D();
      a.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert());
      const ws = bone.getWorldScale(new THREE.Vector3());
      a.scale.set(1 / ws.x, 1 / ws.y, 1 / ws.z);
      bone.add(a);
      const inner = new THREE.Group();
      inner.position.set(x, y, z);
      a.add(inner);
      return inner;
    };

    const torso = proxy(9);
    const neck = proxy(11);
    const arms = {
      1: { sh: proxy(15), el: proxy(16) },
      [-1]: { sh: proxy(34), el: proxy(35) },
    };
    const legs = {
      1: { hip: proxy(60), knee: proxy(61), ankle: proxy(62) },
      [-1]: { hip: proxy(53), knee: proxy(54), ankle: proxy(55) },
    };
    const saberParent = anchor(17, 0, -0.12, 0.04);
    const pack = anchor(10, 0, 0.1, -0.42);
    const flames = [-1, 1].map((sd) => {
      const f = glowSprite("rgba(255,170,40,0.9)", 0.9);
      f.position.set(sd * 0.22, -0.35, 0);
      pack.add(f);
      return f;
    });
    const eyeGlow = glowSprite("rgba(80,255,150,0.8)", 0.3);
    anchor(12, 0, 0.12, 0.2).add(eyeGlow);
    return { root, hips, torso, neck, arms, legs, flames, eyeGlow, saberParent, applyRig };
  };

  const { root, hips, torso, neck, arms, legs, flames, eyeGlow, saberParent, applyRig } = gltf ? fromGltf(gltf) : procedural();

  /* beam saber in the right hand */
  const saber = new THREE.Group();
  saber.position.set(0, -0.08, 0.02);
  saberParent.add(saber);
  if (gltf) saber.scale.setScalar(0.8);
  part(0.08, 0.34, 0.08, WHITE, 0, 0, 0, saber);
  const blade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.035, 1.9, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  blade.position.y = 1.1;
  const bladeHalo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 1.98, 10),
    new THREE.MeshBasicMaterial({ color: 0xff3d9a, transparent: true, opacity: 0.55, depthWrite: false })
  );
  bladeHalo.position.y = 1.1;
  saber.add(blade, bladeHalo);
  saber.rotation.x = Math.PI / 2;

  /* motion lines ring for the "fly" pose */
  const speedLines = new THREE.Group();
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0 });
  for (let i = 0; i < 14; i++) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.4 + Math.random() * 1.4, 0.03), lineMat);
    const a = (i / 14) * Math.PI * 2;
    l.position.set(Math.cos(a) * 1.9, 1.2 + Math.random() * 1.5, Math.sin(a) * 1.9);
    speedLines.add(l);
  }
  speedLines.traverse((o) => (o.userData.noPick = true));
  root.add(speedLines);

  root.position.y = -0.4;
  root.scale.setScalar(0.92);

  /* poses: joint angles in radians */
  const P = (o) => ({
    shR: [0, 0, -0.15], elR: [-0.5, 0, 0], shL: [0, 0, 0.15], elL: [-0.4, 0, 0],
    hipR: [0, 0, 0], kneeR: [0, 0, 0], hipL: [0, 0, 0], kneeL: [0, 0, 0],
    torso: [0, 0, 0], neck: [0, 0, 0], saber: 0.15, fly: 0, ...o,
  });
  const POSES = {
    idle: P({ shR: [0.1, 0, -0.25], elR: [-0.9, 0, 0], hipR: [0.1, 0, 0], kneeR: [0.15, 0, 0], neck: [0.1, 0.2, 0] }),
    salute: P({ shR: [-2.4, 0, -0.6], elR: [-1.9, 0, 0], neck: [0, -0.3, 0], torso: [0, 0.15, 0], saber: 0 }),
    saber: P({
      shR: [-2.7, 0, -0.35], elR: [-0.35, 0, 0], shL: [-0.8, 0, 0.35], elL: [-1.2, 0, 0],
      hipR: [-0.35, 0, 0.08], kneeR: [0.6, 0, 0], hipL: [0.35, 0, -0.08], kneeL: [0.2, 0, 0],
      torso: [0.05, -0.3, 0], neck: [0.05, 0.3, 0], saber: 1,
    }),
    fly: P({
      shR: [0.9, 0, -0.5], elR: [-0.4, 0, 0], shL: [-0.5, 0, 0.4], elL: [-1.2, 0, 0],
      hipR: [0.4, 0, 0.1], kneeR: [0.9, 0, 0], hipL: [-0.3, 0, -0.1], kneeL: [0.6, 0, 0],
      torso: [0.3, 0, 0], neck: [-0.25, 0, 0], saber: 0.6, fly: 1,
    }),
    slashA: P({
      shR: [-2.9, 0.3, -0.2], elR: [-0.7, 0, 0], shL: [-0.4, 0, 0.5], elL: [-1.3, 0, 0],
      hipR: [-0.2, 0, 0.1], kneeR: [0.4, 0, 0], hipL: [0.3, 0, -0.1], torso: [-0.1, 0.45, 0], neck: [0, -0.2, 0], saber: 1,
    }),
    slashB: P({
      shR: [-0.2, -0.4, -1.0], elR: [-0.1, 0, 0], shL: [0.3, 0, 0.6], elL: [-1.0, 0, 0],
      hipR: [-0.7, 0, 0.1], kneeR: [0.9, 0, 0], hipL: [0.6, 0, -0.1], kneeL: [0.3, 0, 0],
      torso: [0.25, -0.5, 0], neck: [-0.1, 0.35, 0], saber: 1,
    }),
    pointR: P({
      shR: [-0.15, 0, 1.45], elR: [-0.05, 0, 0], shL: [0.1, 0, 0.2], elL: [-0.6, 0, 0],
      torso: [0, 0.25, 0], neck: [0, 0.45, 0], hipR: [-0.1, 0, 0.12], hipL: [0.1, 0, -0.05], saber: 0,
    }),
    pointL: P({
      shL: [-0.15, 0, -1.45], elL: [-0.05, 0, 0], shR: [0.1, 0, -0.2], elR: [-0.6, 0, 0],
      torso: [0, -0.25, 0], neck: [0, -0.45, 0], hipL: [-0.1, 0, -0.12], hipR: [0.1, 0, 0.05], saber: 0.15,
    }),
    victory: P({
      shR: [-3.0, 0, -0.15], elR: [-0.15, 0, 0], shL: [0.2, 0, 0.4], elL: [-1.6, 0, 0],
      hipR: [0, 0, 0.12], hipL: [0, 0, -0.12], torso: [-0.08, 0.1, 0], neck: [-0.3, 0, 0], saber: 0.3,
    }),
  };
  const cur = JSON.parse(JSON.stringify(POSES.idle));
  let slashT = -1;
  let landT = -1;
  let cheerT = -1;
  const set = (g, v) => g.rotation.set(v[0], v[1], v[2]);

  return {
    root,
    lights: [
      [new THREE.HemisphereLight(0xffffff, 0x9aa4b8, 1.4)],
      [dirLight(new THREE.DirectionalLight(0xffffff, 2.2), 3, 5, 5)],
    ],
    outlined,
    feetY: gltf ? -1.72 : -2.1,
    ringColor: 0x111111,
    forcePose: null,
    slash() {
      slashT = 0;
    },
    land() {
      landT = 0;
    },
    cheer() {
      cheerT = 0;
    },
    look: { x: 0, y: 0 },
    update(t, dt, vel, poseA, poseB, mix) {
      let event = null;
      let A = POSES[poseA] || POSES.idle;
      let B = POSES[poseB] || A;
      let rate = 7;
      if (cheerT >= 0) {
        cheerT += dt;
        if (cheerT > 1.4) cheerT = -1;
        else A = B = POSES.victory;
      }
      if (this.forcePose) {
        A = B = POSES[this.forcePose];
        rate = 10;
      }
      if (slashT >= 0) {
        const before = slashT;
        slashT += dt;
        if (before < 0.2 && slashT >= 0.2) event = "slash";
        A = B = slashT < 0.2 ? POSES.slashA : POSES.slashB;
        rate = slashT < 0.2 ? 16 : 26;
        if (slashT > 0.75) slashT = -1;
      }
      /* landing squash & stretch */
      if (landT >= 0) {
        landT += dt;
        const q = Math.min(1, landT / 0.45);
        const sq = Math.sin(q * Math.PI) * (1 - q) * 0.9;
        root.scale.set(0.92 * (1 + sq * 0.35), 0.92 * (1 - sq * 0.4), 0.92 * (1 + sq * 0.35));
        if (q >= 1) landT = -1;
      }
      const k = 1 - Math.exp(-rate * dt);
      for (const key of Object.keys(cur)) {
        if (Array.isArray(cur[key])) {
          for (let i = 0; i < 3; i++) cur[key][i] += (lerp(A[key][i], B[key][i], mix) - cur[key][i]) * k;
        } else cur[key] += (lerp(A[key], B[key], mix) - cur[key]) * k;
      }
      const breathe = Math.sin(t * 2) * 0.03;
      set(arms[1].sh, cur.shR);
      set(arms[1].el, cur.elR);
      set(arms[-1].sh, cur.shL);
      set(arms[-1].el, cur.elL);
      set(legs[1].hip, cur.hipR);
      set(legs[1].knee, cur.kneeR);
      set(legs[-1].hip, cur.hipL);
      set(legs[-1].knee, cur.kneeL);
      set(torso, [cur.torso[0] + breathe, cur.torso[1], cur.torso[2]]);
      set(neck, cur.neck);
      neck.rotation.y += this.look.x * 0.55;
      neck.rotation.x += this.look.y * 0.3;
      legs[1].ankle.rotation.x = -cur.kneeR[0] * 0.4;
      legs[-1].ankle.rotation.x = -cur.kneeL[0] * 0.4;
      arms[1].sh.rotation.x += Math.sin(t * 2) * 0.04;
      arms[-1].sh.rotation.x -= Math.sin(t * 2) * 0.04;
      applyRig && applyRig();

      /* saber ignites (scale) and hums */
      const on = Math.max(0.001, cur.saber);
      blade.scale.y = bladeHalo.scale.y = on;
      blade.position.y = bladeHalo.position.y = 0.17 + 0.95 * on;
      bladeHalo.material.opacity = 0.45 + Math.sin(t * 40) * 0.1;
      saber.visible = cur.saber > 0.03;

      /* hover / fly */
      const speed = Math.min(Math.abs(vel), 3);
      hips.position.y =
        Math.sin(t * 1.8) * (0.04 + cur.fly * 0.1) +
        (cheerT >= 0 ? Math.abs(Math.sin(cheerT * Math.PI * 2.2)) * 0.4 * (1 - cheerT / 1.4) : 0);
      flames.forEach((f, i) => f.scale.setScalar(0.35 + cur.fly * 0.9 + speed * 0.25 + Math.sin(t * 35 + i) * 0.08));
      lineMat.opacity = Math.min(0.8, cur.fly * 0.5 + speed * 0.25);
      speedLines.children.forEach((l, i) => {
        l.position.y = 3 - ((t * 6 + i * 0.7) % 5);
      });
      eyeGlow.material.opacity = 0.6 + Math.sin(t * 3) * 0.3;
      return event;
    },
  };
}

/* ================================================================ SCENE */
const WIPE_EVENT = "da-theme-wipe";
const NO_PICK =
  'a, button, input, textarea, select, label, [role="button"], p, h1, h2, h3, h4, li, span, nav, header, .manga-panel, .card-sway';

export function createMascot(canvas, { isManga, onFrame, onEvent }) {
  const small = window.matchMedia("(max-width: 767px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !small, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  TONE_DPR.value = renderer.getPixelRatio();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.9, 10.5);
  camera.lookAt(0, 0.4, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(neonCityEnv(), 0.03).texture;
  pmrem.dispose();

  /* neon bloom for the cyber car (skipped on phones) */
  let composer = null;
  if (!small) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.3, 0.6));
    composer.addPass(new OutputPass());
  }

  const models = { cyber: buildCar(), manga: buildMecha() };
  const holder = new THREE.Group();
  scene.add(holder);
  const pickables = {};
  const mount = (name, m) => {
    m.group = new THREE.Group();
    m.group.add(m.root);
    m.lights.forEach(([l]) => m.group.add(l));
    m.group.visible = false;
    holder.add(m.group);
    pickables[name] = [];
    m.root.traverse((o) => {
      let skip = false;
      for (let p = o; p; p = p.parent) if (p.userData.noPick) skip = true;
      if (o.isMesh && o.visible && !skip) pickables[name].push(o);
    });
  };
  for (const [name, m] of Object.entries(models)) mount(name, m);

  /* swap the hand-built mecha for the rigged model once it has loaded */
  let disposed = false;
  let mechaPending = true;
  let mechaStarted = false;
  const loadMecha = () => {
    if (mechaStarted) return;
    mechaStarted = true;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      MECHA_URL,
      (gltf) => {
        if (disposed) return;
        try {
          const next = buildMecha(gltf);
          const old = models.manga;
          holder.remove(old.group);
          old.group.traverse((o) => o.geometry && o.geometry.dispose());
          models.manga = next;
          mount("manga", next);
          next.root.updateMatrixWorld(true);
          renderer.compile(scene, camera);
        } catch (err) {
          console.warn("[mascot] rigged mecha unavailable, keeping the fallback:", err);
        }
        mechaPending = false;
      },
      undefined,
      () => (mechaPending = false)
    );
  };
  /* cyber visitors only warm the HTTP cache; the model is built when they switch theme,
     so parsing/rig setup never lands in the middle of a scroll */
  const mechaTimer = isManga()
    ? (loadMecha(), 0)
    : setTimeout(() => fetch(MECHA_URL).catch(() => {}), 3000);

  /* shockwave ring (car arrival / mecha landing) */
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1, 48),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  let ringT = -1;
  const pulseRing = (m) => {
    ringT = 0;
    ring.material.color.setHex(m.ringColor);
    ring.material.blending = m === models.cyber ? THREE.AdditiveBlending : THREE.NormalBlending;
    ring.material.needsUpdate = true;
    ring.position.y = m.feetY;
  };

  /* section anchors (document offsets), refreshed on resize / layout changes */
  let anchors = [];
  const measure = () => {
    anchors = SECTIONS.map((id) => {
      const el = document.getElementById(id) || (id === "footer" ? document.querySelector("footer") : null);
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    }).filter((v) => v !== null);
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const w = Math.round(canvas.clientWidth || r.width);
    const h = Math.round(canvas.clientHeight || r.height);
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
    }
    OUTLINE_RES.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
    OUTLINE_PX.value = 2.4 * renderer.getPixelRatio();
    camera.aspect = w / h || 1;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  /* scroll position → fractional section index */
  const sectionIndex = () => {
    const y = window.scrollY + window.innerHeight * 0.45;
    if (!anchors.length) return 0;
    let i = 0;
    while (i < anchors.length - 1 && y >= anchors[i + 1]) i++;
    if (i >= anchors.length - 1) return anchors.length - 1;
    const f = (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]);
    /* hold each pose for most of its section, travel during the last 35% */
    return i + smooth(Math.min(1, Math.max(0, (f - 0.65) / 0.35)));
  };

  let theme = isManga() ? "manga" : "cyber";
  const state = { x: 0.5, y: 0.8, s: 1, ry: 0, rx: 0, o: 0, spin: 0, dx: 0, dy: 0, top: false, hint: false, si: 0 };

  /* ---------- pointer: hover, drag-to-spin, click actions ---------- */
  const mouse = { x: 0, y: 0, cx: -1, cy: -1 };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let tr = null; // theme-change transition
  let pending = null;
  let hot = false;
  let drag = null;
  let userSpin = 0;
  let spinVel = 0;
  let interacted = false;
  try {
    interacted = localStorage.getItem("da-mascot-hint") === "1";
  } catch {
    /* ignore */
  }

  const hitTest = (e) => {
    if (tr || state.o < 0.4) return false;
    if (e.target && e.target.closest && e.target.closest(NO_PICK)) return false;
    const r = canvas.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return false;
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects(pickables[theme], false).length > 0;
  };
  const setHot = (v) => {
    if (v === hot) return;
    hot = v;
    document.documentElement.classList.toggle("mascot-hot", v);
  };
  const centre = () => {
    const r = canvas.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width };
  };
  const markInteracted = () => {
    if (interacted) return;
    interacted = true;
    try {
      localStorage.setItem("da-mascot-hint", "1");
    } catch {
      /* ignore */
    }
  };
  const act = () => {
    markInteracted();
    const m = models[theme];
    if (theme === "cyber") {
      m.boost();
      onEvent && onEvent("boost", centre());
    } else m.slash();
  };

  const onMove = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    mouse.cx = e.clientX;
    mouse.cy = e.clientY;
    if (drag) {
      const d = e.clientX - drag.lastX;
      drag.lastX = e.clientX;
      drag.total += Math.abs(d);
      userSpin += d * 0.012;
      spinVel = d * 0.012 * 60;
      if (drag.total > 6) document.documentElement.classList.add("mascot-grabbing");
    } else pending = e;
  };
  const onDown = (e) => {
    if (e.button !== 0 || !hitTest(e)) return;
    e.preventDefault();
    drag = { lastX: e.clientX, total: 0 };
    spinVel = 0;
  };
  const onUp = () => {
    if (!drag) return;
    if (drag.total <= 6) act();
    else markInteracted();
    drag = null;
    document.documentElement.classList.remove("mascot-grabbing");
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);

  /* ---------- theme change: old model flees, new one makes an entrance ---------- */
  const onWipe = (e) => {
    if (e.detail === "light") loadMecha();
    if (reduced) return;
    tr = { t: 0, from: theme, to: e.detail === "light" ? "manga" : "cyber", arrived: false };
    if (theme === "cyber") models.cyber.boost();
    setHot(false);
  };
  window.addEventListener(WIPE_EVENT, onWipe);

  /* ---------- reacting to the page (project picked, skill hovered) ---------- */
  let focus = null;
  let lastPeek = 0;
  const onFocus = (e) => {
    const { type, el } = e.detail || {};
    if (tr || drag || !el || state.o < 0.4) return;
    const now = performance.now();
    if (type === "peek" && (now - lastPeek < 900 || (focus && focus.type === "focus"))) return;
    if (type === "peek") lastPeek = now;
    const r = el.getBoundingClientRect();
    const c = canvas.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;
    const cx = c.left + c.width / 2;
    const cy = c.top + c.height / 2;
    focus = {
      type,
      t: 0,
      dur: type === "focus" ? 1.9 : 1.2,
      dir: tx >= cx ? 1 : -1,
      pitch: clamp((cy - ty) / window.innerHeight, -0.6, 0.6),
    };
    if (type === "focus" && onEvent) onEvent(theme === "cyber" ? "scan" : "point", { ...centre(), rect: { left: r.left, top: r.top, width: r.width, height: r.height } });
  };
  window.addEventListener("da-mascot", onFocus);

  const transition = (dt) => {
    state.dx = 0;
    state.dy = 0;
    state.top = false;
    state.force = null;
    models.manga.forcePose = null;
    if (!tr) return 0;
    tr.t += dt;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let extraSpin = 0;
    if (theme === tr.from && theme !== tr.to) {
      /* exit: run ahead of the page wipe */
      const p = Math.min(1, tr.t / 0.42);
      state.top = true;
      if (theme === "cyber") {
        state.dx = p * p * 1.4 * vw;
        state.dy = -p * p * 0.2 * vh;
      } else {
        models.manga.forcePose = "fly";
        state.dy = -p * p * 1.3 * vh;
      }
      if (tr.t > 1) tr = null;
    } else if (theme === tr.to) {
      const p = (tr.t - 0.95) / 0.5;
      if (p < 0) {
        state.force = 0;
      } else if (theme === "manga") {
        const q = Math.min(1, p);
        models.manga.forcePose = q < 0.85 ? "fly" : null;
        state.dy = -(1 - q * q) * 1.1 * vh;
        if (q >= 1 && !tr.arrived) {
          tr.arrived = true;
          models.manga.land();
          pulseRing(models.manga);
          onEvent && onEvent("land", centre());
        }
      } else {
        const q = Math.min(1, p);
        const e = 1 - Math.pow(1 - q, 3);
        state.dx = -(1 - e) * 1.2 * vw;
        state.dy = -Math.sin(q * Math.PI) * 0.12 * vh;
        extraSpin = (1 - e) * Math.PI;
        if (q >= 1 && !tr.arrived) {
          tr.arrived = true;
          onEvent && onEvent("arrive", centre());
        }
      }
      if (tr.t > 2.2) tr = null;
    } else if (tr.t > 2.5) tr = null;
    return extraSpin;
  };

  /* ---------- main loop ---------- */
  let lastScroll = window.scrollY;
  let vel = 0;
  let raf = 0;
  let last = performance.now();
  let t = 0;
  let running = false;
  let slowT = 0.016;
  let lastSec = -1;
  let lastCheer = -1e9;
  const started = performance.now();

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    /* adaptive quality: drop the bloom pass on machines that can't keep up */
    slowT = damp(slowT, dt, 1.5, dt);
    if (composer && theme === "cyber" && now - started > 4000 && slowT > 0.024) {
      composer.dispose();
      composer = null;
    }
    t += reduced ? dt * 0.3 : dt;

    const m = models[theme];
    for (const mm of Object.values(models)) mm.group.visible = mm === m;
    scene.environment = theme === "cyber" ? envMap : null;

    /* scroll velocity (screens / second), smoothed */
    const sy = window.scrollY;
    const rawVel = (sy - lastScroll) / Math.max(1, window.innerHeight) / Math.max(dt, 1e-3);
    lastScroll = sy;
    vel = damp(vel, Math.max(-4, Math.min(4, rawVel)), 6, dt);

    const keys = KEYS[theme];
    const si = Math.min(sectionIndex(), keys.length - 1);
    const i0 = Math.floor(si);
    const i1 = Math.min(i0 + 1, keys.length - 1);
    const f = si - i0;
    const A = keys[i0];
    const B = keys[i1];
    const k = 7;
    /* during transitions the model arcs across the screen instead of sliding straight */
    const arc = Math.sin(f * Math.PI) * -0.12;
    state.x = damp(state.x, lerp(A.x, B.x, f), k, dt);
    state.y = damp(state.y, lerp(A.y, B.y, f) + arc, k, dt);
    state.s = damp(state.s, lerp(A.s, B.s, f), k, dt);
    state.ry = damp(state.ry, lerp(A.ry, B.ry, f), 4, dt);
    state.rx = damp(state.rx, lerp(A.rx, B.rx, f), 4, dt);
    state.o = damp(state.o, lerp(A.o, B.o, f), 5, dt);
    state.spin += vel * dt * (theme === "cyber" ? 0.6 : 0.35);
    state.spin = damp(state.spin, 0, 1.2, dt);
    state.si = si;

    const extraSpin = transition(dt);
    /* manga visitors: hold the reveal briefly so the fallback doesn't pop into the real model */
    if (theme === "manga" && mechaPending && t < 6) state.force = 0;

    /* cheer once each time the achievements section comes into view */
    /* wait until the model has actually arrived in the section before celebrating */
    const near = Math.round(si);
    const settled = Math.abs(si - near) < 0.02 && Math.abs(state.x - keys[near].x) < 0.03 && Math.abs(state.y - keys[near].y) < 0.04;
    const sec = settled ? near : lastSec;
    if (sec !== lastSec) {
      if (sec === 4 && !tr && now - lastCheer > 3000) {
        lastCheer = now;
        if (theme === "cyber") models.cyber.alert();
        else models.manga.cheer();
        onEvent && onEvent("cheer", centre());
      }
      lastSec = sec;
    }

    /* focus envelope: ease in, hold, ease out */
    let fw = 0;
    if (focus) {
      focus.t += dt;
      fw = smooth(clamp(focus.t / 0.25, 0, 1)) * smooth(clamp((focus.dur - focus.t) / 0.4, 0, 1));
      if (focus.t >= focus.dur) focus = null;
    }

    /* drag spin with inertia, settling on the nearest full turn */
    if (!drag) {
      spinVel *= Math.exp(-3 * dt);
      userSpin += spinVel * dt;
      if (Math.abs(spinVel) < 0.6) userSpin = damp(userSpin, Math.round(userSpin / (Math.PI * 2)) * Math.PI * 2, 2.5, dt);
    }

    let yaw = state.ry + state.spin + userSpin + extraSpin + mouse.x * 0.25 + (reduced ? 0 : Math.sin(t * 0.4) * 0.08);
    if (focus) {
      /* turn toward the target: the car points its nose, the mecha squares up to the screen */
      let want = theme === "cyber" ? (focus.dir > 0 ? -0.35 : Math.PI + 0.35) : focus.dir * 0.3;
      want += Math.round((yaw - want) / (Math.PI * 2)) * Math.PI * 2;
      yaw = lerp(yaw, want, fw);
    }
    holder.rotation.y = yaw;
    state.front = theme === "manga" && !!focus && focus.type === "focus";
    holder.rotation.x = state.rx + mouse.y * 0.08;

    if (theme === "cyber") {
      models.cyber.scanW = focus ? fw * (focus.type === "focus" ? 1 : 0.6) : 0;
      models.cyber.scanPitch = focus ? focus.pitch * 0.6 : 0;
    } else {
      const mm = models.manga;
      if (focus && focus.type === "focus" && focus.t < focus.dur - 0.35 && !mm.forcePose) mm.forcePose = focus.dir > 0 ? "pointR" : "pointL";
      /* head follows the cursor (or the focused element) */
      const c = canvas.getBoundingClientRect();
      let lx = mouse.cx < 0 ? 0 : clamp((mouse.cx - (c.left + c.width / 2)) / (window.innerWidth * 0.4), -1, 1);
      let ly = mouse.cy < 0 ? 0 : clamp((mouse.cy - (c.top + c.height * 0.3)) / (window.innerHeight * 0.5), -1, 1);
      if (focus) {
        lx = lerp(lx, focus.dir * 0.4, fw);
        ly = lerp(ly, -focus.pitch, fw);
      }
      mm.look.x = damp(mm.look.x, lx, 6, dt);
      mm.look.y = damp(mm.look.y, ly, 6, dt);
    }

    const ev = m.update(t, dt, reduced ? 0 : vel, A.pose, B.pose, f);
    if (ev === "slash") onEvent && onEvent("slash", centre());

    if (ringT >= 0) {
      ringT += dt;
      const q = Math.min(1, ringT / 0.6);
      ring.scale.setScalar(0.4 + q * 3.2);
      ring.material.opacity = (1 - q) * 0.9;
      if (q >= 1) ringT = -1;
    }
    ring.visible = ringT >= 0;

    if (pending) {
      setHot(hitTest(pending));
      pending = null;
    }
    state.hint = !interacted && !tr && si < 0.4;

    if (composer && theme === "cyber") composer.render();
    else renderer.render(scene, camera);
    onFrame && onFrame(state);
  };

  const start = () => {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  start();

  return {
    setTheme(manga) {
      theme = manga ? "manga" : "cyber";
      if (manga) loadMecha();
    },
    measure,
    dispose() {
      disposed = true;
      clearTimeout(mechaTimer);
      stop();
      ro.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener(WIPE_EVENT, onWipe);
      window.removeEventListener("da-mascot", onFocus);
      document.removeEventListener("visibilitychange", onVis);
      document.documentElement.classList.remove("mascot-hot", "mascot-grabbing");
      scene.traverse((o) => {
        o.geometry && o.geometry.dispose();
        if (o.material) {
          o.material.map && o.material.map.dispose();
          o.material.dispose();
        }
      });
      envMap.dispose();
      composer && composer.dispose();
      renderer.dispose();
    },
  };
}
