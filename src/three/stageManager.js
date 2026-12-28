import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Reusable Three.js WebGL Stage Engine for TelcoRoute Lab.
 * Supports smooth camera fly-to, OrbitControls, raycasting click-to-focus,
 * projected crisp HTML 3D badges, automatic Dark/Light theme adaptation,
 * and clean disposal so only 1 WebGL context stays active at a time.
 */

let activeStageDispose = null;

export function disposeActiveStage() {
  if (activeStageDispose) {
    activeStageDispose();
    activeStageDispose = null;
  }
}

function getThemeColors() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return isLight
    ? {
        bg: 0xecf2f8,
        fog: 0xecf2f8,
        ground: 0xdce6f0,
        gridMain: 0xb0c2d4,
        gridSub: 0xcad6e3,
        ambient: 0xffffff,
        ambientInt: 1.05,
        keyInt: 1.15,
        rimInt: 0.45
      }
    : {
        bg: 0x0b121c,
        fog: 0x0b121c,
        ground: 0x0f1824,
        gridMain: 0x243449,
        gridSub: 0x162231,
        ambient: 0xcbe0ff,
        ambientInt: 0.78,
        keyInt: 1.35,
        rimInt: 0.65
      };
}

export function mountStage3D(container, {
  height = 390,
  cameraPos = [0, 7.5, 14.5],
  targetPos = [0, 1.0, 0],
  autoRotate = false,
  onSelectObject = null,
  buildScene
}) {
  // Ensure single active WebGL context
  disposeActiveStage();

  container.innerHTML = `
    <div class="stage3d-shell" style="height:${height}px">
      <div class="stage3d-canvas-host"></div>
      <div class="stage3d-labels is-compact" aria-hidden="true"></div>
      <div class="stage3d-hud">
        <button class="stage3d-btn" data-hud="labels" type="button" title="Tampilkan / Ringkas / Sembunyikan Label">Label</button>
        <button class="stage3d-btn" data-hud="zoom-in" type="button" title="Perbesar">+</button>
        <button class="stage3d-btn" data-hud="zoom-out" type="button" title="Perkecil">&minus;</button>
        <button class="stage3d-btn" data-hud="reset" type="button" title="Reset Sudut 3D">&#8634; Reset</button>
        <button class="stage3d-btn ${autoRotate ? 'is-active' : ''}" data-hud="rotate" type="button" title="Putar Otomatis">&#8635; Putar</button>
      </div>
      <div class="stage3d-hint">Geser: Putar 360&deg; &bull; Scroll: Zoom &bull; Klik Perangkat: Fokus</div>
    </div>
  `;

  const shell = container.querySelector('.stage3d-shell');
  const host = container.querySelector('.stage3d-canvas-host');
  const labelsLayer = container.querySelector('.stage3d-labels');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    shell.innerHTML = `<div class="stage3d-fallback">WebGL 3D tidak tersedia di browser ini (${String(err.message || err)}). Gunakan mode skema 2.5D.</div>`;
    return { flyTo() {}, selectHighlight() {}, dispose() {} };
  }

  const width = Math.max(host.clientWidth || 720, 280);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const theme = getThemeColors();
  scene.background = new THREE.Color(theme.bg);
  scene.fog = new THREE.Fog(theme.fog, 28, 62);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 120);
  camera.position.set(...cameraPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...targetPos);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 3.2;
  controls.maxDistance = 38;
  controls.autoRotate = Boolean(autoRotate);
  controls.autoRotateSpeed = 1.25;
  controls.update();

  // Lighting rig
  const hemi = new THREE.HemisphereLight(theme.ambient, 0x162230, theme.ambientInt);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff6eb, theme.keyInt);
  keyLight.position.set(11, 18, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 48;
  const d = 16;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, theme.rimInt);
  rimLight.position.set(-14, 10, -10);
  scene.add(rimLight);

  // Subtle floor base plane
  const floorGeo = new THREE.PlaneGeometry(80, 80);
  const floorMat = new THREE.MeshStandardMaterial({ color: theme.ground, roughness: 0.92, metalness: 0.05 });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.06;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Build scene contents & animated update hooks
  const labelEntries = [];
  const updaters = [];
  const pickables = [];

  const api = {
    scene,
    addLabel(pos, text, { sub = '', color = 'default', spot = null } = {}) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `stage3d-pin stage3d-pin-${color}`;
      el.innerHTML = `<strong>${text}</strong>${sub ? `<span>${sub}</span>` : ''}`;
      if (spot !== null) {
        el.style.cursor = 'pointer';
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          onSelectObject?.(spot);
        });
      }
      labelsLayer.appendChild(el);
      labelEntries.push({ el, pos: new THREE.Vector3(...pos), spot });
      return el;
    },
    addUpdater(fn) {
      updaters.push(fn);
    },
    registerPickable(obj, pickId) {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.pickId = pickId;
          pickables.push(child);
        }
      });
    }
  };

  if (typeof buildScene === 'function') {
    buildScene(api);
  }

  // Highlight ring beneath focused object
  const ringGeo = new THREE.RingGeometry(0.95, 1.16, 40);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x16c2db, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const selRing = new THREE.Mesh(ringGeo, ringMat);
  selRing.rotation.x = -Math.PI / 2;
  selRing.position.y = 0.03;
  selRing.visible = false;
  scene.add(selRing);

  // Smooth fly-to animation
  let flyState = null;
  function flyTo(newCam, newTarget, durMs = 460) {
    controls.autoRotate = false;
    const rotBtn = shell.querySelector('[data-hud="rotate"]');
    rotBtn?.classList.remove('is-active');
    flyState = {
      startCam: camera.position.clone(),
      endCam: new THREE.Vector3(...newCam),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...newTarget),
      startTime: performance.now(),
      duration: durMs
    };
  }

  function setHighlight(pos, radius = 1.15) {
    if (!pos) {
      selRing.visible = false;
      return;
    }
    selRing.position.set(pos[0], (pos[1] ?? 0) + 0.05, pos[2]);
    selRing.scale.set(radius, radius, 1);
    selRing.visible = true;
  }

  // Pointer click raycasting (ignoring drag orbits)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downXY = null;
  renderer.domElement.addEventListener('pointerdown', (e) => {
    downXY = [e.clientX, e.clientY];
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!downXY || !onSelectObject) return;
    const moved = Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]);
    if (moved > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    if (hits.length > 0 && hits[0].object.userData.pickId !== undefined) {
      onSelectObject(hits[0].object.userData.pickId);
    }
  });

  // HUD Controls
  let labelMode = 0; // 0: compact, 1: full detail, 2: hidden
  shell.querySelector('[data-hud="labels"]')?.addEventListener('click', (e) => {
    labelMode = (labelMode + 1) % 3;
    labelsLayer.classList.toggle('is-compact', labelMode === 0);
    labelsLayer.classList.toggle('is-hidden', labelMode === 2);
    e.currentTarget.textContent = labelMode === 0 ? 'Label' : (labelMode === 1 ? 'Detail' : 'Polos');
  });
  shell.querySelector('[data-hud="zoom-in"]')?.addEventListener('click', () => {
    const dir = camera.position.clone().sub(controls.target).multiplyScalar(0.76);
    if (dir.length() > controls.minDistance) camera.position.copy(controls.target.clone().add(dir));
  });
  shell.querySelector('[data-hud="zoom-out"]')?.addEventListener('click', () => {
    const dir = camera.position.clone().sub(controls.target).multiplyScalar(1.28);
    if (dir.length() < controls.maxDistance) camera.position.copy(controls.target.clone().add(dir));
  });
  shell.querySelector('[data-hud="reset"]')?.addEventListener('click', () => flyTo(cameraPos, targetPos));
  shell.querySelector('[data-hud="rotate"]')?.addEventListener('click', (e) => {
    controls.autoRotate = !controls.autoRotate;
    e.currentTarget.classList.toggle('is-active', controls.autoRotate);
  });

  // Observe theme changes on <html data-theme="...">
  const themeObserver = new MutationObserver(() => {
    const t = getThemeColors();
    scene.background = new THREE.Color(t.bg);
    scene.fog.color.setHex(t.fog);
    floorMat.color.setHex(t.ground);
    hemi.color.setHex(t.ambient);
    hemi.intensity = t.ambientInt;
    keyLight.intensity = t.keyInt;
    rimLight.intensity = t.rimInt;
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Observe resize
  const resizeObs = new ResizeObserver(() => {
    const w = Math.max(host.clientWidth || 320, 260);
    camera.aspect = w / height;
    camera.updateProjectionMatrix();
    renderer.setSize(w, height);
  });
  resizeObs.observe(host);

  let rafId = 0;
  let disposed = false;
  const clock = new THREE.Clock();
  const projVec = new THREE.Vector3();

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (flyState) {
      const t = Math.min(1, (now - flyState.startTime) / flyState.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(flyState.startCam, flyState.endCam, ease);
      controls.target.lerpVectors(flyState.startTarget, flyState.endTarget, ease);
      if (t >= 1) flyState = null;
    }

    if (selRing.visible) {
      selRing.material.opacity = 0.55 + 0.35 * Math.sin(elapsed * 4);
    }

    for (const fn of updaters) fn(dt, elapsed);

    controls.update();
    renderer.render(scene, camera);

    // Update projected HTML labels with simple anti-overlap stacking
    if (labelMode !== 2) {
      const curW = host.clientWidth || width;
      const placed = [];
      for (const entry of labelEntries) {
        projVec.copy(entry.pos).project(camera);
        if (projVec.z > 1 || projVec.z < -1) {
          entry.el.style.display = 'none';
        } else {
          let sx = Math.max(46, Math.min(curW - 46, (projVec.x * 0.5 + 0.5) * curW));
          let sy = Math.max(48, Math.min(height - 28, (-projVec.y * 0.5 + 0.5) * height));
          // Keep clear of top-right HUD buttons
          if (sy < 54 && sx > curW - 240) sy = 56;
          // Push slightly upward if overlapping an already placed pin
          for (const prev of placed) {
            if (Math.abs(sx - prev.x) < 92 && Math.abs(sy - prev.y) < 20) {
              sy = Math.max(30, prev.y - 21);
            }
          }
          placed.push({ x: sx, y: sy });
          entry.el.style.display = 'flex';
          entry.el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`;
        }
      }
    }
  }

  rafId = requestAnimationFrame(animate);

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    resizeObs.disconnect();
    themeObserver.disconnect();
    controls.dispose();
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    renderer.dispose();
    if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
  }

  activeStageDispose = dispose;
  return { flyTo, setHighlight, dispose, setAutoRotate(v) { controls.autoRotate = v; } };
}
