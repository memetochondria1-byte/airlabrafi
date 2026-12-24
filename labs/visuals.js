import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js';

const QUALITY = { pixelRatio: 2, mobilePixelRatio: 1.35, shadowMap: 2048 };

export function configureLabRenderer(renderer, host) {
  const slowPhone = matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.physicallyCorrectLights = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, slowPhone ? QUALITY.mobilePixelRatio : QUALITY.pixelRatio));
  renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
  return { slowPhone };
}

export function createLabMaterials(accent = 0x8c72e8) {
  return {
    glass: new THREE.MeshPhysicalMaterial({ color: 0xd8f3f1, metalness: 0.02, roughness: 0.055, transmission: 0.92, thickness: 0.42, ior: 1.47, transparent: true, opacity: 0.34, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false }),
    glassEdge: new THREE.MeshPhysicalMaterial({ color: 0xb6d9d8, metalness: 0.72, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.1 }),
    polishedSteel: new THREE.MeshPhysicalMaterial({ color: 0xc4d4d7, metalness: 0.94, roughness: 0.17, clearcoat: 0.85, clearcoatRoughness: 0.12 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x26363d, metalness: 0.82, roughness: 0.26 }),
    copper: new THREE.MeshPhysicalMaterial({ color: 0xb97853, metalness: 0.88, roughness: 0.2, clearcoat: 0.8 }),
    liquid: new THREE.MeshPhysicalMaterial({ color: accent, metalness: 0.03, roughness: 0.12, transmission: 0.28, transparent: true, opacity: 0.86, thickness: 0.35, clearcoat: 1 }),
    liquidEndpoint: new THREE.MeshPhysicalMaterial({ color: 0xe6a9ca, metalness: 0.02, roughness: 0.12, transmission: 0.24, transparent: true, opacity: 0.9, clearcoat: 1 }),
    liquidOvershot: new THREE.MeshPhysicalMaterial({ color: 0xcf658c, metalness: 0.02, roughness: 0.14, transmission: 0.2, transparent: true, opacity: 0.9 }),
    bench: new THREE.MeshStandardMaterial({ color: 0x17282c, metalness: 0.32, roughness: 0.42 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x49352d, metalness: 0.12, roughness: 0.52 }),
    accent: new THREE.MeshStandardMaterial({ color: accent, metalness: 0.3, roughness: 0.24, emissive: accent, emissiveIntensity: 0.16 })
  };
}

export function createLabStudio(scene, renderer, host, accent = 0x8c72e8) {
  const slowPhone = matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.fog = new THREE.FogExp2(0x081417, 0.038);

  const hemi = new THREE.HemisphereLight(0xdff9f2, 0x172027, 1.15);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe8d4, 3.1);
  key.position.set(-4.5, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(QUALITY.shadowMap, QUALITY.shadowMap);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7;
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
  key.shadow.bias = -0.00018;
  scene.add(key);
  const fill = new THREE.PointLight(0x8ecbd4, 38, 16, 2);
  fill.position.set(4, 2.5, 3.5); scene.add(fill);
  const rim = new THREE.PointLight(accent, 54, 14, 2);
  rim.position.set(-3, 1.8, -3); scene.add(rim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x091316, roughness: 0.76, metalness: 0.12 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.49; floor.receiveShadow = true; scene.add(floor);
  const bench = new THREE.Mesh(new RoundedBoxGeometry(6.8, 0.16, 2.2, 5, 0.08), createLabMaterials(accent).bench);
  bench.position.set(0, -1.37, 0); bench.receiveShadow = true; bench.castShadow = true; scene.add(bench);
  const edge = new THREE.Mesh(new RoundedBoxGeometry(6.84, 0.045, 2.24, 5, 0.02), createLabMaterials(accent).accent);
  edge.position.set(0, -1.285, 0); edge.material.transparent = true; edge.material.opacity = 0.3; scene.add(edge);
  const vignetteLight = new THREE.PointLight(0x253f46, 12, 10, 2);
  vignetteLight.position.set(0, -0.2, 4); scene.add(vignetteLight);

  return {
    slowPhone,
    dispose() {
      scene.remove(floor, bench, edge, hemi, key, fill, rim, vignetteLight);
      floor.geometry.dispose(); floor.material.dispose();
      bench.geometry.dispose(); bench.material.dispose();
      edge.geometry.dispose(); edge.material.dispose();
      environment.dispose(); room.dispose?.(); pmrem.dispose();
      scene.environment = null;
    }
  };
}

export function roundedApparatusBox(width, height, depth, material, radius = 0.08) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 5, radius), material);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export function createBanglaLabel(text, { color = '#dff8f1', accent = '#d4a5ec', width = 512 } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = 112;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(7,20,23,.88)'; ctx.strokeStyle = 'rgba(196,225,219,.24)';
  ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(2, 2, width - 4, 108, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = accent; ctx.fillRect(18, 22, 4, 68);
  ctx.font = '600 28px "Hind Siliguri","Noto Sans Bengali",sans-serif';
  ctx.fillStyle = color; ctx.fillText(text, 38, 68, width - 56);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(width / 150, 0.75, 1);
  sprite.userData.dispose = () => { texture.dispose(); sprite.material.dispose(); };
  return sprite;
}

export function addGlowParticles(scene, origin, color = 0xe8a9d1, count = 26) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i++) {
    positions[i * 3] = origin.x + (Math.random() - 0.5) * 0.65;
    positions[i * 3 + 1] = origin.y + Math.random() * 0.75;
    positions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.55;
    velocities.push((Math.random() - 0.5) * 0.006, 0.006 + Math.random() * 0.012, (Math.random() - 0.5) * 0.006);
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color, size: 0.045, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const points = new THREE.Points(geometry, material); points.userData.velocities = velocities; scene.add(points);
  return points;
}

export function updateGlowParticles(points) {
  if (!points) return;
  const p = points.geometry.attributes.position.array, v = points.userData.velocities;
  for (let i = 0; i < p.length; i += 3) {
    p[i] += v[i]; p[i + 1] += v[i + 1]; p[i + 2] += v[i + 2];
    if (p[i + 1] > 2.3) p[i + 1] = -0.8;
  }
  points.geometry.attributes.position.needsUpdate = true;
}

export { THREE };
