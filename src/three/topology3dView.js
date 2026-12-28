import * as THREE from 'three';
import { mountStage3D } from './stageManager.js';
import {
  attachPacketPulses,
  createBuildingCutaway,
  createCable3D,
  createCarrierRouterChassis3D,
  createEnterpriseRouter3D,
  createMetroSwitch3D,
  createOceanSeabed,
  createOfficeWorkstation3D,
  createOutdoorTrench,
  createServerRack3D
} from './hardwareModels.js';

/**
 * Renders any of the 6 live Fixed Telecom topologies as an interactive 3D hardware diorama
 * complete with cutaway buildings, carrier chassis, CDN racks, and animated packet pulses.
 */

function mapCoord(x2d, y2d) {
  return {
    x: (x2d - 460) / 72,
    z: (y2d - 215) / 68
  };
}

function getPinColor(role, isDrop) {
  if (isDrop) return 'red';
  if (role === 'cdn') return 'green';
  if (role === 'ixp') return 'amber';
  if (role === 'igw' || role === 'mpls-core') return 'blue';
  if (role === 'l2-switch') return 'green';
  if (role === 'pe' || role === 'cpe') return 'cyan';
  return 'default';
}

export function mountTopology3D(container, { topoState, trace, currentHopIdx, selectedDeviceId, onSelectNode }) {
  const hops = trace?.hops || [];
  const activeHop = hops[currentHopIdx] || null;
  const activeLinkSet = new Set(trace?.traversedLinkIds || []);
  const isMpls = hops.some((h) => h.header?.mplsLabel != null);
  const isQinQ = hops.some((h) => h.plane === 'L2-QinQ');

  const stage = mountStage3D(container, {
    height: 390,
    cameraPos: [0, 8.8, 15.2],
    targetPos: [0, 0.8, 0],
    onSelectObject: (nodeId) => onSelectNode?.(nodeId),
    buildScene(api) {
      // Architectural zone bases depending on topology type
      if (topoState.id === 'topo-edge') {
        const custZone = createBuildingCutaway({ width: 3.1, depth: 3.0, height: 2.0, accentColor: 0x14b8d4 });
        custZone.position.set(-5.2, 0, 0);
        api.scene.add(custZone);
        const sea = createOceanSeabed({ width: 3.6, depth: 2.6 });
        sea.position.set(3.9, 0, 1.9);
        api.scene.add(sea);
      } else if (topoState.id === 'topo-ll' || topoState.id === 'topo-l2vpn') {
        const cust = createBuildingCutaway({ width: 3.8, depth: 3.2, height: 2.1, accentColor: 0x14b8d4 });
        cust.position.set(-4.3, 0, 0);
        api.scene.add(cust);
        const pop = createBuildingCutaway({ width: 4.6, depth: 3.4, height: 2.3, accentColor: 0x22c55e, hasWindow: false });
        pop.position.set(2.4, 0, 0);
        api.scene.add(pop);
      } else if (topoState.id === 'topo-b2b-sec') {
        const branch = createBuildingCutaway({ width: 3.0, depth: 2.8, height: 2.0, accentColor: 0x14b8d4 });
        branch.position.set(-5.1, 0, 0);
        api.scene.add(branch);
        const hq = createBuildingCutaway({ width: 3.1, depth: 2.9, height: 2.1, accentColor: 0x22c55e, hasWindow: false });
        hq.position.set(3.1, 0, -0.7);
        api.scene.add(hq);
      }

      const nodePosMap = new Map();

      topoState.nodes.forEach((node) => {
        const p = mapCoord(node.x, node.y);
        nodePosMap.set(node.id, [p.x, 0, p.z]);
        const isCurrent = activeHop && activeHop.nodeId === node.id;
        const isDrop = isCurrent && activeHop.status === 'drop';

        let obj;
        let labelY = 2.15;
        if (node.role === 'host') {
          obj = node.id.includes('drc') ? createServerRack3D({ scale: 0.72, tint: 0x38bdf8 }) : createOfficeWorkstation3D({ scale: 0.95 });
          labelY = 1.95;
        } else if (node.role === 'cpe') {
          obj = createEnterpriseRouter3D({ scale: 0.76, ledFaultIndex: isDrop ? 0 : -1, plugBlueOn: 0, plugYellowOn: 0 });
          labelY = 1.2;
        } else if (node.role === 'l2-switch') {
          obj = createMetroSwitch3D({ scale: 0.78 });
          labelY = 1.15;
        } else if (node.role === 'cdn') {
          obj = createServerRack3D({ scale: 0.85, tint: 0x22c55e, fault: isDrop });
          labelY = 2.35;
        } else if (node.role === 'ixp') {
          obj = createServerRack3D({ scale: 0.78, tint: 0xf59e0b });
          labelY = 2.2;
        } else if (node.role === 'cloud') {
          obj = createServerRack3D({ scale: 0.82, tint: isDrop ? 0xf43f5e : 0x38bdf8 });
          labelY = 2.25;
        } else if (node.role === 'pe') {
          obj = createCarrierRouterChassis3D({
            scale: 0.82,
            accentColor: isDrop ? 0xf43f5e : 0x14b8d4,
            cutawayVrf: topoState.id === 'topo-l3vpn',
            ledFault: isDrop
          });
          labelY = 2.35;
        } else {
          obj = createCarrierRouterChassis3D({
            scale: 0.8,
            accentColor: node.role === 'mpls-core' ? 0x3b82f6 : 0x22c55e,
            ledFault: isDrop
          });
          labelY = 2.25;
        }

        obj.position.set(p.x, 0.12, p.z);
        api.scene.add(obj);
        api.registerPickable(obj, node.id);

        const pinText = isDrop ? `${node.label} (DROP!)` : (isCurrent ? `▶ ${node.label}` : node.label);
        api.addLabel([p.x, labelY, p.z], pinText, {
          sub: node.subtitle || node.role.toUpperCase(),
          color: getPinColor(node.role, isDrop),
          spot: node.id
        });
      });

      // Render 3D cables + animated pulses for traversed links
      topoState.links.forEach((link) => {
        const a = nodePosMap.get(link.from);
        const b = nodePosMap.get(link.to);
        if (!a || !b) return;
        const isDown = link.status !== 'up';
        const isTraversed = activeLinkSet.has(link.id);
        const midX = (a[0] + b[0]) / 2;
        const midZ = (a[2] + b[2]) / 2 + (link.curve ? link.curve / 44 : 0);
        const midY = link.curve ? 0.25 : 0.72;

        if (isDown) {
          const trench = createOutdoorTrench({ length: 1.5, isCut: true, showDemarc: false });
          trench.position.set(midX, -0.05, midZ);
          api.scene.add(trench);
          api.addLabel([midX, 1.3, midZ], `PUTUS: ${link.label}`, { color: 'red' });
          return;
        }

        const color = isTraversed
          ? (link.isBackup ? 0xf59e0b : (isMpls ? 0x3b82f6 : (isQinQ ? 0x14b8a6 : 0x22c55e)))
          : 0x475569;

        const c = createCable3D({
          points: [[a[0], 0.55, a[2]], [midX, midY, midZ], [b[0], 0.55, b[2]]],
          radius: isTraversed ? 0.072 : 0.042,
          color,
          outerPipeColor: isQinQ && link.label.includes('QinQ') ? 0x14b8a6 : null,
          outerRadius: 0.2,
          opacity: isTraversed ? 1 : 0.6
        });
        api.scene.add(c.group);

        if (isTraversed) {
          attachPacketPulses(api.scene, c.curve, api, {
            color: link.isBackup ? 0xfbbf24 : (isMpls ? 0x60a5fa : (isQinQ ? 0x2dd4bf : 0x4ade80)),
            count: 2,
            speed: 0.44,
            radius: 0.13
          });
        }
      });

      // Highlight ring on active hop or selected device
      const focusId = activeHop?.nodeId || selectedDeviceId;
      const focusPos = nodePosMap.get(focusId);
      if (focusPos) {
        const ringGeo = new THREE.RingGeometry(0.95, 1.2, 36);
        const ringColor = activeHop?.status === 'drop' ? 0xf43f5e : 0x22c55e;
        const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(focusPos[0], 0.16, focusPos[2]);
        api.scene.add(ring);
        api.addUpdater((_, t) => {
          const s = 0.95 + 0.08 * Math.sin(t * 4);
          ring.scale.set(s, s, 1);
        });
      }
    }
  });

  return stage;
}
