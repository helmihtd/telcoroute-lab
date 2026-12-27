import { selectBestRoute, tracePacketFlow } from '../engine/routingEngine.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function vendorHintFor(cmd) {
  const c = cmd.toLowerCase();
  if (c.includes('ip route') && !c.startsWith('show')) {
    return 'Huawei: ip route-static <pfx> <mask> <nh> | MikroTik: /ip route add dst-address=<pfx> gateway=<nh>';
  }
  if (c.includes('route') || c.includes('routing-table')) {
    return 'Cisco: show ip route | Huawei: display ip routing-table | MikroTik: /ip route print';
  }
  if (c.includes('bgp')) {
    return 'Cisco: show ip bgp | Huawei: display bgp routing-table | MikroTik: /routing bgp session print';
  }
  if (c.includes('ospf')) {
    return 'Cisco: show ip ospf neighbor | Huawei: display ospf peer brief | MikroTik: /routing ospf neighbor print';
  }
  if (c.includes('vrf') || c.includes('mpls')) {
    return 'Cisco: show vrf / show mpls forwarding-table | Huawei: display ip vpn-instance / display mpls lsp';
  }
  if (c.includes('qinq') || c.includes('svlan') || c.includes('vlan')) {
    return 'Cisco: switchport access vlan <id> | Huawei: port default vlan <id> | MikroTik: use-service-tag=yes';
  }
  if (c.includes('interface')) {
    return 'Cisco: show ip interface brief | Huawei: display ip interface brief | MikroTik: /ip address print';
  }
  return 'Ketik "help" untuk daftar perintah verifikasi & perbaikan lab (mendukung alias Huawei & MikroTik).';
}

export function executeCliCommand(rawCmd, { topoState, deviceId, activeFlow }) {
  const cmd = rawCmd.trim();
  const low = cmd.toLowerCase();
  const node = topoState.nodes.find((n) => n.id === deviceId) || topoState.nodes[0];
  const vendorHint = vendorHintFor(cmd);

  if (!cmd) return { lines: [], vendorHint, mutated: false };
  if (low === 'help' || low === '?') {
    return {
      lines: [
        { type: 'muted', text: '--- Verifikasi (Cisco / Huawei / MikroTik) ---' },
        { type: 'ok', text: 'show ip route [vrf <nama>]     | display ip routing-table | /ip route print' },
        { type: 'ok', text: 'show ip interface brief        | show qinq / show vlan' },
        { type: 'ok', text: 'show ip ospf neighbor          | show ip bgp' },
        { type: 'ok', text: 'show vrf                       | show mpls forwarding-table' },
        { type: 'ok', text: 'ping <ip>                      | traceroute <ip>' },
        { type: 'muted', text: '--- Konfigurasi Perbaikan Work Order & Lab ---' },
        { type: 'warn', text: 'ip route <prefix/len> <ip-nexthop> [ad]' },
        { type: 'warn', text: 'svlan <id>                     (di Metro-SW L2VPN)' },
        { type: 'warn', text: 'mtu <size>                     (mis. mtu 9216 pada link QinQ)' },
        { type: 'warn', text: 'route-target both <rt>         (mis. route-target both 65000:101)' },
        { type: 'warn', text: 'ip ospf cost <nilai>           (ubah cost jalur utara di PE-ACCESS)' },
        { type: 'warn', text: 'bgp local-pref <backup|primary> <nilai>' },
        { type: 'warn', text: 'bgp advertise-cdn              (aktifkan kembali prefix /24 CDN lokal)' },
        { type: 'warn', text: 'bgp export-customer            (advertise /24 pelanggan ke IGW intl)' },
        { type: 'warn', text: 'no shutdown <link-id> / shutdown <link-id>' }
      ],
      vendorHint,
      mutated: false
    };
  }

  // Show IP route (Cisco / Huawei / MikroTik aliases)
  if (low.startsWith('show ip route') || low.startsWith('display ip routing-table') || low.startsWith('/ip route print')) {
    const vrfMatch = cmd.match(/vrf\s+(\S+)/i);
    const filterVrf = vrfMatch ? vrfMatch[1] : null;
    const routes = (node.routes || []).filter((r) => !filterVrf || (r.vrf || 'global').toLowerCase() === filterVrf.toLowerCase());
    if (routes.length === 0) {
      return { lines: [{ type: 'warn', text: `% Tabel routing ${filterVrf || 'global'} pada ${node.label} kosong.` }], vendorHint, mutated: false };
    }
    const header = `Routing Table on ${node.label}${filterVrf ? ` (VRF: ${filterVrf})` : ''}:\nPrefix               Proto     AD/Metric  Next-Hop        Status/Info`;
    const body = routes.map((r) => {
      const up = r.active !== false && (!r.outLinkId || topoState.links.find((l) => l.id === r.outLinkId)?.status === 'up');
      const status = up ? (r.note || r.pipeLabel || 'ACTIVE') : 'DOWN/WITHDRAWN';
      return `${r.prefix.padEnd(20)} ${String(r.protocol).toUpperCase().padEnd(9)} ${`${r.ad ?? '-'}/${r.metric ?? 0}`.padEnd(10)} ${String(r.nextNodeId).padEnd(15)} ${status}`;
    }).join('\n');
    return { lines: [{ type: 'ok', text: `${header}\n${body}` }], vendorHint, mutated: false };
  }

  if (low.startsWith('show ip interface brief') || low.startsWith('display ip interface brief') || low.startsWith('/ip address print')) {
    const relLinks = topoState.links.filter((l) => l.from === node.id || l.to === node.id);
    const body = relLinks.map((l) => {
      const peer = l.from === node.id ? l.to : l.from;
      const st = l.status === 'up' ? 'up/up' : 'down/down';
      return `${l.id.padEnd(12)} ${peer.padEnd(14)} ${String(l.bw || '-').padEnd(8)} MTU:${String(l.mtu || 1500).padEnd(5)} ${st.padEnd(10)} ${l.label}`;
    }).join('\n');
    return { lines: [{ type: 'ok', text: `Interface    Peer           BW       MTU       Status     Description\n${body}` }], vendorHint, mutated: false };
  }

  if (low.startsWith('show qinq') || low.startsWith('show vlan')) {
    if (node.role !== 'l2-switch') {
      return { lines: [{ type: 'muted', text: `${node.label} bukan switch Metro-E L2VPN.` }], vendorHint, mutated: false };
    }
    const f = node.l2Forward?.forward || {};
    const r = node.l2Forward?.return || {};
    return {
      lines: [{ type: 'ok', text: `L2VPN QinQ Config on ${node.label}:\n  Forward op: ${f.op || '-'} | expect S-VLAN: ${f.expectSVlan ?? '-'} | push S-VLAN: ${f.sVlan ?? '-'}\n  Return  op: ${r.op || '-'} | expect S-VLAN: ${r.expectSVlan ?? '-'} | push S-VLAN: ${r.sVlan ?? '-'}` }],
      vendorHint,
      mutated: false
    };
  }

  if (low.startsWith('show ip ospf neighbor') || low.startsWith('display ospf peer')) {
    const peers = topoState.links
      .filter((l) => (l.from === node.id || l.to === node.id))
      .map((l) => `${(l.from === node.id ? l.to : l.from).padEnd(14)} ${l.status === 'up' ? 'FULL/P2P' : 'DOWN    '}  ${l.label}`);
    return { lines: [{ type: 'ok', text: `OSPF Neighbors on ${node.label}:\n${peers.join('\n')}` }], vendorHint, mutated: false };
  }

  if (low.startsWith('show ip bgp') || low.startsWith('display bgp')) {
    const bgpRoutes = (node.routes || []).filter((r) => String(r.protocol).toLowerCase().includes('bgp'));
    if (bgpRoutes.length === 0) {
      return { lines: [{ type: 'warn', text: `% Tidak ada sesi/prefix BGP aktif di ${node.label}.` }], vendorHint, mutated: false };
    }
    const rows = bgpRoutes.map((r) => {
      const stateStr = r.active === false ? 'WITHDRAWN' : 'BEST';
      const lp = r.localPref ?? 100;
      const asp = Array.isArray(r.asPath) ? r.asPath.join(' ') : '-';
      return `${stateStr.padEnd(10)} ${r.prefix.padEnd(18)} LP:${String(lp).padEnd(4)} AS-Path:${asp.padEnd(14)} -> ${r.nextNodeId}`;
    }).join('\n');
    return { lines: [{ type: 'ok', text: `BGP Table on ${node.label}:\n${rows}` }], vendorHint, mutated: false };
  }

  if (low.startsWith('show vrf') || low.startsWith('display ip vpn-instance')) {
    if (!node.vrfConfig) {
      return { lines: [{ type: 'muted', text: `${node.label} tidak mengonfigurasi VRF.` }], vendorHint, mutated: false };
    }
    const rows = Object.entries(node.vrfConfig)
      .map(([name, cfg]) => `  ${name.padEnd(14)} RD: ${cfg.rd} | Import RT: ${cfg.importRt} | Export RT: ${cfg.exportRt}`)
      .join('\n');
    return { lines: [{ type: 'ok', text: `VRF Table on ${node.label}:\n${rows}` }], vendorHint, mutated: false };
  }

  if (low.startsWith('show mpls forwarding-table') || low.startsWith('display mpls lsp')) {
    if (!node.mplsTable) {
      return { lines: [{ type: 'muted', text: `${node.label} bukan P-Core LFIB. Coba di node P-CORE-MPLS.` }], vendorHint, mutated: false };
    }
    const rows = node.mplsTable.map((e) => `  In: ${e.inLabel}  ->  Out: ${e.outLabel}  via ${e.nextNodeId}  (${e.note})`).join('\n');
    return { lines: [{ type: 'ok', text: `MPLS LFIB on ${node.label}:\n${rows}` }], vendorHint, mutated: false };
  }

  if (low.startsWith('ping') || low.startsWith('traceroute') || low.startsWith('tracert')) {
    const flow = activeFlow || topoState.flows[0];
    const trace = tracePacketFlow(topoState, flow);
    const hopTxt = trace.hops.map((h, i) => `  ${i + 1}. ${h.hostname.padEnd(15)} [${h.action}] TTL:${h.ttlAfter} ${h.status === 'drop' ? 'DROP!' : ''}`).join('\n');
    return {
      lines: [
        { type: trace.ok ? 'ok' : 'err', text: `${low.startsWith('ping') ? 'PING' : 'TRACEROUTE'} ${flow.srcIp} -> ${flow.dstIp} (${trace.servicePipe || 'L3'}):` },
        { type: trace.ok ? 'ok' : 'warn', text: hopTxt },
        { type: trace.ok ? 'ok' : 'err', text: trace.summary }
      ],
      vendorHint,
      mutated: false,
      triggerReplay: true
    };
  }

  // Configuration commands
  // 1. ip route <prefix> <nexthop> [ad]
  if (low.startsWith('ip route ')) {
    const parts = cmd.split(/\s+/);
    const prefix = parts[2];
    const nextHopArg = parts[3];
    const ad = parts[4] ? Number(parts[4]) : 1;
    if (!prefix || !nextHopArg || !prefix.includes('/')) {
      return { lines: [{ type: 'err', text: '% Format: ip route <prefix/len> <ip-nexthop> [ad]' }], vendorHint, mutated: false };
    }
    let nextNodeId = nextHopArg;
    let outLinkId = topoState.links.find((l) => l.from === node.id || l.to === node.id)?.id;
    if (nextHopArg === '203.130.10.2' || nextHopArg === 'cpe-1') {
      nextNodeId = 'cpe-1';
      outLinkId = 'l-wan-main';
    } else if (nextHopArg === '203.130.10.1' || nextHopArg === 'pe-1') {
      nextNodeId = 'pe-1';
      outLinkId = 'l-wan-main';
    }
    node.routes = node.routes || [];
    node.routes = node.routes.filter((r) => !(r.prefix === prefix && r.nextNodeId === nextNodeId));
    node.routes.unshift({
      prefix,
      protocol: 'static',
      ad,
      metric: 0,
      nextNodeId,
      outLinkId,
      note: 'Ditambahkan via Mini-CLI'
    });
    return { lines: [{ type: 'ok', text: `OK: Static route ${prefix} via ${nextHopArg} (AD ${ad}) dipasang di ${node.label}.` }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 2. svlan <id>
  if (low.startsWith('svlan ')) {
    const id = Number(cmd.split(/\s+/)[1]);
    if (!Number.isInteger(id) || id < 1 || id > 4094) {
      return { lines: [{ type: 'err', text: '% S-VLAN harus antara 1 - 4094.' }], vendorHint, mutated: false };
    }
    if (node.role !== 'l2-switch') {
      return { lines: [{ type: 'err', text: `% ${node.label} bukan switch Metro-E L2VPN.` }], vendorHint, mutated: false };
    }
    if (node.l2Forward?.forward?.expectSVlan !== undefined) node.l2Forward.forward.expectSVlan = id;
    if (node.l2Forward?.forward?.sVlan !== undefined) node.l2Forward.forward.sVlan = id;
    if (node.l2Forward?.return?.sVlan !== undefined) node.l2Forward.return.sVlan = id;
    if (node.l2Forward?.return?.expectSVlan !== undefined) node.l2Forward.return.expectSVlan = id;
    node.subtitle = `POP S-VLAN ${id}`;
    return { lines: [{ type: 'ok', text: `OK: S-VLAN pada ${node.label} diubah ke ${id}.` }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 3. mtu <size>
  if (low.startsWith('mtu ')) {
    const size = Number(cmd.split(/\s+/)[1]);
    if (!Number.isInteger(size) || size < 1280 || size > 9216) {
      return { lines: [{ type: 'err', text: '% MTU harus 1280 - 9216 byte.' }], vendorHint, mutated: false };
    }
    topoState.links.filter((l) => l.from === node.id || l.to === node.id).forEach((l) => {
      l.mtu = size;
      if (l.label.includes('MTU')) l.label = `QinQ 2500 (MTU ${size})`;
    });
    return { lines: [{ type: 'ok', text: `OK: MTU seluruh trunk terhubung ${node.label} diset ke ${size} byte.` }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 4. route-target both <rt>
  if (low.startsWith('route-target both ')) {
    const rt = cmd.split(/\s+/)[2];
    if (!node.vrfConfig?.['VRF-BANK-A']) {
      return { lines: [{ type: 'err', text: `% VRF-BANK-A tidak ditemukan di ${node.label}. Pilih PE-SURABAYA.` }], vendorHint, mutated: false };
    }
    node.vrfConfig['VRF-BANK-A'].importRt = rt;
    node.vrfConfig['VRF-BANK-A'].exportRt = rt;
    return { lines: [{ type: 'ok', text: `OK: Route-Target import/export VRF-BANK-A di ${node.label} diset ke ${rt}.` }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 5. bgp advertise-cdn
  if (low === 'bgp advertise-cdn') {
    const core = topoState.nodes.find((n) => n.id === 'edge-core');
    const cdnRoute = core?.routes.find((r) => r.prefix === '103.200.1.0/24');
    if (!cdnRoute) {
      return { lines: [{ type: 'err', text: '% Perintah ini berlaku di Topologi 6 (On-Net CDN / IXP / IGW).' }], vendorHint, mutated: false };
    }
    cdnRoute.active = true;
    const f = topoState.flows.find((x) => x.id === 'f-cdn');
    if (f) {
      f.targetNodeId = 'cdn-node';
      f.label = 'Service ke On-Net CDN Kita (103.200.1.10)';
    }
    return { lines: [{ type: 'ok', text: 'OK: Sesi BGP On-Net CDN aktif kembali! Prefix 103.200.1.0/24 dipasang ke RIB CORE-BACKBONE.' }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 6. bgp export-customer
  if (low === 'bgp export-customer') {
    topoState.flags = topoState.flags || {};
    topoState.flags.customerExportedToIntl = true;
    return { lines: [{ type: 'ok', text: 'OK: Blok publik /24 pelanggan kini di-advertise keluar melalui policy BGP IGW ke Upstream Internasional.' }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 7. ip ospf cost <val>
  if (low.startsWith('ip ospf cost ')) {
    const cost = Number(cmd.split(/\s+/)[3]);
    const r = (node.routes || []).find((x) => x.outLinkId === 'r-an');
    if (!r || !Number.isFinite(cost)) {
      return { lines: [{ type: 'err', text: '% Gunakan di PE-ACCESS (Topologi 4 Ring OSPF): ip ospf cost <nilai>' }], vendorHint, mutated: false };
    }
    r.metric = cost;
    return { lines: [{ type: 'ok', text: `OK: OSPF Cost jalur Utara di ${node.label} diubah ke ${cost}. SPF dihitung ulang.` }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 8. bgp local-pref <primary|backup> <val>
  if (low.startsWith('bgp local-pref ')) {
    const parts = cmd.split(/\s+/);
    const side = parts[2];
    const val = Number(parts[3]);
    const cpe = topoState.nodes.find((n) => n.id === 'ent-cpe');
    if (!cpe || !Number.isFinite(val)) {
      return { lines: [{ type: 'err', text: '% Format (di Topologi 5): bgp local-pref <primary|backup> <nilai>' }], vendorHint, mutated: false };
    }
    const route = cpe.routes.find((r) => r.outLinkId === (side === 'backup' ? 'd-2' : 'd-1'));
    if (route) route.localPref = val;
    return { lines: [{ type: 'ok', text: `OK: Local-Preference ${side} diubah menjadi ${val}.` }], vendorHint, mutated: true, triggerReplay: true };
  }

  // 9. shutdown / no shutdown <linkId>
  if (low.startsWith('shutdown ') || low.startsWith('no shutdown ')) {
    const isNo = low.startsWith('no ');
    const linkId = cmd.split(/\s+/).pop();
    const link = topoState.links.find((l) => l.id === linkId);
    if (!link) {
      return { lines: [{ type: 'err', text: `% Link '${linkId}' tidak ditemukan.` }], vendorHint, mutated: false };
    }
    link.status = isNo ? 'up' : 'down';
    return { lines: [{ type: isNo ? 'ok' : 'warn', text: `OK: Link ${link.id} (${link.label}) diubah ke ${link.status.toUpperCase()}.` }], vendorHint, mutated: true, triggerReplay: true };
  }

  // Fallback helper for direct IP test lookup
  if (low.startsWith('lookup ')) {
    const ip = cmd.split(/\s+/)[1];
    const ev = selectBestRoute(node.routes || [], ip, { links: topoState.links });
    return { lines: [{ type: ev.winningRoute ? 'ok' : 'err', text: ev.reason }], vendorHint, mutated: false };
  }

  return {
    lines: [{ type: 'err', text: `% Perintah '${cmd}' tidak dikenali. Ketik "help" untuk daftar perintah.` }],
    vendorHint,
    mutated: false
  };
}

export function renderMiniCli(container, { topoState, selectedDeviceId, history, lastVendorHint, workOrder, onSelectDevice, onRunCommand }) {
  const activeNode = topoState.nodes.find((n) => n.id === selectedDeviceId) || topoState.nodes[0];
  const quickChips = ['show ip route', 'show ip interface brief', 'show ip bgp', 'show vrf', 'show qinq', 'ping'];

  container.innerHTML = `
    <div class="cli-panel">
      <div class="cli-topbar">
        <div class="filter-row">
          <strong style="color:hsl(210,26%,94%)">Guided Mini-CLI</strong>
          <select id="cli-device-select" class="select-input" style="padding:4px 8px;font-size:12px" aria-label="Pilih router atau switch untuk Mini-CLI">
            ${topoState.nodes.map((n) => `<option value="${esc(n.id)}" ${n.id === activeNode.id ? 'selected' : ''}>${esc(n.label)}</option>`).join('')}
          </select>
        </div>
        <span style="color:hsl(215,14%,62%);font-size:11.5px">Acuan Cisco IOS (alias Huawei/MikroTik aktif)</span>
      </div>

      <div class="cli-quick-chips">
        ${quickChips.map((cmd) => `<button class="cli-chip" data-cmd="${esc(cmd)}" type="button">${esc(cmd)}</button>`).join('')}
        ${workOrder ? workOrder.hintCommands.map((h) => `
          <button class="cli-chip is-wo" data-cmd="${esc(h.cmd)}" data-device="${esc(h.deviceId)}" type="button" title="${esc(h.desc)}">
            &#9656; ${esc(h.cmd)}
          </button>
        `).join('') : ''}
      </div>

      <div id="cli-output" class="cli-output" role="log" aria-live="polite">
        ${history.length === 0 ? `<div class="cli-line-muted">Terhubung ke ${esc(activeNode.label)}. Klik tombol perintah cepat di atas atau ketik "help".</div>` : history.map((entry) => `<div class="cli-line-${entry.type}">${esc(entry.text)}</div>`).join('')}
      </div>

      <form id="cli-form" class="cli-input-row" autocomplete="off">
        <span class="cli-prompt">${esc(activeNode.label)}#</span>
        <input id="cli-input" class="cli-input" type="text" placeholder="Ketik perintah (mis. show ip route, bgp advertise-cdn, help)..." aria-label="Input perintah Mini-CLI" />
        <button class="btn btn-primary btn-sm" type="submit">Kirim</button>
      </form>

      <div class="cli-vendor-bar">${esc(lastVendorHint)}</div>
    </div>
  `;

  const out = container.querySelector('#cli-output');
  if (out) out.scrollTop = out.scrollHeight;

  container.querySelector('#cli-device-select')?.addEventListener('change', (e) => {
    onSelectDevice(e.target.value);
  });

  container.querySelectorAll('.cli-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (chip.dataset.device) onSelectDevice(chip.dataset.device);
      onRunCommand(chip.dataset.cmd, chip.dataset.device || activeNode.id);
    });
  });

  container.querySelector('#cli-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = container.querySelector('#cli-input');
    const val = input.value.trim();
    if (!val) return;
    input.value = '';
    onRunCommand(val, activeNode.id);
  });
}
