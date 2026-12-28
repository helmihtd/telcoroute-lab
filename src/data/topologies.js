/**
 * 6 Realistic Fixed Telecom & Corporate Service Topologies.
 * Coordinates are designed for SVG viewBox="0 0 920 420".
 */

export const TOPOLOGIES = [
  {
    id: 'topo-ll',
    shortLabel: '1. Leased Line (DIA)',
    title: 'Corporate Dedicated Leased Line (DIA / Astinet)',
    serviceTag: 'Layer 3 IPv4 • Static Route',
    description: 'Alur layanan internet simetris 1:1 dari LAN pelanggan melewati CPE, link WAN /30 fiber optik, PE Telco, dan Core ISP menuju Internet/IXP.',
    defaultSource: 'host-lan',
    defaultTarget: 'cloud-net',
    flows: [
      { id: 'f-internet', label: 'Server Corp → Internet (8.8.8.8)', sourceNodeId: 'host-lan', targetNodeId: 'cloud-net', srcIp: '103.50.20.10', dstIp: '8.8.8.8' }
    ],
    defaultPipeLabel: 'Dedicated Leased Line (DIA)',
    nodes: [
      {
        id: 'host-lan', label: 'Server Corp', subtitle: '103.50.20.10/29', role: 'host', x: 95, y: 210,
        routes: [{ prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'cpe-1', outLinkId: 'l-lan', pipeLabel: 'Dedicated Leased Line (DIA)', note: 'Default GW ke CPE' }]
      },
      {
        id: 'cpe-1', label: 'CPE-CORP', subtitle: 'WAN 203.130.10.2/30', role: 'cpe', x: 270, y: 210,
        routes: [
          { prefix: '103.50.20.0/29', protocol: 'connected', ad: 0, nextNodeId: 'host-lan', outLinkId: 'l-lan', note: 'Blok IP Publik Pelanggan' },
          { prefix: '203.130.10.0/30', protocol: 'connected', ad: 0, nextNodeId: 'pe-1', outLinkId: 'l-wan-main', note: 'Link WAN Utama' },
          { prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'pe-1', outLinkId: 'l-wan-main', pipeLabel: 'Dedicated Leased Line (Main)', note: 'Default route ke PE Utama' },
          { prefix: '0.0.0.0/0', protocol: 'static', ad: 250, nextNodeId: 'pe-1', outLinkId: 'l-wan-bkp', pipeLabel: 'Floating Static Backup', note: 'Jalur cadangan AD 250' }
        ]
      },
      {
        id: 'pe-1', label: 'PE-METRO-JKT', subtitle: 'WAN 203.130.10.1/30', role: 'pe', x: 475, y: 210,
        routes: [
          { prefix: '103.50.20.0/29', protocol: 'static', ad: 1, nextNodeId: 'cpe-1', outLinkId: 'l-wan-main', note: 'Rute balik ke blok /29 pelanggan' },
          { prefix: '103.50.20.0/29', protocol: 'static', ad: 250, nextNodeId: 'cpe-1', outLinkId: 'l-wan-bkp', note: 'Backup balik AD 250' },
          { prefix: '0.0.0.0/0', protocol: 'ospf', ad: 110, metric: 10, nextNodeId: 'core-1', outLinkId: 'l-pe-core', pipeLabel: 'Core Backbone ISP', note: 'Default via OSPF Core' }
        ]
      },
      {
        id: 'core-1', label: 'P-CORE-ISP', subtitle: 'AS 17974 Backbone', role: 'router', x: 665, y: 210,
        routes: [
          { prefix: '103.50.20.0/29', protocol: 'ospf', ad: 110, metric: 20, nextNodeId: 'pe-1', outLinkId: 'l-pe-core', note: 'Arah ke PE Jakarta' },
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, nextNodeId: 'cloud-net', outLinkId: 'l-core-net', pipeLabel: 'Dedicated Leased Line (DIA)', note: 'Upstream Internet Global' }
        ]
      },
      {
        id: 'cloud-net', label: 'Internet / DNS', subtitle: '8.8.8.8', role: 'cloud', x: 830, y: 210,
        routes: [
          { prefix: '103.50.20.0/29', protocol: 'ebgp', ad: 20, nextNodeId: 'core-1', outLinkId: 'l-core-net', note: 'Tahu balik ke ISP Telco' }
        ]
      }
    ],
    links: [
      { id: 'l-lan', from: 'host-lan', to: 'cpe-1', label: 'LAN /29', bw: '1G', latencyMs: 1, status: 'up' },
      { id: 'l-wan-main', from: 'cpe-1', to: 'pe-1', label: 'FO WAN /30 Utama', bw: '200M', latencyMs: 2, status: 'up' },
      { id: 'l-wan-bkp', from: 'cpe-1', to: 'pe-1', label: 'FO Backup (AD 250)', bw: '100M', latencyMs: 7, status: 'up', curve: 58, isBackup: true },
      { id: 'l-pe-core', from: 'pe-1', to: 'core-1', label: 'OSPF 10G', bw: '10G', latencyMs: 2, status: 'up' },
      { id: 'l-core-net', from: 'core-1', to: 'cloud-net', label: 'Upstream', bw: '100G', latencyMs: 9, status: 'up' }
    ],
    faults: [
      { id: 'fault-ll-fo-cut', label: 'Putus FO WAN Utama (Failover AD 250)' },
      { id: 'fault-ll-no-return', label: 'Lupa Static Route Balik di PE' },
      { id: 'fault-ll-loop', label: 'Salah Next-Hop (Routing Loop)' }
    ],
    applyFault(state, faultId) {
      if (faultId === 'fault-ll-fo-cut') {
        const l = state.links.find((x) => x.id === 'l-wan-main');
        if (l) l.status = 'down';
      } else if (faultId === 'fault-ll-no-return') {
        const pe = state.nodes.find((n) => n.id === 'pe-1');
        if (pe) pe.routes = pe.routes.filter((r) => r.prefix !== '103.50.20.0/29');
      } else if (faultId === 'fault-ll-loop') {
        const pe = state.nodes.find((n) => n.id === 'pe-1');
        if (pe) {
          pe.routes = pe.routes.filter((r) => r.prefix !== '103.50.20.0/29');
          pe.routes.unshift({ prefix: '103.50.20.0/29', protocol: 'static', ad: 1, nextNodeId: 'core-1', outLinkId: 'l-pe-core', note: 'SALAH! Mengarah balik ke Core' });
        }
      }
    }
  },
  {
    id: 'topo-l2vpn',
    shortLabel: '2. Corporate L2VPN',
    title: 'Corporate L2VPN (Metro-Ethernet 802.1ad QinQ)',
    serviceTag: 'Layer 2 Double VLAN • TTL Tetap',
    description: 'Jaringan Telco bekerja murni di Layer 2 membungkus C-VLAN 10 milik pelanggan di dalam S-VLAN 2500 (QinQ). Amati di Packet X-Ray: TTL IP tidak berkurang di sepanjang switch Metro!',
    defaultSource: 'hq-lan',
    defaultTarget: 'drc-lan',
    defaultPipeLabel: 'L2VPN Metro-E QinQ',
    flows: [
      { id: 'f-l2-std', label: 'HQ → DRC (Paket 1500B / C-VLAN 10)', sourceNodeId: 'hq-lan', targetNodeId: 'drc-lan', srcIp: '192.168.10.10', dstIp: '192.168.10.50', cVlan: 10, packetSize: 1500 }
    ],
    nodes: [
      {
        id: 'hq-lan', label: 'Server HQ', subtitle: '192.168.10.10', role: 'host', x: 80, y: 210,
        routes: [{ prefix: '192.168.10.0/24', protocol: 'connected', ad: 0, nextNodeId: 'cpe-hq', outLinkId: 'l2-1', pipeLabel: 'L2VPN Metro-E QinQ', note: 'Satu broadcast domain L2' }]
      },
      {
        id: 'cpe-hq', label: 'CPE-HQ-JKT', subtitle: 'C-VLAN 10 Trunk', role: 'cpe', x: 230, y: 210,
        routes: [
          { prefix: '192.168.10.10/32', protocol: 'connected', ad: 0, nextNodeId: 'hq-lan', outLinkId: 'l2-1', pipeLabel: 'L2VPN Metro-E QinQ', note: 'Port LAN Server HQ' },
          { prefix: '192.168.10.0/24', protocol: 'connected', ad: 0, nextNodeId: 'me-jkt', outLinkId: 'l2-2', pipeLabel: 'L2VPN Metro-E QinQ', note: 'Kirim frame VLAN 10 ke Telco' }
        ]
      },
      {
        id: 'me-jkt', label: 'Metro-SW-JKT', subtitle: 'PUSH S-VLAN 2500', role: 'l2-switch', x: 385, y: 210,
        l2Forward: {
          forward: { op: 'PUSH_SVLAN', sVlan: 2500, outLinkId: 'l2-3', nextNodeId: 'me-core' },
          return: { op: 'POP_SVLAN', expectSVlan: 2500, outLinkId: 'l2-2', nextNodeId: 'cpe-hq' }
        }
      },
      {
        id: 'me-core', label: 'Metro-Core', subtitle: 'L2 Forward Only', role: 'l2-switch', x: 540, y: 210,
        l2Forward: {
          forward: { op: 'FORWARD_SVLAN', expectSVlan: 2500, outLinkId: 'l2-4', nextNodeId: 'me-sby' },
          return: { op: 'FORWARD_SVLAN', expectSVlan: 2500, outLinkId: 'l2-3', nextNodeId: 'me-jkt' }
        }
      },
      {
        id: 'me-sby', label: 'Metro-SW-SBY', subtitle: 'POP S-VLAN 2500', role: 'l2-switch', x: 695, y: 210,
        l2Forward: {
          forward: { op: 'POP_SVLAN', expectSVlan: 2500, outLinkId: 'l2-5', nextNodeId: 'cpe-drc' },
          return: { op: 'PUSH_SVLAN', sVlan: 2500, outLinkId: 'l2-4', nextNodeId: 'me-core' }
        }
      },
      {
        id: 'cpe-drc', label: 'CPE-DRC-SBY', subtitle: 'C-VLAN 10 Trunk', role: 'cpe', x: 840, y: 210,
        routes: [
          { prefix: '192.168.10.50/32', protocol: 'connected', ad: 0, nextNodeId: 'drc-lan', outLinkId: 'l2-6', pipeLabel: 'L2VPN Metro-E QinQ', note: 'Port LAN Server DRC' },
          { prefix: '192.168.10.0/24', protocol: 'connected', ad: 0, nextNodeId: 'me-sby', outLinkId: 'l2-5', pipeLabel: 'L2VPN Metro-E QinQ', note: 'Balik via Metro-E QinQ' }
        ]
      },
      {
        id: 'drc-lan', label: 'Server DRC', subtitle: '192.168.10.50', role: 'host', x: 840, y: 345,
        routes: [{ prefix: '192.168.10.0/24', protocol: 'connected', ad: 0, nextNodeId: 'cpe-drc', outLinkId: 'l2-6', note: 'Subnet sama persis dengan HQ!' }]
      }
    ],
    links: [
      { id: 'l2-1', from: 'hq-lan', to: 'cpe-hq', label: 'VLAN 10', bw: '1G', latencyMs: 1, status: 'up', mtu: 1500 },
      { id: 'l2-2', from: 'cpe-hq', to: 'me-jkt', label: 'UNI 1G', bw: '1G', latencyMs: 1, status: 'up', mtu: 1500 },
      { id: 'l2-3', from: 'me-jkt', to: 'me-core', label: 'QinQ 2500', bw: '10G', latencyMs: 3, status: 'up', mtu: 9216 },
      { id: 'l2-4', from: 'me-core', to: 'me-sby', label: 'QinQ 2500', bw: '10G', latencyMs: 5, status: 'up', mtu: 9216 },
      { id: 'l2-5', from: 'me-sby', to: 'cpe-drc', label: 'UNI 1G', bw: '1G', latencyMs: 1, status: 'up', mtu: 1500 },
      { id: 'l2-6', from: 'cpe-drc', to: 'drc-lan', label: 'VLAN 10', bw: '1G', latencyMs: 1, status: 'up', mtu: 1500 }
    ],
    faults: [
      { id: 'fault-l2-svlan', label: 'S-VLAN Mismatch di Metro-SBY (2600 != 2500)' },
      { id: 'fault-l2-mtu', label: 'MTU Standar 1500 (Frame QinQ 1504B Drop!)' }
    ],
    applyFault(state, faultId) {
      if (faultId === 'fault-l2-svlan') {
        const sw = state.nodes.find((n) => n.id === 'me-sby');
        if (sw) {
          sw.l2Forward.forward.expectSVlan = 2600;
          sw.l2Forward.return.sVlan = 2600;
          sw.subtitle = 'POP S-VLAN 2600 (MISMATCH)';
        }
      } else if (faultId === 'fault-l2-mtu') {
        const link = state.links.find((l) => l.id === 'l2-3');
        if (link) {
          link.mtu = 1500;
          link.label = 'QinQ 2500 (MTU 1500!)';
        }
      }
    }
  },
  {
    id: 'topo-l3vpn',
    shortLabel: '3. Corporate MPLS L3VPN',
    title: 'Corporate MPLS L3VPN (VRF Isolasi & Overlapping IP)',
    serviceTag: 'MPLS Label • VRF RD/RT',
    description: 'VRF-BANK-A dan VRF-RETAIL-B berjalan di backbone MPLS yang sama meski sama-sama memakai IP privat 10.10.1.0/24. P-Core hanya menukar Label MPLS tanpa melihat tabel IP pelanggan.',
    defaultSource: 'bank-hq',
    defaultTarget: 'bank-br',
    defaultPipeLabel: 'MPLS L3VPN Private',
    flows: [
      { id: 'f-bank', label: 'VRF-BANK-A: HQ (10.10.1.10) → Cabang (10.20.1.20)', sourceNodeId: 'bank-hq', targetNodeId: 'bank-br', srcIp: '10.10.1.10', dstIp: '10.20.1.20', vrf: 'VRF-BANK-A' },
      { id: 'f-retail', label: 'VRF-RETAIL-B: HQ (10.10.1.10) → Toko (10.30.1.5)', sourceNodeId: 'retail-hq', targetNodeId: 'retail-br', srcIp: '10.10.1.10', dstIp: '10.30.1.5', vrf: 'VRF-RETAIL-B' }
    ],
    nodes: [
      {
        id: 'bank-hq', label: 'CPE-BANK-HQ', subtitle: '10.10.1.0/24 (BANK)', role: 'cpe', x: 95, y: 120,
        routes: [{ prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, nextNodeId: 'pe-jkt', outLinkId: 'm-1', note: 'eBGP PE-CE (VRF-BANK-A)' }]
      },
      {
        id: 'retail-hq', label: 'CPE-RETAIL-HQ', subtitle: '10.10.1.0/24 (OVERLAP!)', role: 'cpe', x: 95, y: 310,
        routes: [{ prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, nextNodeId: 'pe-jkt', outLinkId: 'm-2', note: 'eBGP PE-CE (VRF-RETAIL-B)' }]
      },
      {
        id: 'pe-jkt', label: 'PE-JAKARTA', subtitle: 'VRF-BANK & VRF-RETAIL', role: 'pe', x: 295, y: 215, useVrf: true,
        vrfConfig: {
          'VRF-BANK-A': { rd: '65000:101', importRt: '65000:101', exportRt: '65000:101' },
          'VRF-RETAIL-B': { rd: '65000:202', importRt: '65000:202', exportRt: '65000:202' }
        },
        mplsPopOnIngress: true,
        mplsPopMap: {
          3011: { vrf: 'VRF-BANK-A', requiredRt: '65000:101' },
          4022: { vrf: 'VRF-RETAIL-B', requiredRt: '65000:202' }
        },
        routes: [
          { prefix: '10.20.1.0/24', vrf: 'VRF-BANK-A', protocol: 'ebgp', ad: 20, nextNodeId: 'p-core', outLinkId: 'm-3', mplsPushLabel: 1042, note: 'MP-BGP VPNv4 • Push 1042' },
          { prefix: '10.10.1.0/24', vrf: 'VRF-BANK-A', protocol: 'ebgp', ad: 20, nextNodeId: 'bank-hq', outLinkId: 'm-1', note: 'Ke HQ Bank' },
          { prefix: '10.30.1.0/24', vrf: 'VRF-RETAIL-B', protocol: 'ebgp', ad: 20, nextNodeId: 'p-core', outLinkId: 'm-3', mplsPushLabel: 2042, note: 'MP-BGP VPNv4 • Push 2042' },
          { prefix: '10.10.1.0/24', vrf: 'VRF-RETAIL-B', protocol: 'ebgp', ad: 20, nextNodeId: 'retail-hq', outLinkId: 'm-2', note: 'Ke HQ Retail' }
        ]
      },
      {
        id: 'p-core', label: 'P-CORE-MPLS', subtitle: 'LFIB Swap Only (No VRF)', role: 'mpls-core', x: 495, y: 215,
        mplsTable: [
          { inLabel: 1042, outLabel: 2088, outLinkId: 'm-4', nextNodeId: 'pe-sby', note: 'Swap jalur BANK HQ→SBY' },
          { inLabel: 3088, outLabel: 3011, outLinkId: 'm-3', nextNodeId: 'pe-jkt', note: 'Swap balik BANK SBY→HQ' },
          { inLabel: 2042, outLabel: 2099, outLinkId: 'm-4', nextNodeId: 'pe-sby', note: 'Swap jalur RETAIL HQ→SBY' },
          { inLabel: 4099, outLabel: 4022, outLinkId: 'm-3', nextNodeId: 'pe-jkt', note: 'Swap balik RETAIL SBY→HQ' }
        ]
      },
      {
        id: 'pe-sby', label: 'PE-SURABAYA', subtitle: 'VRF-BANK & VRF-RETAIL', role: 'pe', x: 690, y: 215, useVrf: true,
        vrfConfig: {
          'VRF-BANK-A': { rd: '65000:101', importRt: '65000:101', exportRt: '65000:101' },
          'VRF-RETAIL-B': { rd: '65000:202', importRt: '65000:202', exportRt: '65000:202' }
        },
        mplsPopOnIngress: true,
        mplsPopMap: {
          2088: { vrf: 'VRF-BANK-A', requiredRt: '65000:101' },
          2099: { vrf: 'VRF-RETAIL-B', requiredRt: '65000:202' }
        },
        routes: [
          { prefix: '10.20.1.0/24', vrf: 'VRF-BANK-A', protocol: 'ebgp', ad: 20, nextNodeId: 'bank-br', outLinkId: 'm-5', note: 'Ke Cabang Bank SBY' },
          { prefix: '10.10.1.0/24', vrf: 'VRF-BANK-A', protocol: 'ebgp', ad: 20, nextNodeId: 'p-core', outLinkId: 'm-4', mplsPushLabel: 3088, note: 'Push 3088 kembali ke HQ' },
          { prefix: '10.30.1.0/24', vrf: 'VRF-RETAIL-B', protocol: 'ebgp', ad: 20, nextNodeId: 'retail-br', outLinkId: 'm-6', note: 'Ke Toko Retail SBY' },
          { prefix: '10.10.1.0/24', vrf: 'VRF-RETAIL-B', protocol: 'ebgp', ad: 20, nextNodeId: 'p-core', outLinkId: 'm-4', mplsPushLabel: 4099, note: 'Push 4099 kembali ke HQ' }
        ]
      },
      {
        id: 'bank-br', label: 'CPE-BANK-SBY', subtitle: '10.20.1.0/24 (BANK)', role: 'cpe', x: 845, y: 120,
        routes: [{ prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, nextNodeId: 'pe-sby', outLinkId: 'm-5', note: 'eBGP ke PE-Surabaya' }]
      },
      {
        id: 'retail-br', label: 'CPE-RETAIL-SBY', subtitle: '10.30.1.0/24 (RETAIL)', role: 'cpe', x: 845, y: 310,
        routes: [{ prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, nextNodeId: 'pe-sby', outLinkId: 'm-6', note: 'eBGP ke PE-Surabaya' }]
      }
    ],
    links: [
      { id: 'm-1', from: 'bank-hq', to: 'pe-jkt', label: 'VRF-BANK', bw: '500M', latencyMs: 2, status: 'up' },
      { id: 'm-2', from: 'retail-hq', to: 'pe-jkt', label: 'VRF-RETAIL', bw: '200M', latencyMs: 2, status: 'up' },
      { id: 'm-3', from: 'pe-jkt', to: 'p-core', label: 'MPLS 100G', bw: '100G', latencyMs: 3, status: 'up' },
      { id: 'm-4', from: 'p-core', to: 'pe-sby', label: 'MPLS 100G', bw: '100G', latencyMs: 6, status: 'up' },
      { id: 'm-5', from: 'pe-sby', to: 'bank-br', label: 'VRF-BANK', bw: '200M', latencyMs: 2, status: 'up' },
      { id: 'm-6', from: 'pe-sby', to: 'retail-br', label: 'VRF-RETAIL', bw: '100M', latencyMs: 2, status: 'up' }
    ],
    faults: [
      { id: 'fault-l3-rt', label: 'Salah Route-Target VRF-BANK di PE-SBY (65000:999)' },
      { id: 'fault-l3-pece', label: 'Sesi Link PE-CE Cabang Bank Down' }
    ],
    applyFault(state, faultId) {
      if (faultId === 'fault-l3-rt') {
        const peSby = state.nodes.find((n) => n.id === 'pe-sby');
        if (peSby) peSby.vrfConfig['VRF-BANK-A'].importRt = '65000:999';
      } else if (faultId === 'fault-l3-pece') {
        const l = state.links.find((x) => x.id === 'm-5');
        if (l) l.status = 'down';
      }
    }
  },
  {
    id: 'topo-ring',
    shortLabel: '4. Ring Metro OSPF',
    title: 'Ring Metro-Ethernet & OSPF Fast Convergence',
    serviceTag: 'OSPF Area 0 • 10G vs 1G Cost',
    description: 'Topologi cincin proteksi metro. Normalnya trafik memilih jalur utara 10G (Cost 10). Bila fiber utara terkena galian, OSPF otomatis memindahkan alur melewati jalur selatan 1G (Cost 100).',
    defaultSource: 'pe-acc',
    defaultTarget: 'core-pop',
    defaultPipeLabel: 'Ring Metro OSPF (10G)',
    flows: [
      { id: 'f-ring', label: 'PE-Access → Core-POP (10.255.0.10)', sourceNodeId: 'pe-acc', targetNodeId: 'core-pop', srcIp: '10.255.0.1', dstIp: '10.255.0.10' }
    ],
    nodes: [
      {
        id: 'pe-acc', label: 'PE-ACCESS', subtitle: 'RID 10.255.0.1', role: 'pe', x: 145, y: 215,
        routes: [
          { prefix: '10.255.0.10/32', protocol: 'ospf', ad: 110, metric: 20, nextNodeId: 'm-north', outLinkId: 'r-an', pipeLabel: 'Ring Utara 10G (Primary)', note: 'Jalur Utama Cost 20' },
          { prefix: '10.255.0.10/32', protocol: 'ospf', ad: 110, metric: 110, nextNodeId: 'm-south', outLinkId: 'r-as', pipeLabel: 'Ring Selatan 1G (Proteksi)', note: 'Jalur Backup Cost 110' }
        ]
      },
      {
        id: 'm-north', label: 'METRO-NORTH', subtitle: '10G Primary (Cost 10)', role: 'router', x: 460, y: 90,
        routes: [
          { prefix: '10.255.0.10/32', protocol: 'ospf', ad: 110, metric: 10, nextNodeId: 'core-pop', outLinkId: 'r-nc', pipeLabel: 'Ring Utara 10G (Primary)', note: '10G ke Core-POP' },
          { prefix: '10.255.0.1/32', protocol: 'ospf', ad: 110, metric: 10, nextNodeId: 'pe-acc', outLinkId: 'r-an', note: 'Balik via Utara 10G' }
        ]
      },
      {
        id: 'm-south', label: 'METRO-SOUTH', subtitle: '1G Protection (Cost 100)', role: 'router', x: 460, y: 340,
        routes: [
          { prefix: '10.255.0.10/32', protocol: 'ospf', ad: 110, metric: 100, nextNodeId: 'core-pop', outLinkId: 'r-sc', pipeLabel: 'Ring Selatan 1G (Proteksi)', note: '1G Proteksi ke Core-POP' },
          { prefix: '10.255.0.1/32', protocol: 'ospf', ad: 110, metric: 100, nextNodeId: 'pe-acc', outLinkId: 'r-as', note: 'Balik via Selatan 1G' }
        ]
      },
      {
        id: 'core-pop', label: 'CORE-POP', subtitle: 'RID 10.255.0.10', role: 'router', x: 775, y: 215,
        routes: [
          { prefix: '10.255.0.1/32', protocol: 'ospf', ad: 110, metric: 20, nextNodeId: 'm-north', outLinkId: 'r-nc', note: 'Utara Cost 20' },
          { prefix: '10.255.0.1/32', protocol: 'ospf', ad: 110, metric: 110, nextNodeId: 'm-south', outLinkId: 'r-sc', note: 'Selatan Cost 110' }
        ]
      }
    ],
    links: [
      { id: 'r-an', from: 'pe-acc', to: 'm-north', label: 'FO 10G (Cost 10)', bw: '10G', latencyMs: 1, status: 'up' },
      { id: 'r-nc', from: 'm-north', to: 'core-pop', label: 'FO 10G (Cost 10)', bw: '10G', latencyMs: 1, status: 'up' },
      { id: 'r-as', from: 'pe-acc', to: 'm-south', label: 'FO 1G (Cost 100)', bw: '1G', latencyMs: 4, status: 'up', isBackup: true },
      { id: 'r-sc', from: 'm-south', to: 'core-pop', label: 'FO 1G (Cost 100)', bw: '1G', latencyMs: 4, status: 'up', isBackup: true }
    ],
    faults: [
      { id: 'fault-ring-cut', label: 'Fiber Cut Ring Utara 10G (OSPF Konvergen ke 1G)' },
      { id: 'fault-ring-cost', label: 'Ubah Cost Utara jadi 500 (Trafik Pindah Selatan)' }
    ],
    applyFault(state, faultId) {
      if (faultId === 'fault-ring-cut') {
        const l = state.links.find((x) => x.id === 'r-an');
        if (l) l.status = 'down';
      } else if (faultId === 'fault-ring-cost') {
        const pe = state.nodes.find((n) => n.id === 'pe-acc');
        const routeNorth = pe?.routes.find((r) => r.outLinkId === 'r-an');
        if (routeNorth) routeNorth.metric = 500;
      }
    }
  },
  {
    id: 'topo-dual',
    shortLabel: '5. Dual-Homing eBGP',
    title: 'Corporate Dual-Homing Redundant Leased Line (eBGP)',
    serviceTag: 'eBGP • Local-Pref & AS-Path',
    description: 'Enterprise AS 65010 terhubung ke dua upstream ISP (Primary 1G & Backup 500M). Atur Local Preference untuk outbound dan AS-Path Prepend untuk inbound!',
    defaultSource: 'ent-cpe',
    defaultTarget: 'global-srv',
    defaultPipeLabel: 'eBGP Primary (AS 17974)',
    flows: [
      { id: 'f-dual', label: 'Enterprise (AS 65010) → Global Server (1.1.1.1)', sourceNodeId: 'ent-cpe', targetNodeId: 'global-srv', srcIp: '103.88.10.10', dstIp: '1.1.1.1' }
    ],
    nodes: [
      {
        id: 'ent-cpe', label: 'CPE-ENTERPRISE', subtitle: 'AS 65010 (Dual-Homed)', role: 'cpe', x: 135, y: 215,
        routes: [
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, localPref: 200, asPath: [17974, 3356], nextNodeId: 'isp-a', outLinkId: 'd-1', pipeLabel: 'Primary Upstream (AS 17974)', note: 'Local-Pref 200 (Primary)' },
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, localPref: 100, asPath: [4787, 3356], nextNodeId: 'isp-b', outLinkId: 'd-2', pipeLabel: 'Backup Upstream (AS 4787)', note: 'Local-Pref 100 (Backup)' }
        ]
      },
      {
        id: 'isp-a', label: 'PE-ISP-PRIMARY', subtitle: 'AS 17974 (1 Gbps)', role: 'pe', x: 460, y: 105,
        routes: [
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, localPref: 150, asPath: [3356], nextNodeId: 'global-srv', outLinkId: 'd-3', pipeLabel: 'Primary Upstream (AS 17974)', note: 'Menuju Tier-1 Global' },
          { prefix: '103.88.10.0/24', protocol: 'ebgp', ad: 20, asPath: [65010], nextNodeId: 'ent-cpe', outLinkId: 'd-1', note: 'Prefix /24 Corporate' }
        ]
      },
      {
        id: 'isp-b', label: 'PE-ISP-BACKUP', subtitle: 'AS 4787 (500 Mbps)', role: 'pe', x: 460, y: 325,
        routes: [
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, localPref: 100, asPath: [3356], nextNodeId: 'global-srv', outLinkId: 'd-4', pipeLabel: 'Backup Upstream (AS 4787)', note: 'Menuju Tier-1 Global' },
          { prefix: '103.88.10.0/24', protocol: 'ebgp', ad: 20, asPath: [65010, 65010, 65010], nextNodeId: 'ent-cpe', outLinkId: 'd-2', note: 'Prepend 3x (Backup Inbound)' }
        ]
      },
      {
        id: 'global-srv', label: 'Global Server', subtitle: '1.1.1.1 (AS 3356)', role: 'cloud', x: 785, y: 215,
        routes: [
          { prefix: '103.88.10.0/24', protocol: 'ebgp', ad: 20, asPath: [17974, 65010], nextNodeId: 'isp-a', outLinkId: 'd-3', note: 'AS-Path lebih pendek (2 hop)' },
          { prefix: '103.88.10.0/24', protocol: 'ebgp', ad: 20, asPath: [4787, 65010, 65010, 65010], nextNodeId: 'isp-b', outLinkId: 'd-4', note: 'AS-Path panjang (4 hop)' }
        ]
      }
    ],
    links: [
      { id: 'd-1', from: 'ent-cpe', to: 'isp-a', label: 'Primary LL 1G', bw: '1G', latencyMs: 2, status: 'up' },
      { id: 'd-2', from: 'ent-cpe', to: 'isp-b', label: 'Backup LL 500M', bw: '500M', latencyMs: 5, status: 'up', isBackup: true },
      { id: 'd-3', from: 'isp-a', to: 'global-srv', label: 'Global Tier-1', bw: '100G', latencyMs: 14, status: 'up' },
      { id: 'd-4', from: 'isp-b', to: 'global-srv', label: 'Global Backup', bw: '10G', latencyMs: 24, status: 'up', isBackup: true }
    ],
    faults: [
      { id: 'fault-dual-cut', label: 'Putus Link Primary 1G (Failover BGP)' },
      { id: 'fault-dual-lp', label: 'Flip Local-Pref Backup jadi 300' }
    ],
    applyFault(state, faultId) {
      if (faultId === 'fault-dual-cut') {
        const l = state.links.find((x) => x.id === 'd-1');
        if (l) l.status = 'down';
      } else if (faultId === 'fault-dual-lp') {
        const cpe = state.nodes.find((n) => n.id === 'ent-cpe');
        const backup = cpe?.routes.find((r) => r.outLinkId === 'd-2');
        if (backup) backup.localPref = 300;
      }
    }
  },
  {
    id: 'topo-edge',
    shortLabel: '6. CDN / IXP / Intl IGW',
    title: 'Telco Service Edge: On-Net CDN Kita vs IXP Domestik vs Uplink Internasional',
    serviceTag: 'Service Routing • LPM & BGP Policy',
    description: 'Bandingkan langsung 3 destinasi trafik pelanggan Corporate dari satu PE/Core: CDN lokal di DC kita (~2 ms), peering domestik IIX/OpenIXP (~5 ms), dan kabel laut internasional Singapura/Hong Kong (~22–48 ms)!',
    defaultSource: 'edge-cpe',
    defaultTarget: 'cdn-node',
    defaultPipeLabel: 'On-Net CDN Lokal Kita',
    flags: { customerExportedToIntl: true },
    flows: [
      { id: 'f-cdn', label: 'Service ke On-Net CDN Kita (103.200.1.10)', sourceNodeId: 'edge-cpe', targetNodeId: 'cdn-node', srcIp: '103.90.50.10', dstIp: '103.200.1.10' },
      { id: 'f-ixp', label: 'Service Domestik IIX/OpenIXP (118.97.10.20)', sourceNodeId: 'edge-cpe', targetNodeId: 'ixp-node', srcIp: '103.90.50.10', dstIp: '118.97.10.20' },
      { id: 'f-intl', label: 'Service Uplink Internasional (8.8.4.4)', sourceNodeId: 'edge-cpe', targetNodeId: 'intl-sg', srcIp: '103.90.50.10', dstIp: '8.8.4.4' }
    ],
    nodes: [
      {
        id: 'edge-cpe', label: 'CPE-CORP', subtitle: '103.90.50.0/24', role: 'cpe', x: 85, y: 215,
        routes: [{ prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'edge-pe', outLinkId: 'e-1', note: 'Default ke PE Telco' }]
      },
      {
        id: 'edge-pe', label: 'PE-SERVICE', subtitle: 'Edge Aggregation', role: 'pe', x: 255, y: 215,
        routes: [
          { prefix: '103.90.50.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'edge-cpe', outLinkId: 'e-1', note: 'Prefix publik /24 pelanggan' },
          { prefix: '0.0.0.0/0', protocol: 'ospf', ad: 110, metric: 10, nextNodeId: 'edge-core', outLinkId: 'e-2', note: 'Ke Core Backbone' }
        ]
      },
      {
        id: 'edge-core', label: 'CORE-BACKBONE', subtitle: 'CDN / IXP / IGW', role: 'router', x: 445, y: 215,
        routes: [
          { prefix: '103.90.50.0/24', protocol: 'ibgp', ad: 200, nextNodeId: 'edge-pe', outLinkId: 'e-2', note: 'Rute balik ke pelanggan' },
          { prefix: '103.200.1.0/24', protocol: 'ebgp', ad: 20, localPref: 300, nextNodeId: 'cdn-node', outLinkId: 'e-cdn', pipeLabel: 'On-Net CDN Lokal Kita', note: 'On-Net Cache /24 (Paling Spesifik!)' },
          { prefix: '118.97.0.0/16', protocol: 'ebgp', ad: 20, localPref: 200, nextNodeId: 'ixp-node', outLinkId: 'e-ixp', pipeLabel: 'Peering IXP Domestik (IIX)', note: 'Trafik Lokal Indonesia' },
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, localPref: 100, nextNodeId: 'igw-border', outLinkId: 'e-igw', pipeLabel: 'Uplink Internasional (IGW)', note: 'Default ke Kabel Laut Intl' }
        ]
      },
      {
        id: 'cdn-node', label: 'On-Net CDN Kita', subtitle: 'GGC / Akamai /24', role: 'cdn', x: 675, y: 78,
        routes: [
          { prefix: '103.90.50.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'edge-core', outLinkId: 'e-cdn', note: 'Balas langsung di DC lokal' }
        ]
      },
      {
        id: 'ixp-node', label: 'IXP Domestik', subtitle: 'IIX / OpenIXP /16', role: 'ixp', x: 675, y: 215,
        routes: [
          { prefix: '103.90.50.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'edge-core', outLinkId: 'e-ixp', note: 'Balas via peering domestik' }
        ]
      },
      {
        id: 'igw-border', label: 'IGW-BORDER', subtitle: 'Intl Gateway', role: 'igw', x: 635, y: 345,
        routes: [
          { prefix: '103.90.50.0/24', protocol: 'ibgp', ad: 200, nextNodeId: 'edge-core', outLinkId: 'e-igw', note: 'Balik ke Core pelanggan' },
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, localPref: 200, nextNodeId: 'intl-sg', outLinkId: 'e-sg', pipeLabel: 'Uplink Intl Utama (SG)', note: 'Kabel Laut Singapura (Utama)' },
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, localPref: 100, nextNodeId: 'intl-sg', outLinkId: 'e-hk', pipeLabel: 'Uplink Intl Backup (HK)', note: 'Kabel Laut Hong Kong (Backup)' }
        ]
      },
      {
        id: 'intl-sg', label: 'Upstream Intl', subtitle: 'Tier-1 SG / HK', role: 'cloud', x: 840, y: 345,
        routes: [
          { prefix: '103.90.50.0/24', protocol: 'ebgp', ad: 20, requiresCustomerExport: true, nextNodeId: 'igw-border', outLinkId: 'e-sg', note: 'Butuh iklan /24 dari IGW!' },
          { prefix: '103.90.50.0/24', protocol: 'ebgp', ad: 20, requiresCustomerExport: true, nextNodeId: 'igw-border', outLinkId: 'e-hk', note: 'Backup HK' }
        ]
      }
    ],
    links: [
      { id: 'e-1', from: 'edge-cpe', to: 'edge-pe', label: 'LL /30', bw: '1G', latencyMs: 1, status: 'up' },
      { id: 'e-2', from: 'edge-pe', to: 'edge-core', label: 'Core 100G', bw: '100G', latencyMs: 1, status: 'up' },
      { id: 'e-cdn', from: 'edge-core', to: 'cdn-node', label: 'CDN 100G', bw: '100G', latencyMs: 1, status: 'up' },
      { id: 'e-ixp', from: 'edge-core', to: 'ixp-node', label: 'IIX 40G', bw: '40G', latencyMs: 2, status: 'up' },
      { id: 'e-igw', from: 'edge-core', to: 'igw-border', label: 'Backbone IGW', bw: '100G', latencyMs: 2, status: 'up' },
      { id: 'e-sg', from: 'igw-border', to: 'intl-sg', label: 'SG Main 100G', bw: '100G', latencyMs: 9, status: 'up' },
      { id: 'e-hk', from: 'igw-border', to: 'intl-sg', label: 'HK Bkp 50G', bw: '50G', latencyMs: 24, status: 'up', curve: 64, isBackup: true }
    ],
    faults: [
      { id: 'fault-edge-trombone', label: 'CDN Tromboning (BGP CDN Mati → Bocor ke Intl!)' },
      { id: 'fault-edge-sg-cut', label: 'Kabel Laut SG Putus (Failover ke HK)' },
      { id: 'fault-edge-no-export', label: 'Blok /24 Pelanggan Belum Di-export ke Intl' }
    ],
    applyFault(state, faultId) {
      if (faultId === 'fault-edge-trombone') {
        const core = state.nodes.find((n) => n.id === 'edge-core');
        if (core) {
          const cdnRoute = core.routes.find((r) => r.prefix === '103.200.1.0/24');
          if (cdnRoute) cdnRoute.active = false;
        }
        // Make international default point to intl-sg which also carries fallback cache route
        const igw = state.nodes.find((n) => n.id === 'igw-border');
        const intl = state.nodes.find((n) => n.id === 'intl-sg');
        if (igw && intl) {
          // Ensure cdn-node reachable from intl-sg only if trombone simulated via fallback target
          const fallbackTarget = state.flows.find((f) => f.id === 'f-cdn');
          if (fallbackTarget) {
            fallbackTarget.targetNodeId = 'intl-sg';
            fallbackTarget.label = 'Service ke CDN (BOCOR ke Intl SG! 103.200.1.10)';
          }
        }
      } else if (faultId === 'fault-edge-sg-cut') {
        const l = state.links.find((x) => x.id === 'e-sg');
        if (l) l.status = 'down';
      } else if (faultId === 'fault-edge-no-export') {
        state.flags.customerExportedToIntl = false;
      }
    }
  },
  {
    id: 'topo-b2b-sec',
    shortLabel: '7. SD-WAN & Anti-DDoS',
    title: 'B2B Lanjutan: SD-WAN Multi-Underlay & Anti-DDoS Scrubbing Center',
    serviceTag: 'Managed SD-WAN • IPsec • BGP /32 Diversion',
    description: 'Simulasikan dua skenario B2B paling dicari: (1) SD-WAN auto-steer saat Underlay MPLS mengalami brownout (port up tapi loss tinggi), dan (2) Anti-DDoS membelokkan serangan ke Scrubbing Center lalu mengembalikan Clean Pipe via GRE — atau RTBH darurat.',
    defaultSource: 'sdw-branch',
    defaultTarget: 'sdw-hub',
    defaultPipeLabel: 'Tunnel 1: Underlay MPLS (SLA Utama)',
    flags: {},
    flows: [
      { id: 'f-sdwan-hq', label: 'SD-WAN VoIP/ERP Cabang → HQ (10.90.0.10)', sourceNodeId: 'sdw-branch', targetNodeId: 'sdw-hub', srcIp: '10.80.1.10', dstIp: '10.90.0.10' },
      { id: 'f-sdwan-dia', label: 'SD-WAN Local Breakout Cabang → Cloud SaaS (198.51.100.10)', sourceNodeId: 'sdw-branch', targetNodeId: 'saas-cloud', srcIp: '10.80.1.10', dstIp: '198.51.100.10' },
      { id: 'f-ddos-hq', label: 'Trafik Internet Masuk → Server Publik HQ (103.50.20.10)', sourceNodeId: 'saas-cloud', targetNodeId: 'sdw-hub', srcIp: '198.51.100.10', dstIp: '103.50.20.10' }
    ],
    nodes: [
      {
        id: 'sdw-branch', label: 'CPE-SDWAN-CABANG', subtitle: 'Overlay IPsec • 10.80.1.0/24', role: 'cpe', x: 90, y: 215,
        routes: [
          { prefix: '10.90.0.0/24', protocol: 'ebgp', ad: 20, localPref: 250, nextNodeId: 'mpls-pe', outLinkId: 'b2b-mpls-1', pipeLabel: 'Tunnel 1: Underlay MPLS (SLA Utama)', note: 'SLA Sehat: Loss 0% • Jitter 2 ms' },
          { prefix: '10.90.0.0/24', protocol: 'ebgp', ad: 20, localPref: 150, nextNodeId: 'inet-edge', outLinkId: 'b2b-inet-1', pipeLabel: 'Tunnel 2: Underlay Broadband IPsec', note: 'Cadangan Aktif / SaaS Breakout' },
          { prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'inet-edge', outLinkId: 'b2b-inet-1', pipeLabel: 'Local Internet Breakout (DIA)', note: 'Akses langsung M365/Cloud tanpa muter HQ' }
        ]
      },
      {
        id: 'mpls-pe', label: 'PE-MPLS-UNDERLAY', subtitle: 'SLA Privat Telco', role: 'pe', x: 365, y: 95,
        routes: [
          { prefix: '10.90.0.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'sdw-hub', outLinkId: 'b2b-mpls-2', note: 'Underlay MPLS menuju Hub HQ' },
          { prefix: '10.80.1.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'sdw-branch', outLinkId: 'b2b-mpls-1', note: 'Balik ke Edge SD-WAN Cabang' }
        ]
      },
      {
        id: 'inet-edge', label: 'ISP-EDGE-DDoS', subtitle: 'DIA + BGP Diversion', role: 'igw', x: 365, y: 255,
        routes: [
          { prefix: '10.80.1.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'sdw-branch', outLinkId: 'b2b-inet-1', note: 'Balik ke Cabang via DIA' },
          { prefix: '0.0.0.0/0', protocol: 'ebgp', ad: 20, nextNodeId: 'saas-cloud', outLinkId: 'b2b-saas', pipeLabel: 'Internet / SaaS Cloud', note: 'Default keluar ke Internet global' },
          { prefix: '10.90.0.0/24', protocol: 'ebgp', ad: 20, localPref: 200, nextNodeId: 'sdw-hub', outLinkId: 'b2b-inet-2', pipeLabel: 'Tunnel 2: Underlay Broadband IPsec', note: 'Jalur langsung DIA ke Hub HQ' },
          { prefix: '103.50.20.10/32', active: false, protocol: 'ebgp', ad: 20, localPref: 400, nextNodeId: 'scrub-center', outLinkId: 'b2b-divert', pipeLabel: 'Anti-DDoS BGP Diversion (/32)', note: 'Belokkan trafik ke Scrubbing Center!' },
          { prefix: '103.50.20.0/24', protocol: 'static', ad: 1, nextNodeId: 'sdw-hub', outLinkId: 'b2b-inet-2', pipeLabel: 'Pipa DIA Normal ke HQ', note: 'Trafik publik HQ 103.50.20.0/24' }
        ]
      },
      {
        id: 'scrub-center', label: 'SCRUBBING-CENTER', subtitle: 'Clean Pipe Mitigation', role: 'cdn', x: 560, y: 355,
        routes: [
          { prefix: '103.50.20.0/24', protocol: 'static', ad: 1, nextNodeId: 'sdw-hub', outLinkId: 'b2b-clean-gre', pipeLabel: 'Clean Pipe GRE Tunnel', note: 'Serangan dibuang, trafik bersih dikirim via GRE' },
          { prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'inet-edge', outLinkId: 'b2b-divert', note: 'Balik ke Edge ISP' }
        ]
      },
      {
        id: 'sdw-hub', label: 'HQ-HUB-PROTECTED', subtitle: '10.90.0.0/24 • 103.50.20.10', role: 'cpe', x: 685, y: 165,
        routes: [
          { prefix: '10.80.1.0/24', protocol: 'ebgp', ad: 20, localPref: 250, nextNodeId: 'mpls-pe', outLinkId: 'b2b-mpls-2', note: 'Balik ke Cabang via MPLS (Utama)' },
          { prefix: '10.80.1.0/24', protocol: 'ebgp', ad: 20, localPref: 150, nextNodeId: 'inet-edge', outLinkId: 'b2b-inet-2', note: 'Balik ke Cabang via Broadband IPsec' },
          { prefix: '0.0.0.0/0', protocol: 'static', ad: 1, nextNodeId: 'inet-edge', outLinkId: 'b2b-inet-2', note: 'Default keluar ke ISP Edge' }
        ]
      },
      {
        id: 'saas-cloud', label: 'INET / BOTNET / SaaS', subtitle: '198.51.100.10 (External)', role: 'cloud', x: 845, y: 275,
        routes: [
          { prefix: '10.80.1.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'inet-edge', outLinkId: 'b2b-saas', note: 'Rute balik ke cabang via ISP' },
          { prefix: '103.50.20.0/24', protocol: 'ebgp', ad: 20, nextNodeId: 'inet-edge', outLinkId: 'b2b-saas', note: 'Rute menuju IP publik HQ' }
        ]
      }
    ],
    links: [
      { id: 'b2b-mpls-1', from: 'sdw-branch', to: 'mpls-pe', label: 'MPLS 50M', bw: '50M', latencyMs: 3, status: 'up' },
      { id: 'b2b-mpls-2', from: 'mpls-pe', to: 'sdw-hub', label: 'MPLS Hub', bw: '100M', latencyMs: 3, status: 'up' },
      { id: 'b2b-inet-1', from: 'sdw-branch', to: 'inet-edge', label: 'BB IPsec', bw: '200M', latencyMs: 6, status: 'up' },
      { id: 'b2b-inet-2', from: 'inet-edge', to: 'sdw-hub', label: 'DIA 200M', bw: '200M', latencyMs: 5, status: 'up' },
      { id: 'b2b-divert', from: 'inet-edge', to: 'scrub-center', label: 'BGP Divert', bw: '100G', latencyMs: 2, status: 'up' },
      { id: 'b2b-clean-gre', from: 'scrub-center', to: 'sdw-hub', label: 'Clean GRE', bw: '200M', latencyMs: 4, status: 'up', curve: 46, isBackup: true },
      { id: 'b2b-saas', from: 'inet-edge', to: 'saas-cloud', label: 'IGW / IXP', bw: '100G', latencyMs: 8, status: 'up' }
    ],
    faults: [
      { id: 'fault-sdwan-brownout', label: 'SD-WAN: MPLS Brownout (Auto-Steer ke Broadband IPsec)' },
      { id: 'fault-ddos-scrub', label: 'Anti-DDoS: Mitigasi Scrubbing Aktif (BGP /32 + Clean Pipe GRE)' },
      { id: 'fault-ddos-rtbh', label: 'Anti-DDoS: Darurat RTBH Blackhole (Drop di Edge ISP)' }
    ],
    applyFault(state, faultId) {
      if (faultId === 'fault-sdwan-brownout') {
        const branch = state.nodes.find((n) => n.id === 'sdw-branch');
        const hub = state.nodes.find((n) => n.id === 'sdw-hub');
        const bMpls = branch?.routes.find((r) => r.outLinkId === 'b2b-mpls-1');
        const hMpls = hub?.routes.find((r) => r.outLinkId === 'b2b-mpls-2');
        if (bMpls) {
          bMpls.localPref = 80;
          bMpls.note = 'BROWNOUT! Loss 8% • Jitter 65 ms (SLA gagal)';
        }
        if (hMpls) {
          hMpls.localPref = 80;
          hMpls.note = 'BROWNOUT! Loss 8% • Jitter 65 ms (SLA gagal)';
        }
      } else if (faultId === 'fault-ddos-scrub') {
        const edge = state.nodes.find((n) => n.id === 'inet-edge');
        const divertRoute = edge?.routes.find((r) => r.prefix === '103.50.20.10/32');
        if (divertRoute) divertRoute.active = true;
      } else if (faultId === 'fault-ddos-rtbh') {
        const edge = state.nodes.find((n) => n.id === 'inet-edge');
        const rtbhRoute = edge?.routes.find((r) => r.prefix === '103.50.20.10/32');
        if (rtbhRoute) {
          rtbhRoute.active = true;
          rtbhRoute.blackhole = true;
          rtbhRoute.nextNodeId = 'null0';
          rtbhRoute.pipeLabel = 'RTBH Blackhole (Null0 • 65000:666)';
          rtbhRoute.note = 'DARURAT RTBH: Semua trafik ke IP korban dibuang di Edge ISP untuk menyelamatkan link!';
        }
      }
    }
  }
];

export function cloneTopologyState(topologyId) {
  const found = TOPOLOGIES.find((t) => t.id === topologyId) || TOPOLOGIES[0];
  const copy = JSON.parse(JSON.stringify(found));
  copy.applyFault = found.applyFault;
  return copy;
}
