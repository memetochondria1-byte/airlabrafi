import { THREE, configureLabRenderer, createBanglaLabel } from './visuals.js?v=20261225-01';
import { createLabEngine } from './engine.js?v=20261225-01';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js';

const ID = 'hsc-b-skeleton';
const MODEL_URL = new URL('../assets/skeleton.glb?v=20261225-01', import.meta.url).href;
const EXPECTED_BONES = 257;
let cleanup = null;

const BANGLA = {
  'Femur': 'উরুর অস্থি',
  'Tibia': 'পিণ্ডলির বড় অস্থি',
  'Fibula': 'পিণ্ডলির ছোট অস্থি',
  'Humerus': 'বাহুর অস্থি',
  'Radius': 'ব্যাসার্ধ অস্থি',
  'Ulna': 'কনুই অস্থি',
  'Scapula': 'অংসফলক',
  'Clavicle': 'কণ্ঠাস্থি',
  'Patella': 'হাঁটুর চাকতি',
  'Hip bone': 'নিতম্ব অস্থি',
  'Frontal bone': 'কপালের অস্থি',
  'Parietal bone': 'পার্শ্বীয় করোটির অস্থি',
  'Temporal bone': 'কানের পাশের করোটির অস্থি',
  'Occipital bone': 'মাথার পেছনের করোটির অস্থি',
  'Ethmoid bone': 'জালিকাকার অস্থি',
  'Sphenoid bone': 'কীলকাস্থি',
  'Zygomatic bone': 'গণ্ডাস্থি',
  'Nasal bone': 'নাসাস্থি',
  'Lacrimal bone': 'অশ্রু অস্থি',
  'Palatine bone': 'তালু অস্থি',
  'Inferior nasal concha bone': 'নিম্ন নাসাশঙ্খ অস্থি',
  'Maxilla': 'উপরের চোয়ালের অস্থি',
  'Mandible': 'নিচের চোয়ালের অস্থি',
  'Vomer': 'নাসাপর্দার অস্থি',
  'Hyoid bone': 'জিহ্বাস্থি',
  'Atlas (C1)': 'প্রথম ঘাড়ের কশেরুকা',
  'Axis (C2)': 'দ্বিতীয় ঘাড়ের কশেরুকা',
  'Sacrum': 'ত্রিকাস্থি',
  'Coccyx': 'লেজের হাড়',
  'Body of sternum': 'বক্ষাস্থির দেহাংশ',
  'Manubrium of sternum': 'বক্ষাস্থির মুঠি',
  'Xiphoid process': 'বক্ষাস্থির তরবারি-আকৃতির অংশ',
  'Calcaneus': 'গোড়ালির অস্থি',
  'Talus': 'টাখনুর অস্থি',
  'Navicular bone': 'নৌকাকৃতি অস্থি',
  'Incus': 'নেহাই অস্থি',
  'Malleus': 'হাতুড়ি অস্থি',
  'Stapes': 'রেকাবি অস্থি',
  'Sesamoid bones of foot': 'পায়ের তিল অস্থি'
};
const ORDINAL = {
  First: 'প্রথম', Second: 'দ্বিতীয়', Third: 'তৃতীয়', Fourth: 'চতুর্থ',
  Fifth: 'পঞ্চম', Sixth: 'ষষ্ঠ', Seventh: 'সপ্তম', Eighth: 'অষ্টম',
  Ninth: 'নবম', Tenth: 'দশম', Eleventh: 'একাদশ', Twelfth: 'দ্বাদশ'
};

function boneNames(rawName) {
  const side = rawName.endsWith('.l') ? 'বাম' : rawName.endsWith('.r') ? 'ডান' : '';
  const name = rawName.replace(/\.[lr]$/i, '');
  if (/^Vertebra C\d+$/i.test(name)) return { bn: (side ? side + ' ' : '') + 'ঘাড়ের কশেরুকা ' + name.split(' ').at(-1), en: name };
  if (/^Vertebra T\d+$/i.test(name)) return { bn: (side ? side + ' ' : '') + 'বক্ষীয় কশেরুকা ' + name.split(' ').at(-1), en: name };
  if (/^Vertebra L\d+$/i.test(name)) return { bn: (side ? side + ' ' : '') + 'কটিদেশীয় কশেরুকা ' + name.split(' ').at(-1), en: name };
  const rib = name.match(/^(First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Eleventh|Twelfth) rib$/i);
  if (rib) {
    const ordinal = Object.keys(ORDINAL).find(key => key.toLowerCase() === rib[1].toLowerCase());
    return { bn: (side ? side + ' ' : '') + ORDINAL[ordinal] + ' পাঁজরের অস্থি', en: name };
  }
  if (BANGLA[name]) return { bn: (side ? side + ' ' : '') + BANGLA[name], en: name };
  if (/phalanx/i.test(name)) return { bn: (side ? side + ' ' : '') + 'আঙুলের ফ্যালাঞ্জ অস্থি', en: name };
  if (/metacarpal/i.test(name)) return { bn: (side ? side + ' ' : '') + 'হাতের মেটাকার্পাল অস্থি', en: name };
  if (/metatarsal/i.test(name)) return { bn: (side ? side + ' ' : '') + 'পায়ের মেটাটারসাল অস্থি', en: name };
  if (/rib$/i.test(name)) return { bn: (side ? side + ' ' : '') + 'পাঁজরের অস্থি', en: name };
  return { bn: (side ? side + ' ' : '') + 'অস্থি · ' + name, en: name };
}

export function mount(item) {
  if (!item || item.id !== ID) throw new Error('Experiment route mismatch: ' + ID);
  cleanup?.();

  const host = document.querySelector('#lab3d');
  const root = host?.closest('.faraday-experiment-shell');
  if (!host || !root) throw new Error('Skeleton lab shell is not ready');

  const info = root.querySelector('.faraday-experiment-info');
  const controls = root.querySelector('.faraday-experiment-controls');
  const tutorial = root.querySelector('.faraday-tutorial-strip');
  if (controls) controls.hidden = true;
  if (tutorial) tutorial.hidden = true;

  const formula = root.querySelector('#formula');
  const explanation = root.querySelector('#explanation');
  const result = root.querySelector('#result');
  const unit = root.querySelector('#unit');
  if (formula) formula.textContent = 'PINCH → PULL OUT → TWIST → RELEASE';
  if (explanation) explanation.textContent = 'প্রতিটি অস্থি আলাদাভাবে ধরুন, ঘোরান এবং ছেড়ে দিলে আগের স্থানে ফিরে যেতে দেখুন।';
  if (result) result.textContent = '—';
  if (unit) unit.textContent = 'BONES';

  const detail = document.createElement('section');
  detail.className = 'skeleton-detail-panel';
  detail.innerHTML = [
    '<div class="skeleton-panel-kicker">SELECTED BONE · অস্থি শনাক্তকরণ</div>',
    '<div class="skeleton-bone-bn" id="skeleton-bone-bn">কোনো অস্থি নির্বাচিত নয়</div>',
    '<div class="skeleton-bone-en" id="skeleton-bone-en">No bone selected</div>',
    '<div class="skeleton-divider"></div>',
    '<div class="skeleton-load-status" id="skeleton-load-status">লোড হচ্ছে · Loading original Z-Anatomy model…</div>',
    '<div class="skeleton-action-status" id="skeleton-action-status">READY · PINCH A BONE</div>',
    '<div class="skeleton-count" id="skeleton-count">257 INDIVIDUAL BONE OBJECTS</div>',
    '<p class="skeleton-help" id="skeleton-help">কঙ্কালের যেকোনো অস্থির ওপর pinch করুন। অস্থিটি আলাদা করে টেনে আনুন, কবজি ঘুরিয়ে twist করুন, তারপর ছেড়ে দিন।</p>',
    '<div class="skeleton-gesture-legend"><span><i>①</i> PINCH · ধরুন</span><span><i>②</i> TWIST · ঘোরান</span><span><i>③</i> RELEASE · ফিরিয়ে দিন</span></div>'
  ].join('');
  info.append(detail);

  const style = document.createElement('style');
  style.textContent = [
    '.skeleton-detail-panel{margin-top:15px;padding:15px;border:1px solid rgba(114,226,202,.2);border-radius:13px;background:linear-gradient(145deg,rgba(16,51,48,.72),rgba(7,23,25,.86));color:#eaf8f2}',
    '.skeleton-panel-kicker{font:8px "DM Mono",monospace;letter-spacing:1px;color:#8fb8ac}',
    '.skeleton-bone-bn{margin-top:13px;font:600 17px/1.55 "Hind Siliguri","Noto Sans Bengali",sans-serif;color:#8de8cd}',
    '.skeleton-bone-en{margin-top:2px;font:11px "DM Sans",sans-serif;color:#e3f0eb;overflow-wrap:anywhere}',
    '.skeleton-divider{height:1px;background:rgba(182,226,215,.13);margin:13px 0}',
    '.skeleton-load-status{font:10px/1.6 "DM Sans","Hind Siliguri",sans-serif;color:#b4d4c9}',
    '.skeleton-action-status{margin-top:8px;font:8px/1.5 "DM Mono",monospace;letter-spacing:.45px;color:#72e2ca}',
    '.skeleton-count{margin-top:9px;font:8px "DM Mono",monospace;letter-spacing:.8px;color:#72e2ca}',
    '.skeleton-help{font:10px/1.75 "Hind Siliguri","DM Sans",sans-serif;color:#a9c7be;margin:12px 0 0}',
    '.skeleton-gesture-legend{display:grid;gap:7px;margin-top:13px;padding-top:12px;border-top:1px solid rgba(182,226,215,.1);font:8px "DM Mono",monospace;letter-spacing:.4px;color:#a9c7be}',
    '.skeleton-gesture-legend span{display:flex;align-items:center;gap:8px}',
    '.skeleton-gesture-legend i{width:19px;height:19px;display:grid;place-items:center;border-radius:50%;background:rgba(114,226,202,.13);color:#72e2ca;font-style:normal}',
    '.skeleton-bone-label{pointer-events:none}',
    '.skeleton-detail-panel .skeleton-load-status.error{color:#ffb7a8}',
    '.faraday-experiment-controls[hidden],.faraday-tutorial-strip[hidden]{display:none!important}',
    '@media(max-width:760px){.faraday-experiment-info{max-height:48%;bottom:auto;top:12px;width:min(270px,calc(100% - 24px));left:12px;padding:14px}.faraday-experiment-info h2{font-size:18px}.skeleton-detail-panel{padding:11px}.skeleton-gesture-legend{gap:5px}}'
  ].join('');
  root.append(style);

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(36, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);
  camera.position.set(0, 0.1, 9.6);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  configureLabRenderer(renderer, host);
  renderer.domElement.classList.add('lab3d-renderer');
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xdff9f2, 0x172027, 1.35));
  const key = new THREE.DirectionalLight(0xffe8d4, 3.3);
  key.position.set(-4.5, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const fill = new THREE.PointLight(0x8ecbd4, 32, 15, 2);
  fill.position.set(4, 2.5, 3.5);
  scene.add(fill);
  const rim = new THREE.PointLight(0x72e2ca, 46, 14, 2);
  rim.position.set(-3, 1.8, -3);
  scene.add(rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: 0x091316, roughness: 0.8, metalness: 0.08 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.85;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(9, 36, 0x28665a, 0x173a36);
  grid.position.y = -2.82;
  grid.material.transparent = true;
  grid.material.opacity = 0.22;
  scene.add(grid);

  const modelRoot = new THREE.Group();
  scene.add(modelRoot);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const worldPoint = new THREE.Vector3();
  const cameraDirection = new THREE.Vector3();
  const dragPlane = new THREE.Plane();
  const dragOffset = new THREE.Vector3();
  const bones = [];
  let hoveredBone = null;
  let selectedBone = null;
  let heldBone = null;
  let heldStartWorld = null;
  let dragStarted = false;
  let twistTotal = 0;
  let dragPlaneReady = false;
  let returnTween = null;
  let labelSprite = null;
  let disposed = false;
  let loaded = false;
  let animation = 0;
  let resizeObserver = null;
  let engine = null;

  const boneBn = detail.querySelector('#skeleton-bone-bn');
  const boneEn = detail.querySelector('#skeleton-bone-en');
  const loadStatus = detail.querySelector('#skeleton-load-status');
  const actionStatus = detail.querySelector('#skeleton-action-status');
  const countLabel = detail.querySelector('#skeleton-count');
  const help = detail.querySelector('#skeleton-help');
  const caption = root.querySelector('#lab3d-gesture');

  function showStep(index, title, bn, en, status) {
    const statusNode = root.querySelector('#plab-gesture-status');
    if (statusNode && status) statusNode.textContent = status;
    window.dispatchEvent(new CustomEvent('protiva:lab-step', {
      detail: {
        step: index, total: 5, title, bn, en,
        next: index < 4 ? 'Next · পরবর্তী ধাপ' : 'Try another bone · অন্য অস্থি ধরুন',
        nextEn: index < 4 ? 'Continue the bone-identification activity' : 'Select another bone to repeat',
        status, recordEnabled: false
      }
    }));
  }

  function toast(message) {
    window.dispatchEvent(new CustomEvent('protiva:lab-toast', { detail: { message } }));
  }

  function setActionStatus(message) {
    if (caption) caption.textContent = message;
    if (actionStatus) actionStatus.textContent = message;
  }

  function materialList(mesh) {
    return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  }

  function setBoneHighlight(mesh, active, color = 0x72e2ca) {
    if (!mesh) return;
    for (const material of materialList(mesh)) {
      if (!material) continue;
      if (!material.userData.skeletonBaseEmissive && material.emissive) {
        material.userData.skeletonBaseEmissive = material.emissive.clone();
        material.userData.skeletonBaseEmissiveIntensity = material.emissiveIntensity || 0;
      }
      if (material.emissive) {
        if (active) {
          material.emissive.setHex(color);
          material.emissiveIntensity = 0.62;
        } else if (material.userData.skeletonBaseEmissive) {
          material.emissive.copy(material.userData.skeletonBaseEmissive);
          material.emissiveIntensity = material.userData.skeletonBaseEmissiveIntensity;
        }
      }
    }
  }

  function updateSelectedBone(mesh) {
    if (selectedBone && selectedBone !== mesh) setBoneHighlight(selectedBone, false);
    selectedBone = mesh || null;
    if (labelSprite) {
      scene.remove(labelSprite);
      labelSprite.userData.dispose?.();
      labelSprite = null;
    }
    if (!mesh) {
      boneBn.textContent = 'কোনো অস্থি নির্বাচিত নয়';
      boneEn.textContent = 'No bone selected';
      return;
    }
    setBoneHighlight(mesh, true);
    const names = boneNames(mesh.userData.boneName || mesh.name);
    boneBn.textContent = names.bn;
    boneEn.textContent = names.en;
    const box = new THREE.Box3().setFromObject(mesh);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    labelSprite = createBanglaLabel(names.bn + ' · ' + names.en, { width: 640, accent: '#72e2ca' });
    labelSprite.name = 'Selected bone bilingual label';
    labelSprite.position.set(center.x, center.y + Math.max(0.18, size.y * 0.58), center.z);
    labelSprite.scale.set(3.2, 0.56, 1);
    labelSprite.userData.dispose = labelSprite.userData.dispose;
    scene.add(labelSprite);
  }

  function screenRay(x, y) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((x / Math.max(1, rect.width)) * 2 - 1, -(y / Math.max(1, rect.height)) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }

  function hitBone(x, y, source = 'pointer') {
    if (!loaded || !bones.length || !Number.isFinite(x) || !Number.isFinite(y)) return null;
    screenRay(x, y);
    const hits = raycaster.intersectObjects(bones, false);
    if (hits.length) return hits[0].object;

    // Forgiving screen-space fallback for small bones and imperfect hand landmarks.
    let best = null;
    let bestDistance = source === 'hand' ? 48 : 30;
    const projected = new THREE.Vector3();
    for (const bone of bones) {
      bone.getWorldPosition(projected);
      projected.project(camera);
      const sx = (projected.x + 1) * 0.5 * host.clientWidth;
      const sy = (1 - projected.y) * 0.5 * host.clientHeight;
      const distance = Math.hypot(sx - x, sy - y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = bone;
      }
    }
    return best;
  }

  function getWorldPoint(x, y) {
    screenRay(x, y);
    return raycaster.ray.intersectPlane(dragPlane, worldPoint);
  }

  function startGrab(mesh, event) {
    if (!mesh || heldBone || returnTween) return;
    heldBone = mesh;
    heldStartWorld = mesh.getWorldPosition(new THREE.Vector3());
    camera.getWorldDirection(cameraDirection);
    dragPlane.setFromNormalAndCoplanarPoint(cameraDirection, heldStartWorld);
    const hit = getWorldPoint(event.x, event.y);
    if (hit) dragOffset.copy(heldStartWorld).sub(hit);
    else dragOffset.set(0, 0, 0);
    dragPlaneReady = true;
    dragStarted = false;
    twistTotal = 0;
    moveHeld.lastX = event.x;
    moveHeld.lastY = event.y;
    updateSelectedBone(mesh);
    setBoneHighlight(mesh, true, 0xf0b982);
    showStep(1, 'অস্থি আলাদা করুন', 'ধরা অস্থিটি কঙ্কাল থেকে সামনের দিকে টেনে আনুন।', 'Pull the selected bone away from the skeleton.', 'BONE GRABBED · PULL OUT');
    setActionStatus('PINCH HELD · PULL THE BONE OUT');
    toast('অস্থি ধরা হয়েছে · Bone grabbed');
  }

  function moveHeld(event) {
    if (!heldBone || !dragPlaneReady) return;
    const point = getWorldPoint(event.x, event.y);
    if (!point) return;
    const targetWorld = point.clone().add(dragOffset).addScaledVector(cameraDirection, 0.42);
    const targetLocal = heldBone.parent ? heldBone.parent.worldToLocal(targetWorld) : targetWorld;
    heldBone.position.copy(targetLocal);
    if (heldStartWorld && heldBone.getWorldPosition(new THREE.Vector3()).distanceTo(heldStartWorld) > 0.3 && !dragStarted) {
      dragStarted = true;
      showStep(2, 'কবজি ঘুরিয়ে অস্থি ঘোরান', 'অস্থিটি টেনে আলাদা হয়েছে। এবার হাতের তালু ঘুরিয়ে twist করুন।', 'The bone is separated. Twist your wrist to rotate it.', 'BONE PULLED OUT · TWIST TO ROTATE');
      setActionStatus('BONE PULLED OUT · TWIST YOUR WRIST');
    }
    if (event.source === 'pointer' && heldStartWorld) {
      const dx = event.x - (moveHeld.lastX ?? event.x);
      const dy = event.y - (moveHeld.lastY ?? event.y);
      heldBone.rotateY(dx * 0.009);
      heldBone.rotateX(dy * 0.006);
      moveHeld.lastX = event.x;
      moveHeld.lastY = event.y;
    }
  }

  function startReturn(mesh) {
    if (!mesh) return;
    const home = mesh.userData.skeletonHome;
    if (!home) return;
    returnTween = {
      mesh,
      start: performance.now(),
      duration: 430,
      fromPosition: mesh.position.clone(),
      toPosition: home.position.clone(),
      fromQuaternion: mesh.quaternion.clone(),
      toQuaternion: home.quaternion.clone(),
      fromScale: mesh.scale.clone(),
      toScale: home.scale.clone()
    };
  }

  function onGesture(event) {
    if (disposed) return;
    if (event.type === 'hover') {
      const target = hitBone(event.x, event.y, event.source);
      if (hoveredBone && hoveredBone !== target && hoveredBone !== selectedBone && hoveredBone !== heldBone) setBoneHighlight(hoveredBone, false);
      hoveredBone = target;
      if (target && target !== selectedBone && target !== heldBone) setBoneHighlight(target, true, 0x3b9f87);
      return;
    }
    if (event.type === 'press') {
      const target = hitBone(event.x, event.y, event.source);
      if (!target) {
        setActionStatus('AIM AT A BONE · অস্থির ওপর pinch করুন');
        return;
      }
      startGrab(target, event);
      return;
    }
    if (event.type === 'move' && heldBone) {
      moveHeld(event);
      return;
    }
    if (event.type === 'twist' && heldBone) {
      heldBone.rotateY(event.delta * 1.75);
      twistTotal += Math.abs(event.delta);
      if (twistTotal > 0.12) {
        showStep(3, 'অস্থিটি ছেড়ে দিন', 'অস্থিটি ঘোরানো হয়েছে। pinch ছেড়ে দিন, অস্থি আগের স্থানে ফিরে যাবে।', 'The bone has rotated. Release the pinch to snap it back.', 'TWIST REGISTERED · RELEASE TO SNAP BACK');
        setActionStatus('TWIST REGISTERED · RELEASE TO SNAP BACK');
      }
      return;
    }
    if (event.type === 'tilt' && heldBone) {
      heldBone.rotateX(event.delta * 1.25);
      return;
    }
    if (event.type === 'release' && heldBone) {
      const released = heldBone;
      heldBone = null;
      dragPlaneReady = false;
      moveHeld.lastX = null;
      moveHeld.lastY = null;
      startReturn(released);
      showStep(4, 'অস্থি আগের স্থানে ফিরবে', 'অস্থিটি ছেড়ে দিয়েছেন। এটি মডেলের সঠিক অবস্থানে snap back করছে।', 'Released. The bone is snapping back to its original position.', 'RELEASED · SNAPPING BACK');
      setActionStatus('RELEASED · SNAP BACK IN PROGRESS');
      toast('অস্থিটি আগের স্থানে ফিরছে · Bone returning');
    }
  }

  function reset() {
    if (heldBone) {
      const home = heldBone.userData.skeletonHome;
      if (home) {
        heldBone.position.copy(home.position);
        heldBone.quaternion.copy(home.quaternion);
        heldBone.scale.copy(home.scale);
      }
    }
    if (returnTween) {
      const home = returnTween.mesh.userData.skeletonHome;
      if (home) {
        returnTween.mesh.position.copy(home.position);
        returnTween.mesh.quaternion.copy(home.quaternion);
        returnTween.mesh.scale.copy(home.scale);
      }
    }
    if (selectedBone) setBoneHighlight(selectedBone, false);
    if (hoveredBone && hoveredBone !== selectedBone) setBoneHighlight(hoveredBone, false);
    heldBone = null;
    hoveredBone = null;
    selectedBone = null;
    heldStartWorld = null;
    dragStarted = false;
    twistTotal = 0;
    moveHeld.lastX = null;
    moveHeld.lastY = null;
    returnTween = null;
    dragPlaneReady = false;
    if (labelSprite) {
      scene.remove(labelSprite);
      labelSprite.userData.dispose?.();
      labelSprite = null;
    }
    boneBn.textContent = 'কোনো অস্থি নির্বাচিত নয়';
    boneEn.textContent = 'No bone selected';
    setActionStatus('PINCH A BONE · TWIST TO ROTATE · RELEASE TO SNAP BACK');
    showStep(0, 'অস্থি নির্বাচন করুন', 'কঙ্কালের যেকোনো অস্থির ওপর pinch করে ধরুন।', 'Pinch any individual bone to pick it up.', 'READY · 257 INDIVIDUAL BONES');
  }

  const draco = new DRACOLoader();
  draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/');
  draco.preload();
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  const modelPromise = new Promise((resolve, reject) => {
    loader.load(MODEL_URL, resolve, undefined, reject);
  });

  modelPromise.then(gltf => {
    if (disposed) {
      gltf.scene.traverse(node => {
        node.geometry?.dispose?.();
        if (Array.isArray(node.material)) node.material.forEach(m => m.dispose?.());
        else node.material?.dispose?.();
      });
      return;
    }
    const modelBox = new THREE.Box3().setFromObject(gltf.scene);
    const modelSize = modelBox.getSize(new THREE.Vector3());
    const modelCenter = modelBox.getCenter(new THREE.Vector3());
    if (!Number.isFinite(modelSize.y) || modelSize.y <= 0) throw new Error('The imported skeleton has invalid dimensions.');
    gltf.scene.position.sub(modelCenter);
    gltf.scene.scale.setScalar(5.15 / modelSize.y);
    modelRoot.add(gltf.scene);
    modelRoot.updateMatrixWorld(true);

    gltf.scene.traverse(node => {
      if (!node.isMesh) return;
      node.castShadow = true;
      node.receiveShadow = true;
      if (Array.isArray(node.material)) node.material = node.material.map(m => m.clone());
      else if (node.material) node.material = node.material.clone();
      node.userData.boneName = node.name || node.parent?.name || 'Bone';
      node.userData.skeletonHome = {
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone()
      };
      if (node.geometry && !node.geometry.boundingSphere) node.geometry.computeBoundingSphere();
      bones.push(node);
    });

    if (!bones.length) throw new Error('The real GLB loaded, but it contains no separate mesh bones.');
    loaded = true;
    if (result) result.textContent = String(bones.length);
    if (countLabel) countLabel.textContent = bones.length + ' SEPARATE BONE OBJECTS';
    if (loadStatus) loadStatus.textContent = bones.length === EXPECTED_BONES
      ? 'MODEL READY · Z-ANATOMY · CC BY-SA 4.0'
      : 'MODEL READY · ' + bones.length + ' OBJECTS (EXPECTED ' + EXPECTED_BONES + ')';
    setActionStatus('PINCH A BONE · TWIST TO ROTATE · RELEASE TO SNAP BACK');
    showStep(0, 'অস্থি নির্বাচন করুন', 'কঙ্কালের যেকোনো অস্থির ওপর pinch করে ধরুন।', 'Pinch any individual bone to pick it up.', 'READY · ' + bones.length + ' INDIVIDUAL BONES');
    toast('বাস্তব কঙ্কাল মডেল লোড হয়েছে · Skeleton model loaded');
  }).catch(error => {
    if (disposed) return;
    console.error('Z-Anatomy skeleton model failed to load:', error);
    if (loadStatus) {
      loadStatus.textContent = 'MODEL LOAD FAILED · ' + (error.message || 'Check the GLB asset and Draco decoder.');
      loadStatus.classList.add('error');
    }
    if (caption) caption.textContent = 'REAL SKELETON MODEL UNAVAILABLE · NO SUBSTITUTE GEOMETRY LOADED';
    showStep(0, 'মডেল লোড হয়নি', 'মূল কঙ্কাল মডেল লোড করা যায়নি। পৃষ্ঠা reload করে আবার চেষ্টা করুন।', 'The original skeleton model could not be loaded. Reload and try again.', 'MODEL LOAD FAILED');
  });

  engine = createLabEngine({ host, scene, camera, renderer, onGesture, onReset: reset, cameraButton: root.querySelector('#lab3d-camera'), resetButton: root.querySelector('#lab3d-reset'), statusElement: root.querySelector('#lab3d-status'), pickTarget: () => null });
  root.querySelector('#reset-sim')?.addEventListener('click', reset);

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };
  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  function animate(now) {
    if (disposed) return;
    animation = requestAnimationFrame(animate);
    if (returnTween) {
      const tween = returnTween;
      const raw = Math.min(1, (now - tween.start) / tween.duration);
      const eased = 1 - Math.pow(1 - raw, 3);
      tween.mesh.position.lerpVectors(tween.fromPosition, tween.toPosition, eased);
      tween.mesh.quaternion.slerpQuaternions(tween.fromQuaternion, tween.toQuaternion, eased);
      tween.mesh.scale.lerpVectors(tween.fromScale, tween.toScale, eased);
      if (raw >= 1) {
        tween.mesh.position.copy(tween.toPosition);
        tween.mesh.quaternion.copy(tween.toQuaternion);
        tween.mesh.scale.copy(tween.toScale);
        setBoneHighlight(tween.mesh, false);
        returnTween = null;
        setActionStatus('READY · PICK ANOTHER BONE');
      }
    }
    renderer.render(scene, camera);
  }
  animate(performance.now());
  showStep(0, 'অস্থি নির্বাচন করুন', 'কঙ্কালের যেকোনো অস্থির ওপর pinch করে ধরুন।', 'Pinch any individual bone to pick it up.', 'LOADING ORIGINAL Z-ANATOMY MODEL');

  cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(animation);
    resizeObserver?.disconnect();
    root.querySelector('#reset-sim')?.removeEventListener('click', reset);
    if (labelSprite) labelSprite.userData.dispose?.();
    engine?.dispose();
    draco.dispose();
    renderer.domElement.remove();
    detail.remove();
    style.remove();
  };
  return { dispose: cleanup, reset };
}
