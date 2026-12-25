import { THREE, configureLabRenderer, createLabStudio, createBanglaLabel } from './visuals.js?v=20261225-1';
import { createLabEngine } from './engine.js?v=20261225-1';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js';

const ID = 'hsc-b-skeleton';
let cleanup = null;

const BONE_TERMS = [
  [/femur/i, 'উরুর হাড়', 'Femur'],
  [/patella/i, 'হাঁটুর চাকতি', 'Patella'],
  [/tibia/i, 'টিবিয়া', 'Tibia'],
  [/fibula/i, 'ফিবুলা', 'Fibula'],
  [/humerus/i, 'বাহুর হাড়', 'Humerus'],
  [/radius/i, 'রেডিয়াস', 'Radius'],
  [/ulna/i, 'আলনা', 'Ulna'],
  [/scapula/i, 'স্ক্যাপুলা', 'Scapula'],
  [/clavicle/i, 'কলারবোন', 'Clavicle'],
  [/sternum/i, 'বুকের মাঝের হাড়', 'Sternum'],
  [/rib/i, 'পাঁজরের হাড়', 'Rib'],
  [/vertebra|vertebrae/i, 'মেরুদণ্ডের কশেরুকা', 'Vertebra'],
  [/sacrum/i, 'স্যাক্রাম', 'Sacrum'],
  [/coccyx/i, 'ককসিক্স', 'Coccyx'],
  [/mandible/i, 'নিচের চোয়াল', 'Mandible'],
  [/maxilla/i, 'উপরের চোয়াল', 'Maxilla'],
  [/skull|cranium/i, 'করোটি', 'Skull'],
  [/pelvis|ilium|ischium|pubis/i, 'শ্রোণিচক্র', 'Pelvis'],
  [/carpal/i, 'কবজির হাড়', 'Carpal'],
  [/metacarpal/i, 'হাতের তালুর হাড়', 'Metacarpal'],
  [/phalanges|phalanx/i, 'আঙুলের হাড়', 'Phalanx'],
  [/tarsal/i, 'গোড়ালির হাড়', 'Tarsal'],
  [/metatarsal/i, 'পায়ের পাতার হাড়', 'Metatarsal'],
  [/hyoid/i, 'হাইয়য়েড হাড়', 'Hyoid'],
  [/nasal/i, 'নাসার হাড়', 'Nasal'],
  [/zygomatic/i, 'গণ্ডাস্থি', 'Zygomatic'],
  [/temporal/i, 'টেম্পোরাল হাড়', 'Temporal'],
  [/parietal/i, 'প্যারাইটাল হাড়', 'Parietal'],
  [/frontal/i, 'ফ্রন্টাল হাড়', 'Frontal'],
  [/occipital/i, 'অক্সিপিটাল হাড়', 'Occipital']
];

function boneNames(raw) {
  const clean = raw.replace(/^OB/i, '').replace(/[_-]+/g, ' ').replace(/\.(l|r)$/i, match => match.toUpperCase()).trim();
  const found = BONE_TERMS.find(([pattern]) => pattern.test(clean));
  if (found) return { bn: found[1], en: found[2] + ( /\.L$/i.test(clean) ? ' (Left)' : /\.R$/i.test(clean) ? ' (Right)' : '' ) };
  return { bn: 'হাড়ের গঠন', en: clean || 'Bone structure' };
}

export function mount(item) {
  if (!item || item.id !== ID) throw new Error('Experiment route mismatch: ' + ID);
  cleanup?.();
  const host = document.querySelector('#lab3d');
  const root = host?.closest('.faraday-experiment-shell');
  if (!host || !root) throw new Error('Skeleton lab shell is not ready');

  const info = root.querySelector('.faraday-experiment-info');
  const controls = root.querySelector('.faraday-experiment-controls');
  if (controls) controls.hidden = true;
  const genericTutorial = root.querySelector('.faraday-tutorial-strip');
  if (genericTutorial) genericTutorial.hidden = true;
  for (const [id, value] of [['formula','মানব কঙ্কালতন্ত্র'],['explanation','হাড় আলাদা করে ধরুন, টেনে বের করুন এবং হাত ঘুরিয়ে ঘোরান।'],['result','মডেল লোড হচ্ছে…'],['unit','Z-ANATOMY · 3D']]) {
    const el = root.querySelector('#' + id);
    if (el) el.textContent = value;
  }

  const panel = document.createElement('section');
  panel.className = 'skeleton-learning-panel';
  panel.innerHTML = '<div class="skeleton-panel-kicker">INTERACTIVE OSTEOLOGY</div><div class="skeleton-panel-title">হাড় শনাক্ত করুন <span>IDENTIFY A BONE</span></div><div class="skeleton-selected" aria-live="polite"><strong id="skeleton-bn">কোনো হাড় নির্বাচন করা হয়নি</strong><span id="skeleton-en">No bone selected</span></div><div class="skeleton-instructions"><b id="skeleton-step-title">ধাপ ১ · মডেল দেখুন</b><p id="skeleton-step-bn">ক্যামেরা চালু করুন। হাতের তর্জনী ও বৃদ্ধাঙ্গুলি কাছে এনে কোনো হাড় ধরুন।</p><small id="skeleton-step-en">Enable the camera. Pinch your thumb and index finger to grab an individual bone.</small></div><div class="skeleton-progress"><i class="active"></i><i></i><i></i></div><div class="skeleton-controls-hint">PINCH · DRAG · TWIST · RELEASE</div>';
  if (info) info.append(panel);
  const style = document.createElement('style');
  style.textContent = '.skeleton-learning-panel{margin-top:15px;padding:15px;border:1px solid rgba(124,228,199,.2);border-radius:14px;background:rgba(7,24,27,.88);color:#e4f8f1}.skeleton-panel-kicker{font:9px monospace;letter-spacing:.16em;color:#7fd9bd}.skeleton-panel-title{display:flex;justify-content:space-between;gap:8px;margin:9px 0 12px;font-weight:700;font-size:14px}.skeleton-panel-title span{font:9px monospace;color:#8aa79d}.skeleton-selected{display:flex;flex-direction:column;gap:4px;padding:11px;border-radius:9px;background:rgba(124,228,199,.07)}.skeleton-selected strong{font-size:16px}.skeleton-selected span{font:10px monospace;color:#8fdcc5}.skeleton-instructions{margin-top:13px}.skeleton-instructions b{font-size:12px;color:#f0c38c}.skeleton-instructions p{font-size:11px;line-height:1.6;margin:7px 0;color:#d1e4dc}.skeleton-instructions small{display:block;font-size:9px;line-height:1.5;color:#8daaa0}.skeleton-progress{display:flex;gap:5px;margin-top:13px}.skeleton-progress i{height:3px;flex:1;border-radius:5px;background:rgba(255,255,255,.12)}.skeleton-progress i.active{background:#7fe2c5;box-shadow:0 0 8px #7fe2c566}.skeleton-controls-hint{margin-top:10px;font:8px monospace;letter-spacing:.1em;color:#7ea99a}.skeleton-bone-tag{position:absolute;z-index:9;left:12px;bottom:12px;padding:8px 11px;border:1px solid rgba(127,226,197,.24);border-radius:9px;background:rgba(5,20,22,.82);color:#c9f3e4;font:10px monospace;pointer-events:none}.skeleton-loading{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:rgba(5,17,20,.72);color:#c9f3e4;font:11px monospace;letter-spacing:.08em;text-align:center;padding:20px}.skeleton-loading.error{color:#ffc5a8}';
  root.append(style);

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(34, host.clientWidth / Math.max(1, host.clientHeight), .05, 100);
  camera.position.set(0, .2, 8.4);
  camera.lookAt(0, 0, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  configureLabRenderer(renderer, host);
  renderer.domElement.classList.add('lab3d-renderer');
  renderer.domElement.style.touchAction = 'none';
  host.appendChild(renderer.domElement);
  const studio = createLabStudio(scene, renderer, host, 0x80d9bf);

  const grid = new THREE.GridHelper(10, 30, 0x28665a, 0x173a36);
  grid.position.y = -2.05;
  grid.material.transparent = true;
  grid.material.opacity = .18;
  scene.add(grid);

  const loading = document.createElement('div');
  loading.className = 'skeleton-loading';
  loading.textContent = 'LOADING ORIGINAL Z-ANATOMY SKELETON · PLEASE WAIT';
  host.append(loading);
  const selectedBn = panel.querySelector('#skeleton-bn');
  const selectedEn = panel.querySelector('#skeleton-en');
  const stepTitle = panel.querySelector('#skeleton-step-title');
  const stepBn = panel.querySelector('#skeleton-step-bn');
  const stepEn = panel.querySelector('#skeleton-step-en');
  const progress = [...panel.querySelectorAll('.skeleton-progress i')];
  const tag = document.createElement('div');
  tag.className = 'skeleton-bone-tag';
  tag.textContent = '257 SOURCE MESHES · INDIVIDUAL PICKUP';
  host.append(tag);

  let disposed = false, modelRoot = null, bones = [], held = null, hover = null;
  let raf = 0, completed = new Set(), activeStep = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE.Vector3();
  const dragOffset = new THREE.Vector3();
  const home = new Map();
  const tempBox = new THREE.Box3();
  const tempSize = new THREE.Vector3();
  const tempCenter = new THREE.Vector3();
  const nameFor = mesh => boneNames(mesh.name || mesh.parent?.name || 'Bone');

  function updateStep(index) {
    activeStep = Math.max(activeStep, index);
    const steps = [
      ['ধাপ ১ · হাড় ধরুন','কোনো একটি হাড়ের ওপর কার্সর আনুন, তারপর pinch করে ধরুন।','Hover over an individual bone, then pinch to grab it.'],
      ['ধাপ ২ · হাড় টেনে বের করুন','ধরা হাড়টি কঙ্কাল থেকে বাইরে টেনে আনুন।','Drag the selected bone away from the skeleton.'],
      ['ধাপ ৩ · হাড় ঘোরান ও বসান','হাতের কবজি ঘুরিয়ে হাড়টি ঘোরান, তারপর ছেড়ে দিন।','Rotate your wrist to turn the bone, then release it.']
    ];
    const s = steps[Math.min(2, activeStep)];
    stepTitle.textContent = s[0]; stepBn.textContent = s[1]; stepEn.textContent = s[2];
    progress.forEach((el, i) => el.classList.toggle('active', i <= activeStep));
  }
  function project(x, y) {
    pointer.set((x / Math.max(1, host.clientWidth)) * 2 - 1, -(y / Math.max(1, host.clientHeight)) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }
  function hitBone(x, y) {
    project(x, y);
    const hits = raycaster.intersectObjects(bones, false);
    return hits.find(hit => hit.object.visible)?.object || null;
  }
  function worldOnPlane(x, y, z) {
    project(x, y);
    dragPlane.constant = z;
    return raycaster.ray.intersectPlane(dragPlane, hitPoint) ? hitPoint.clone() : null;
  }
  function selectBone(mesh) {
    held = mesh;
    const names = nameFor(mesh);
    selectedBn.textContent = names.bn;
    selectedEn.textContent = names.en;
    tag.textContent = names.en.toUpperCase() + ' · GRABBED';
    const p = mesh.getWorldPosition(new THREE.Vector3());
    const cursorWorld = worldOnPlane(lastPoint.x, lastPoint.y, p.z);
    if (cursorWorld) dragOffset.copy(p).sub(cursorWorld);
    updateStep(0);
  }
  let lastPoint = { x: 0, y: 0 };
  function beginDrag(x, y) {
    lastPoint = { x, y };
    const target = hitBone(x, y);
    if (!target) return;
    selectBone(target);
    target.userData.dragging = true;
    target.userData.returning = false;
    target.userData.dragStart = target.position.clone();
    target.userData.rotStart = target.rotation.clone();
    completed.add(target.uuid);
  }
  function moveDrag(x, y) {
    lastPoint = { x, y };
    if (!held) {
      const next = hitBone(x, y);
      if (hover && hover !== next) hover.scale.multiplyScalar(1 / 1.035);
      hover = next;
      if (hover) hover.scale.multiplyScalar(1.035);
      return;
    }
    const world = worldOnPlane(x, y, held.getWorldPosition(new THREE.Vector3()).z);
    if (!world) return;
    const desired = world.add(dragOffset);
    const parent = held.parent;
    if (parent) held.position.copy(parent.worldToLocal(desired));
    updateStep(1);
  }
  function rotateHeld(delta, axis) {
    if (!held) return;
    if (axis === 'twist') held.rotation.z += delta;
    else held.rotation.x += delta;
    updateStep(2);
  }
  function releaseHeld() {
    if (!held) return;
    const target = held;
    target.userData.dragging = false;
    target.userData.returning = true;
    target.userData.returnStarted = performance.now();
    target.userData.returnPosition = home.get(target.uuid).position.clone();
    target.userData.returnRotation = home.get(target.uuid).rotation.clone();
    tag.textContent = nameFor(target).en.toUpperCase() + ' · RETURNING TO POSITION';
    held = null;
    updateStep(2);
  }
  function onGesture(g) {
    if (disposed) return;
    if (Number.isFinite(g.x) && Number.isFinite(g.y)) lastPoint = { x: g.x, y: g.y };
    if (g.type === 'press') beginDrag(g.x, g.y);
    else if (g.type === 'move') moveDrag(g.x, g.y);
    else if (g.type === 'hover') moveDrag(g.x, g.y);
    else if (g.type === 'twist') rotateHeld(g.delta || 0, 'twist');
    else if (g.type === 'tilt') rotateHeld(g.delta || 0, 'tilt');
    else if (g.type === 'release') releaseHeld();
  }

  const engine = createLabEngine({ host, scene, camera, renderer, onGesture, onReset: () => {
    for (const mesh of bones) {
      const original = home.get(mesh.uuid);
      mesh.userData.dragging = false;
      mesh.userData.returning = false;
      if (original) { mesh.position.copy(original.position); mesh.rotation.copy(original.rotation); }
    }
    held = null; completed.clear(); updateStep(0);
    tag.textContent = 'SKELETON RESET · PINCH TO PICK A BONE';
  }});

  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  loader.setDRACOLoader(draco);
  const modelUrl = new URL('../assets/skeleton.glb', import.meta.url).href;
  loader.load(modelUrl, gltf => {
    if (disposed) { draco.dispose(); return; }
    modelRoot = new THREE.Group();
    scene.add(modelRoot);
    gltf.scene.updateMatrixWorld(true);
    const meshes = [];
    gltf.scene.traverse(node => { if (node.isMesh) meshes.push(node); });
    for (const mesh of meshes) {
      mesh.updateMatrixWorld(true);
      modelRoot.attach(mesh);
      mesh.userData.isBone = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(m => m.clone()) : mesh.material.clone();
      if (mesh.material.color) mesh.material.color.multiplyScalar(1.08);
      bones.push(mesh);
    }
    if (!bones.length) throw new Error('The Z-Anatomy GLB loaded but contained no individual mesh objects.');
    tempBox.setFromObject(modelRoot);
    tempBox.getSize(tempSize);
    tempBox.getCenter(tempCenter);
    modelRoot.position.sub(tempCenter);
    const maxDim = Math.max(tempSize.x, tempSize.y, tempSize.z);
    modelRoot.scale.setScalar(4.25 / Math.max(.001, maxDim));
    modelRoot.updateMatrixWorld(true);
    for (const mesh of bones) {
      home.set(mesh.uuid, { position: mesh.position.clone(), rotation: mesh.rotation.clone() });
      mesh.userData.homePosition = mesh.position.clone();
      mesh.userData.homeRotation = mesh.rotation.clone();
    }
    loading.remove();
    tag.textContent = bones.length + ' INDIVIDUAL SOURCE MESHES · PINCH TO GRAB';
    selectedBn.textContent = 'কঙ্কাল প্রস্তুত'; selectedEn.textContent = 'Skeleton ready · ' + bones.length + ' separate meshes';
    stepBn.textContent = 'কঙ্কালের যেকোনো হাড় pinch করে ধরুন, বাইরে টানুন, হাত ঘুরিয়ে দেখুন এবং ছেড়ে দিন।';
    stepEn.textContent = 'Pinch any individual bone, pull it outward, rotate it with your wrist, and release to return.';
  }, undefined, error => {
    if (disposed) return;
    loading.classList.add('error');
    loading.textContent = 'SKELETON MODEL FAILED TO LOAD · ' + (error?.message || 'Check network and GLB path');
    selectedBn.textContent = 'মডেল লোড হয়নি'; selectedEn.textContent = 'Original Z-Anatomy model unavailable';
    console.error('Protiva skeleton GLB load failed:', error);
  });

  function animate() {
    if (disposed) return;
    raf = requestAnimationFrame(animate);
    const now = performance.now();
    for (const mesh of bones) {
      if (!mesh.userData.returning) continue;
      const t = Math.min(1, (now - mesh.userData.returnStarted) / 850);
      const ease = 1 - Math.pow(1 - t, 3);
      mesh.position.lerpVectors(mesh.userData.returnPosition, home.get(mesh.uuid).position, ease);
      mesh.rotation.x = mesh.userData.returnRotation.x + (home.get(mesh.uuid).rotation.x - mesh.userData.returnRotation.x) * ease;
      mesh.rotation.y = mesh.userData.returnRotation.y + (home.get(mesh.uuid).rotation.y - mesh.userData.returnRotation.y) * ease;
      mesh.rotation.z = mesh.userData.returnRotation.z + (home.get(mesh.uuid).rotation.z - mesh.userData.returnRotation.z) * ease;
      if (t >= 1) {
        mesh.userData.returning = false;
        tag.textContent = nameFor(mesh).en.toUpperCase() + ' · BACK IN SKELETON';
      }
    }
    renderer.render(scene, camera);
  }
  animate();

  const resize = () => {
    const width = Math.max(1, host.clientWidth), height = Math.max(1, host.clientHeight);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    engine.dispose();
    draco.dispose();
    if (modelRoot) {
      modelRoot.traverse(node => {
        if (node.isMesh) {
          node.geometry?.dispose();
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach(material => material?.dispose());
        }
      });
      scene.remove(modelRoot);
    }
    studio.dispose();
    grid.geometry.dispose(); grid.material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    loading.remove(); tag.remove(); panel.remove(); style.remove();
  };
  return cleanup;
}
