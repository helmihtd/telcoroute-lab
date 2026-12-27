import { tracePacketFlow } from '../engine/routingEngine.js';

/**
 * 4 Guided Corporate Work Orders (WO-01 to WO-04) simulating real Service Delivery / Core Telco tickets.
 */

export const WORK_ORDERS = [
  {
    id: 'WO-01',
    topologyId: 'topo-ll',
    title: 'WO-01: Aktivasi Dedicated Leased Line 200 Mbps',
    customer: 'PT FinTech Nusantara (SID: LL-2026-014)',
    scenario: 'Pelanggan baru memesan Leased Line dengan WAN /30 (203.130.10.0/30) dan blok IP publik 103.50.20.0/29. Saat dicek NOC, CPE sudah punya default route tetapi PE-METRO-JKT lupa memasang rute balik ke 103.50.20.0/29!',
    initialFaultId: 'fault-ll-no-return',
    defaultDeviceId: 'pe-1',
    defaultFlowId: 'f-internet',
    hintCommands: [
      { deviceId: 'pe-1', cmd: 'show ip route', desc: 'Cek rute balik di PE' },
      { deviceId: 'pe-1', cmd: 'ip route 103.50.20.0/29 203.130.10.2', desc: 'Tambahkan rute balik ke CPE' }
    ],
    validate(state) {
      const pe = state.nodes.find((n) => n.id === 'pe-1');
      const hasReturn = Boolean(pe?.routes.some((r) => r.prefix === '103.50.20.0/29' && r.nextNodeId === 'cpe-1' && r.active !== false));
      const trace = tracePacketFlow(state, state.flows[0]);
      return {
        solved: hasReturn && trace.ok,
        checklist: [
          { label: 'Static route balik 103.50.20.0/29 → 203.130.10.2 terpasang di PE-METRO-JKT', pass: hasReturn },
          { label: 'Ping 2 arah Server Corp ↔ Internet sukses (RTT terukur)', pass: trace.ok }
        ]
      };
    }
  },
  {
    id: 'WO-02',
    topologyId: 'topo-l2vpn',
    title: 'WO-02: Provisioning L2VPN Metro-E QinQ HQ–DRC',
    customer: 'Bank Daerah Sejahtera (SID: ME-2026-089)',
    scenario: 'Pelanggan memesan jalur L2VPN Clear Channel antar HQ Jakarta & DRC Surabaya (C-VLAN 10). Namun tiket eskalasi melaporkan frame drop karena S-VLAN di Metro-SW-SBY salah diset ke 2600 (seharusnya 2500)!',
    initialFaultId: 'fault-l2-svlan',
    defaultDeviceId: 'me-sby',
    defaultFlowId: 'f-l2-std',
    hintCommands: [
      { deviceId: 'me-sby', cmd: 'show qinq', desc: 'Cek konfigurasi S-VLAN Metro-SBY' },
      { deviceId: 'me-sby', cmd: 'svlan 2500', desc: 'Selaraskan S-VLAN menjadi 2500' }
    ],
    validate(state) {
      const sw = state.nodes.find((n) => n.id === 'me-sby');
      const svlanMatch = sw?.l2Forward?.forward?.expectSVlan === 2500;
      const trace = tracePacketFlow(state, state.flows[0]);
      const mtuOk = trace.status !== 'DROPPED_MTU_EXCEEDED';
      return {
        solved: svlanMatch && mtuOk && trace.ok,
        checklist: [
          { label: 'S-VLAN QinQ Metro-SW-SBY diselaraskan ke S-VLAN 2500', pass: svlanMatch },
          { label: 'MTU trunk mencukupi overhead QinQ (1504B)', pass: mtuOk },
          { label: 'Frame L2VPN HQ ↔ DRC sukses dengan TTL tidak berkurang di switch Metro', pass: trace.ok }
        ]
      };
    }
  },
  {
    id: 'WO-03',
    topologyId: 'topo-l3vpn',
    title: 'WO-03: Isolasi MPLS L3VPN Multi-Branch (VRF)',
    customer: 'Bank Nasional (VRF-BANK-A / RT 65000:101)',
    scenario: 'HQ dan Cabang Surabaya memesan MPLS L3VPN privat terpisah dari pelanggan Retail yang kebetulan memakai IP overlap 10.10.1.0/24. Saat aktivasi di PE-SURABAYA, Route-Target import salah ketik menjadi 65000:999!',
    initialFaultId: 'fault-l3-rt',
    defaultDeviceId: 'pe-sby',
    defaultFlowId: 'f-bank',
    hintCommands: [
      { deviceId: 'pe-sby', cmd: 'show vrf', desc: 'Audit RD/RT pada PE-SURABAYA' },
      { deviceId: 'pe-sby', cmd: 'route-target both 65000:101', desc: 'Perbaiki RT VRF-BANK-A' }
    ],
    validate(state) {
      const peSby = state.nodes.find((n) => n.id === 'pe-sby');
      const rtOk = peSby?.vrfConfig?.['VRF-BANK-A']?.importRt === '65000:101';
      const bankFlow = state.flows.find((f) => f.id === 'f-bank');
      const retailFlow = state.flows.find((f) => f.id === 'f-retail');
      const bankTrace = tracePacketFlow(state, bankFlow);
      const retailTrace = tracePacketFlow(state, retailFlow);
      return {
        solved: rtOk && bankTrace.ok && retailTrace.ok,
        checklist: [
          { label: 'Route-Target import VRF-BANK-A di PE-SURABAYA cocok (65000:101)', pass: rtOk },
          { label: 'Koneksi HQ ↔ Cabang VRF-BANK-A sukses melewati Label MPLS', pass: bankTrace.ok },
          { label: 'VRF-RETAIL-B (IP overlap) tetap berjalan normal & terisolasi', pass: retailTrace.ok }
        ]
      };
    }
  },
  {
    id: 'WO-04',
    topologyId: 'topo-edge',
    title: 'WO-04: Tiket Darurat CDN Tromboning & Uplink Intl',
    customer: 'Komplain Corporate: Streaming CDN Lambat & Pipa Intl Penuh',
    scenario: 'Iklan BGP prefix /24 dari cluster On-Net CDN Kita mati sehingga trafik pelanggan ke 103.200.1.10 bocor ke Uplink Internasional Singapura (CDN Tromboning!). Hidupkan kembali iklan BGP CDN di CORE-BACKBONE dan pastikan trafik kembali belok ke CDN lokal!',
    initialFaultId: 'fault-edge-trombone',
    defaultDeviceId: 'edge-core',
    defaultFlowId: 'f-cdn',
    hintCommands: [
      { deviceId: 'edge-core', cmd: 'show ip bgp', desc: 'Cek tabel BGP Core Backbone' },
      { deviceId: 'edge-core', cmd: 'bgp advertise-cdn', desc: 'Aktifkan kembali prefix /24 On-Net CDN' }
    ],
    validate(state) {
      const core = state.nodes.find((n) => n.id === 'edge-core');
      const cdnRoute = core?.routes.find((r) => r.prefix === '103.200.1.0/24');
      const cdnActive = Boolean(cdnRoute && cdnRoute.active !== false);
      const cdnFlow = state.flows.find((f) => f.id === 'f-cdn');
      const cdnTrace = tracePacketFlow(state, cdnFlow);
      const hitsLocalCdn = cdnTrace.ok && cdnTrace.hops.some((h) => h.nodeId === 'cdn-node');
      return {
        solved: cdnActive && hitsLocalCdn,
        checklist: [
          { label: 'Prefix 103.200.1.0/24 On-Net CDN aktif kembali di CORE-BACKBONE', pass: cdnActive },
          { label: 'Trafik 103.200.1.10 langsung berbelok ke On-Net CDN Kita (bukan IGW Singapura)', pass: hitsLocalCdn }
        ]
      };
    }
  }
];
