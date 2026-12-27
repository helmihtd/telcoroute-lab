function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderPacketXRay(container, { trace, currentHopIndex, onSelectHop }) {
  const hops = trace?.hops || [];
  if (hops.length === 0) {
    container.innerHTML = `<div class="panel-body text-secondary">Belum ada jejak paket. Klik <strong>Play Trace</strong> untuk memulai simulasi.</div>`;
    return;
  }

  const clampedIdx = Math.max(0, Math.min(currentHopIndex, hops.length - 1));
  const hop = hops[clampedIdx];
  const h = hop.header || {};
  const isMpls = h.mplsLabel !== null && h.mplsLabel !== undefined;
  const isQinQ = h.sVlan !== null && h.sVlan !== undefined;

  const badgeClass = hop.status === 'drop'
    ? 'badge-down'
    : (hop.plane === 'L2-QinQ' ? 'badge-qinq' : (hop.plane.startsWith('MPLS') ? 'badge-mpls' : 'badge-up'));

  const tableRows = Array.isArray(hop.tableSnapshot) ? hop.tableSnapshot : [];
  const isMplsTable = hop.role === 'mpls-core';

  container.innerHTML = `
    <div class="panel-header">
      <span class="panel-title">Packet X-Ray &amp; Keputusan Router</span>
      <span class="badge ${badgeClass}">${esc(hop.plane)} &middot; ${esc(hop.action)}</span>
    </div>
    <div class="panel-body">
      <div class="hop-strip" role="tablist" aria-label="Pilih hop paket">
        ${hops.map((item, idx) => `
          <button
            class="hop-pill ${idx === clampedIdx ? 'is-active' : ''} ${item.status === 'drop' ? 'is-drop' : ''}"
            data-hop-idx="${idx}"
            type="button"
          >${idx + 1}. ${esc(item.hostname)}</button>
        `).join('')}
      </div>

      <div class="packet-stack">
        <div class="header-layer ${isQinQ ? 'layer-qinq' : ''}">
          <div class="header-layer-title">L2 Ethernet ${isQinQ ? '+ QinQ' : ''}</div>
          <div>Src: ${esc(h.srcMac || '—')}</div>
          <div>Dst: ${esc(h.dstMac || '—')}</div>
          ${h.cVlan ? `<div>C-VLAN: <strong>${esc(h.cVlan)}</strong></div>` : ''}
          ${isQinQ ? `<div>S-VLAN: <strong>${esc(h.sVlan)}</strong> (802.1ad)</div>` : ''}
        </div>

        ${isMpls ? `
          <div class="header-layer layer-mpls">
            <div class="header-layer-title">MPLS Shim Header</div>
            <div>Label: <strong>${esc(h.mplsLabel)}</strong></div>
            <div>Plane: LFIB Core</div>
            <div>+4 byte tag</div>
          </div>
        ` : ''}

        <div class="header-layer">
          <div class="header-layer-title">L3 IPv4 Header</div>
          <div>Src: ${esc(h.srcIp)}</div>
          <div>Dst: ${esc(h.dstIp)}</div>
          <div>TTL: <strong>${esc(hop.ttlBefore)} &rarr; ${esc(hop.ttlAfter)}</strong> ${hop.ttlBefore === hop.ttlAfter && hop.plane === 'L2-QinQ' ? '(L2!)' : ''}</div>
        </div>

        <div class="header-layer">
          <div class="header-layer-title">Payload &amp; VRF</div>
          <div>Size: <strong>${esc(h.packetSize || 1500)} B</strong></div>
          <div>VRF: ${esc(h.vrf || 'global')}</div>
          <div>Status: ${hop.status === 'drop' ? '<span style="color:var(--status-down)">DROP</span>' : '<span style="color:var(--status-up)">PASS</span>'}</div>
        </div>
      </div>

      <div class="callout ${hop.status === 'drop' ? 'callout-warn' : ''}" style="margin:8px 0 12px">
        <div class="callout-label">Keputusan di ${esc(hop.hostname)}</div>
        <p style="font-size:12.5px">${esc(hop.reason)}</p>
      </div>

      ${!trace.ok && trace.returnHops?.length > 0 && clampedIdx === hops.length - 1 ? `
        <div class="callout callout-warn" style="margin:8px 0 12px">
          <div class="callout-label">Kegagalan Jalur Balasan (Return Path)</div>
          <p style="font-size:12.5px">${esc(trace.summary)}</p>
        </div>
      ` : ''}

      <div style="font-size:12px;font-weight:600;margin-bottom:6px;color:var(--text-secondary)">
        ${isMplsTable ? 'Tabel MPLS LFIB (Label Forwarding)' : (hop.plane === 'L2-QinQ' ? 'Switch L2 Tidak Menyimpan Tabel IPv4' : `Tabel Routing (RIB) — ${esc(hop.hostname)}`)}
      </div>

      ${isMplsTable ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>In Label</th><th>Out Label</th><th>Next Hop</th><th>Keterangan</th></tr></thead>
            <tbody>
              ${tableRows.map((r) => `
                <tr class="${hop.winningRoute && r.inLabel === hop.winningRoute.inLabel ? 'is-winning-route' : ''}">
                  <td class="mono">${esc(r.inLabel)}</td>
                  <td class="mono">${esc(r.outLabel)}</td>
                  <td class="mono">${esc(r.nextNodeId)}</td>
                  <td>${esc(r.note || '')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : hop.plane === 'L2-QinQ' ? `
        <p class="text-muted" style="font-size:12px">Perangkat Metro-Ethernet hanya meneruskan frame berdasarkan MAC + S-VLAN QinQ (802.1ad) sehingga tidak membaca IP pelanggan.</p>
      ` : tableRows.length > 0 ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Prefix</th><th>Proto</th><th>AD/M</th><th>Next-Hop</th><th>Info</th></tr></thead>
            <tbody>
              ${tableRows.map((item) => {
                const route = item.route || item;
                const isWinner = hop.winningRoute && route === hop.winningRoute;
                const inactive = route.active === false || item.statusNote === 'Interface / Link DOWN';
                const protoStr = String(route.protocol || '').toLowerCase();
                const badgeCls = protoStr.includes('bgp') ? 'badge-bgp' : (protoStr === 'ospf' ? 'badge-ospf' : (protoStr === 'connected' ? 'badge-connected' : 'badge-static'));
                const extra = route.localPref ? `LP:${route.localPref}` : (route.vrf ? route.vrf : (route.asPath ? `AS:${route.asPath.length}` : (route.mplsPushLabel ? `L:${route.mplsPushLabel}` : (route.note || ''))));
                return `
                  <tr class="${isWinner ? 'is-winning-route' : ''} ${inactive ? 'is-inactive-route' : ''}">
                    <td class="mono">${esc(route.prefix)}</td>
                    <td><span class="badge ${badgeCls}">${esc(route.protocol)}</span></td>
                    <td class="mono">${esc(route.ad ?? item.ad ?? '-')}/${esc(route.metric ?? 0)}</td>
                    <td class="mono">${esc(route.nextNodeId)}</td>
                    <td style="font-size:11.5px">${esc(extra)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `<p class="text-muted" style="font-size:12px">Tidak ada entri routing pada node ini.</p>`}
    </div>
  `;

  container.querySelectorAll('.hop-pill').forEach((btn) => {
    btn.addEventListener('click', () => onSelectHop(Number(btn.dataset.hopIdx)));
  });
}
