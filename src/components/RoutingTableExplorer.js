import { ipInPrefix, ipToInt, parsePrefix } from '../engine/subnetEngine.js';

/**
 * Interactive beginner-friendly Routing Table Explorer for Modul 2:
 * Part A: Clickable anatomy of a single Cisco "show ip route" entry.
 * Part B: Live Destination IP lookup simulator showing LPM, AD, and Metric tie-breaking.
 */

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const ANATOMY_TOKENS = [
  {
    id: 'code',
    text: 'O',
    role: 'Kode Sumber Rute',
    title: 'Kode Huruf (Sumber Informasi Rute)',
    explain: 'Huruf di paling kiri memberi tahu dari mana router mendapatkan rute ini. Contoh: C = langsung menempel di kabel (Connected), S = diketik manual (Static), O = didapat otomatis dari sesama router internal (OSPF), B = dari BGP.',
    analogy: 'Ibarat label "Dari Buku Manual", "Dari Teman Satu Kantor (OSPF)", atau "Dari Operator Luar (BGP)".'
  },
  {
    id: 'prefix',
    text: '103.50.10.0/24',
    role: 'Prefix Tujuan',
    title: 'Kompleks Tujuan (Destination Prefix & CIDR)',
    explain: 'Menunjukkan rentang alamat IP tujuan yang dicakup baris ini. Angka /24 artinya 24 bit pertama harus sama — jadi mencakup semua IP dari 103.50.10.0 sampai 103.50.10.255.',
    analogy: 'Ini adalah "Nama Kompleks Perumahan" yang dicek router paling pertama saat melihat amplop paket.'
  },
  {
    id: 'ad',
    text: '110',
    role: 'AD (Kepercayaan)',
    title: 'Administrative Distance (Angka Pertama di [AD/Metric])',
    explain: 'Mengukur seberapa dipercaya sumber rutenya. Semakin KECIL angkanya, semakin dipercaya! Cisco: Connected = 0, Static = 1, eBGP = 20, OSPF = 110, iBGP = 200. (Di Huawei namanya Preference: OSPF = 10, Static = 60).',
    analogy: 'Baru dibandingkan JIKA panjang garis miring (/) kedua rute sama persis.'
  },
  {
    id: 'metric',
    text: '20',
    role: 'Metric / Cost',
    title: 'Metric / Cost (Angka Kedua di [AD/Metric])',
    explain: 'Mengukur ongkos atau jarak tempuh menuju tujuan menurut protokol tersebut. Di OSPF dihitung dari kecepatan kabel fiber (10G punya Cost lebih kecil daripada 1G). Semakin KECIL semakin ngebut!',
    analogy: 'Baru dibandingkan JIKA panjang garis miring (/) DAN nilai AD-nya sama-sama seri.'
  },
  {
    id: 'nexthop',
    text: 'via 203.130.10.2',
    role: 'Next-Hop',
    title: 'Next-Hop (IP Router Penerima Operan Berikutnya)',
    explain: 'Router bekerja estafet! Ia tidak perlu tahu seluruh belokan sampai akhir — cukup mengoper paket ke alamat IP router tetangga terdekat yang terhubung langsung.',
    analogy: 'Seperti petugas pos Jakarta yang cukup mengoper surat Bandung ke truk jalur Tol Cipularang, bukan langsung mengantar ke rumah penerima.'
  },
  {
    id: 'iface',
    text: 'GigabitEthernet0/0',
    role: 'Exit Interface',
    title: 'Exit Interface (Lubang Port Keluar)',
    explain: 'Nama lubang port fisik (RJ45 atau SFP fiber) di badan router tempat kabel menuju Next-Hop tadi dicolokkan.',
    analogy: 'Pintu gerbang atau jalur kabel tempat paket benar-benar dikirim keluar.'
  }
];

const DEMO_ROUTES = [
  { id: 'r-conn', code: 'C', proto: 'Connected', prefix: '203.130.10.0/30', ad: 0, metric: 0, nextHop: 'Langsung (Direct)', iface: 'Gi0/1/0', note: 'Link kabel WAN P2P (PE .1 ↔ CE .2)' },
  { id: 'r-cust', code: 'S', proto: 'Static', prefix: '103.50.20.8/29', ad: 1, metric: 0, nextHop: '203.130.10.2', iface: 'Gi0/1/0', note: 'Blok server publik /29 pelanggan' },
  { id: 'r-ospf-10g', code: 'O', proto: 'OSPF (10G)', prefix: '103.50.10.0/24', ad: 110, metric: 20, nextHop: '10.0.0.2', iface: 'Gi0/0/1', note: 'Jalur fiber utama 10G' },
  { id: 'r-ospf-1g', code: 'O', proto: 'OSPF (1G)', prefix: '103.50.10.0/24', ad: 110, metric: 100, nextHop: '10.0.0.6', iface: 'Gi0/0/2', note: 'Jalur fiber backup 1G' },
  { id: 'r-static-16', code: 'S', proto: 'Static', prefix: '103.50.0.0/16', ad: 1, metric: 0, nextHop: '10.0.0.1', iface: 'Gi0/0/0', note: 'Rute ringkasan luas /16' },
  { id: 'r-default', code: 'B*', proto: 'eBGP Default', prefix: '0.0.0.0/0', ad: 20, metric: 0, nextHop: '172.16.0.1', iface: 'Ten0/0/0', note: 'Rute sapu jagat ke Internet' }
];

const PRESET_IPS = [
  { ip: '103.50.10.55', label: '103.50.10.55 (Uji LPM /24 vs /16)' },
  { ip: '103.50.20.11', label: '103.50.20.11 (Server /29 Pelanggan)' },
  { ip: '103.50.99.8', label: '103.50.99.8 (Masuk Blok /16)' },
  { ip: '203.130.10.2', label: '203.130.10.2 (Port WAN /30 CE)' },
  { ip: '8.8.8.8', label: '8.8.8.8 (Default Route Internet)' }
];

function evaluateDemoTable(destIp) {
  let valid = true;
  try {
    ipToInt(destIp);
  } catch {
    valid = false;
  }
  if (!valid) {
    return { valid: false, rows: [], winner: null, explanation: 'Format IPv4 tidak valid. Contoh yang benar: 103.50.10.55 (empat angka 0–255 dipisahkan titik).' };
  }

  const enriched = DEMO_ROUTES.map((r) => {
    const matched = ipInPrefix(destIp, r.prefix);
    const prefixLen = parsePrefix(r.prefix).prefixLen;
    return { ...r, matched, prefixLen };
  });

  const matches = enriched.filter((r) => r.matched).sort((a, b) => {
    if (b.prefixLen !== a.prefixLen) return b.prefixLen - a.prefixLen;
    if (a.ad !== b.ad) return a.ad - b.ad;
    return a.metric - b.metric;
  });

  const winner = matches[0] || null;
  const rows = enriched.map((r) => {
    if (!r.matched) return { ...r, state: 'miss', reason: 'IP tujuan tidak masuk kompleks ini' };
    if (winner && r.id === winner.id) return { ...r, state: 'win', reason: 'DIPILIH! (Paling unggul)' };
    if (winner.prefixLen > r.prefixLen) {
      return { ...r, state: 'lose', reason: `Kalah LPM: /${r.prefixLen} kurang spesifik dibanding /${winner.prefixLen}` };
    }
    if (winner.ad < r.ad) {
      return { ...r, state: 'lose', reason: `Kalah AD: AD ${r.ad} > AD ${winner.ad}` };
    }
    return { ...r, state: 'lose', reason: `Kalah Metric: Cost ${r.metric} > Cost ${winner.metric}` };
  });

  let explanation = '';
  if (!winner) {
    explanation = `Tidak ada rute cocok untuk ${destIp}. Paket di-DROP.`;
  } else if (matches.length === 1) {
    explanation = `Hanya ada 1 baris yang cocok dengan ${destIp}, yaitu ${winner.prefix} (${winner.proto}). Paket dikirim lewat ${winner.nextHop} (${winner.iface}).`;
  } else {
    const runner = matches[1];
    if (winner.prefixLen > runner.prefixLen) {
      explanation = `Ada ${matches.length} baris yang cocok! Sesuai Aturan #1 (Longest Prefix Match), router memilih ${winner.prefix} (${winner.proto}, ${winner.prefixLen} bit cocok) karena lebih spesifik daripada ${runner.prefix} (${runner.prefixLen} bit) — bahkan mengalahkan AD lebih kecil! Paket dioper ke ${winner.nextHop} (${winner.iface}).`;
    } else if (winner.ad < runner.ad) {
      explanation = `Panjang prefix seri (/${winner.prefixLen})! Sesuai Aturan #2 (AD terkecil), ${winner.proto} (AD ${winner.ad}) mengalahkan ${runner.proto} (AD ${runner.ad}).`;
    } else {
      explanation = `Prefix (/${winner.prefixLen}) dan AD (${winner.ad}) sama-sama seri! Sesuai Aturan #3 (Metric terkecil), jalur ${winner.proto} dengan Cost ${winner.metric} mengalahkan Cost ${runner.metric}.`;
    }
  }

  return { valid: true, rows, winner, explanation };
}

export function renderRoutingTableExplorer(mountEl, ctx) {
  if (!mountEl) return;
  const st = ctx.rtExplorerState || (ctx.rtExplorerState = {
    activeTokenId: 'ad',
    testIp: '103.50.10.55'
  });

  const activeToken = ANATOMY_TOKENS.find((t) => t.id === st.activeTokenId) || ANATOMY_TOKENS[0];
  const sim = evaluateDemoTable(st.testIp);

  mountEl.innerHTML = `
    <section class="panel rt-explorer" aria-label="Bedah & Uji Tabel Routing Interaktif">
      <div class="panel-header">
        <div>
          <span class="illus-kicker">Latihan Interaktif Modul 2</span>
          <span class="panel-title">Bedah Baris &amp; Uji Coba Tabel Routing Secara Langsung</span>
        </div>
        <span class="badge badge-static">LPM &rarr; AD &rarr; Metric</span>
      </div>

      <div class="panel-body">
        <h4 class="rt-subhead">A. Klik Setiap Bagian Baris <code>show ip route</code> untuk Membacanya:</h4>
        <div class="rt-token-bar" role="tablist" aria-label="Bagian baris routing table">
          ${ANATOMY_TOKENS.map((t, idx) => `
            ${idx === 2 ? '<span class="rt-punct">[</span>' : ''}
            ${idx === 3 ? '<span class="rt-punct">/</span>' : ''}
            <button
              id="rt-token-${t.id}"
              class="rt-token-btn ${t.id === activeToken.id ? 'is-active' : ''}"
              data-token-id="${t.id}"
              type="button"
              role="tab"
              aria-selected="${t.id === activeToken.id}"
            >
              <span class="rt-token-code">${esc(t.text)}</span>
              <span class="rt-token-role">${esc(t.role)}</span>
            </button>
            ${idx === 3 ? '<span class="rt-punct">]</span>' : ''}
          `).join('')}
        </div>

        <div class="callout mt-12">
          <div class="callout-label">${esc(activeToken.title)}</div>
          <p class="article-para" style="margin-bottom:6px">${esc(activeToken.explain)}</p>
          <p class="text-muted" style="font-size:12.5px"><em>Analogi gampang:</em> ${esc(activeToken.analogy)}</p>
        </div>

        <div class="rt-divider"></div>

        <h4 class="rt-subhead">B. Simulasi Cara Router Berpikir — Masukkan IP Tujuan Paket:</h4>
        <p class="text-secondary" style="font-size:13px;margin-bottom:10px">Klik salah satu skenario di bawah (atau ketik IP apa saja), lalu lihat baris mana yang dipilih router PE beserta alasan kalah/menangnya!</p>

        <div class="rt-preset-pills mb-12">
          ${PRESET_IPS.map((p) => `
            <button
              class="topo-pill ${st.testIp === p.ip ? 'is-active' : ''}"
              data-test-ip="${p.ip}"
              type="button"
            >${esc(p.label)}</button>
          `).join('')}
        </div>

        <form id="rt-test-form" class="filter-row mb-12" autocomplete="off">
          <label class="field-label" for="rt-test-ip">
            IP Tujuan Paket:
            <input id="rt-test-ip" class="text-input mono" type="text" value="${esc(st.testIp)}" placeholder="103.50.10.55" />
          </label>
          <button id="btn-rt-test" class="btn btn-primary btn-sm" type="submit">Uji Rute</button>
        </form>

        <div class="callout ${sim.valid ? 'callout-success' : 'callout-warn'} mb-12">
          <div class="callout-label">${sim.valid ? `Keputusan Router untuk Tujuan ${esc(st.testIp)}` : 'Periksa Format IP'}</div>
          <p>${esc(sim.explanation)}</p>
        </div>

        ${sim.valid ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Prefix Tujuan</th>
                  <th>AD / Metric</th>
                  <th>Next-Hop &amp; Port</th>
                  <th>Hasil Evaluasi Router</th>
                </tr>
              </thead>
              <tbody>
                ${sim.rows.map((r) => `
                  <tr class="${r.state === 'win' ? 'is-winning-route' : ''} ${r.state === 'miss' ? 'is-inactive-route' : ''}">
                    <td class="mono"><strong>${esc(r.code)}</strong></td>
                    <td class="mono">${esc(r.prefix)}<div class="text-muted" style="font-size:11px;font-family:var(--font-sans)">${esc(r.note)}</div></td>
                    <td class="mono">[${r.ad}/${r.metric}]</td>
                    <td class="mono">${esc(r.nextHop)}<div class="text-muted" style="font-size:11px">${esc(r.iface)}</div></td>
                    <td>
                      <span class="badge ${r.state === 'win' ? 'badge-up' : (r.state === 'lose' ? 'badge-warn' : 'badge-connected')}">
                        ${r.state === 'win' ? '&#10003; DIPILIH' : (r.state === 'lose' ? 'COCOK (KALAH)' : 'Tidak Cocok')}
                      </span>
                      <div style="font-size:11.5px;margin-top:3px" class="text-secondary">${esc(r.reason)}</div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>
    </section>
  `;

  mountEl.querySelectorAll('.rt-token-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.activeTokenId = btn.dataset.tokenId;
      renderRoutingTableExplorer(mountEl, ctx);
    });
  });

  mountEl.querySelectorAll('[data-test-ip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.testIp = btn.dataset.testIp;
      renderRoutingTableExplorer(mountEl, ctx);
    });
  });

  mountEl.querySelector('#rt-test-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = mountEl.querySelector('#rt-test-ip').value.trim();
    if (!val) return;
    st.testIp = val;
    renderRoutingTableExplorer(mountEl, ctx);
  });
}
