import { ipInPrefix, parsePrefix } from './subnetEngine.js';

/**
 * Deterministic Fixed Telecom Routing, L2VPN QinQ, MPLS L3VPN VRF,
 * and Telco Edge (On-Net CDN / IXP / International IGW) Packet Flow Engine.
 */

export const PROTOCOL_AD = {
  connected: 0,
  static: 1,
  ebgp: 20,
  ospf: 110,
  ibgp: 200,
  floating: 250
};

export function getRouteAd(route) {
  if (typeof route.ad === 'number') return route.ad;
  const proto = String(route.protocol || '').toLowerCase();
  if (proto === 'connected' || proto === 'c') return 0;
  if (proto === 'static' || proto === 's') return 1;
  if (proto === 'ebgp' || proto === 'bgp') return 20;
  if (proto === 'ospf' || proto === 'o') return 110;
  if (proto === 'ibgp') return 200;
  return 255;
}

export function isLinkUp(links, linkId) {
  if (!linkId) return true;
  const link = links.find((l) => l.id === linkId);
  return Boolean(link && link.status === 'up');
}

export function getPrefixLen(cidr) {
  return parsePrefix(cidr).prefixLen;
}

/**
 * Evaluates a routing table against destIp strictly following router forwarding precedence:
 * 1. Longest Prefix Match (LPM)
 * 2. Lowest Administrative Distance (AD)
 * 3. For BGP tie-break: Highest Local Preference -> Shortest AS-Path -> Lowest MED
 * 4. For non-BGP tie-break: Lowest Metric / OSPF Cost
 */
export function selectBestRoute(routes = [], destIp, { links = [], vrf = null } = {}) {
  const allEvaluated = routes.map((route) => {
    const routeVrf = route.vrf || 'global';
    const targetVrf = vrf || 'global';
    const vrfMatch = routeVrf === targetVrf;
    const isActive = route.active !== false;
    const linkUp = !route.outLinkId || isLinkUp(links, route.outLinkId);
    const prefixMatch = ipInPrefix(destIp, route.prefix);
    const eligible = vrfMatch && isActive && linkUp && prefixMatch;
    const prefixLen = getPrefixLen(route.prefix);
    const ad = getRouteAd(route);
    const localPref = route.localPref ?? 100;
    const asPathLen = Array.isArray(route.asPath) ? route.asPath.length : (route.asPathLength ?? 1);
    const metric = route.metric ?? 0;

    let statusNote = 'OK';
    if (!vrfMatch) statusNote = `VRF lain (${routeVrf})`;
    else if (!isActive) statusNote = 'Nonaktif / withdrawn';
    else if (!linkUp) statusNote = 'Interface / Link DOWN';
    else if (!prefixMatch) statusNote = 'Tidak cocok prefix';

    return {
      route,
      eligible,
      prefixLen,
      ad,
      localPref,
      asPathLen,
      metric,
      statusNote
    };
  });

  const candidates = allEvaluated.filter((item) => item.eligible);
  if (candidates.length === 0) {
    return {
      winningRoute: null,
      winningEval: null,
      candidateMatches: [],
      allEvaluated,
      reason: `Tidak ada rute aktif di tabel ${vrf || 'global'} untuk tujuan ${destIp}.`
    };
  }

  candidates.sort((a, b) => {
    // 1. Longest Prefix Match
    if (b.prefixLen !== a.prefixLen) return b.prefixLen - a.prefixLen;
    // 2. Lowest Administrative Distance
    if (a.ad !== b.ad) return a.ad - b.ad;
    // 3. BGP path attributes when both are BGP
    const aBgp = String(a.route.protocol || '').toLowerCase().includes('bgp');
    const bBgp = String(b.route.protocol || '').toLowerCase().includes('bgp');
    if (aBgp && bBgp) {
      if (b.localPref !== a.localPref) return b.localPref - a.localPref;
      if (a.asPathLen !== b.asPathLen) return a.asPathLen - b.asPathLen;
    }
    // 4. Lowest Metric / OSPF Cost
    return a.metric - b.metric;
  });

  const winner = candidates[0];
  let reason = `Cocok prefix ${winner.route.prefix} (${winner.route.protocol.toUpperCase()}, AD ${winner.ad}).`;
  if (candidates.length > 1) {
    const runner = candidates[1];
    if (winner.prefixLen > runner.prefixLen) {
      reason = `Menang Longest Prefix Match: /${winner.prefixLen} (${winner.route.prefix}) lebih spesifik daripada /${runner.prefixLen} (${runner.route.prefix}).`;
    } else if (winner.ad < runner.ad) {
      reason = `Prefix sama (/${winner.prefixLen}), menang Administrative Distance lebih kecil: AD ${winner.ad} (${winner.route.protocol.toUpperCase()}) mengalahkan AD ${runner.ad} (${runner.route.protocol.toUpperCase()}).`;
    } else if (String(winner.route.protocol || '').toLowerCase().includes('bgp') && winner.localPref !== runner.localPref) {
      reason = `Prefix & AD sama, menang BGP Local Preference lebih tinggi: ${winner.localPref} > ${runner.localPref}.`;
    } else if (String(winner.route.protocol || '').toLowerCase().includes('bgp') && winner.asPathLen !== runner.asPathLen) {
      reason = `Prefix, AD & Local-Pref sama, menang BGP AS-Path lebih pendek: ${winner.asPathLen} hop < ${runner.asPathLen} hop.`;
    } else if (winner.metric < runner.metric) {
      reason = `Prefix & AD sama, menang Metric / Cost lebih rendah: ${winner.metric} < ${runner.metric}.`;
    }
  } else if (winner.ad >= 200) {
    reason = `Jalur utama tidak tersedia; trafik otomatis failover ke jalur cadangan (${winner.route.prefix}, AD ${winner.ad}).`;
  }

  return {
    winningRoute: winner.route,
    winningEval: winner,
    candidateMatches: candidates,
    allEvaluated,
    reason
  };
}

function findNode(state, id) {
  return state.nodes.find((n) => n.id === id);
}

function findLink(state, id) {
  return state.links.find((l) => l.id === id);
}

function makeMac(nodeId, seed = '00') {
  const clean = String(nodeId || '00').replace(/[^a-zA-Z0-9]/g, '').toLowerCase().padEnd(4, 'a').slice(0, 4);
  return `aa:${clean.slice(0, 2)}:${clean.slice(2, 4)}:00:01:${seed}`;
}

function buildEffectiveLinkLatency(link) {
  return typeof link?.latencyMs === 'number' ? link.latencyMs : 1;
}

/**
 * Traces a single-direction path (forward or return) across L2 QinQ, MPLS P-Core, and L3 IP routers.
 */
function traceDirection(state, {
  sourceNodeId,
  targetNodeId,
  srcIp,
  dstIp,
  vrf = null,
  cVlan = null,
  packetSize = 1500,
  isReturn = false
}) {
  const hops = [];
  const traversedLinkIds = [];
  let currentId = sourceNodeId;
  let activeVrf = vrf;
  let activeSVlan = null;
  let activeCVlan = cVlan;
  let activeMplsLabel = null;
  let ttl = 64;
  let totalLatencyMs = 0;
  let servicePipe = null;
  let stepCounter = 0;
  const maxSteps = 14;
  const visitedL3Counts = {};

  while (stepCounter < maxSteps) {
    stepCounter += 1;
    const node = findNode(state, currentId);
    if (!node) {
      return { ok: false, status: 'DROPPED_NO_ROUTE', hops, traversedLinkIds, totalLatencyMs, servicePipe, summary: `Node ${currentId} tidak ditemukan.` };
    }

    const srcMac = hops.length > 0 ? makeMac(hops[hops.length - 1].nodeId, '01') : makeMac(node.id, '0a');
    const dstMac = makeMac(node.id, 'fe');

    // Reached target host/node
    if (currentId === targetNodeId) {
      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'endpoint',
        action: isReturn ? 'REPLY_RECEIVED' : 'DELIVERED',
        status: 'ok',
        ttlBefore: ttl,
        ttlAfter: ttl,
        header: {
          srcMac,
          dstMac,
          cVlan: activeCVlan,
          sVlan: activeSVlan,
          mplsLabel: activeMplsLabel,
          srcIp,
          dstIp,
          ttl,
          packetSize,
          vrf: activeVrf
        },
        winningRoute: null,
        tableSnapshot: node.routes || [],
        reason: isReturn
          ? `Paket balasan tiba kembali di ${node.label}. Koneksi 2 arah SUKSES!`
          : `Paket tiba di tujuan ${node.label} (${dstIp}). Memeriksa jalur balasan...`
      });
      return {
        ok: true,
        status: 'SUCCESS',
        hops,
        traversedLinkIds,
        totalLatencyMs,
        servicePipe: servicePipe || state.defaultPipeLabel || 'Dedicated Link',
        summary: `Paket berhasil mencapai ${node.label}.`
      };
    }

    // Check L2 Metro-Ethernet Switch (QinQ / Clear Channel) — TTL MUST NOT decrement
    if (node.role === 'l2-switch') {
      const forwarding = node.l2Forward || {};
      const dirKey = isReturn ? 'return' : 'forward';
      const rule = forwarding[dirKey] || forwarding.forward;
      if (!rule) {
        hops.push({
          hopIndex: hops.length,
          nodeId: node.id,
          hostname: node.label,
          role: node.role,
          plane: 'L2-QinQ',
          action: 'DROP',
          status: 'drop',
          ttlBefore: ttl,
          ttlAfter: ttl,
          header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: activeSVlan, mplsLabel: null, srcIp, dstIp, ttl, packetSize, vrf: null },
          winningRoute: null,
          tableSnapshot: [],
          reason: `Switch L2 ${node.label} tidak memiliki aturan cross-connect untuk arah ${dirKey}.`
        });
        return { ok: false, status: 'DROPPED_L2_NO_PATH', hops, traversedLinkIds, totalLatencyMs, servicePipe, summary: `Drop di L2 switch ${node.label}.` };
      }

      // Check expected incoming S-VLAN mismatch
      if (rule.expectSVlan && activeSVlan !== rule.expectSVlan) {
        hops.push({
          hopIndex: hops.length,
          nodeId: node.id,
          hostname: node.label,
          role: node.role,
          plane: 'L2-QinQ',
          action: 'DROP_SVLAN_MISMATCH',
          status: 'drop',
          ttlBefore: ttl,
          ttlAfter: ttl,
          header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: activeSVlan, mplsLabel: null, srcIp, dstIp, ttl, packetSize, vrf: null },
          winningRoute: null,
          tableSnapshot: [],
          reason: `S-VLAN mismatch di ${node.label}: frame membawa S-VLAN ${activeSVlan ?? 'none'}, tetapi port mengharapkan S-VLAN ${rule.expectSVlan}. Frame dibuang di Layer 2!`
        });
        return {
          ok: false,
          status: 'DROPPED_SVLAN_MISMATCH',
          hops,
          traversedLinkIds,
          totalLatencyMs,
          servicePipe: 'L2VPN Metro-E QinQ',
          summary: `Frame drop di ${node.label}: S-VLAN ${activeSVlan ?? 'none'} != ${rule.expectSVlan}.`
        };
      }

      const outLink = findLink(state, rule.outLinkId);
      if (!outLink || outLink.status !== 'up') {
        hops.push({
          hopIndex: hops.length,
          nodeId: node.id,
          hostname: node.label,
          role: node.role,
          plane: 'L2-QinQ',
          action: 'DROP_LINK_DOWN',
          status: 'drop',
          ttlBefore: ttl,
          ttlAfter: ttl,
          header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: activeSVlan, mplsLabel: null, srcIp, dstIp, ttl, packetSize, vrf: null },
          winningRoute: null,
          tableSnapshot: [],
          reason: `Link fiber L2 ${outLink?.label || rule.outLinkId} sedang PUTUS (DOWN).`
        });
        return { ok: false, status: 'DROPPED_LINK_DOWN', hops, traversedLinkIds, totalLatencyMs, servicePipe: 'L2VPN Metro-E QinQ', summary: `Link fiber PUTUS di ${node.label}.` };
      }

      let vlanAction = 'L2_FORWARD';
      let nextSVlan = activeSVlan;
      let frameSize = packetSize;
      if (rule.op === 'PUSH_SVLAN') {
        nextSVlan = rule.sVlan;
        frameSize = packetSize + 4; // 802.1ad QinQ outer tag adds 4 bytes
        vlanAction = `PUSH S-VLAN ${rule.sVlan}`;
      } else if (rule.op === 'POP_SVLAN') {
        nextSVlan = null;
        vlanAction = `POP S-VLAN ${activeSVlan}`;
      } else if (rule.op === 'FORWARD_SVLAN') {
        frameSize = packetSize + (activeSVlan ? 4 : 0);
        vlanAction = `FORWARD S-VLAN ${activeSVlan}`;
      }

      // Check MTU Baby Giant for QinQ encapsulation
      if (typeof outLink.mtu === 'number' && frameSize > outLink.mtu) {
        hops.push({
          hopIndex: hops.length,
          nodeId: node.id,
          hostname: node.label,
          role: node.role,
          plane: 'L2-QinQ',
          action: 'DROP_MTU_EXCEEDED',
          status: 'drop',
          ttlBefore: ttl,
          ttlAfter: ttl,
          header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: nextSVlan, mplsLabel: null, srcIp, dstIp, ttl, packetSize: frameSize, vrf: null },
          winningRoute: null,
          tableSnapshot: [],
          reason: `MTU Exceeded di ${node.label}: frame QinQ berukuran ${frameSize} byte (payload ${packetSize}B + header S-VLAN 4B), melebihi MTU interface ${outLink.mtu} byte!`
        });
        return {
          ok: false,
          status: 'DROPPED_MTU_EXCEEDED',
          hops,
          traversedLinkIds,
          totalLatencyMs,
          servicePipe: 'L2VPN Metro-E QinQ',
          summary: `Drop di ${node.label}: ukuran frame ${frameSize}B > MTU ${outLink.mtu}B.`
        };
      }

      activeSVlan = nextSVlan;
      servicePipe = 'L2VPN Metro-E QinQ';
      traversedLinkIds.push(outLink.id);
      totalLatencyMs += buildEffectiveLinkLatency(outLink);

      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'L2-QinQ',
        action: vlanAction,
        status: 'ok',
        ttlBefore: ttl,
        ttlAfter: ttl, // Unchanged!
        outLinkId: outLink.id,
        header: {
          srcMac: rule.op === 'PUSH_SVLAN' ? srcMac : makeMac(node.id, '22'),
          dstMac: makeMac(rule.nextNodeId, '22'),
          cVlan: activeCVlan,
          sVlan: activeSVlan,
          mplsLabel: null,
          srcIp,
          dstIp,
          ttl,
          packetSize: frameSize,
          vrf: null
        },
        winningRoute: null,
        tableSnapshot: [],
        reason: `${vlanAction} pada jalur Metro-Ethernet. Karena bekerja di Layer 2, TTL IP tetap ${ttl} (tidak berkurang) dan IP pelanggan tidak diintip.`
      });

      currentId = rule.nextNodeId;
      continue;
    }

    // Check MPLS P-Core Router — forwards strictly by Label Swap, ignoring IPv4 RIB
    if (node.role === 'mpls-core') {
      const lfib = node.mplsTable || [];
      const entry = lfib.find((r) => r.inLabel === activeMplsLabel && r.active !== false);
      if (!entry) {
        hops.push({
          hopIndex: hops.length,
          nodeId: node.id,
          hostname: node.label,
          role: node.role,
          plane: 'MPLS-Core',
          action: 'DROP_NO_LABEL',
          status: 'drop',
          ttlBefore: ttl,
          ttlAfter: ttl,
          header: { srcMac, dstMac, cVlan: null, sVlan: null, mplsLabel: activeMplsLabel, srcIp, dstIp, ttl, packetSize, vrf: activeVrf },
          winningRoute: null,
          tableSnapshot: lfib,
          reason: `P-Core ${node.label} tidak menemukan entri LFIB untuk MPLS Label ${activeMplsLabel}.`
        });
        return { ok: false, status: 'DROPPED_NO_LABEL', hops, traversedLinkIds, totalLatencyMs, servicePipe: 'MPLS L3VPN Private', summary: `Label MPLS ${activeMplsLabel} tidak dikenal di ${node.label}.` };
      }

      const outLink = findLink(state, entry.outLinkId);
      if (!outLink || outLink.status !== 'up') {
        hops.push({
          hopIndex: hops.length,
          nodeId: node.id,
          hostname: node.label,
          role: node.role,
          plane: 'MPLS-Core',
          action: 'DROP_LINK_DOWN',
          status: 'drop',
          ttlBefore: ttl,
          ttlAfter: ttl,
          header: { srcMac, dstMac, cVlan: null, sVlan: null, mplsLabel: activeMplsLabel, srcIp, dstIp, ttl, packetSize, vrf: activeVrf },
          winningRoute: entry,
          tableSnapshot: lfib,
          reason: `Link core MPLS ${outLink?.label || entry.outLinkId} sedang PUTUS (DOWN).`
        });
        return { ok: false, status: 'DROPPED_LINK_DOWN', hops, traversedLinkIds, totalLatencyMs, servicePipe: 'MPLS L3VPN Private', summary: `Link MPLS core putus di ${node.label}.` };
      }

      const prevLabel = activeMplsLabel;
      activeMplsLabel = entry.outLabel;
      const ttlBefore = ttl;
      ttl -= 1;
      traversedLinkIds.push(outLink.id);
      totalLatencyMs += buildEffectiveLinkLatency(outLink);
      servicePipe = 'MPLS L3VPN Private';

      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'MPLS-Core',
        action: `SWAP ${prevLabel} → ${entry.outLabel}`,
        status: 'ok',
        ttlBefore,
        ttlAfter: ttl,
        outLinkId: outLink.id,
        header: {
          srcMac: makeMac(node.id, '09'),
          dstMac: makeMac(entry.nextNodeId, '09'),
          cVlan: null,
          sVlan: null,
          mplsLabel: entry.outLabel,
          srcIp,
          dstIp,
          ttl,
          packetSize: packetSize + 4,
          vrf: `Label-Only (Core)`
        },
        winningRoute: entry,
        tableSnapshot: lfib,
        reason: `MPLS Label Swap (${prevLabel} → ${entry.outLabel}) di P-Core. Core router tidak membaca tabel IP pelanggan sehingga IP privat overlapping antar VRF tetap terisolasi.`
      });

      currentId = entry.nextNodeId;
      continue;
    }

    // Layer 3 Router / CPE / PE / IGW
    visitedL3Counts[node.id] = (visitedL3Counts[node.id] || 0) + 1;
    const ttlBefore = ttl;

    // Pop MPLS label upon arriving at egress PE
    let mplsNote = '';
    if (activeMplsLabel !== null && node.mplsPopOnIngress) {
      const popRule = (node.mplsPopMap || {})[activeMplsLabel];
      if (!popRule) {
        hops.push({
          hopIndex: hops.length,
          nodeId: node.id,
          hostname: node.label,
          role: node.role,
          plane: 'MPLS-PE',
          action: 'DROP_VRF_RT_MISMATCH',
          status: 'drop',
          ttlBefore,
          ttlAfter: ttl,
          header: { srcMac, dstMac, cVlan: null, sVlan: null, mplsLabel: activeMplsLabel, srcIp, dstIp, ttl, packetSize, vrf: activeVrf },
          winningRoute: null,
          tableSnapshot: node.routes || [],
          reason: `PE ${node.label} menerima Label ${activeMplsLabel}, tetapi tidak ada VRF / Route-Target import yang cocok.`
        });
        return {
          ok: false,
          status: 'DROPPED_RT_MISMATCH',
          hops,
          traversedLinkIds,
          totalLatencyMs,
          servicePipe: 'MPLS L3VPN Private',
          summary: `Route-Target mismatch di ${node.label}.`
        };
      }
      // Validate Route Target import/export match if configured
      if (node.vrfConfig && popRule.vrf) {
        const expectedRt = popRule.requiredRt;
        const actualRt = node.vrfConfig[popRule.vrf]?.importRt;
        if (expectedRt && actualRt && expectedRt !== actualRt) {
          hops.push({
            hopIndex: hops.length,
            nodeId: node.id,
            hostname: node.label,
            role: node.role,
            plane: 'MPLS-PE',
            action: 'DROP_RT_MISMATCH',
            status: 'drop',
            ttlBefore,
            ttlAfter: ttl,
            header: { srcMac, dstMac, cVlan: null, sVlan: null, mplsLabel: activeMplsLabel, srcIp, dstIp, ttl, packetSize, vrf: popRule.vrf },
            winningRoute: null,
            tableSnapshot: node.routes || [],
            reason: `VRF ${popRule.vrf} di ${node.label} gagal mengimpor rute: Route-Target import (${actualRt}) tidak cocok dengan export pengirim (${expectedRt}).`
          });
          return {
            ok: false,
            status: 'DROPPED_RT_MISMATCH',
            hops,
            traversedLinkIds,
            totalLatencyMs,
            servicePipe: 'MPLS L3VPN Private',
            summary: `Route-Target mismatch pada ${popRule.vrf} di ${node.label}.`
          };
        }
      }
      mplsNote = `POP Label ${activeMplsLabel} → masuk ${popRule.vrf}. `;
      activeVrf = popRule.vrf;
      activeMplsLabel = null;
    }

    // Detect forwarding loop via revisit / TTL cap
    if (visitedL3Counts[node.id] > 2 || ttl <= 1) {
      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'L3-IP',
        action: 'TTL_EXPIRED_LOOP',
        status: 'drop',
        ttlBefore,
        ttlAfter: 0,
        header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: null, mplsLabel: null, srcIp, dstIp, ttl: 0, packetSize, vrf: activeVrf },
        winningRoute: null,
        tableSnapshot: node.routes || [],
        reason: `Routing Loop terdeteksi di ${node.label}! Paket bolak-balik antar router hingga TTL habis (0) lalu dibuang.`
      });
      return {
        ok: false,
        status: 'LOOP_TTL_EXPIRED',
        hops,
        traversedLinkIds,
        totalLatencyMs,
        servicePipe: servicePipe || state.defaultPipeLabel || 'Dedicated Link',
        summary: `Routing Loop terdeteksi di ${node.label} (TTL Expired).`
      };
    }

    const effectiveVrf = node.useVrf ? (activeVrf || node.defaultVrf || 'global') : 'global';
    const routeEval = selectBestRoute(node.routes || [], dstIp, {
      links: state.links,
      vrf: effectiveVrf
    });

    if (!routeEval.winningRoute) {
      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'L3-IP',
        action: 'DROP_NO_ROUTE',
        status: 'drop',
        ttlBefore,
        ttlAfter: ttlBefore,
        header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: null, mplsLabel: activeMplsLabel, srcIp, dstIp, ttl: ttlBefore, packetSize, vrf: effectiveVrf },
        winningRoute: null,
        tableSnapshot: routeEval.allEvaluated,
        reason: `${mplsNote}${routeEval.reason}`
      });
      return {
        ok: false,
        status: isReturn ? 'DROPPED_NO_RETURN_ROUTE' : 'DROPPED_NO_ROUTE',
        hops,
        traversedLinkIds,
        totalLatencyMs,
        servicePipe: servicePipe || state.defaultPipeLabel || 'Dedicated Link',
        summary: isReturn
          ? `Forward sukses, tetapi paket balasan DROP di ${node.label} (tidak ada rute balik ke ${dstIp}).`
          : `Paket DROP di ${node.label}: ${routeEval.reason}`
      };
    }

    const winning = routeEval.winningRoute;

    if (winning.blackhole || winning.nextNodeId === 'null0') {
      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'L3-IP',
        action: 'DROP_NULL0',
        status: 'drop',
        ttlBefore,
        ttlAfter: ttlBefore,
        header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: null, mplsLabel: null, srcIp, dstIp, ttl: ttlBefore, packetSize, vrf: effectiveVrf },
        winningRoute: winning,
        tableSnapshot: routeEval.allEvaluated,
        reason: `${mplsNote}Cocok rute Blackhole Null0 (${winning.prefix}) di ${node.label}. Paket sengaja dibuang untuk mencegah routing loop.`
      });
      return {
        ok: false,
        status: 'BLACKHOLE_NULL0',
        hops,
        traversedLinkIds,
        totalLatencyMs,
        servicePipe: servicePipe || state.defaultPipeLabel || 'Dedicated Link',
        summary: `Paket dibuang ke Null0 di ${node.label}.`
      };
    }

    // Export policy check (e.g., customer /24 not exported at IGW to international upstream)
    if (isReturn && winning.requiresCustomerExport && !state.flags?.customerExportedToIntl) {
      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'L3-BGP',
        action: 'DROP_PREFIX_NOT_EXPORTED',
        status: 'drop',
        ttlBefore,
        ttlAfter: ttlBefore,
        header: { srcMac, dstMac, cVlan: null, sVlan: null, mplsLabel: null, srcIp, dstIp, ttl: ttlBefore, packetSize, vrf: 'global' },
        winningRoute: null,
        tableSnapshot: routeEval.allEvaluated,
        reason: `Upstream Internasional (${node.label}) tidak mengenal blok IP publik pelanggan ${dstIp}! Prefix /24 pelanggan belum di-advertise (export policy) dari IGW Telco.`
      });
      return {
        ok: false,
        status: 'DROPPED_NO_RETURN_ROUTE',
        hops,
        traversedLinkIds,
        totalLatencyMs,
        servicePipe: servicePipe || 'Uplink Internasional',
        summary: `Balasan terputus di ${node.label}: prefix publik pelanggan belum di-advertise ke upstream internasional.`
      };
    }

    const outLink = findLink(state, winning.outLinkId);
    if (!outLink || outLink.status !== 'up') {
      hops.push({
        hopIndex: hops.length,
        nodeId: node.id,
        hostname: node.label,
        role: node.role,
        plane: 'L3-IP',
        action: 'DROP_LINK_DOWN',
        status: 'drop',
        ttlBefore,
        ttlAfter: ttlBefore,
        header: { srcMac, dstMac, cVlan: activeCVlan, sVlan: null, mplsLabel: null, srcIp, dstIp, ttl: ttlBefore, packetSize, vrf: effectiveVrf },
        winningRoute: winning,
        tableSnapshot: routeEval.allEvaluated,
        reason: `Outgoing link ${outLink?.label || winning.outLinkId} sedang PUTUS (DOWN).`
      });
      return {
        ok: false,
        status: 'DROPPED_LINK_DOWN',
        hops,
        traversedLinkIds,
        totalLatencyMs,
        servicePipe: servicePipe || state.defaultPipeLabel || 'Dedicated Link',
        summary: `Link keluar ${outLink?.label || ''} PUTUS di ${node.label}.`
      };
    }

    // Decrement TTL for actual routing hop (don't decrement on very first host origination)
    if (hops.length > 0 && node.role !== 'host') {
      ttl -= 1;
    }

    let actionLabel = `ROUTE (${winning.protocol.toUpperCase()})`;
    if (winning.mplsPushLabel) {
      activeMplsLabel = winning.mplsPushLabel;
      actionLabel = `PUSH LABEL ${winning.mplsPushLabel}`;
      servicePipe = 'MPLS L3VPN Private';
    }

    if (winning.pipeLabel) {
      servicePipe = winning.pipeLabel;
    }

    traversedLinkIds.push(outLink.id);
    totalLatencyMs += buildEffectiveLinkLatency(outLink);

    hops.push({
      hopIndex: hops.length,
      nodeId: node.id,
      hostname: node.label,
      role: node.role,
      plane: winning.mplsPushLabel ? 'MPLS-PE' : (winning.protocol.toLowerCase().includes('bgp') ? 'L3-BGP' : 'L3-IP'),
      action: actionLabel,
      status: 'ok',
      ttlBefore,
      ttlAfter: ttl,
      outLinkId: outLink.id,
      header: {
        srcMac: makeMac(node.id, '01'),
        dstMac: makeMac(winning.nextNodeId, 'fe'),
        cVlan: activeCVlan,
        sVlan: null,
        mplsLabel: activeMplsLabel,
        srcIp,
        dstIp,
        ttl,
        packetSize: activeMplsLabel ? packetSize + 4 : packetSize,
        vrf: effectiveVrf
      },
      winningRoute: winning,
      tableSnapshot: routeEval.allEvaluated,
      reason: `${mplsNote}${routeEval.reason}`
    });

    currentId = winning.nextNodeId;
  }

  return {
    ok: false,
    status: 'LOOP_TTL_EXPIRED',
    hops,
    traversedLinkIds,
    totalLatencyMs,
    servicePipe: servicePipe || state.defaultPipeLabel || 'Dedicated Link',
    summary: `Batas maksimum hop tercapai (indikasi routing loop).`
  };
}

export function tracePacketFlow(topologyState, flowRequest) {
  const forward = traceDirection(topologyState, {
    ...flowRequest,
    isReturn: false
  });

  if (!forward.ok) {
    return {
      ok: false,
      status: forward.status,
      hops: forward.hops,
      returnHops: [],
      traversedLinkIds: forward.traversedLinkIds,
      totalLatencyMs: forward.totalLatencyMs,
      servicePipe: forward.servicePipe,
      summary: forward.summary
    };
  }

  // Evaluate symmetric/asymmetric return path
  const ret = traceDirection(topologyState, {
    sourceNodeId: flowRequest.targetNodeId,
    targetNodeId: flowRequest.sourceNodeId,
    srcIp: flowRequest.dstIp,
    dstIp: flowRequest.srcIp,
    vrf: flowRequest.returnVrf ?? flowRequest.vrf ?? null,
    cVlan: flowRequest.cVlan ?? null,
    packetSize: flowRequest.packetSize ?? 1500,
    isReturn: true
  });

  const roundTripMs = forward.totalLatencyMs + ret.totalLatencyMs;

  if (!ret.ok) {
    return {
      ok: false,
      status: ret.status,
      hops: forward.hops,
      returnHops: ret.hops,
      traversedLinkIds: forward.traversedLinkIds,
      failedReturnLinkIds: ret.traversedLinkIds,
      totalLatencyMs: forward.totalLatencyMs,
      roundTripMs: null,
      servicePipe: forward.servicePipe,
      summary: ret.summary
    };
  }

  return {
    ok: true,
    status: 'SUCCESS',
    hops: forward.hops,
    returnHops: ret.hops,
    traversedLinkIds: [...new Set(forward.traversedLinkIds)],
    totalLatencyMs: forward.totalLatencyMs,
    roundTripMs,
    servicePipe: forward.servicePipe,
    summary: `Ping 2 arah SUKSES melalui ${forward.servicePipe} (RTT ~${roundTripMs} ms).`
  };
}
