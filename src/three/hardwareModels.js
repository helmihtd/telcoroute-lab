import * as THREE from 'three';

/**
 * Procedural Realistic 3D Telecom Hardware & Cutaway Building Diorama Library.
 * Every model uses multi-part geometry (chassis, rack ears, ports, SFP cages,
 * LEDs, windows, raised floor tiles, fiber conduits, ocean seabed) — NO plain cubes!
 */

function stdMat(color, roughness = 0.55, metalness = 0.15, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function addBox(parent, w, h, d, mat, x = 0, y = 0, z = 0, shadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Architectural Cutaway Building / Server Room with raised floor tiles,
 * L-shaped back & side walls, framed translucent office window, and overhead cable tray.
 */
export function createBuildingCutaway({
  width = 5.4,
  depth = 4.2,
  height = 2.9,
  wallColor = 0x1e2c3e,
  floorColor = 0x263547,
  accentColor = 0x14b8d4,
  hasWindow = true
} = {}) {
  const g = new THREE.Group();
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const wCol = isLight ? 0xe6edf4 : wallColor;
  const fCol = isLight ? 0xcfdbe7 : floorColor;
  const trimCol = isLight ? 0x9ab0c7 : 0x33475e;

  // Raised concrete foundation + anti-static floor slab
  addBox(g, width, 0.22, depth, stdMat(isLight ? 0xaec0d2 : 0x121c29, 0.9, 0.05), 0, -0.02, 0);
  addBox(g, width - 0.08, 0.1, depth - 0.08, stdMat(fCol, 0.65, 0.1), 0, 0.13, 0);

  // Raised floor tile grid lines
  const tileGrid = new THREE.GridHelper(Math.min(width, depth) - 0.2, 6, trimCol, trimCol);
  tileGrid.position.y = 0.185;
  tileGrid.scale.set((width - 0.2) / Math.min(width, depth), 1, (depth - 0.2) / Math.min(width, depth));
  g.add(tileGrid);

  // Back cutaway wall
  addBox(g, width, height, 0.18, stdMat(wCol, 0.8, 0.05), 0, height / 2 + 0.08, -depth / 2 + 0.09);
  // Roof cornice trim along top
  addBox(g, width + 0.12, 0.16, 0.28, stdMat(accentColor, 0.35, 0.4), 0, height + 0.1, -depth / 2 + 0.12);
  // Wall baseboard
  addBox(g, width, 0.16, 0.22, stdMat(trimCol, 0.6, 0.2), 0, 0.24, -depth / 2 + 0.1);

  // Left cutaway side wall (half height forward for clean viewing)
  addBox(g, 0.18, height, depth * 0.72, stdMat(wCol, 0.8, 0.05), -width / 2 + 0.09, height / 2 + 0.08, -depth * 0.14);
  addBox(g, 0.24, 0.14, depth * 0.74, stdMat(accentColor, 0.35, 0.4), -width / 2 + 0.09, height + 0.09, -depth * 0.14);

  // Framed glass window on back wall
  if (hasWindow) {
    const winW = Math.min(2.1, width * 0.42);
    const winMat = new THREE.MeshPhysicalMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: isLight ? 0.32 : 0.22,
      roughness: 0.08,
      metalness: 0.1
    });
    addBox(g, winW, 1.05, 0.06, winMat, -width * 0.18, 1.85, -depth / 2 + 0.18, false);
    // Window frame mullions
    const fMat = stdMat(trimCol, 0.4, 0.5);
    addBox(g, winW + 0.1, 0.08, 0.1, fMat, -width * 0.18, 2.38, -depth / 2 + 0.19, false);
    addBox(g, winW + 0.1, 0.08, 0.1, fMat, -width * 0.18, 1.32, -depth / 2 + 0.19, false);
    addBox(g, 0.07, 1.12, 0.1, fMat, -width * 0.18, 1.85, -depth / 2 + 0.19, false);
    addBox(g, 0.07, 1.12, 0.1, fMat, -width * 0.18 - winW / 2, 1.85, -depth / 2 + 0.19, false);
    addBox(g, 0.07, 1.12, 0.1, fMat, -width * 0.18 + winW / 2, 1.85, -depth / 2 + 0.19, false);
  }

  // Overhead yellow fiber runner tray inside POP/server room
  addBox(g, width - 0.5, 0.06, 0.22, stdMat(0xeab308, 0.45, 0.25), 0, height - 0.38, -depth / 2 + 0.58, false);
  return g;
}

/**
 * Outdoor road + underground cutaway soil trench + PVC conduit + Demarcation post.
 */
export function createOutdoorTrench({ length = 3.2, isCut = false, showDemarc = true } = {}) {
  const g = new THREE.Group();
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  // Asphalt road surface
  addBox(g, length, 0.16, 2.4, stdMat(isLight ? 0x64748b : 0x1a2029, 0.92, 0.05), 0, 0.04, 0);
  // Road center dashes
  for (let x = -length / 2 + 0.35; x < length / 2 - 0.2; x += 0.65) {
    addBox(g, 0.34, 0.02, 0.08, stdMat(0xe2e8f0, 0.7, 0), x, 0.13, -0.35, false);
  }
  // Cutaway underground soil cross-section on front side
  addBox(g, length, 0.65, 1.15, stdMat(isLight ? 0x7c5c3e : 0x3b2c1e, 0.95, 0), 0, -0.36, 0.68);
  // PVC fiber conduit duct buried underground
  const ductGeo = new THREE.CylinderGeometry(0.11, 0.11, length, 16);
  const duct = new THREE.Mesh(ductGeo, stdMat(0x64748b, 0.5, 0.3));
  duct.rotation.z = Math.PI / 2;
  duct.position.set(0, -0.25, 0.78);
  g.add(duct);

  // Demarcation marker post
  if (showDemarc) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.55, 12), stdMat(0xf59e0b, 0.4, 0.3));
    post.position.set(0, 0.85, -0.95);
    post.castShadow = true;
    g.add(post);
    addBox(g, 0.24, 0.24, 0.08, stdMat(0xf59e0b, 0.35, 0.2), 0, 1.62, -0.95);
  }

  // Optional fiber cut trench excavation + orange safety cones + pulsing red beacon
  if (isCut) {
    const coneMat = stdMat(0xf97316, 0.5, 0.05);
    [-0.55, 0.55].forEach((cx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 14), coneMat);
      cone.position.set(cx, 0.34, 0.35);
      cone.castShadow = true;
      g.add(cone);
      addBox(g, 0.36, 0.05, 0.36, stdMat(0x1f2937, 0.8, 0), cx, 0.14, 0.35);
    });
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 2.2 })
    );
    beacon.position.set(0, 0.65, 0.25);
    beacon.userData.isFaultBeacon = true;
    g.add(beacon);
  }

  return g;
}

/**
 * Translucent glossy 3D Ocean Block & deep seabed for Submarine Cable IGW scenes.
 */
export function createOceanSeabed({ width = 4.6, depth = 3.8 } = {}) {
  const g = new THREE.Group();
  // Seabed floor
  addBox(g, width, 0.26, depth, stdMat(0x273545, 0.96, 0), 0, -0.68, 0);
  // Translucent water volume
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.36,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.25
  });
  const water = new THREE.Mesh(new THREE.BoxGeometry(width, 0.65, depth), waterMat);
  water.position.y = -0.22;
  g.add(water);
  // Glossy wave cap rim
  addBox(g, width, 0.03, depth, stdMat(0x38bdf8, 0.15, 0.1, { transparent: true, opacity: 0.3 }), 0, 0.11, 0, false);
  return g;
}

/**
 * Realistic Enterprise 1U/2U Router (CE / CPE) with 19" rack ears, RJ45 copper ports,
 * SFP optical cages, LC duplex jacks, and green/red status LEDs.
 */
export function createEnterpriseRouter3D({
  scale = 1,
  rj45Count = 4,
  sfpCount = 2,
  ledFaultIndex = -1,
  accentColor = 0x14b8d4,
  plugBlueOn = 0,
  plugYellowOn = 0
} = {}) {
  const g = new THREE.Group();
  const bodyMat = stdMat(0x1f2937, 0.42, 0.65);
  const earMat = stdMat(0x334155, 0.45, 0.72);
  const frontMat = stdMat(0x111827, 0.5, 0.5);

  // Main beveled-look chassis
  addBox(g, 2.2, 0.52, 1.35, bodyMat, 0, 0.26, 0);
  // Front recessed bezel faceplate
  addBox(g, 2.1, 0.44, 0.08, frontMat, 0, 0.26, 0.67);
  // Accent stripe
  addBox(g, 2.12, 0.05, 0.09, stdMat(accentColor, 0.3, 0.4, { emissive: accentColor, emissiveIntensity: 0.35 }), 0, 0.46, 0.67, false);

  // Left & Right 19" rack-mount ears
  [-1.18, 1.18].forEach((ex) => {
    addBox(g, 0.16, 0.48, 0.08, earMat, ex, 0.26, 0.64);
    addBox(g, 0.06, 0.06, 0.1, stdMat(0x0b121c, 0.8, 0), ex, 0.38, 0.65, false);
    addBox(g, 0.06, 0.06, 0.1, stdMat(0x0b121c, 0.8, 0), ex, 0.14, 0.65, false);
  });

  // Side cooling vents
  for (let vz = -0.35; vz <= 0.35; vz += 0.18) {
    addBox(g, 2.24, 0.06, 0.09, stdMat(0x0b121c, 0.9, 0.1), 0, 0.26, vz, false);
  }

  // RJ45 Copper ports with tiny LED & optional blue Cat6 plug
  const startX = -0.82;
  for (let i = 0; i < rj45Count; i++) {
    const px = startX + i * 0.24;
    addBox(g, 0.17, 0.16, 0.1, stdMat(0x475569, 0.35, 0.7), px, 0.21, 0.71, false);
    addBox(g, 0.12, 0.1, 0.08, stdMat(0x090d14, 0.9, 0), px, 0.2, 0.735, false);
    const ledColor = i === plugBlueOn ? 0x22c55e : 0x334155;
    addBox(g, 0.04, 0.03, 0.04, stdMat(ledColor, 0.2, 0.1, { emissive: ledColor, emissiveIntensity: i === plugBlueOn ? 1.8 : 0 }), px - 0.04, 0.32, 0.72, false);
    if (i === plugBlueOn) {
      addBox(g, 0.1, 0.09, 0.18, stdMat(0x2563eb, 0.4, 0.1), px, 0.2, 0.81, false);
    }
  }

  // SFP Optical cages with optional yellow LC duplex fiber plug & status LEDs
  const sfpStartX = 0.36;
  for (let j = 0; j < sfpCount; j++) {
    const sx = sfpStartX + j * 0.36;
    const isFault = j === ledFaultIndex;
    addBox(g, 0.24, 0.18, 0.16, stdMat(0x94a3b8, 0.28, 0.85), sx, 0.21, 0.73, false);
    // Duplex LC dark slots
    addBox(g, 0.08, 0.1, 0.06, stdMat(0x05080f, 0.9, 0), sx - 0.045, 0.21, 0.8, false);
    addBox(g, 0.08, 0.1, 0.06, stdMat(0x05080f, 0.9, 0), sx + 0.045, 0.21, 0.8, false);
    if (j === plugYellowOn || isFault) {
      // Protruding yellow LC duplex connector boot
      const offsetZ = isFault ? 0.96 : 0.86;
      addBox(g, 0.19, 0.1, 0.22, stdMat(0xfacc15, 0.38, 0.1), sx, 0.21, offsetZ, false);
    }
    const linkCol = isFault ? 0x1e293b : 0x22c55e;
    const losCol = isFault ? 0xf43f5e : 0x1e293b;
    const linkLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 10),
      new THREE.MeshStandardMaterial({ color: linkCol, emissive: linkCol, emissiveIntensity: isFault ? 0 : 2.2 })
    );
    linkLed.position.set(sx - 0.05, 0.36, 0.72);
    g.add(linkLed);
    const losLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 10),
      new THREE.MeshStandardMaterial({ color: losCol, emissive: losCol, emissiveIntensity: isFault ? 2.6 : 0 })
    );
    losLed.position.set(sx + 0.05, 0.36, 0.72);
    if (isFault) losLed.userData.isFaultBeacon = true;
    g.add(losLed);
  }

  // PWR LED
  const pwr = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.8 })
  );
  pwr.position.set(-0.96, 0.36, 0.72);
  g.add(pwr);

  g.scale.setScalar(scale);
  return g;
}

/**
 * 1U Metro-Ethernet 24-port Aggregation Switch with dense port matrix and 10G SFP+ uplinks.
 */
export function createMetroSwitch3D({ scale = 1 } = {}) {
  const g = new THREE.Group();
  addBox(g, 2.3, 0.38, 1.28, stdMat(0x1e293b, 0.42, 0.65), 0, 0.19, 0);
  addBox(g, 2.32, 0.05, 0.08, stdMat(0x14b8a6, 0.3, 0.4, { emissive: 0x14b8a6, emissiveIntensity: 0.4 }), 0, 0.35, 0.63, false);

  // 2x8 stylized switchport grid
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 8; col++) {
      addBox(g, 0.12, 0.09, 0.08, stdMat(0x090d14, 0.9, 0), -0.92 + col * 0.16, 0.13 + row * 0.12, 0.64, false);
    }
  }
  // 4x 10G SFP+ uplink cages on right
  for (let s = 0; s < 4; s++) {
    addBox(g, 0.15, 0.14, 0.1, stdMat(0x94a3b8, 0.25, 0.85), 0.46 + s * 0.19, 0.19, 0.65, false);
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.8 })
    );
    led.position.set(0.46 + s * 0.19, 0.29, 0.66);
    g.add(led);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Tall Modular Carrier Router Chassis (Cisco ASR / Huawei NE style) for PE, P-Core, and IGW.
 * Set cutawayVrf: true to display 2 glowing isolated internal VRF Vault Chambers behind glass!
 */
export function createCarrierRouterChassis3D({
  scale = 1,
  accentColor = 0x3b82f6,
  cutawayVrf = false,
  ledFault = false
} = {}) {
  const g = new THREE.Group();
  const bodyMat = stdMat(0x18212f, 0.45, 0.62);
  addBox(g, 1.55, 2.15, 1.25, bodyMat, 0, 1.075, 0);
  // Top fan tray bezel + accent
  addBox(g, 1.58, 0.14, 1.28, stdMat(0x334155, 0.4, 0.65), 0, 2.18, 0);
  addBox(g, 1.5, 0.06, 0.08, stdMat(accentColor, 0.3, 0.4, { emissive: accentColor, emissiveIntensity: 0.5 }), 0, 2.12, 0.64, false);
  // Dual bottom PSU units
  [-0.36, 0.36].forEach((px) => {
    addBox(g, 0.66, 0.32, 0.08, stdMat(0x0f172a, 0.5, 0.5), px, 0.22, 0.63, false);
    addBox(g, 0.08, 0.06, 0.06, stdMat(0x22c55e, 0.2, 0, { emissive: 0x22c55e, emissiveIntensity: 1.5 }), px + 0.22, 0.22, 0.67, false);
  });

  if (cutawayVrf) {
    // Transparent front window revealing 2 separate VRF vaults
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 1.48, 0.05),
      new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.2, roughness: 0.08 })
    );
    glass.position.set(0, 1.22, 0.66);
    g.add(glass);

    // Top Vault: VRF-BANK-A (Blue)
    addBox(g, 1.22, 0.58, 0.8, stdMat(0x0284c7, 0.3, 0.3, { emissive: 0x0284c7, emissiveIntensity: 0.45 }), 0, 1.58, 0.16, false);
    // Steel divider wall between VRFs
    addBox(g, 1.38, 0.08, 1.0, stdMat(0x94a3b8, 0.3, 0.8), 0, 1.2, 0.14, false);
    // Bottom Vault: VRF-RETAIL-B (Amber)
    addBox(g, 1.22, 0.58, 0.8, stdMat(0xd97706, 0.3, 0.3, { emissive: 0xd97706, emissiveIntensity: 0.4 }), 0, 0.82, 0.16, false);
  } else {
    // 5 vertical modular line-card blades
    for (let i = 0; i < 5; i++) {
      const bx = -0.54 + i * 0.27;
      addBox(g, 0.22, 1.42, 0.1, stdMat(0x273549, 0.4, 0.72), bx, 1.2, 0.62, false);
      // Ejector lever
      addBox(g, 0.16, 0.04, 0.06, stdMat(accentColor, 0.3, 0.5), bx, 1.82, 0.68, false);
      addBox(g, 0.16, 0.04, 0.06, stdMat(accentColor, 0.3, 0.5), bx, 0.58, 0.68, false);
      // Port strips & LEDs
      const ledCol = ledFault && i === 2 ? 0xf43f5e : 0x22c55e;
      addBox(g, 0.08, 0.8, 0.04, stdMat(0x090d14, 0.8, 0.2), bx, 1.18, 0.675, false);
      const st = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 8, 8),
        new THREE.MeshStandardMaterial({ color: ledCol, emissive: ledCol, emissiveIntensity: 2.0 })
      );
      st.position.set(bx, 1.72, 0.68);
      if (ledFault && i === 2) st.userData.isFaultBeacon = true;
      g.add(st);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Tall 19" Server Rack Cabinet (Customer servers, On-Net CDN Cluster, IXP Peering).
 */
export function createServerRack3D({ scale = 1, tint = 0x22c55e, serverCount = 6, fault = false } = {}) {
  const g = new THREE.Group();
  // Outer cabinet frame
  addBox(g, 1.15, 2.25, 1.05, stdMat(0x111827, 0.5, 0.55), 0, 1.125, 0);
  // Side frame rails
  addBox(g, 1.18, 0.08, 1.08, stdMat(0x334155, 0.4, 0.7), 0, 2.25, 0);

  const ledColor = fault ? 0xf43f5e : tint;
  for (let i = 0; i < serverCount; i++) {
    const sy = 0.34 + i * 0.29;
    addBox(g, 0.98, 0.22, 0.08, stdMat(0x1f2937, 0.4, 0.6), 0, sy, 0.52, false);
    // Drive bays
    addBox(g, 0.64, 0.14, 0.04, stdMat(0x090d14, 0.8, 0.2), -0.1, sy, 0.555, false);
    // LED activity bar
    addBox(g, 0.18, 0.045, 0.04, stdMat(ledColor, 0.2, 0, { emissive: ledColor, emissiveIntensity: 1.9 }), 0.34, sy, 0.56, false);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Customer Office Workstation Desk (Monitor + PC Tower + Desk) for relatable non-box context.
 */
export function createOfficeWorkstation3D({ scale = 1 } = {}) {
  const g = new THREE.Group();
  // Desk top + legs
  addBox(g, 1.5, 0.08, 0.85, stdMat(0x475569, 0.7, 0.1), 0, 0.72, 0);
  [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]].forEach(([lx, lz]) => {
    addBox(g, 0.06, 0.72, 0.06, stdMat(0x1f2937, 0.6, 0.4), lx, 0.36, lz);
  });
  // Monitor + glowing screen
  addBox(g, 0.18, 0.24, 0.08, stdMat(0x1f2937, 0.5, 0.4), -0.12, 0.88, -0.18);
  addBox(g, 0.76, 0.46, 0.05, stdMat(0x0f172a, 0.4, 0.5), -0.12, 1.12, -0.16);
  addBox(g, 0.68, 0.38, 0.02, stdMat(0x0ea5e9, 0.2, 0.1, { emissive: 0x0284c7, emissiveIntensity: 0.7 }), -0.12, 1.12, -0.13, false);
  // Tower PC
  addBox(g, 0.28, 0.56, 0.54, stdMat(0x1e293b, 0.45, 0.55), 0.52, 1.02, -0.05);
  addBox(g, 0.06, 0.06, 0.02, stdMat(0x22c55e, 0.2, 0, { emissive: 0x22c55e, emissiveIntensity: 1.8 }), 0.52, 1.2, 0.23, false);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Wall-mounted Optical Termination Box (OTB / Roset FO) inside Customer Room.
 */
export function createOtbWallBox3D() {
  const g = new THREE.Group();
  addBox(g, 0.62, 0.78, 0.28, stdMat(0xe2e8f0, 0.45, 0.15), 0, 0, 0);
  // Yellow laser badge
  addBox(g, 0.2, 0.14, 0.04, stdMat(0xfacc15, 0.35, 0.1), 0, 0.2, 0.15, false);
  // Bottom LC couplers
  [-0.14, 0, 0.14].forEach((cx) => {
    addBox(g, 0.09, 0.1, 0.08, stdMat(0x0284c7, 0.3, 0.2), cx, -0.4, 0.02, false);
  });
  return g;
}

/**
 * Tall Optical Distribution Frame (ODF) inside Telco POP/Sentral.
 */
export function createOdfFrame3D() {
  const g = new THREE.Group();
  addBox(g, 0.92, 2.25, 0.65, stdMat(0x334155, 0.5, 0.5), 0, 1.125, 0);
  for (let i = 0; i < 6; i++) {
    addBox(g, 0.8, 0.18, 0.08, stdMat(0xe2e8f0, 0.45, 0.1), 0, 0.4 + i * 0.3, 0.33, false);
    addBox(g, 0.68, 0.05, 0.04, stdMat(0xfacc15, 0.4, 0.1), 0, 0.4 + i * 0.3, 0.37, false);
  }
  return g;
}

/**
 * 3D Curved Fiber / UTP Cable with optional translucent outer QinQ tunnel tube!
 */
export function createCable3D({
  points,
  radius = 0.055,
  color = 0xfacc15,
  outerPipeColor = null,
  outerRadius = 0.17,
  opacity = 1
}) {
  const g = new THREE.Group();
  const vecs = points.map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(vecs);
  const tubeGeo = new THREE.TubeGeometry(curve, 36, radius, 10, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.32,
    metalness: 0.2,
    emissive: color,
    emissiveIntensity: 0.18,
    transparent: opacity < 1,
    opacity
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);
  tube.castShadow = true;
  g.add(tube);

  if (outerPipeColor) {
    const outerGeo = new THREE.TubeGeometry(curve, 36, outerRadius, 14, false);
    const outerMat = new THREE.MeshPhysicalMaterial({
      color: outerPipeColor,
      transparent: true,
      opacity: 0.3,
      roughness: 0.12,
      metalness: 0.05
    });
    g.add(new THREE.Mesh(outerGeo, outerMat));
  }

  return { group: g, curve };
}

/**
 * Adds animated glowing 3D packet spheres moving along a THREE.CatmullRomCurve3.
 */
export function attachPacketPulses(scene, curve, api, {
  color = 0x22c55e,
  count = 2,
  speed = 0.38,
  radius = 0.13,
  reverse = false
} = {}) {
  const geo = new THREE.SphereGeometry(radius, 14, 14);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 2.0,
    roughness: 0.15
  });
  const spheres = [];
  for (let i = 0; i < count; i++) {
    const s = new THREE.Mesh(geo, mat);
    scene.add(s);
    spheres.push({ mesh: s, offset: i / count });
  }
  api.addUpdater((_, elapsed) => {
    for (const item of spheres) {
      let t = (elapsed * speed + item.offset) % 1;
      if (reverse) t = 1 - t;
      curve.getPointAt(t, item.mesh.position);
    }
  });
}

/**
 * Small tabletop pedestal platform for macro hardware showcases & diagnostic stairs.
 */
export function createDisplayPedestal(w, h, d, color = 0x1e293b) {
  const g = new THREE.Group();
  addBox(g, w, h, d, stdMat(color, 0.55, 0.25), 0, h / 2, 0);
  return g;
}
