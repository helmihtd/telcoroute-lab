import { mountStage3D } from '../three/stageManager.js';
import {
  attachPacketPulses,
  createBuildingCutaway,
  createCable3D,
  createCarrierRouterChassis3D,
  createDisplayPedestal,
  createEnterpriseRouter3D,
  createMetroSwitch3D,
  createOceanSeabed,
  createOdfFrame3D,
  createOfficeWorkstation3D,
  createOtbWallBox3D,
  createOutdoorTrench,
  createServerRack3D
} from '../three/hardwareModels.js';

/**
 * Interactive 3D Diorama Scenes (2+ tabs per module across all 8 modules).
 * Learners can orbit 360°, zoom into actual RJ45/SFP router ports, click hardware
 * devices or numbered callouts to smoothly fly the camera inside cutaway buildings.
 */

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function addPicked(api, obj, x, y, z, spotNum, rotY = 0) {
  obj.position.set(x, y, z);
  obj.rotation.y = rotY;
  api.scene.add(obj);
  if (spotNum != null) api.registerPickable(obj, spotNum);
  return obj;
}

/* ---------- Modul 8: SD-WAN & Anti-DDoS ---------- */
function buildSdwan(api, fail) {
  // Cabang A (atas) & Cabang B (bawah) di kiri
  addPicked(api, createBuildingCutaway({ width: 2.8, depth: 2.4, height: 1.9, accentColor: 0x14b8d4 }), -5.6, 0, -2.4, 1);
  addPicked(api, createEnterpriseRouter3D({ scale: 0.62, plugBlueOn: 0, plugYellowOn: 0 }), -5.6, 0.18, -2.3, 1);
  api.addLabel([-5.6, 2.25, -2.4], 'CABANG A', { sub: 'Edge SD-WAN', color: 'cyan', spot: 1 });
  addPicked(api, createBuildingCutaway({ width: 2.8, depth: 2.4, height: 1.9, accentColor: 0x14b8d4 }), -5.6, 0, 2.4, 1);
  addPicked(api, createEnterpriseRouter3D({ scale: 0.62, plugBlueOn: 0, plugYellowOn: 0 }), -5.6, 0.18, 2.5, 1);
  api.addLabel([-5.6, 2.25, 2.4], 'CABANG B', { sub: 'Edge SD-WAN', color: 'cyan', spot: 1 });

  // Underlay 1: MPLS (kiri-atas), Underlay 2: Internet broadband (tengah-bawah)
  addPicked(api, createCarrierRouterChassis3D({ scale: 0.72, accentColor: fail ? 0xf43f5e : 0x14b8d4, ledFault: fail }), -1.3, 0, -2.6, 2);
  api.addLabel([-1.3, 2.1, -2.6], fail ? 'UNDERLAY MPLS: BROWNOUT' : 'UNDERLAY MPLS', { sub: fail ? 'Loss 8% • Jitter tinggi' : 'Stabil • SLA Telco', color: fail ? 'red' : 'cyan', spot: 2 });
  addPicked(api, createServerRack3D({ scale: 0.72, tint: 0xf59e0b }), -0.6, 0, 2.5, 2);
  api.addLabel([-0.6, 2.15, 2.5], 'UNDERLAY INTERNET', { sub: 'Broadband murah • Best-effort', color: 'amber', spot: 2 });

  // Controller digeser ke kanan-atas agar label tidak menumpuk
  addPicked(api, createServerRack3D({ scale: 0.7, tint: 0x38bdf8 }), 1.5, 0, -2.2, 3);
  api.addLabel([1.5, 2.25, -2.2], 'SD-WAN CONTROLLER', { sub: 'Satu dasbor • Zero-Touch', color: 'blue', spot: 3 });

  // HQ kanan
  addPicked(api, createBuildingCutaway({ width: 3.2, depth: 3.0, height: 2.1, accentColor: 0x22c55e }), 5.8, 0, 0, 4);
  addPicked(api, createEnterpriseRouter3D({ scale: 0.7, plugBlueOn: 0, plugYellowOn: 0 }), 5.5, 0.18, 0.2, 4);
  addPicked(api, createServerRack3D({ scale: 0.7, tint: 0x22c55e }), 6.8, 0, -0.5, 4);
  api.addLabel([5.8, 2.5, 0], 'KANTOR PUSAT / HUB', { sub: 'DC + Edge Hub', color: 'green', spot: 4 });

  const mk = (pts, color, opts = {}) => {
    const c = createCable3D({ points: pts, color, radius: 0.06, ...opts });
    api.scene.add(c.group);
    return c;
  };
  // Overlay tunnel (pipa tembus pandang) di atas tiap underlay
  const aMplsIn = mk([[-4.9, 0.5, -2.3], [-3.1, 0.9, -2.5], [-2.0, 0.9, -2.6]], fail ? 0xf43f5e : 0x14b8d4, { outerPipeColor: 0x38bdf8, opacity: fail ? 0.6 : 1 });
  const mplsOut = mk([[-0.6, 0.9, -2.6], [2.4, 0.85, -1.2], [4.9, 0.6, -0.2]], fail ? 0xf43f5e : 0x14b8d4, { outerPipeColor: 0x38bdf8, opacity: fail ? 0.6 : 1 });
  const bNetIn = mk([[-4.9, 0.5, 2.5], [-2.8, 0.9, 2.5], [-1.3, 0.9, 2.5]], 0xf59e0b, { outerPipeColor: 0x38bdf8 });
  const netOut = mk([[0.1, 0.9, 2.5], [2.6, 0.8, 1.2], [4.9, 0.6, 0.4]], 0xf59e0b, { outerPipeColor: 0x38bdf8 });
  const aNet = mk([[-4.9, 0.4, -1.9], [-2.8, 0.5, 0.3], [-1.2, 0.8, 2.2]], 0xf59e0b, { radius: 0.04, opacity: 0.8 });
  const ctl = mk([[-0.5, 1.2, -2.4], [0.8, 1.2, -2.2]], 0x38bdf8, { radius: 0.035, opacity: 0.8 });
  const ctlHub = mk([[2.1, 1.15, -2.0], [3.8, 0.95, -0.9], [5.1, 0.75, -0.2]], 0x38bdf8, { radius: 0.032, opacity: 0.7 });

  if (!fail) {
    attachPacketPulses(api.scene, aMplsIn.curve, api, { color: 0x67e8f9, count: 2, speed: 0.4 });
    attachPacketPulses(api.scene, mplsOut.curve, api, { color: 0x67e8f9, count: 2, speed: 0.4 });
    attachPacketPulses(api.scene, bNetIn.curve, api, { color: 0xfbbf24, count: 2, speed: 0.4 });
    attachPacketPulses(api.scene, netOut.curve, api, { color: 0xfbbf24, count: 2, speed: 0.4 });
  } else {
    // Brownout: sedikit paket di MPLS (lambat), suara/video pindah ke Internet (banyak, hijau)
    attachPacketPulses(api.scene, aMplsIn.curve, api, { color: 0xfb7185, count: 1, speed: 0.12 });
    attachPacketPulses(api.scene, aNet.curve, api, { color: 0x4ade80, count: 3, speed: 0.5, radius: 0.15 });
    attachPacketPulses(api.scene, netOut.curve, api, { color: 0x4ade80, count: 4, speed: 0.55, radius: 0.15 });
  }
  attachPacketPulses(api.scene, ctl.curve, api, { color: 0x7dd3fc, count: 1, speed: 0.6, radius: 0.08 });
  attachPacketPulses(api.scene, ctlHub.curve, api, { color: 0x7dd3fc, count: 1, speed: 0.5, radius: 0.07 });
}

function buildDdos(api, protectedMode) {
  // Botnet di kiri
  [-2.7, 0, 2.7].forEach((z) => {
    addPicked(api, createServerRack3D({ scale: 0.6, tint: 0xf43f5e }), -6.4, 0, z, 1);
  });
  api.addLabel([-6.4, 2.0, 0], 'BOTNET', { sub: 'Ribuan CCTV/PC terinfeksi', color: 'red', spot: 1 });

  // Router edge ISP
  addPicked(api, createCarrierRouterChassis3D({ scale: 0.85, accentColor: protectedMode ? 0x14b8d4 : 0xf43f5e, ledFault: !protectedMode }), -2.2, 0, 0, 2);
  api.addLabel([-2.2, 2.4, 0], 'ROUTER EDGE ISP', { sub: protectedMode ? 'NetFlow: deteksi serangan' : 'Link menuju pelanggan penuh', color: protectedMode ? 'cyan' : 'red', spot: 2 });

  // Pelanggan kanan
  addPicked(api, createBuildingCutaway({ width: 3.0, depth: 2.8, height: 2.0, accentColor: protectedMode ? 0x22c55e : 0xf43f5e }), 5.8, 0, 0, 4);
  addPicked(api, createEnterpriseRouter3D({ scale: 0.68, ledFaultIndex: protectedMode ? undefined : 0, plugBlueOn: 0, plugYellowOn: 0 }), 5.5, 0.18, 0.3, 4);
  addPicked(api, createServerRack3D({ scale: 0.7, tint: 0x22c55e, fault: !protectedMode }), 6.8, 0, -0.5, 4);
  api.addLabel([5.8, 2.45, 0], protectedMode ? 'PELANGGAN: ONLINE' : 'PELANGGAN: DOWN', { sub: protectedMode ? 'Hanya trafik bersih' : 'Kabel 200 Mbps terjenuhkan', color: protectedMode ? 'green' : 'red', spot: 4 });

  // Serangan: bot -> edge
  [-2.7, 0, 2.7].forEach((z, i) => {
    const a = createCable3D({ points: [[-5.8, 0.8, z], [-4.0, 0.9, z * 0.5], [-2.9, 1.0, 0.1]], color: 0xf43f5e, radius: 0.07 });
    api.scene.add(a.group);
    attachPacketPulses(api.scene, a.curve, api, { color: 0xfb7185, count: 4, speed: 0.6 + i * 0.05, radius: 0.1 });
  });

  if (!protectedMode) {
    const jam = createCable3D({ points: [[-1.5, 1.0, 0], [2.0, 0.9, 0], [4.9, 0.6, 0.2]], color: 0xf43f5e, radius: 0.11 });
    api.scene.add(jam.group);
    attachPacketPulses(api.scene, jam.curve, api, { color: 0xfb7185, count: 6, speed: 0.7, radius: 0.13 });
  } else {
    // Scrubbing center di atas-tengah
    addPicked(api, createCarrierRouterChassis3D({ scale: 0.75, accentColor: 0x3b82f6 }), 1.6, 0, -3.0, 3);
    addPicked(api, createServerRack3D({ scale: 0.7, tint: 0x3b82f6 }), 3.1, 0, -3.1, 3);
    api.addLabel([2.3, 2.2, -3.0], 'SCRUBBING CENTER', { sub: 'Buang serangan • Teruskan bersih', color: 'blue', spot: 3 });

    const divert = createCable3D({ points: [[-1.5, 1.2, -0.3], [-0.2, 1.2, -1.8], [1.0, 1.0, -2.8]], color: 0xf43f5e, radius: 0.08 });
    api.scene.add(divert.group);
    attachPacketPulses(api.scene, divert.curve, api, { color: 0xfb7185, count: 5, speed: 0.55, radius: 0.12 });

    const clean = createCable3D({ points: [[3.4, 1.0, -2.6], [4.2, 0.9, -1.4], [4.9, 0.6, -0.1]], color: 0x22c55e, radius: 0.06, outerPipeColor: 0x4ade80 });
    api.scene.add(clean.group);
    attachPacketPulses(api.scene, clean.curve, api, { color: 0x4ade80, count: 2, speed: 0.4 });
    api.addLabel([4.3, 1.5, -1.5], 'CLEAN PIPE (GRE)', { sub: 'Trafik sah', color: 'green' });
  }
}

const SCENES_3D = {
  'mod-1': {
    title: 'Diorama 3D Fisik & Layanan Fixed Telco',
    tabs: [
      {
        label: 'Gedung Pelanggan → FO Tanah → Sentral Telco',
        cam: [0, 8.2, 18.2],
        target: [0, 1.0, 0],
        callouts: [
          { num: 1, title: 'Ruang Server & Meja Kantor Pelanggan', desc: 'PC/Server terhubung lewat kabel UTP biru (Cat6 RJ45) ke port Gi0/1 Router CE di dalam gedung pelanggan.', focus: [-5.6, 0.2, 0.2], cam: [-6.0, 3.8, 7.0], radius: 1.5 },
          { num: 2, title: 'Router CE → Patch Cord FO Kuning → OTB', desc: 'Dari port SFP Gi0/0 Router CE keluar kabel optik kuning LC menuju kotak roset OTB di dinding.', focus: [-3.3, 0.2, -0.4], cam: [-3.0, 3.0, 5.2], radius: 1.1 },
          { num: 3, title: 'Garis Demarkasi & Kabel FO Bawah Tanah', desc: 'Tiang kuning menandai batas tanggung jawab! Kabel FO melintas di dalam pipa PVC bawah jalan ke ODF Sentral Telco.', focus: [0, 0.1, 0.5], cam: [0, 3.2, 6.2], radius: 1.3 },
          { num: 4, title: 'Gedung POP: Metro-SW, PE, P-Core & Edge', desc: 'Di dalam sentral Telco, kabel naik ke ODF → Metro-SW → Chassis Router PE → P-Core → Rak CDN / IXP / IGW.', focus: [4.8, 0.2, -0.1], cam: [5.4, 4.6, 8.2], radius: 2.1 }
        ],
        build(api) {
          // Customer cutaway office building (Left)
          const custBldg = createBuildingCutaway({ width: 5.8, depth: 4.4, height: 2.8, accentColor: 0x14b8d4 });
          custBldg.position.set(-4.8, 0, 0);
          api.scene.add(custBldg);
          api.addLabel([-5.8, 3.25, -1.2], 'GEDUNG PELANGGAN', { sub: 'Area Tim IT Customer', color: 'cyan' });

          // Office workstation + Server rack
          const desk = addPicked(api, createOfficeWorkstation3D({ scale: 0.9 }), -6.4, 0.18, 0.45, 1, 0.25);
          api.addLabel([-6.4, 1.95, 0.45], 'PC / Server', { sub: 'LAN Gi0/1', spot: 1 });

          // Enterprise Router CE on pedestal shelf
          addPicked(api, createDisplayPedestal(2.2, 0.72, 1.4, 0x243447), -4.15, 0.18, 0.45, 2);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.85, plugBlueOn: 0, plugYellowOn: 0 }), -4.15, 0.9, 0.45, 2);
          api.addLabel([-4.15, 2.0, 0.45], 'Router CE', { sub: 'RJ45 + SFP WAN', color: 'cyan', spot: 2 });

          // Wall-mounted OTB box
          addPicked(api, createOtbWallBox3D(), -2.4, 1.35, -1.78, 2);
          api.addLabel([-2.4, 2.15, -1.78], 'OTB / Roset', { sub: 'Demarkasi FO', color: 'amber', spot: 2 });

          // Street & Underground Trench + Demarcation post
          const trench = createOutdoorTrench({ length: 3.2, showDemarc: true });
          trench.position.set(-0.3, 0, 0);
          api.scene.add(trench);
          api.registerPickable(trench, 3);
          api.addLabel([-0.3, 2.15, -0.95], 'GARIS DEMARKASI', { sub: 'Batas Customer | Telco', color: 'amber', spot: 3 });

          // Telco POP Cutaway Building (Right)
          const popBldg = createBuildingCutaway({ width: 6.8, depth: 4.6, height: 3.0, accentColor: 0x22c55e, hasWindow: false });
          popBldg.position.set(4.7, 0, 0);
          api.scene.add(popBldg);
          api.addLabel([4.7, 3.45, -1.4], 'GEDUNG SENTRAL TELCO (POP)', { sub: 'Area Engineer ISP / Carrier', color: 'green' });

          addPicked(api, createOdfFrame3D(), 2.05, 0.18, -0.8, 3);
          api.addLabel([2.05, 2.85, -0.8], 'Rak ODF', { sub: 'Terminasi FO', color: 'amber', spot: 3 });

          addPicked(api, createDisplayPedestal(1.9, 0.9, 1.2, 0x1e2d3f), 3.6, 0.18, 0.6, 4);
          addPicked(api, createMetroSwitch3D({ scale: 0.72 }), 3.6, 1.08, 0.6, 4);
          api.addLabel([3.6, 1.95, 0.6], 'Metro-SW', { sub: 'Agregasi L2', color: 'cyan', spot: 4 });

          addPicked(api, createCarrierRouterChassis3D({ scale: 0.85, accentColor: 0x14b8d4 }), 5.2, 0.18, -0.35, 4);
          api.addLabel([5.2, 2.65, -0.35], 'Router PE', { sub: 'L3 / VRF', color: 'cyan', spot: 4 });

          addPicked(api, createCarrierRouterChassis3D({ scale: 0.85, accentColor: 0x3b82f6 }), 6.95, 0.18, -0.35, 4);
          api.addLabel([6.95, 2.65, -0.35], 'P-Core', { sub: 'MPLS / CDN-IGW', color: 'blue', spot: 4 });

          // Cables & animated pulses
          const cUtp = createCable3D({ points: [[-5.9, 1.1, 0.5], [-5.2, 0.95, 0.95], [-4.8, 1.05, 1.1]], color: 0x2563eb, radius: 0.048 });
          api.scene.add(cUtp.group);
          attachPacketPulses(api.scene, cUtp.curve, api, { color: 0x60a5fa, count: 1, speed: 0.6, radius: 0.09 });

          const cFoIn = createCable3D({ points: [[-3.75, 1.05, 1.1], [-3.2, 0.9, 0.65], [-2.4, 1.0, -1.65]], color: 0xfacc15, radius: 0.045 });
          api.scene.add(cFoIn.group);
          attachPacketPulses(api.scene, cFoIn.curve, api, { color: 0xfde047, count: 1, speed: 0.55, radius: 0.08 });

          const cOut = createCable3D({ points: [[-2.4, 1.0, -1.65], [-1.8, -0.22, 0.78], [1.4, -0.22, 0.78], [2.05, 0.7, -0.5]], color: 0xf59e0b, radius: 0.06 });
          api.scene.add(cOut.group);
          attachPacketPulses(api.scene, cOut.curve, api, { color: 0x22c55e, count: 2, speed: 0.35, radius: 0.1 });

          const cPop = createCable3D({ points: [[2.05, 1.6, -0.5], [3.1, 1.25, 0.5], [3.9, 1.2, 0.5], [5.2, 1.35, -0.1], [6.95, 1.35, -0.1]], color: 0x14b8d4, radius: 0.05 });
          api.scene.add(cPop.group);
          attachPacketPulses(api.scene, cPop.curve, api, { color: 0x38bdf8, count: 2, speed: 0.42, radius: 0.09 });
          void desk;
        }
      },
      {
        label: '3 Jalur Corporate: DIA vs L2VPN vs L3VPN',
        cam: [0, 8.2, 14.8],
        target: [0, 0.6, 0],
        callouts: [
          { num: 1, title: 'DIA Leased Line (Layer 3 Internet)', desc: 'Satu kantor tersambung langsung ke Router PE dan Internet global lewat link WAN /30.', focus: [0, 0.5, -3.2], cam: [0, 4.8, 4.8], radius: 1.5 },
          { num: 2, title: 'L2VPN Metro-E (Pipa Kaca QinQ)', desc: 'Kantor HQ dan DRC tersambung di dalam pipa virtual S-VLAN 2500 tanpa PE membaca IP.', focus: [0, 0.5, 0], cam: [0, 4.8, 7.6], radius: 1.5 },
          { num: 3, title: 'MPLS L3VPN (Brankas VRF Privat)', desc: 'Cabang-cabang korporat bertukar rute L3 melalui chassis PE dengan VRF terisolasi.', focus: [0, 0.5, 3.2], cam: [0, 4.8, 10.6], radius: 1.5 }
        ],
        build(api) {
          // Lane 1: DIA (back z = -3.2)
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72 }), -4.8, 0.1, -3.2, 1);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.62, accentColor: 0x14b8d4 }), 0, 0.05, -3.2, 1);
          addPicked(api, createServerRack3D({ scale: 0.62, tint: 0x22c55e }), 4.8, 0.05, -3.2, 1);
          const l1 = createCable3D({ points: [[-3.8, 0.35, -3.2], [0, 0.9, -3.2], [4.3, 0.9, -3.2]], color: 0x14b8d4 });
          api.scene.add(l1.group);
          attachPacketPulses(api.scene, l1.curve, api, { color: 0x38bdf8, count: 2, speed: 0.4 });
          api.addLabel([0, 1.9, -3.2], '1. DIA Leased Line', { sub: 'WAN /30 → Internet', color: 'cyan', spot: 1 });

          // Lane 2: L2VPN QinQ translucent pipe (middle z = 0)
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0x14b8a6 }), -4.8, 0.1, 0, 2);
          addPicked(api, createMetroSwitch3D({ scale: 0.72 }), -1.8, 0.15, 0, 2);
          addPicked(api, createMetroSwitch3D({ scale: 0.72 }), 1.8, 0.15, 0, 2);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0x14b8a6 }), 4.8, 0.1, 0, 2);
          const l2 = createCable3D({ points: [[-3.8, 0.3, 0], [-1.8, 0.3, 0], [1.8, 0.3, 0], [3.8, 0.3, 0]], color: 0x60a5fa, outerPipeColor: 0x14b8a6, outerRadius: 0.24 });
          api.scene.add(l2.group);
          attachPacketPulses(api.scene, l2.curve, api, { color: 0x2dd4bf, count: 2, speed: 0.38 });
          api.addLabel([0, 1.35, 0], '2. L2VPN Metro-E QinQ', { sub: 'Pipa S-VLAN 2500 (TTL Tetap)', color: 'green', spot: 2 });

          // Lane 3: MPLS L3VPN cutaway VRF (front z = 3.2)
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0x3b82f6 }), -4.8, 0.1, 3.2, 3);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.65, cutawayVrf: true, accentColor: 0x3b82f6 }), 0, 0.05, 3.2, 3);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0x3b82f6 }), 4.8, 0.1, 3.2, 3);
          const l3 = createCable3D({ points: [[-3.8, 0.35, 3.2], [0, 0.9, 3.2], [3.8, 0.35, 3.2]], color: 0x3b82f6 });
          api.scene.add(l3.group);
          attachPacketPulses(api.scene, l3.curve, api, { color: 0x60a5fa, count: 2, speed: 0.42 });
          api.addLabel([0, 1.9, 3.2], '3. MPLS L3VPN', { sub: 'VRF Terisolasi + Label MPLS', color: 'blue', spot: 3 });
        }
      }
    ]
  },

  'mod-2': {
    title: '3D Close-Up Panel Port IP WAN /30 vs LAN /29',
    tabs: [
      {
        label: 'Close-Up Panel Router CE & PE (/29 vs /30)',
        cam: [0.2, 3.8, 9.2],
        target: [0, 0.85, 0],
        callouts: [
          { num: 1, title: 'Blok Publik /29 di Port UTP Gi0/1', desc: 'Switch LAN membagi 6 IP usable (/29) melalui kabel UTP biru ke Firewall, Web Server, dan Mail Server.', focus: [-4.5, 0.6, 0.2], cam: [-4.8, 3.0, 6.2], radius: 1.5 },
          { num: 2, title: 'Router CE: Beda Port UTP vs SFP!', desc: 'Lihat fisik panel depan CE: kiri slot RJ45 tembaga (LAN .9/29), kanan slot SFP logam optik (WAN .2/30).', focus: [-0.8, 0.85, 0.5], cam: [-0.6, 2.0, 4.6], radius: 1.2 },
          { num: 3, title: 'Kabel Fiber Kuning /30 ke PE Telco', desc: 'Satu kabel P2P kuning langsung masuk ke slot SFP Gi0/1/0 di Router PE (.1/30). Tidak ada perangkat lain di tengah.', focus: [3.2, 0.85, 0.2], cam: [3.4, 2.4, 5.4], radius: 1.3 }
        ],
        build(api) {
          // Server rack (/29) on left
          addPicked(api, createServerRack3D({ scale: 0.9, tint: 0x38bdf8, serverCount: 5 }), -4.8, 0, -0.2, 1);
          api.addLabel([-4.8, 2.45, -0.2], 'Rak Server /29', { sub: '6 IP Usable (.9–.14)', color: 'blue', spot: 1 });

          // Switch on pedestal
          addPicked(api, createDisplayPedestal(2.0, 0.45, 1.3), -3.0, 0, 0.7, 1);
          addPicked(api, createMetroSwitch3D({ scale: 0.65 }), -3.0, 0.45, 0.7, 1);

          // Macro CE router
          addPicked(api, createDisplayPedestal(3.0, 0.5, 1.7, 0x243447), -0.6, 0, 0.4, 2);
          addPicked(api, createEnterpriseRouter3D({ scale: 1.15, plugBlueOn: 0, plugYellowOn: 0, accentColor: 0x14b8d4 }), -0.6, 0.5, 0.4, 2);
          api.addLabel([-0.6, 1.85, 0.4], 'ROUTER CE', { sub: 'Gi0/1: .9/29 | SFP: .2/30', color: 'cyan', spot: 2 });

          // PE Telco chassis
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.95, accentColor: 0x22c55e }), 3.8, 0, -0.1, 3);
          api.addLabel([3.8, 2.55, -0.1], 'PE TELCO', { sub: 'SFP Gi0/1/0: .1/30', color: 'green', spot: 3 });

          const utp = createCable3D({ points: [[-4.3, 0.9, 0.3], [-3.0, 0.62, 1.15], [-1.55, 0.75, 1.35]], color: 0x2563eb, radius: 0.055 });
          api.scene.add(utp.group);
          attachPacketPulses(api.scene, utp.curve, api, { color: 0x60a5fa, count: 1, speed: 0.5 });

          const fo = createCable3D({ points: [[-0.18, 0.76, 1.35], [1.6, 0.65, 1.45], [3.2, 1.1, 0.55]], color: 0xfacc15, radius: 0.065 });
          api.scene.add(fo.group);
          attachPacketPulses(api.scene, fo.curve, api, { color: 0x22c55e, count: 2, speed: 0.45 });
        }
      },
      {
        label: '3D Gerbang Longest Prefix Match',
        cam: [0, 5.2, 11.4],
        target: [0, 0.9, 0],
        callouts: [
          { num: 1, title: 'Paket Tujuan 103.50.10.5', desc: 'Masuk ke mesin pemroses router dan langsung diuji ke semua entri tabel routing.', focus: [-4.6, 0.8, 0], cam: [-4.8, 3.0, 6.2], radius: 1.1 },
          { num: 2, title: 'Static /16 Kalah Panjang Prefix', desc: 'Meskipun gerbang Static AD 1 berwarna emas, ia hanya cocok 16 bit sehingga tertutup bagi paket ini.', focus: [0, 1.0, 0], cam: [0, 3.6, 6.8], radius: 1.5 },
          { num: 3, title: 'Gerbang OSPF /24 MENANG!', desc: 'Paling spesifik (24 bit)! Paket 3D bercahaya hijau langsung menembus gerbang OSPF /24.', focus: [1.5, 1.0, 2.3], cam: [2.2, 3.2, 7.6], radius: 1.4 }
        ],
        build(api) {
          addPicked(api, createEnterpriseRouter3D({ scale: 0.88 }), -4.6, 0.25, 0, 1);
          api.addLabel([-4.6, 1.5, 0], 'Paket Masuk', { sub: 'Dst: 103.50.10.5', color: 'cyan', spot: 1 });

          // 3 visual routing gates
          const g0 = createDisplayPedestal(1.2, 1.6, 2.0, 0x334155);
          addPicked(api, g0, 1.2, 0, -2.5, 2);
          api.addLabel([1.2, 2.0, -2.5], '0.0.0.0/0', { sub: '0 bit — Kalah', spot: 2 });

          const g16 = createDisplayPedestal(1.2, 1.8, 2.0, 0xb45309);
          addPicked(api, g16, 1.2, 0, 0, 2);
          api.addLabel([1.2, 2.2, 0], '103.50.0.0/16', { sub: 'Static AD 1 — Kalah!', color: 'amber', spot: 2 });

          const g24 = createDisplayPedestal(1.4, 2.1, 2.0, 0x15803d);
          addPicked(api, g24, 1.2, 0, 2.5, 3);
          api.addLabel([1.2, 2.5, 2.5], '103.50.10.0/24', { sub: 'OSPF 24 bit — MENANG!', color: 'green', spot: 3 });

          const winPath = createCable3D({ points: [[-3.5, 0.55, 0], [-1.2, 0.8, 1.6], [1.2, 1.3, 2.5], [4.5, 1.0, 2.5]], color: 0x22c55e, radius: 0.08 });
          api.scene.add(winPath.group);
          attachPacketPulses(api.scene, winPath.curve, api, { color: 0x4ade80, count: 3, speed: 0.45, radius: 0.14 });
        }
      }
    ]
  },

  'mod-3': {
    title: 'Diorama 3D Routing 2 Arah & Backup Floating Static',
    tabs: [
      {
        label: 'Wajib 2 Arah (Pergi & Pulang)',
        cam: [0, 6.2, 13.0],
        target: [0, 1.0, 0],
        callouts: [
          { num: 1, title: 'Arah Pergi (Default Route di CE)', desc: 'Jalur hijau di atas: CE mengarahkan semua paket 0.0.0.0/0 ke IP WAN PE (.1).', focus: [-1.5, 1.4, -0.4], cam: [-1.5, 4.4, 8.0], radius: 1.3 },
          { num: 2, title: 'Arah Pulang (Static Route di PE)', desc: 'Jalur biru di bawah: PE wajib tahu cara pulang ke blok publik /29 via IP WAN CE (.2).', focus: [1.5, 0.4, 1.0], cam: [1.5, 3.4, 8.0], radius: 1.3 },
          { num: 3, title: 'Gedung Customer & Sentral PE', desc: 'Jika PE lupa rute pulang, trafik pergi tembus namun balasan langsung berhenti di PE (RTO).', focus: [2.2, 0.4, -0.2], cam: [2.8, 3.8, 7.6], radius: 1.5 }
        ],
        build(api) {
          addPicked(api, createBuildingCutaway({ width: 3.6, depth: 3.4, height: 2.3 }), -4.6, 0, 0, 1);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.8 }), -4.6, 0.18, 0.2, 1);
          api.addLabel([-4.6, 2.7, -0.6], 'Gedung Customer', { sub: 'CE (.2/30) + /29', color: 'cyan', spot: 1 });

          addPicked(api, createOutdoorTrench({ length: 4.0, showDemarc: false }), 0, 0, 0, 2);

          addPicked(api, createBuildingCutaway({ width: 3.6, depth: 3.4, height: 2.5, accentColor: 0x22c55e, hasWindow: false }), 4.6, 0, 0, 3);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.82, accentColor: 0x22c55e }), 4.6, 0.18, -0.1, 3);
          api.addLabel([4.6, 2.9, -0.6], 'POP Telco (PE)', { sub: 'Wajib rute /29 → .2', color: 'green', spot: 3 });

          const fwd = createCable3D({ points: [[-3.8, 1.0, 0.2], [0, 2.2, -0.5], [4.0, 1.6, -0.1]], color: 0x22c55e, radius: 0.065 });
          api.scene.add(fwd.group);
          attachPacketPulses(api.scene, fwd.curve, api, { color: 0x4ade80, count: 2, speed: 0.42 });
          api.addLabel([0, 2.55, -0.5], 'PERGI: 0.0.0.0/0 → .1', { color: 'green', spot: 1 });

          const ret = createCable3D({ points: [[4.0, 0.65, 0.3], [0, 0.4, 1.15], [-3.8, 0.55, 0.6]], color: 0x38bdf8, radius: 0.065 });
          api.scene.add(ret.group);
          attachPacketPulses(api.scene, ret.curve, api, { color: 0x7dd3fc, count: 2, speed: 0.42 });
          api.addLabel([0, 0.95, 1.2], 'PULANG: /29 → .2', { color: 'cyan', spot: 2 });
        }
      },
      {
        label: '2 Kabel: FO Utama AD 1 vs Backup AD 250',
        cam: [0, 6.0, 12.6],
        target: [0, 0.9, 0],
        callouts: [
          { num: 1, title: 'FO Utama (AD 1 — AKTIF)', desc: 'Selama kabel fiber hijau bawah tanah UP, 100% trafik mengalir melalui jalur utama.', focus: [0, 0.2, 0.6], cam: [0, 3.2, 7.6], radius: 1.5 },
          { num: 2, title: 'Backup Floating Static (AD 250)', desc: 'Jalur cadangan kuning siaga di atas/belakang. Baru aktif otomatis jika FO utama terputus!', focus: [0, 1.8, -1.2], cam: [0, 4.4, 8.2], radius: 1.5 }
        ],
        build(api) {
          addPicked(api, createEnterpriseRouter3D({ scale: 0.95 }), -4.6, 0.2, 0, 1);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.9, accentColor: 0x22c55e }), 4.6, 0, 0, 1);
          api.addLabel([-4.6, 1.6, 0], 'Router CE', { color: 'cyan', spot: 1 });
          api.addLabel([4.6, 2.5, 0], 'PE Telco', { color: 'green', spot: 1 });

          const main = createCable3D({ points: [[-3.6, 0.45, 0.45], [0, 0.2, 1.45], [3.8, 0.85, 0.45]], color: 0x22c55e, radius: 0.08 });
          api.scene.add(main.group);
          attachPacketPulses(api.scene, main.curve, api, { color: 0x4ade80, count: 3, speed: 0.46 });
          api.addLabel([0, 0.75, 1.45], 'FO UTAMA • AD 1 (AKTIF)', { color: 'green', spot: 1 });

          const bkp = createCable3D({ points: [[-3.6, 0.55, -0.35], [0, 2.2, -1.4], [3.8, 1.45, -0.35]], color: 0xf59e0b, radius: 0.055, opacity: 0.7 });
          api.scene.add(bkp.group);
          api.addLabel([0, 2.55, -1.4], 'BACKUP • AD 250 (STANDBY)', { color: 'amber', spot: 2 });
        }
      }
    ]
  },

  'mod-4': {
    title: 'Diorama 3D Cincin Fiber Kota (Ring Metro-E OSPF)',
    tabs: [
      {
        label: 'Normal: Highway Utara 10G Aktif',
        cam: [0, 8.6, 12.6],
        target: [0, 0.6, 0],
        callouts: [
          { num: 1, title: '4 Sentral POP Membentuk Cincin', desc: 'Setiap gedung POP memiliki 2 arah fiber sehingga tidak ada satu titik kegagalan tunggal.', focus: [-4.6, 0.6, 0], cam: [-5.6, 4.6, 8.2], radius: 1.5 },
          { num: 2, title: 'Jalur Utara 10G (OSPF Cost 10)', desc: 'Reference Bandwidth 100G membuat jalur 10G utara lebih unggul daripada 1G selatan.', focus: [0, 0.8, -3.0], cam: [0, 4.4, 5.2], radius: 1.5 },
          { num: 3, title: 'Jalur Selatan 1G (Cost 100 — Siaga)', desc: 'Menjadi pelindung otomatis saat kabel utara putus terkena proyek galian.', focus: [0, 0.6, 3.0], cam: [0, 4.4, 10.6], radius: 1.5 }
        ],
        build(api) {
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0x14b8d4 }), -4.6, 0, 0, 1);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0x22c55e }), 0, 0, -3.0, 2);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0xf59e0b }), 0, 0, 3.0, 3);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0x3b82f6 }), 4.6, 0, 0, 1);

          api.addLabel([-4.6, 2.2, 0], 'PE-ACCESS', { color: 'cyan', spot: 1 });
          api.addLabel([0, 2.2, -3.0], 'METRO-UTARA (10G)', { sub: 'Cost 10', color: 'green', spot: 2 });
          api.addLabel([0, 2.2, 3.0], 'METRO-SELATAN (1G)', { sub: 'Cost 100', color: 'amber', spot: 3 });
          api.addLabel([4.6, 2.2, 0], 'CORE-POP', { color: 'blue', spot: 1 });

          const n = createCable3D({ points: [[-4.0, 0.8, -0.3], [0, 0.8, -2.7], [4.0, 0.8, -0.3]], color: 0x22c55e, radius: 0.08 });
          api.scene.add(n.group);
          attachPacketPulses(api.scene, n.curve, api, { color: 0x4ade80, count: 3, speed: 0.45 });

          const s = createCable3D({ points: [[-4.0, 0.6, 0.3], [0, 0.6, 2.7], [4.0, 0.6, 0.3]], color: 0xf59e0b, radius: 0.05, opacity: 0.55 });
          api.scene.add(s.group);
        }
      },
      {
        label: 'FO Utara Putus → Auto-Reroute ke 1G!',
        cam: [0, 8.6, 12.6],
        target: [0, 0.6, 0],
        callouts: [
          { num: 1, title: 'Galian Memutus FO Utara 10G', desc: 'Terlihat parit galian, kerucut oranye, dan beacon merah. LSA Alert langsung menyebar!', focus: [-2.2, 0.2, -1.6], cam: [-2.6, 4.0, 4.6], radius: 1.5 },
          { num: 2, title: 'Auto-Failover ke Selatan 1G', desc: 'Trafik paket 3D seketika dialihkan lewat Ring Selatan 1G tanpa putus total.', focus: [0, 0.6, 2.8], cam: [0, 4.6, 10.6], radius: 1.5 }
        ],
        build(api) {
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0xf59e0b }), -4.6, 0, 0, 1);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0xf43f5e, ledFault: true }), 0, 0, -3.0, 1);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0xf59e0b }), 0, 0, 3.0, 2);
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.78, accentColor: 0x3b82f6 }), 4.6, 0, 0, 2);

          const cutTrench = createOutdoorTrench({ length: 2.3, isCut: true, showDemarc: false });
          cutTrench.position.set(-2.3, 0, -1.5);
          cutTrench.rotation.y = 0.56;
          api.scene.add(cutTrench);

          api.addLabel([-2.3, 1.5, -1.5], 'PUTUS GALIAN!', { sub: 'LSA Update Sent', color: 'red', spot: 1 });
          api.addLabel([0, 2.2, 3.0], 'REROUTE 1G AKTIF', { sub: 'Cost 100+100=200', color: 'amber', spot: 2 });

          const s = createCable3D({ points: [[-4.0, 0.8, 0.3], [0, 0.8, 2.7], [4.0, 0.8, 0.3]], color: 0xf59e0b, radius: 0.085 });
          api.scene.add(s.group);
          attachPacketPulses(api.scene, s.curve, api, { color: 0xfbbf24, count: 3, speed: 0.36 });
        }
      }
    ]
  },

  'mod-5': {
    title: 'Diorama 3D L2VPN QinQ vs Brankas VRF MPLS L3VPN',
    tabs: [
      {
        label: 'L2VPN QinQ: Pipa Kaca S-VLAN 2500',
        cam: [0, 5.6, 12.6],
        target: [0, 0.9, 0],
        callouts: [
          { num: 1, title: 'Gedung HQ → C-VLAN 10 (1500B)', desc: 'Frame pelanggan masuk dari Router CE-HQ menuju switch Metro Telco.', focus: [-4.8, 0.6, 0], cam: [-5.2, 3.2, 6.4], radius: 1.3 },
          { num: 2, title: 'Pipa Kaca Luar S-VLAN 2500 (+4B)', desc: 'Terlihat jelas pipa kaca transparan S-VLAN 2500 membungkus kabel biru C-VLAN 10 (wajib MTU 9216 Jumbo)!', focus: [0, 0.6, 0], cam: [0, 3.0, 6.2], radius: 1.6 },
          { num: 3, title: 'Gedung DRC → TTL Tidak Berkurang!', desc: 'Di Surabaya S-VLAN dicopot dan frame keluar utuh ke CE-DRC dengan TTL tetap 63.', focus: [4.8, 0.6, 0], cam: [5.2, 3.2, 6.4], radius: 1.3 }
        ],
        build(api) {
          addPicked(api, createBuildingCutaway({ width: 3.1, depth: 3.2, height: 2.2, accentColor: 0x3b82f6 }), -4.9, 0, 0, 1);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0x3b82f6 }), -4.9, 0.2, 0.2, 1);
          api.addLabel([-4.9, 2.5, -0.5], 'HQ Jakarta', { sub: 'CE-HQ • C-VLAN 10', color: 'blue', spot: 1 });

          addPicked(api, createMetroSwitch3D({ scale: 0.78 }), -2.1, 0.5, 0, 2);
          api.addLabel([-2.1, 1.5, 0], 'Metro-SW JKT', { sub: 'PUSH S-VLAN 2500', color: 'green', spot: 2 });

          addPicked(api, createMetroSwitch3D({ scale: 0.78 }), 2.1, 0.5, 0, 2);
          api.addLabel([2.1, 1.5, 0], 'Metro-SW SBY', { sub: 'POP S-VLAN 2500', color: 'green', spot: 2 });

          addPicked(api, createBuildingCutaway({ width: 3.1, depth: 3.2, height: 2.2, accentColor: 0x3b82f6 }), 4.9, 0, 0, 3);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0x3b82f6 }), 4.9, 0.2, 0.2, 3);
          api.addLabel([4.9, 2.5, -0.5], 'DRC Surabaya', { sub: 'CE-DRC • TTL tetap 63!', color: 'blue', spot: 3 });

          const innerLeft = createCable3D({ points: [[-4.1, 0.45, 0.2], [-2.8, 0.65, 0]], color: 0x3b82f6, radius: 0.06 });
          api.scene.add(innerLeft.group);

          const tunnel = createCable3D({ points: [[-1.6, 0.68, 0], [0, 0.72, 0], [1.6, 0.68, 0]], color: 0x60a5fa, radius: 0.065, outerPipeColor: 0x14b8a6, outerRadius: 0.28 });
          api.scene.add(tunnel.group);
          attachPacketPulses(api.scene, tunnel.curve, api, { color: 0x2dd4bf, count: 2, speed: 0.45, radius: 0.14 });
          api.addLabel([0, 1.45, 0], 'S-VLAN 2500 (MTU 9216)', { sub: 'Membungkus C-VLAN 10 (+4B)', color: 'green', spot: 2 });

          const innerRight = createCable3D({ points: [[2.8, 0.65, 0], [4.1, 0.45, 0.2]], color: 0x3b82f6, radius: 0.06 });
          api.scene.add(innerRight.group);
        }
      },
      {
        label: 'MPLS L3VPN: Chassis PE dengan 2 Brankas VRF',
        cam: [0, 4.8, 12.2],
        target: [0, 1.1, 0],
        callouts: [
          { num: 1, title: '2 Pelanggan Memakai IP Overlap!', desc: 'Bank A dan Retail B sama-sama memakai 10.10.1.0/24 — tetap aman berkat isolasi VRF.', focus: [-5.0, 0.6, 0], cam: [-5.2, 3.0, 7.6], radius: 1.6 },
          { num: 2, title: 'PE Cutaway: 2 Laci Brankas VRF', desc: 'Intip kaca depan PE-Jakarta! Atas: VRF-BANK-A (Biru, Label 1042). Bawah: VRF-RETAIL-B (Oranye, Label 2042).', focus: [-1.9, 1.1, 0], cam: [-1.9, 2.2, 5.2], radius: 1.2 },
          { num: 3, title: 'P-Core Swap Label Tanpa Baca IP', desc: 'P-Core hanya menukar 1042→2088 / 2042→2099 lalu PE-Surabaya mengantar ke cabang tepat.', focus: [1.5, 1.1, 0], cam: [1.8, 2.8, 6.4], radius: 1.4 }
        ],
        build(api) {
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0x0284c7 }), -5.0, 1.35, -0.6, 1);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, accentColor: 0xd97706 }), -5.0, 0.1, 0.8, 1);
          api.addLabel([-5.0, 2.4, -0.6], 'BANK-HQ', { sub: '10.10.1.0/24', color: 'blue', spot: 1 });
          api.addLabel([-5.0, 1.1, 0.8], 'RETAIL-HQ', { sub: '10.10.1.0/24!', color: 'amber', spot: 1 });

          // Cutaway VRF PE-Jakarta
          addPicked(api, createCarrierRouterChassis3D({ scale: 1.0, cutawayVrf: true, accentColor: 0x14b8d4 }), -2.1, 0, 0, 2);
          api.addLabel([-2.1, 2.65, 0], 'PE-JAKARTA', { sub: '2 Brankas VRF Terpisah', color: 'cyan', spot: 2 });

          // P-Core
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.9, accentColor: 0x3b82f6 }), 0.65, 0, 0, 3);
          api.addLabel([0.65, 2.4, 0], 'P-CORE MPLS', { sub: 'Swap 1042→2088', color: 'blue', spot: 3 });

          // PE-Surabaya cutaway VRF
          addPicked(api, createCarrierRouterChassis3D({ scale: 1.0, cutawayVrf: true, accentColor: 0x14b8d4 }), 3.25, 0, 0, 3);
          api.addLabel([3.25, 2.65, 0], 'PE-SURABAYA', { sub: 'POP ke VRF Cocok', color: 'cyan', spot: 3 });

          addPicked(api, createEnterpriseRouter3D({ scale: 0.68, accentColor: 0x0284c7 }), 5.6, 1.35, -0.6, 3);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.68, accentColor: 0xd97706 }), 5.6, 0.1, 0.8, 3);

          const cBank = createCable3D({ points: [[-4.1, 1.55, -0.4], [-2.1, 1.58, 0.2], [0.65, 1.45, 0.2], [3.25, 1.58, 0.2], [4.9, 1.55, -0.4]], color: 0x38bdf8, radius: 0.055 });
          api.scene.add(cBank.group);
          attachPacketPulses(api.scene, cBank.curve, api, { color: 0x7dd3fc, count: 2, speed: 0.4 });

          const cRet = createCable3D({ points: [[-4.1, 0.35, 0.8], [-2.1, 0.82, 0.2], [0.65, 0.9, 0.2], [3.25, 0.82, 0.2], [4.9, 0.35, 0.8]], color: 0xf59e0b, radius: 0.055 });
          api.scene.add(cRet.group);
          attachPacketPulses(api.scene, cRet.curve, api, { color: 0xfcd34d, count: 2, speed: 0.38 });
        }
      }
    ]
  },

  'mod-6': {
    title: 'Diorama 3D Ekosistem Edge: CDN Kita, IXP & Kabel Bawah Laut IGW',
    tabs: [
      {
        label: 'Normal: 3 Pipa Pisah (Hemat & Cepat)',
        cam: [0, 7.6, 15.2],
        target: [0.4, 0.5, 0],
        callouts: [
          { num: 1, title: 'Rak On-Net CDN di DC Kita (~2 ms)', desc: 'YouTube/Akamai/Meta dilayani langsung dari rak cache di Data Center kita tanpa memakan kabel laut!', focus: [1.5, 1.0, -3.2], cam: [1.5, 3.8, 3.8], radius: 1.5 },
          { num: 2, title: 'Gedung IXP Domestik (~5 ms)', desc: 'Trafik bank & e-commerce lokal Indonesia bertukar rute di IIX / OpenIXP.', focus: [2.2, 0.9, 0], cam: [2.2, 3.6, 6.2], radius: 1.5 },
          { num: 3, title: 'Laut Transparan & Kabel Bawah Laut IGW', desc: 'Kabel hitam lapis baja menyelam di bawah laut menuju Hub Singapura (22 ms) & Hong Kong (48 ms).', focus: [4.2, -0.2, 2.8], cam: [4.6, 3.6, 9.6], radius: 2.0 }
        ],
        build(api) {
          addPicked(api, createBuildingCutaway({ width: 2.8, depth: 2.8, height: 2.0 }), -5.4, 0, 0, 1);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.65 }), -5.4, 0.18, 0.2, 1);
          api.addLabel([-5.4, 2.35, -0.4], 'CPE Corp', { color: 'cyan' });

          addPicked(api, createCarrierRouterChassis3D({ scale: 0.9, accentColor: 0x14b8d4 }), -2.1, 0, 0, 2);
          api.addLabel([-2.1, 2.45, 0], 'CORE-BACKBONE', { sub: 'LP: CDN > IXP > IGW', color: 'cyan' });

          // Branch 1: On-Net CDN Data Center Rack (top back)
          addPicked(api, createServerRack3D({ scale: 0.85, tint: 0x22c55e }), 1.8, 0, -3.0, 1);
          api.addLabel([1.8, 2.35, -3.0], 'ON-NET CDN KITA', { sub: 'GGC / Akamai • ~2 ms', color: 'green', spot: 1 });

          // Branch 2: IXP Domestik (middle)
          addPicked(api, createServerRack3D({ scale: 0.8, tint: 0xf59e0b }), 2.2, 0, 0, 2);
          api.addLabel([2.2, 2.25, 0], 'IXP DOMESTIK', { sub: 'IIX / OpenIXP • ~5 ms', color: 'amber', spot: 2 });

          // Branch 3: IGW Landing Station + Translucent Ocean + SG / HK Hubs
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.72, accentColor: 0x3b82f6 }), 1.2, 0, 2.8, 3);
          api.addLabel([1.2, 2.0, 2.8], 'IGW-BORDER', { sub: 'Landing Station', color: 'blue', spot: 3 });

          const sea = createOceanSeabed({ width: 4.5, depth: 2.8 });
          sea.position.set(4.1, 0, 2.8);
          api.scene.add(sea);
          api.registerPickable(sea, 3);

          addPicked(api, createServerRack3D({ scale: 0.75, tint: 0x38bdf8 }), 6.5, 0, 2.1, 3);
          api.addLabel([6.5, 2.15, 2.1], 'Singapura (Main)', { sub: '~22 ms', color: 'blue', spot: 3 });
          addPicked(api, createServerRack3D({ scale: 0.65, tint: 0x94a3b8 }), 6.5, 0, 3.6, 3);
          api.addLabel([6.5, 1.9, 3.6], 'Hong Kong (Bkp)', { sub: '~48 ms', spot: 3 });

          // Cables
          const cIn = createCable3D({ points: [[-4.7, 0.4, 0.2], [-2.7, 0.9, 0.2]], color: 0x14b8d4 });
          api.scene.add(cIn.group);

          const cCdn = createCable3D({ points: [[-1.5, 1.2, -0.2], [0.2, 1.0, -2.0], [1.4, 1.0, -2.8]], color: 0x22c55e, radius: 0.075 });
          api.scene.add(cCdn.group);
          attachPacketPulses(api.scene, cCdn.curve, api, { color: 0x4ade80, count: 2, speed: 0.65 });

          const cIxp = createCable3D({ points: [[-1.4, 1.0, 0], [1.8, 1.0, 0]], color: 0xf59e0b, radius: 0.065 });
          api.scene.add(cIxp.group);
          attachPacketPulses(api.scene, cIxp.curve, api, { color: 0xfbbf24, count: 2, speed: 0.5 });

          const cIgw = createCable3D({ points: [[-1.5, 0.9, 0.3], [0.8, 0.85, 2.6], [2.4, -0.45, 2.5], [5.8, -0.42, 2.2], [6.2, 0.65, 2.1]], color: 0x38bdf8, radius: 0.07 });
          api.scene.add(cIgw.group);
          attachPacketPulses(api.scene, cIgw.curve, api, { color: 0x7dd3fc, count: 2, speed: 0.28 });

          const cHk = createCable3D({ points: [[1.6, 0.75, 3.0], [3.0, -0.45, 3.5], [5.8, -0.42, 3.6], [6.2, 0.55, 3.6]], color: 0x64748b, radius: 0.045, opacity: 0.7 });
          api.scene.add(cHk.group);
        }
      },
      {
        label: 'Gangguan CDN Tromboning (Bocor ke SG!)',
        cam: [0, 7.6, 15.2],
        target: [0.4, 0.5, 0],
        callouts: [
          { num: 1, title: 'Rak CDN Lokal Mati (BGP Down)', desc: 'Prefix /24 lokal hilang sehingga rak CDN berstatus merah & terputus.', focus: [1.8, 1.0, -3.0], cam: [1.6, 3.8, 3.6], radius: 1.5 },
          { num: 2, title: 'Video Nyasar Lewat Kabel Bawah Laut!', desc: 'Seluruh trafik streaming jatuh ke default route 0.0.0.0/0 menyelam ke Singapura (28 ms, pipa mahal penuh!).', focus: [3.8, -0.2, 2.6], cam: [4.2, 3.6, 9.4], radius: 1.8 }
        ],
        build(api) {
          addPicked(api, createCarrierRouterChassis3D({ scale: 0.9, accentColor: 0xf43f5e, ledFault: true }), -2.1, 0, 0, 1);
          api.addLabel([-2.1, 2.45, 0], 'CORE-BACKBONE', { sub: 'Tidak ada /24 CDN!', color: 'red', spot: 1 });

          addPicked(api, createServerRack3D({ scale: 0.85, fault: true }), 1.8, 0, -3.0, 1);
          api.addLabel([1.8, 2.35, -3.0], 'CDN LOKAL (BGP DOWN)', { sub: 'Prefix Hilang!', color: 'red', spot: 1 });

          addPicked(api, createCarrierRouterChassis3D({ scale: 0.72, accentColor: 0xf43f5e }), 1.2, 0, 2.8, 2);
          const sea = createOceanSeabed({ width: 4.5, depth: 2.8 });
          sea.position.set(4.1, 0, 2.8);
          api.scene.add(sea);
          addPicked(api, createServerRack3D({ scale: 0.75, tint: 0xf43f5e }), 6.5, 0, 2.1, 2);
          api.addLabel([6.5, 2.15, 2.1], 'Singapura (OVERLOAD!)', { sub: '2 ms → 28 ms (WO-04)', color: 'red', spot: 2 });

          const leak = createCable3D({ points: [[-1.5, 0.9, 0.3], [0.8, 0.85, 2.6], [2.4, -0.45, 2.5], [5.8, -0.42, 2.2], [6.2, 0.65, 2.1]], color: 0xf43f5e, radius: 0.095 });
          api.scene.add(leak.group);
          attachPacketPulses(api.scene, leak.curve, api, { color: 0xfb7185, count: 4, speed: 0.55, radius: 0.14 });
        }
      }
    ]
  },

  'mod-7': {
    title: '3D Macro Panel Depan SFP Router & Tangga Diagnostik NOC',
    tabs: [
      {
        label: 'Macro 3D Lampu SFP: Hijau vs LOS Merah',
        cam: [0.3, 2.0, 5.2],
        target: [0.4, 0.5, 0.8],
        callouts: [
          { num: 1, title: 'SFP Port 1: LINK Hijau (-14.2 dBm)', desc: 'Konektor LC kuning menancap rapat, LED LINK menyala hijau, LOS padam — fisik fiber sehat!', focus: [0.55, 0.5, 1.3], cam: [-0.2, 1.8, 4.0], radius: 0.7 },
          { num: 2, title: 'SFP Port 2: LOS Merah (-38.5 dBm)', desc: 'Konektor tertarik/kotor atau kabel putus: LED LOS merah menyala, segera periksa fisik Layer 1!', focus: [1.3, 0.5, 1.4], cam: [2.0, 1.8, 4.0], radius: 0.7 }
        ],
        build(api) {
          addPicked(api, createDisplayPedestal(4.6, 0.2, 2.6, 0x1e293b), 0, -0.1, 0, 1);
          const r = createEnterpriseRouter3D({ scale: 1.8, rj45Count: 4, sfpCount: 2, ledFaultIndex: 1, plugBlueOn: 0, plugYellowOn: 0 });
          addPicked(api, r, 0, 0.1, 0, 1);
          api.addLabel([0.65, 1.35, 1.4], 'SFP 1: LINK HIJAU', { sub: '-14.2 dBm (Sehat)', color: 'green', spot: 1 });
          api.addLabel([1.65, 1.15, 1.75], 'SFP 2: LOS MERAH', { sub: '-38.5 dBm (Cabut/Putus)', color: 'red', spot: 2 });
        }
      },
      {
        label: 'Tangga 3D Diagnostik NOC (L1 → L4)',
        cam: [0, 5.4, 12.2],
        target: [0, 1.2, 0],
        callouts: [
          { num: 1, title: 'Tangga 1: Fisik SFP & Optik (L1)', desc: 'Cek port up/up & redaman dBm pada router sebelum mengecek routing.', focus: [-4.2, 0.6, 0], cam: [-4.2, 2.5, 5.8], radius: 1.2 },
          { num: 2, title: 'Tangga 2: Metro-SW VLAN & MTU (L2)', desc: 'Cek S-VLAN QinQ & uji ping df-bit 1500 byte.', focus: [-1.4, 1.2, 0], cam: [-1.4, 3.0, 5.8], radius: 1.2 },
          { num: 3, title: 'Tangga 3: Router CE–PE & Rute Balik (L3)', desc: 'Uji ping IP /30 terlebih dulu lalu pastikan rute pergi & balik lengkap.', focus: [1.4, 1.8, 0], cam: [1.4, 3.6, 5.8], radius: 1.2 },
          { num: 4, title: 'Tangga 4: OSPF / BGP / Pipa CDN', desc: 'Pastikan OSPF Full, BGP Established, VRF RT cocok, dan tidak terjadi CDN Tromboning.', focus: [4.2, 2.4, 0], cam: [4.2, 4.2, 6.2], radius: 1.3 }
        ],
        build(api) {
          addPicked(api, createDisplayPedestal(2.3, 0.55, 2.2, 0x991b1b), -4.2, 0, 0, 1);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, ledFaultIndex: 1 }), -4.2, 0.55, 0, 1);
          api.addLabel([-4.2, 1.85, 0], '1. FISIK (L1)', { sub: 'SFP / dBm', color: 'red', spot: 1 });

          addPicked(api, createDisplayPedestal(2.3, 1.15, 2.2, 0x0f766e), -1.4, 0, 0, 2);
          addPicked(api, createMetroSwitch3D({ scale: 0.7 }), -1.4, 1.15, 0, 2);
          api.addLabel([-1.4, 2.45, 0], '2. VLAN / MTU', { sub: 'QinQ 1508+', color: 'green', spot: 2 });

          addPicked(api, createDisplayPedestal(2.3, 1.75, 2.2, 0x0369a1), 1.4, 0, 0, 3);
          addPicked(api, createEnterpriseRouter3D({ scale: 0.72, plugBlueOn: 0, plugYellowOn: 0 }), 1.4, 1.75, 0, 3);
          api.addLabel([1.4, 3.05, 0], '3. IP / RIB', { sub: 'Ping /30 & Balik', color: 'cyan', spot: 3 });

          addPicked(api, createDisplayPedestal(2.3, 2.35, 2.2, 0x15803d), 4.2, 0, 0, 4);
          addPicked(api, createServerRack3D({ scale: 0.55, tint: 0x22c55e }), 4.2, 2.35, 0, 4);
          api.addLabel([4.2, 4.1, 0], '4. BGP / CDN', { sub: 'Full / No Leak', color: 'green', spot: 4 });
        }
      }
    ]
  },

  'mod-8': {
    title: 'Diorama 3D Produk B2B: SD-WAN Multi-Link & Perisai Anti-DDoS',
    tabs: [
      {
        label: 'SD-WAN: Hibrida MPLS + Internet',
        cam: [0, 8.4, 15.6],
        target: [0, 0.6, 0],
        callouts: [
          { num: 1, title: 'Edge SD-WAN di Tiap Cabang', desc: 'Perangkat edge membangun tunnel ke pusat lewat DUA link sekaligus (MPLS + broadband) dan mengukur loss, latency, jitter secara terus-menerus.', focus: [-5.6, 0.5, 0], cam: [-4.2, 6.0, 9.0], radius: 3.0 },
          { num: 2, title: 'Dua Underlay: MPLS & Internet', desc: 'MPLS (cyan) stabil untuk trafik kritis, broadband (kuning) murah untuk trafik biasa. Pipa transparan biru = overlay tunnel terenkripsi.', focus: [-1.0, 0.8, 0], cam: [-0.6, 6.4, 10.2], radius: 3.2 },
          { num: 3, title: 'Controller / Orchestrator', desc: 'Satu dasbor pusat: tulis kebijakan sekali, semua cabang ikut. Cabang baru cukup dicolok (Zero-Touch Provisioning).', focus: [1.5, 0.9, -2.2], cam: [1.5, 3.6, 4.2], radius: 1.5 },
          { num: 4, title: 'Kantor Pusat (Hub) & Data Center', desc: 'Tunnel dari semua cabang bertemu di edge hub yang melindungi server aplikasi.', focus: [5.8, 0.9, 0], cam: [5.8, 4.2, 8.2], radius: 2.0 }
        ],
        build(api) { buildSdwan(api, false); }
      },
      {
        label: 'SD-WAN: Brownout, Pindah Otomatis',
        cam: [0, 8.4, 15.6],
        target: [0, 0.6, 0],
        callouts: [
          { num: 1, title: 'Cabang Mendeteksi Penurunan Kualitas', desc: 'Probe SD-WAN melihat packet loss 8% dan jitter tinggi pada MPLS, padahal port masih up/up sehingga routing biasa tidak sadar.', focus: [-5.6, 0.5, -2.4], cam: [-4.4, 4.6, 5.0], radius: 2.0 },
          { num: 2, title: 'Underlay MPLS Memburuk (Merah)', desc: 'Tabel routing tetap normal, tetapi kualitasnya buruk. Hanya sedikit paket yang masih mengalir pelan.', focus: [-1.3, 0.8, -2.6], cam: [-1.3, 4.0, 4.0], radius: 1.8 },
          { num: 3, title: 'Controller Memerintahkan Pindah Jalur', desc: 'Kebijakan "VoIP butuh loss < 1%" memindahkan suara/video ke link Internet yang sehat dalam hitungan detik.', focus: [1.5, 0.9, -2.2], cam: [1.5, 3.6, 4.2], radius: 1.5 },
          { num: 4, title: 'Pusat Tetap Terjangkau', desc: 'Aplikasi penting berjalan normal lewat jalur hijau. NOC cukup mengecek pesan alarm, tanpa pelanggan perlu menelepon.', focus: [5.8, 0.9, 0], cam: [5.8, 4.2, 8.2], radius: 2.0 }
        ],
        build(api) { buildSdwan(api, true); }
      },
      {
        label: 'Anti-DDoS: Tanpa Perlindungan',
        cam: [0, 8.0, 15.4],
        target: [0, 0.6, 0],
        callouts: [
          { num: 1, title: 'Botnet Menembak Ribuan Paket', desc: 'Ribuan perangkat terinfeksi (CCTV, PC, router rumah) mengirim banjir trafik serentak ke satu IP korban.', focus: [-6.4, 0.8, 0], cam: [-5.0, 4.8, 7.4], radius: 3.0 },
          { num: 2, title: 'Router Edge ISP Kewalahan', desc: 'Seluruh banjir diteruskan ke kabel pelanggan karena tidak ada yang menyaring.', focus: [-2.2, 1.0, 0], cam: [-2.2, 3.8, 5.8], radius: 1.8 },
          { num: 4, title: 'Kabel 200 Mbps Penuh, Layanan Mati', desc: 'Serangan 5 Gbps menjenuhkan kabel sebelum sampai ke firewall pelanggan. Pelanggan down walau perangkatnya sehat.', focus: [5.8, 0.9, 0], cam: [5.8, 4.2, 8.2], radius: 2.0 }
        ],
        build(api) { buildDdos(api, false); }
      },
      {
        label: 'Anti-DDoS: Scrubbing Center Aktif',
        cam: [0, 8.2, 15.8],
        target: [0.4, 0.6, -0.6],
        callouts: [
          { num: 1, title: 'Serangan Terdeteksi (NetFlow)', desc: 'Lonjakan UDP tidak wajar menuju satu IP pelanggan memicu mitigasi otomatis atau lewat NOC.', focus: [-6.4, 0.8, 0], cam: [-5.0, 4.8, 7.4], radius: 3.0 },
          { num: 2, title: 'Pengalihan BGP ke Scrubbing', desc: 'Router edge mengiklankan prefix korban lewat BGP sehingga seluruh trafik menuju korban dibelokkan ke Scrubbing Center.', focus: [-2.2, 1.0, 0], cam: [-2.2, 3.8, 5.8], radius: 1.8 },
          { num: 3, title: 'Scrubbing Center Menyaring', desc: 'Trafik serangan dibuang di sini, hanya trafik sah (clean traffic) yang dilanjutkan.', focus: [2.3, 0.9, -3.0], cam: [2.3, 4.2, 4.0], radius: 2.0 },
          { num: 4, title: 'Clean Pipe ke Pelanggan', desc: 'Trafik bersih kembali ke pelanggan lewat tunnel GRE atau jalur khusus. Pelanggan tetap online selama diserang.', focus: [5.8, 0.9, 0], cam: [5.8, 4.2, 8.2], radius: 2.0 }
        ],
        build(api) { buildDdos(api, true); }
      }
    ]
  }
};

export function renderModuleIllustration(mountEl, moduleId, ctx) {
  const def = SCENES_3D[moduleId];
  if (!mountEl || !def) return;

  if (!ctx.illustrationState) ctx.illustrationState = {};
  const st = ctx.illustrationState[moduleId] || (ctx.illustrationState[moduleId] = { tab: 0, spot: 1 });
  const activeTab = def.tabs[st.tab] || def.tabs[0];
  if (!activeTab.callouts.some((c) => c.num === st.spot)) st.spot = 1;
  const activeCallout = activeTab.callouts.find((c) => c.num === st.spot) || activeTab.callouts[0];

  mountEl.innerHTML = `
    <section class="illus-card" aria-label="${esc(def.title)}">
      <div class="illus-header">
        <div>
          <span class="illus-kicker">Diorama 3D Interaktif &amp; Hardware Nyata</span>
          <h3 class="illus-title">${esc(def.title)}</h3>
        </div>
        <div class="illus-tabs" role="tablist">
          ${def.tabs.map((t, idx) => `
            <button
              id="illus-tab-${moduleId}-${idx}"
              class="illus-tab-btn ${idx === st.tab ? 'is-active' : ''}"
              data-tab-idx="${idx}"
              type="button"
              role="tab"
              aria-selected="${idx === st.tab}"
            >${esc(t.label)}</button>
          `).join('')}
        </div>
      </div>

      <div id="illus-stage-mount-${moduleId}" class="illus-stage" style="padding:0"></div>

      <div class="illus-legend-grid" role="list">
        ${activeTab.callouts.map((c) => `
          <button
            class="illus-legend-item ${c.num === st.spot ? 'is-active' : ''}"
            data-spot-num="${c.num}"
            type="button"
          >
            <span class="illus-legend-num">${c.num}</span>
            <span>
              <strong>${esc(c.title)}</strong>
              <span class="illus-legend-desc">${esc(c.desc)}</span>
            </span>
          </button>
        `).join('')}
      </div>

      <div class="illus-focus-note">
        <strong>Fokus Bagian ${activeCallout.num}:</strong> ${esc(activeCallout.desc)}
      </div>
    </section>
  `;

  const stageMount = mountEl.querySelector(`#illus-stage-mount-${moduleId}`);
  const stage = mountStage3D(stageMount, {
    height: 360,
    cameraPos: activeTab.cam,
    targetPos: activeTab.target,
    autoRotate: false,
    buildScene: (api) => activeTab.build(api),
    onSelectObject: (spotNum) => {
      const targetCallout = activeTab.callouts.find((c) => c.num === spotNum);
      if (!targetCallout) return;
      st.spot = spotNum;
      updateActiveCalloutUI(mountEl, activeTab, st.spot, stage);
    }
  });

  function updateActiveCalloutUI(root, tabDef, spotNum, stg) {
    const c = tabDef.callouts.find((x) => x.num === spotNum);
    if (!c) return;
    root.querySelectorAll('.illus-legend-item').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.spotNum) === spotNum);
    });
    const note = root.querySelector('.illus-focus-note');
    if (note) note.innerHTML = `<strong>Fokus Bagian ${c.num}:</strong> ${esc(c.desc)}`;
    stg.setHighlight(c.focus, c.radius || 1.2);
    stg.flyTo(c.cam, c.focus);
  }

  mountEl.querySelectorAll('.illus-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.tab = Number(btn.dataset.tabIdx);
      st.spot = 1;
      renderModuleIllustration(mountEl, moduleId, ctx);
    });
  });

  mountEl.querySelectorAll('[data-spot-num]').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.spot = Number(btn.dataset.spotNum);
      updateActiveCalloutUI(mountEl, activeTab, st.spot, stage);
    });
  });

  stage.setHighlight(activeCallout.focus, activeCallout.radius || 1.2);
}
