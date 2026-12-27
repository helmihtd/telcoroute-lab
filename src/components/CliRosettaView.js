import { AD_COMPARISON, CLI_CATEGORIES, CLI_ROSETTA } from '../data/cliRosetta.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderCliRosettaView(container, ctx) {
  const state = ctx.rosettaState || (ctx.rosettaState = { category: 'Semua', query: '' });
  const q = state.query.trim().toLowerCase();

  const filtered = CLI_ROSETTA.filter((row) => {
    const catOk = state.category === 'Semua' || row.category === state.category;
    const textOk = !q || [row.task, row.cisco, row.huawei, row.mikrotik, row.note, row.category]
      .some((v) => String(v).toLowerCase().includes(q));
    return catOk && textOk;
  });

  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2 class="view-title">Kamus Perbandingan CLI: Cisco IOS vs Huawei VRP vs MikroTik RouterOS</h2>
        <p class="view-desc">Padanan perintah lapangan Fixed Telco &amp; CCNA agar Anda mudah berpindah antar vendor router di jaringan ISP, Metro-Ethernet, maupun CPE pelanggan.</p>
      </div>
    </div>

    <section class="panel mb-12">
      <div class="panel-header">
        <span class="panel-title">Perbandingan Default Administrative Distance / Route Preference</span>
        <span class="badge badge-warn">Jebakan Klasik Multi-Vendor!</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tipe Rute</th>
              <th>Cisco IOS (AD)</th>
              <th>Huawei VRP (Pref)</th>
              <th>MikroTik (Dist)</th>
              <th>Catatan Lapangan</th>
            </tr>
          </thead>
          <tbody>
            ${AD_COMPARISON.map((row) => `
              <tr>
                <td><strong>${esc(row.routeType)}</strong></td>
                <td class="mono">${esc(row.cisco)}</td>
                <td class="mono">${esc(row.huawei)}</td>
                <td class="mono">${esc(row.mikrotik)}</td>
                <td class="text-secondary">${esc(row.note)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <div class="filter-row">
          <input id="rosetta-search" class="text-input" type="search" value="${esc(state.query)}" placeholder="Cari perintah (mis. qinq, bgp, vrf, mtu, ospf)..." style="min-width:250px" aria-label="Cari perintah CLI multi-vendor" />
          <div class="topology-pills">
            ${CLI_CATEGORIES.map((cat) => `
              <button class="topo-pill ${state.category === cat ? 'is-active' : ''}" data-cat="${esc(cat)}" type="button">${esc(cat)}</button>
            `).join('')}
          </div>
        </div>
        <span class="badge badge-connected">${filtered.length} entri</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kategori / Tugas</th>
              <th>Cisco IOS (CCNA)</th>
              <th>Huawei VRP (HCIA)</th>
              <th>MikroTik RouterOS</th>
              <th>Catatan Telco</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((r) => `
              <tr>
                <td>
                  <span class="badge badge-static" style="margin-bottom:4px">${esc(r.category)}</span>
                  <div><strong>${esc(r.task)}</strong></div>
                </td>
                <td><pre class="code-block" style="margin:0;padding:6px 8px;font-size:11.5px">${esc(r.cisco)}</pre></td>
                <td><pre class="code-block" style="margin:0;padding:6px 8px;font-size:11.5px">${esc(r.huawei)}</pre></td>
                <td><pre class="code-block" style="margin:0;padding:6px 8px;font-size:11.5px">${esc(r.mikrotik)}</pre></td>
                <td class="text-secondary" style="font-size:12px">${esc(r.note)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;

  const search = container.querySelector('#rosetta-search');
  search?.addEventListener('input', (e) => {
    state.query = e.target.value;
    const pos = e.target.selectionStart;
    renderCliRosettaView(container, ctx);
    const nextSearch = container.querySelector('#rosetta-search');
    if (nextSearch) {
      nextSearch.focus();
      nextSearch.setSelectionRange(pos, pos);
    }
  });

  container.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderCliRosettaView(container, ctx);
    });
  });
}
