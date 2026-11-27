// Lab 8a, "Where the electrodes are": a real brain (the CC0 atlas the Brain Atlas game uses,
// OpenNeuro ds006128 sub-01, see /games/brain-atlas/model/THIRD_PARTY_NOTICES.md) inside a
// simplified head, with the midline electrodes of the 10-20 system and the two pairs this
// recording uses. Markup: signal-lab shortcode "head".
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const box = document.getElementById("eh");
if (box) {
  // Load the 10 MB model only when the figure comes into view.
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); start(box); } }, { rootMargin: "300px" });
  io.observe(box);
}

function start(box) {
  const canvas = box.querySelector("canvas"), info = box.querySelector(".eh-info"), status = box.querySelector(".eh-status");
  const root = document.querySelector(".edflab");
  const css = (v) => getComputedStyle(root || document.documentElement).getPropertyValue(v).trim();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 5000);
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x1a1f2b, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-1, 2, 2); scene.add(key);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.enablePan = false;

  // Midline electrodes of the 10-20 system: % of the way from nasion (front) over the top to inion (back).
  const MIDLINE = [["Fpz", 10], ["Fz", 30], ["Cz", 50], ["Pz", 70], ["Oz", 90]];
  const PAIRS = {
    "Pz-Oz": { a: "Pz", b: "Oz", lobes: ["parietal-lobe", "occipital-lobe"], color: "#7dd3a8",
      text: "Pz-Oz: Pz on the top-back of the head, Oz at the back, above the bump of the skull. Pz sits over the parietal lobe, Oz over the occipital lobe. The value is Pz minus Oz: the first number of the awake page in Lab 8a is −3.14 µV." },
    "Fpz-Cz": { a: "Fpz", b: "Cz", lobes: ["prefrontal-cortex", "frontal-lobe"], color: "#e05d9a",
      text: "Fpz-Cz: Fpz low on the forehead, over the front of the frontal lobe; Cz on the very top of the head, in the central region. It is the other EEG channel in the same file, recorded at the same moments: Fpz minus Cz." },
    "one": { a: "Pz", b: null, lobes: [], color: "#ffb454",
      text: "One electrode alone gives no number. A voltage is always the difference between two points, like a battery tester needs both of its wires. So every EEG channel is a pair (or one electrode against a shared reference)." }
  };
  const LOBE_COLORS = { "frontal-lobe": 0x5b9bd5, "prefrontal-cortex": 0x7fb0e6, "parietal-lobe": 0x9b8cff, "occipital-lobe": 0x7dd3a8, "temporal-lobe": 0xf2c14e, cerebellum: 0xff9f6b, "brain-stem": 0x94a0b4 };

  let center = new THREE.Vector3(), R = new THREE.Vector3(1, 1, 1), lobeMeshes = {}, electrodes = {}, pairGroup = new THREE.Group();
  scene.add(pairGroup);

  status.textContent = "Loading the brain model (10 MB)…";
  new GLTFLoader().load("/games/brain-atlas/model/brain-atlas.glb", (gltf) => {
    const brain = gltf.scene;
    brain.traverse((o) => {
      if (!o.isMesh) return;
      const n = o.name;
      if (n === "unified-cortex" || n.startsWith("hit-proxy--") || !(n in LOBE_COLORS)) { o.visible = false; return; }
      o.material = new THREE.MeshStandardMaterial({ color: LOBE_COLORS[n], roughness: 0.75, metalness: 0, transparent: true, opacity: 0.35 });
      lobeMeshes[n] = o;
    });
    scene.add(brain);
    const bb = new THREE.Box3(); Object.values(lobeMeshes).forEach((m) => bb.expandByObject(m));
    bb.getCenter(center); const size = new THREE.Vector3(); bb.getSize(size);
    // A simplified head: an ellipsoid a little larger than the brain. Real heads differ; positions are approximate.
    R.set(size.x * 0.5 * 1.16, size.y * 0.5 * 1.2, size.z * 0.5 * 1.12);
    const scalp = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshPhysicalMaterial({ color: 0xdfe8f5, transparent: true, opacity: 0.12, roughness: 0.4, side: THREE.DoubleSide, depthWrite: false }));
    scalp.scale.copy(R); scalp.position.copy(center); scene.add(scalp);
    // the midline from nasion to inion, over the top
    const pts = []; for (let k = 0; k <= 64; k++) pts.push(onScalp(k / 64 * 100));
    const midline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0x94a0b4, dashSize: R.y * 0.04, gapSize: R.y * 0.03 }));
    midline.computeLineDistances(); scene.add(midline);
    [["nasion (bridge of the nose)", 0], ["inion (bump at the back of the skull)", 100]].forEach(([t, p]) => { const s = label(t, "#94a0b4", 0.09); s.position.copy(onScalp(p, 1.12)); scene.add(s); });
    MIDLINE.forEach(([name, p]) => {
      const pos = onScalp(p, 1.0);
      const m = new THREE.Mesh(new THREE.SphereGeometry(R.y * 0.065, 24, 16), new THREE.MeshStandardMaterial({ color: 0xcfd8e6, emissive: 0x333a48, metalness: 0.4, roughness: 0.35 }));
      m.position.copy(pos);
      scene.add(m);
      const l = label(name + "  " + p + "%", "#e7ebf2", 0.14); l.position.copy(onScalp(p, 1.2)); scene.add(l);
      electrodes[name] = m;
    });
    camera.position.copy(center).add(new THREE.Vector3(R.x * 5.4, R.y * 1.1, R.z * -0.5));
    controls.target.copy(center); controls.minDistance = R.y * 2.2; controls.maxDistance = R.y * 9; controls.update();
    status.textContent = "Drag to turn the head.";
    choose("Pz-Oz");
  }, undefined, () => { status.textContent = "The 3D model could not load. The text above says the same in words."; });

  function onScalp(pct, lift = 1) {
    const th = pct / 100 * Math.PI;                        // 0 = front (nasion), π = back (inion), over the top
    return new THREE.Vector3(0, Math.sin(th) * R.y * lift, Math.cos(th) * R.z * lift).add(center);
  }
  function label(text, color, h) {
    const cv = document.createElement("canvas"), g = cv.getContext("2d"); g.font = "600 56px IBM Plex Sans, system-ui, sans-serif";
    cv.width = Math.ceil(g.measureText(text).width + 30); cv.height = 80;
    g.font = "600 56px IBM Plex Sans, system-ui, sans-serif"; g.fillStyle = "rgba(10,13,19,.7)"; g.fillRect(0, 8, cv.width, 66); g.fillStyle = color; g.textBaseline = "middle"; g.fillText(text, 15, 42);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
    const hh = h * R.y; s.scale.set(hh * cv.width / cv.height, hh, 1); s.renderOrder = 10; return s;
  }
  function choose(key) {
    const p = PAIRS[key];
    box.querySelectorAll(".eh-pairs button").forEach((b) => b.classList.toggle("on", b.dataset.pair === key));
    Object.entries(lobeMeshes).forEach(([n, m]) => { const on = p.lobes.includes(n); m.material.opacity = p.lobes.length ? (on ? 0.95 : 0.16) : 0.35; });
    Object.entries(electrodes).forEach(([n, m]) => { const on = n === p.a || n === p.b; m.material.color.set(on ? p.color : 0xcfd8e6); m.material.emissive.set(on ? p.color : 0x333a48); m.material.emissiveIntensity = on ? 0.6 : 1; m.scale.setScalar(on ? 1.35 : 1); });
    pairGroup.clear();
    if (p.b) {
      // the "wire" from each electrode to the amplifier, which subtracts one from the other
      const ea = electrodes[p.a].position, eb = electrodes[p.b].position;
      const amp = ea.clone().lerp(eb, 0.5).sub(center).normalize().multiplyScalar(R.y * 1.45).add(center); amp.x += R.x * 1.1;
      [p.a, p.b].forEach((n) => {
        const e = electrodes[n].position, mid = e.clone().lerp(amp, 0.5).add(new THREE.Vector3(0, R.y * 0.3, 0));
        const curve = new THREE.QuadraticBezierCurve3(e, mid, amp);
        pairGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, R.y * 0.02, 8), new THREE.MeshStandardMaterial({ color: p.color })));
      });
      const ampBox = new THREE.Mesh(new THREE.BoxGeometry(R.y * 0.5, R.y * 0.28, R.y * 0.28), new THREE.MeshStandardMaterial({ color: 0x3a4766, emissive: 0x1a2236, metalness: 0.2, roughness: 0.5 }));
      ampBox.position.copy(amp); pairGroup.add(ampBox);
      const l = label("amplifier: " + p.a + " − " + p.b, p.color, 0.12); l.position.copy(amp).add(new THREE.Vector3(0, R.y * 0.3, 0)); pairGroup.add(l);
    } else {
      const l = label("Pz alone: ? µV", p.color, 0.13); l.position.copy(onScalp(70, 1.45)); pairGroup.add(l);
    }
    info.textContent = p.text;
  }
  box.querySelectorAll(".eh-pairs button").forEach((b) => b.addEventListener("click", () => choose(b.dataset.pair)));

  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(box);
  function loop() {
    if (!visible) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
