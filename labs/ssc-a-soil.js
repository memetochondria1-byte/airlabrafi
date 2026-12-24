import { THREE, configureLabRenderer, createLabMaterials, createLabStudio, roundedApparatusBox, createBanglaLabel } from './visuals.js?v=20261224-7';
import { createLabEngine } from './engine.js?v=20261224-7';

const ID = 'ssc-a-soil';
let cleanup = null;

export function mount(item) {
  if (!item || item.id !== ID) throw new Error('Experiment route mismatch: ' + ID);
  cleanup?.();
  const host = document.querySelector('#lab3d');
  const root = host?.closest('.faraday-experiment-shell');
  if (!host || !root) throw new Error('Soil lab shell is not ready');

  const info = root.querySelector('.faraday-experiment-info');
  const controls = root.querySelector('.faraday-experiment-controls');
  if (controls) controls.hidden = true;
  const genericTutorial = root.querySelector('.faraday-tutorial-strip');
  if (genericTutorial) genericTutorial.hidden = true;
  const formula = root.querySelector('#formula');
  const explanation = root.querySelector('#explanation');
  const result = root.querySelector('#result');
  const unit = root.querySelector('#unit');
  if (formula) formula.textContent = 'মাটির স্তরভিত্তিক আয়তন অনুপাত';
  if (explanation) explanation.textContent = 'প্রতিটি স্তরের উচ্চতা ÷ মোট স্তর উচ্চতা × ১০০';
  if (result) result.textContent = 'অপেক্ষমাণ';
  if (unit) unit.textContent = '';

  const readingPanel = document.createElement('div');
  readingPanel.className = 'soil-reading-panel';
  readingPanel.innerHTML = '<div class="soil-readings-title">LAYER HEIGHTS · LIVE</div><div class="soil-reading-row"><span>বালি · SAND</span><b id="soil-sand-read">—</b><small id="soil-sand-pct">—</small></div><div class="soil-reading-row"><span>পলি · SILT</span><b id="soil-silt-read">—</b><small id="soil-silt-pct">—</small></div><div class="soil-reading-row"><span>কাদা · CLAY</span><b id="soil-clay-read">—</b><small id="soil-clay-pct">—</small></div><div class="soil-reading-total"><span>মোট স্তর</span><b id="soil-total-read">মাপা হয়নি</b></div><p id="soil-measure-hint">প্রথমে মাটির নমুনাটি জারে দিন।</p>';
  info.append(readingPanel);
  const style = document.createElement('style');
  style.textContent = '.soil-reading-panel{margin-top:16px;padding:14px;border:1px solid rgba(124,228,199,.2);border-radius:14px;background:rgba(9,27,29,.72);color:#dff8f1}.soil-readings-title{font:10px monospace;letter-spacing:.12em;color:#8fb8ac;margin-bottom:10px}.soil-reading-row{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(124,228,199,.1);font-size:12px}.soil-reading-row b{font:600 15px monospace}.soil-reading-row small{color:#82dfc5}.soil-reading-total{display:flex;justify-content:space-between;padding-top:10px;font-size:12px}.soil-reading-total b{font:600 14px monospace;color:#8fe7cf}#soil-measure-hint{font-size:11px;line-height:1.5;color:#a9c7be;margin:10px 0 0}.plab-step-card .plab-next{display:none!important}';
  root.append(style);

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(35, host.clientWidth / Math.max(1, host.clientHeight), .1, 100);
  camera.position.set(0, 1.05, 9.5);
  camera.lookAt(0, -.08, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  configureLabRenderer(renderer, host);
  host.appendChild(renderer.domElement);
  const materials = createLabMaterials(0x70cdb2);
  const studio = createLabStudio(scene, renderer, host, 0x70cdb2);

  const floorGrid = new THREE.GridHelper(12, 36, 0x28665a, 0x173a36);
  floorGrid.position.set(0, -1.28, -.5);
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = .26;
  scene.add(floorGrid);

  const jar = new THREE.Group();
  jar.position.set(.15, -.05, 0);
  scene.add(jar);
  const jarGlass = new THREE.Mesh(new THREE.CylinderGeometry(.58, .58, 1.95, 64, 1, true), materials.glass);
  jarGlass.position.y = .05;
  jar.add(jarGlass);
  const jarBase = new THREE.Mesh(new THREE.CylinderGeometry(.59, .59, .075, 64), materials.glassEdge);
  jarBase.position.y = -.93;
  jar.add(jarBase);
  const jarRim = new THREE.Mesh(new THREE.TorusGeometry(.58, .035, 12, 64), materials.glassEdge);
  jarRim.rotation.x = Math.PI / 2;
  jarRim.position.y = 1.025;
  jar.add(jarRim);
  const jarLabel = createBanglaLabel('মাটির নমুনা জার', { accent: '#79e3c5' });
  jarLabel.position.set(.15, 1.34, .1);
  jarLabel.scale.set(1.8, .4, 1);
  scene.add(jarLabel);

  const sample = new THREE.Group();
  sample.userData.draggableId = 'soil';
  sample.position.set(-2.25, .22, .25);
  scene.add(sample);
  const sampleCup = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, .38, 40, 1, true), materials.glassEdge);
  sampleCup.position.y = -.05;
  sample.add(sampleCup);
  const sampleSoil = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .12, 36), new THREE.MeshStandardMaterial({ color: 0x76523b, roughness: .94 }));
  sampleSoil.position.y = .12;
  sample.add(sampleSoil);
  const sampleLabel = createBanglaLabel('মিশ্র মাটি', { accent: '#c59a69' });
  sampleLabel.position.set(0, .55, 0);
  sampleLabel.scale.set(1.05, .25, 1);
  sample.add(sampleLabel);

  const referenceSamples = [];
  const refColors = [0xc69a59, 0x9c8870, 0x745544];
  const refNames = ['বালি', 'পলি', 'কাদা'];
  for (let i = 0; i < 3; i++) {
    const group = new THREE.Group();
    group.position.set(-2.65 + i * .72, - .82, .25);
    const vial = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .48, 32, 1, true), materials.glass);
    const grains = new THREE.Mesh(new THREE.CylinderGeometry(.145, .145, .2, 32), new THREE.MeshStandardMaterial({ color: refColors[i], roughness: .96 }));
    grains.position.y = -.12;
    group.add(vial, grains);
    const label = createBanglaLabel(refNames[i], { accent: ['#d9b16f', '#b5a48b', '#a77c63'][i], width: 300 });
    label.position.y = .42;
    label.scale.set(.78, .2, 1);
    group.add(label);
    scene.add(group);
    referenceSamples.push(group);
  }

  const beaker = new THREE.Group();
  beaker.userData.draggableId = 'beaker';
  beaker.position.set(-2.35, -.25, .35);
  scene.add(beaker);
  const beakerBody = new THREE.Mesh(new THREE.CylinderGeometry(.32, .29, .78, 48, 1, true), materials.glass);
  beaker.add(beakerBody);
  const beakerBase = new THREE.Mesh(new THREE.CylinderGeometry(.29, .29, .045, 48), materials.glassEdge);
  beakerBase.position.y = -.39;
  beaker.add(beakerBase);
  const beakerWater = new THREE.Mesh(new THREE.CylinderGeometry(.285, .285, .42, 48), new THREE.MeshPhysicalMaterial({ color: 0x5aa8d6, transparent: true, opacity: .68, roughness: .12, metalness: .02, transmission: .18 }));
  beakerWater.position.y = -.12;
  beaker.add(beakerWater);
  const beakerLip = new THREE.Mesh(new THREE.TorusGeometry(.31, .022, 8, 48), materials.glassEdge);
  beakerLip.rotation.x = Math.PI / 2;
  beakerLip.position.y = .4;
  beaker.add(beakerLip);
  const beakerLabel = createBanglaLabel('পানির বিকার', { accent: '#79c9ef' });
  beakerLabel.position.set(0, .64, 0);
  beakerLabel.scale.set(1.1, .28, 1);
  beaker.add(beakerLabel);

  const waterStream = new THREE.Mesh(new THREE.CylinderGeometry(.035, .07, .85, 16), new THREE.MeshPhysicalMaterial({ color: 0x69c8ef, transparent: true, opacity: .72, roughness: .12 }));
  waterStream.visible = false;
  scene.add(waterStream);

  const mix = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .12, 48), new THREE.MeshStandardMaterial({ color: 0x8a6747, roughness: .98 }));
  mix.position.set(.15, -.82, .03);
  mix.visible = false;
  scene.add(mix);

  const layerColors = [0xc59a59, 0x9d8b76, 0x755442];
  const layerMeshes = layerColors.map((color, i) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .01, 48), new THREE.MeshStandardMaterial({ color, roughness: .98 }));
    mesh.position.set(.15, -.82, .02);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });
  const waterColumn = new THREE.Mesh(new THREE.CylinderGeometry(.53, .53, .01, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x65b9de, transparent: true, opacity: .16, roughness: .12, side: THREE.DoubleSide, depthWrite: false }));
  waterColumn.position.set(.15, -.82, -.01);
  waterColumn.visible = false;
  scene.add(waterColumn);

  const rod = new THREE.Group();
  rod.userData.draggableId = 'rod';
  rod.position.set(2.3, .18, .28);
  rod.rotation.z = -.25;
  scene.add(rod);
  const rodBody = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.65, 20), materials.polishedSteel);
  rod.add(rodBody);
  const rodGrip = new THREE.Mesh(new THREE.CylinderGeometry(.052, .052, .32, 20), materials.copper);
  rodGrip.position.y = .52;
  rod.add(rodGrip);

  const ruler = new THREE.Group();
  ruler.userData.draggableId = 'ruler';
  ruler.position.set(2.1, -.1, .25);
  const rulerBody = roundedApparatusBox(.18, 1.9, .09, new THREE.MeshStandardMaterial({ color: 0xe4d3a5, metalness: .08, roughness: .45 }), .035);
  ruler.add(rulerBody);
  for (let i = 0; i <= 20; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(i % 5 === 0 ? .15 : .075, .012, .012), new THREE.MeshBasicMaterial({ color: 0x534a38 }));
    tick.position.set(-.025, -.88 + i * .088, .055);
    ruler.add(tick);
  }
  const rulerMark = new THREE.Mesh(new THREE.BoxGeometry(.2, .035, .025), new THREE.MeshBasicMaterial({ color: 0xd65f56 }));
  rulerMark.position.set(0, -.84, .08);
  ruler.add(rulerMark);
  ruler.visible = false;
  scene.add(ruler);

  const marker = new THREE.Group();
  marker.visible = false;
  marker.userData.draggableId = 'marker';
  marker.position.set(2.1, -.84, .42);
  const markerDot = new THREE.Mesh(new THREE.SphereGeometry(.085, 24, 20), new THREE.MeshStandardMaterial({ color: 0xf1b66e, emissive: 0x5c3210, emissiveIntensity: .45 }));
  marker.add(markerDot);
  const markerLine = new THREE.Mesh(new THREE.BoxGeometry(.65, .018, .018), new THREE.MeshBasicMaterial({ color: 0xf1b66e }));
  markerLine.position.x = -.33;
  marker.add(markerLine);
  scene.add(marker);

  const dragTargets = { soil: sample, beaker, rod, ruler, marker };
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const worldPoint = new THREE.Vector3();
  let held = null, lastPointer = null, rodTravel = 0, settleStarted = 0, settleSeconds = 5;
  let step = 0, rulerPlaced = false, measured = [], hovering = null, disposed = false;
  let waterPoured = false, soilAdded = false, stirred = false, settling = false, layerBuilt = false;
  const layerHeights = [.48, .32, .24];
  const totalHeight = layerHeights.reduce((a, b) => a + b, 0);
  const boundaries = [-.34, -.02, .22];
  const setHint = text => { const el = root.querySelector('#soil-measure-hint'); if (el) el.textContent = text; };
  const setStep = (index, detail = {}) => {
    step = index;
    Object.entries(dragTargets).forEach(([id, obj]) => obj.traverse(child => { if (child.material?.emissive) child.material.emissive.setHex(allowed(id) ? 0x174b3b : 0x000000); }));
    window.dispatchEvent(new CustomEvent('protiva:lab-step', { detail: { step: index, ...detail } }));
    const status = root.querySelector('#plab-gesture-status');
    if (status && detail.status) status.textContent = detail.status;
  };
  const toast = message => window.dispatchEvent(new CustomEvent('protiva:lab-toast', { detail: { message } }));
  const status = message => { const el = root.querySelector('#plab-gesture-status'); if (el) el.textContent = message; };
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function getWorld(x, y) {
    pointer.set((x / Math.max(1, host.clientWidth)) * 2 - 1, -(y / Math.max(1, host.clientHeight)) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(dragPlane, worldPoint);
    return worldPoint.clone();
  }
  function hitTarget(x, y) {
    pointer.set((x / Math.max(1, host.clientWidth)) * 2 - 1, -(y / Math.max(1, host.clientHeight)) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(Object.values(dragTargets), true);
    for (const hit of hits) {
      let node = hit.object;
      while (node && !node.userData.draggableId) node = node.parent;
      if (node) return node;
    }
    return null;
  }
  function allowed(id) {
    return (step === 0 && id === 'soil') || (step === 1 && id === 'beaker') || (step === 2 && id === 'rod') || (step === 4 && ((id === 'ruler' && !rulerPlaced) || (id === 'marker' && rulerPlaced)));
  }
  function positionOverJar(object) {
    return Math.abs(object.position.x - .15) < .72 && Math.abs(object.position.y - .05) < 1.35;
  }
  function addSoil() {
    soilAdded = true;
    sample.visible = false;
    mix.visible = true;
    mix.scale.y = 1;
    toast('মাটির নমুনা জারে যোগ হয়েছে।');
    setHint('এবার পানির বিকারটি জারের ওপরে এনে কাত করুন।');
    setStep(1, { title: 'পানি ঢালুন', bn: 'বিকারটি জারের মুখের ওপরে এনে হাত কাত করে পানি ঢালুন।', en: 'Move the beaker over the jar and tilt your hand to pour water.', status: 'GRAB THE BEAKER · TILT TO POUR' });
  }
  function pourWater() {
    if (waterPoured) return;
    waterPoured = true;
    beakerWater.scale.y = .15;
    waterStream.visible = true;
    waterStream.position.set(.15, .45, .28);
    waterStream.rotation.z = -.08;
    waterColumn.visible = true;
    waterColumn.scale.y = 1;
    toast('পানি জারে ঢালা হয়েছে।');
    setHint('এবার stirring rod ধরে জারের ভেতরে নেড়ে দিন।');
    setStep(2, { title: 'মাটি ও পানি নাড়ুন', bn: 'নাড়ানোর দণ্ডটি জারের ভেতরে ঢুকিয়ে কয়েকবার নাড়ুন।', en: 'Grab the stirring rod and make several strokes inside the jar.', status: 'GRAB THE ROD · STIR INSIDE THE JAR' });
  }
  function stirComplete() {
    stirred = true;
    rodTravel = 0;
    toast('মাটি ও পানি মেশানো হয়েছে।');
    setHint('এখন পাঁচ সেকেন্ড অপেক্ষা করুন, স্তরগুলো আলাদা হবে।');
    setStep(3, { title: 'স্তর বসতে দিন', bn: 'হাত সরিয়ে রাখুন। পাঁচ সেকেন্ডে বালি, পলি ও কাদা আলাদা স্তর হবে।', en: 'Release everything and wait five seconds for the layers to settle.', status: 'WAIT · LET THE SEDIMENT SETTLE' });
    settling = true;
    settleStarted = performance.now();
  }
  function buildLayers() {
    layerBuilt = true;
    mix.visible = false;
    waterStream.visible = false;
    waterColumn.visible = true;
    const colors = layerColors;
    let y = -.82;
    layerHeights.forEach((height, i) => {
      const mesh = layerMeshes[i];
      mesh.geometry.dispose();
      mesh.geometry = new THREE.CylinderGeometry(.5, .5, height, 48);
      mesh.position.y = y + height / 2;
      mesh.visible = true;
      y += height;
    });
    waterColumn.geometry.dispose();
    waterColumn.geometry = new THREE.CylinderGeometry(.53, .53, .55, 48, 1, true);
    waterColumn.position.y = -.82 + totalHeight + .275;
    ruler.visible = true;
    marker.visible = true;
    setHint('রুলারটি জারের পাশে বসান, তারপর লাল নির্দেশকটি প্রতিটি স্তরের সীমানায় নিন।');
    setStep(4, { title: 'রুলার দিয়ে স্তর মাপুন', bn: 'রুলারটি জারের পাশে রাখুন। লাল নির্দেশকটি বালি, পলি ও কাদার প্রতিটি উপরের সীমানায় নিন।', en: 'Place the ruler beside the jar, then move the red marker to each layer boundary.', status: 'PLACE RULER · MEASURE THREE LAYER BOUNDARIES' });
  }
  function updateReadings() {
    const values = ['sand', 'silt', 'clay'];
    const measuredHeights = [measured[0], measured[1] - measured[0], measured[2] - measured[1]];
    values.forEach((name, i) => {
      const h = measuredHeights[i];
      const pct = h / Math.max(.001, measured[2]) * 100;
      root.querySelector('#soil-' + name + '-read').textContent = h.toFixed(2) + ' cm';
      root.querySelector('#soil-' + name + '-pct').textContent = pct.toFixed(1) + '%';
    });
    root.querySelector('#soil-total-read').textContent = measured[2].toFixed(2) + ' cm';
    if (result) result.textContent = '100%';
    if (unit) unit.textContent = 'স্তর অনুপাত';
  }
  function finishMeasurement() {
    if (measured.length !== 3) return;
    updateReadings();
    setHint('পরীক্ষা সম্পন্ন। প্রতিটি স্তরের উচ্চতা থেকে শতকরা অনুপাত গণনা করা হয়েছে।');
    setStep(5, { title: 'পরীক্ষা সম্পন্ন', bn: 'বালি, পলি ও কাদার উচ্চতা এবং শতকরা অনুপাত পর্যবেক্ষণ করুন।', en: 'Review the measured heights and calculated percentages.', status: 'SOIL LAYER MEASUREMENT COMPLETE', recordEnabled: false });
    toast('স্তরগুলোর উচ্চতা ও শতাংশ নির্ণয় সম্পন্ন।');
  }

  function onGesture(event) {
    if (disposed) return;
    const id = held?.userData.draggableId;
    if (event.type === 'press') {
      const target = hitTarget(event.x, event.y);
      if (target && allowed(target.userData.draggableId)) {
        held = target;
        lastPointer = { x: event.x, y: event.y };
        status('PINCH TO GRAB · ' + target.userData.draggableId.toUpperCase());
      } else if (target) status('FOLLOW THE HIGHLIGHTED OBJECT FOR THIS STEP');
      return;
    }
    if (event.type === 'hover') {
      hovering = hitTarget(event.x, event.y);
      Object.values(dragTargets).forEach(obj => {
        const active = allowed(obj.userData.draggableId) || obj === hovering || obj === held;
        obj.traverse(child => {
          if (child.material?.emissive) child.material.emissive.setHex(active ? 0x174b3b : 0x000000);
        });
      });
      return;
    }
    if (event.type === 'move' && held) {
      const world = getWorld(event.x, event.y);
      const old = held.position.clone();
      held.position.set(world.x, world.y, held.position.z);
      if (id === 'beaker') {
        const dy = event.y - (lastPointer?.y ?? event.y);
        if (event.source === 'pointer' && positionOverJar(held)) held.rotation.z = THREE.MathUtils.clamp(held.rotation.z + dy * .008, -.95, .95);
      }
      if (id === 'rod' && positionOverJar(held)) rodTravel += distance(old, held.position);
      if (id === 'marker' && rulerPlaced) {
        held.position.x = 1.05;
        held.position.y = THREE.MathUtils.clamp(world.y, -.85, .35);
      }
      if (id === 'ruler' && rulerPlaced) held.position.x = 1.35;
      if (id === 'marker' && step === 4) {
        const boundaryIndex = measured.length;
        if (boundaryIndex < 3 && Math.abs(held.position.y - boundaries[boundaryIndex]) < .12) {
          held.position.y = boundaries[boundaryIndex];
          measured.push((held.position.y + .82) * 5);
          status(['SAND BOUNDARY MEASURED', 'SILT BOUNDARY MEASURED', 'CLAY BOUNDARY MEASURED'][boundaryIndex]);
          if (measured.length === 3) finishMeasurement();
        }
      }
      if (id === 'rod' && rodTravel > 2.15) stirComplete();
      if (id === 'beaker' && positionOverJar(held) && Math.abs(held.rotation.z) > .52) pourWater();
      lastPointer = { x: event.x, y: event.y };
      return;
    }
    if (event.type === 'tilt' && held?.userData.draggableId === 'beaker' && positionOverJar(held)) {
      beaker.rotation.z = THREE.MathUtils.clamp(beaker.rotation.z + event.delta * 1.4, -.95, .95);
      if (Math.abs(beaker.rotation.z) > .52) pourWater();
      return;
    }
    if (event.type === 'release') {
      if (!held) return;
      const released = held;
      held = null;
      if (released.userData.draggableId === 'soil' && step === 0 && positionOverJar(released)) addSoil();
      else if (released.userData.draggableId === 'ruler' && step === 4 && Math.abs(released.position.x - .95) < .95) {
        rulerPlaced = true;
        ruler.position.set(1.35, -.05, .25);
        marker.position.set(2.1, -.84, .42);
        marker.visible = true;
        toast('রুলার স্থাপন হয়েছে। এবার তিনটি সীমানা মাপুন।');
        status('DRAG THE RED MARKER TO EACH LAYER BOUNDARY');
      } else if (released.userData.draggableId === 'beaker' && step === 1 && !waterPoured && !positionOverJar(released)) {
        beaker.position.set(-2.35, -.25, .35);
        status('MOVE THE BEAKER ABOVE THE JAR BEFORE TILTING');
      }
      lastPointer = null;
    }
  }

  function reset() {
    step = 0; held = null; lastPointer = null; rodTravel = 0; settleStarted = 0;
    rulerPlaced = false; measured = []; waterPoured = false; soilAdded = false; stirred = false; settling = false; layerBuilt = false;
    sample.visible = true; sample.position.set(-2.25, .22, .25);
    beaker.position.set(-2.35, -.25, .35); beaker.rotation.z = 0; beakerWater.scale.y = 1;
    rod.position.set(2.3, .18, .28); rod.rotation.z = -.25;
    ruler.position.set(2.1, -.1, .25); ruler.visible = false;
    marker.position.set(2.1, -.84, .42); marker.visible = false;
    mix.visible = false; waterStream.visible = false; waterColumn.visible = false;
    layerMeshes.forEach(m => { m.visible = false; });
    const sand = root.querySelector('#soil-sand-read'); const silt = root.querySelector('#soil-silt-read'); const clay = root.querySelector('#soil-clay-read');
    [sand, silt, clay].forEach(n => { if (n) n.textContent = '—'; });
    ['sand', 'silt', 'clay'].forEach(n => { const el = root.querySelector('#soil-' + n + '-pct'); if (el) el.textContent = '—'; });
    root.querySelector('#soil-total-read').textContent = 'মাপা হয়নি';
    if (result) result.textContent = 'অপেক্ষমাণ';
    if (unit) unit.textContent = '';
    setHint('প্রথমে মাটির নমুনাটি জারে দিন।');
    setStep(0, { title: 'মাটি জারে দিন', bn: 'মাটির নমুনাটি pinch করে ধরুন, জারের মুখের ওপর এনে ছেড়ে দিন।', en: 'Pinch the soil sample, move it over the jar and release.', status: 'GRAB THE SOIL SAMPLE · DROP INTO THE JAR' });
  }

  const engine = createLabEngine({ host, scene, camera, renderer, onGesture, onReset: reset });
  root.querySelector('#reset-sim')?.addEventListener('click', reset);
  root.querySelector('#plab-enable-camera')?.addEventListener('click', () => {});
  const resize = () => {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
  };
  const observer = new ResizeObserver(resize); observer.observe(host);
  let animation = 0;
  function animate(now) {
    if (disposed) return;
    animation = requestAnimationFrame(animate);
    if (settling && !layerBuilt && now - settleStarted >= settleSeconds * 1000) buildLayers();
    renderer.render(scene, camera);
  }
  animate(performance.now());
  setStep(0, { title: 'মাটি জারে দিন', bn: 'মাটির নমুনাটি pinch করে ধরুন, জারের মুখের ওপর এনে ছেড়ে দিন।', en: 'Pinch the soil sample, move it over the jar and release.', status: 'GRAB THE SOIL SAMPLE · DROP INTO THE JAR' });

  cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(animation);
    observer.disconnect();
    engine.dispose();
    studio.dispose();
    readingPanel.remove();
    style.remove();
  };
  return { dispose: cleanup, reset };
}
