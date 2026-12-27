import { generateSubnetDrill, parseCidr } from '../engine/subnetEngine.js';
import { saveProgress } from '../state/progressStore.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const PRESETS = [
  { label: 'WAN P2P Modern (/31)', ip: '172.16.10.0', prefix: 31 },
  { label: 'Leased Line Klasik (/30)', ip: '203.130.10.0', prefix: 30 },
  { label: 'Blok Corporate (/29)', ip: '103.50.20.0', prefix: 29 },
  { label: 'Blok Corporate (/28)', ip: '103.50.20.16', prefix: 28 },
  { label: 'Min. Prefix BGP Intl (/24)', ip: '103.90.50.0', prefix: 24 }
];

export function renderSubnetWorkbench(container, ctx) {
  const s = ctx.subnetState || (ctx.subnetState = {
    ip: '203.130.10.0',
    prefix: 30,
    error: '',
    drill: generateSubnetDrill(),
    selectedDrillOpt: null
  });

  let info = null;
  try {
    info = parseCidr(s.ip, s.prefix);
    s.error = '';
  } catch (err) {
    s.error = err.message;
  }

  const drill = s.drill;
  const drillAnswered = s.selectedDrillOpt !== null;

  container.innerHTML = `
    <div class="view-header">
      <div>
        <h2 class="view-title">Workbench Subnetting WAN Telco &amp; Drill Kecepatan CCNA</h2>
        <p class="view-desc">Visualisasi bit biner-ke-desimal untuk alokasi link P2P (/31, /30), blok publik pelanggan Corporate (/29, /28), hingga minimum blok BGP global (/24).</p>
      </div>
    </div>

    <div class="subnet-layout">
      <section class="panel">
        <div class="panel-header">
          <span class="panel-title">Kalkulator Alokasi IP &amp; Wildcard Mask OSPF</span>
          <div class="filter-row">
            ${PRESETS.map((p) => `<button class="btn btn-secondary btn-sm preset-btn" data-ip="${p.ip}" data-prefix="${p.prefix}" type="button">${esc(p.label)}</button>`).join('')}
          </div>
        </div>
        <div class="panel-body">
          <div class="filter-row">
            <label class="field-label" for="subnet-ip-input">
              IPv4 Address:
              <input id="subnet-ip-input" class="text-input mono" type="text" value="${esc(s.ip)}" placeholder="203.130.10.0" />
            </label>
            <label class="field-label" for="subnet-prefix-select">
              Prefix (CIDR):
              <select id="subnet-prefix-select" class="select-input mono">
                ${Array.from({ length: 17 }, (_, i) => 16 + i).map((p) => `<option value="${p}" ${Number(s.prefix) === p ? 'selected' : ''}>/${p}</option>`).join('')}
              </select>
            </label>
            <button id="btn-calc-subnet" class="btn btn-primary btn-sm" type="button">Hitung</button>
          </div>

          ${s.error ? `<div class="callout callout-warn mt-12"><p>Format IP tidak valid: ${esc(s.error)}</p></div>` : ''}

          ${info ? `
            <div class="stat-grid">
              <div class="stat-card"><div class="stat-label">Network ID</div><div class="stat-value">${esc(info.cidr)}</div></div>
              <div class="stat-card"><div class="stat-label">Subnet Mask</div><div class="stat-value">${esc(info.netmask)}</div></div>
              <div class="stat-card"><div class="stat-label">OSPF Wildcard Mask</div><div class="stat-value">${esc(info.wildcard)}</div></div>
              <div class="stat-card"><div class="stat-label">Broadcast</div><div class="stat-value">${esc(info.broadcast)}</div></div>
              <div class="stat-card"><div class="stat-label">Usable Hosts</div><div class="stat-value">${esc(info.usableHosts)} IP</div></div>
              <div class="stat-card"><div class="stat-label">Rentang Usable</div><div class="stat-value" style="font-size:13px">${esc(info.firstUsable)} &ndash; ${esc(info.lastUsable)}</div></div>
              <div class="stat-card"><div class="stat-label">Saran IP Sisi PE Telco</div><div class="stat-value" style="color:var(--accent-primary)">${esc(info.peIp)}</div></div>
              <div class="stat-card"><div class="stat-label">Saran IP Sisi CPE</div><div class="stat-value" style="color:var(--status-up)">${esc(info.cpeIp)}</div></div>
            </div>

            <div class="callout mt-16">
              <div class="callout-label">Kegunaan di Jaringan Fixed Telco</div>
              <p>${esc(info.useCase)}</p>
            </div>

            <div class="mt-16">
              <div style="font-size:12px;font-weight:600;color:var(--text-secondary)">
                Visualisasi Bit Biner (<span style="color:var(--accent-primary)">Biru = Network Bit (${info.prefixLen})</span> &middot; <span style="color:var(--status-warn)">Kuning = Host Bit (${32 - info.prefixLen})</span>)
              </div>
              <div class="binary-grid">
                ${info.binaryOctets.map((oct) => `
                  <div class="octet-group">
                    <div class="octet-bits">
                      ${oct.bits.map((b) => `<span class="${b.isNetwork ? 'bit-net' : 'bit-host'}">${b.bit}</span>`).join('')}
                    </div>
                    <div class="mono text-muted" style="font-size:11px;text-align:center">${esc(oct.decimal)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <span class="panel-title">Drill Cepat Subnetting CCNA</span>
          <span class="badge badge-up">Total benar: ${ctx.progress.drillsSolved || 0}</span>
        </div>
        <div class="panel-body">
          <span class="badge badge-static">${esc(drill.tag)}</span>
          <p class="mt-12"><strong>${esc(drill.prompt)}</strong></p>

          <div class="quiz-options">
            ${drill.options.map((opt) => {
              let cls = '';
              if (drillAnswered) {
                if (opt === drill.correct) cls = 'is-correct';
                else if (opt === s.selectedDrillOpt) cls = 'is-wrong';
              }
              return `<button class="quiz-option-btn drill-opt-btn ${cls}" data-opt="${esc(opt)}" type="button" ${drillAnswered ? 'disabled' : ''}>${esc(opt)}</button>`;
            }).join('')}
          </div>

          ${drillAnswered ? `
            <div class="quiz-explanation">
              <strong>${s.selectedDrillOpt === drill.correct ? 'Tepat sekali!' : 'Belum tepat.'}</strong>
              ${esc(drill.explanation)}
            </div>
          ` : ''}

          <div class="mt-12">
            <button id="btn-next-drill" class="btn btn-primary btn-sm" type="button">Soal Acak Berikutnya &rarr;</button>
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      s.ip = btn.dataset.ip;
      s.prefix = Number(btn.dataset.prefix);
      renderSubnetWorkbench(container, ctx);
    });
  });

  container.querySelector('#btn-calc-subnet')?.addEventListener('click', () => {
    s.ip = container.querySelector('#subnet-ip-input').value.trim();
    s.prefix = Number(container.querySelector('#subnet-prefix-select').value);
    renderSubnetWorkbench(container, ctx);
  });

  container.querySelector('#subnet-prefix-select')?.addEventListener('change', (e) => {
    s.ip = container.querySelector('#subnet-ip-input').value.trim();
    s.prefix = Number(e.target.value);
    renderSubnetWorkbench(container, ctx);
  });

  container.querySelectorAll('.drill-opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      s.selectedDrillOpt = btn.dataset.opt;
      if (s.selectedDrillOpt === drill.correct) {
        ctx.progress.drillsSolved = (ctx.progress.drillsSolved || 0) + 1;
        saveProgress(ctx.progress);
      }
      renderSubnetWorkbench(container, ctx);
    });
  });

  container.querySelector('#btn-next-drill')?.addEventListener('click', () => {
    s.drill = generateSubnetDrill();
    s.selectedDrillOpt = null;
    renderSubnetWorkbench(container, ctx);
  });
}
