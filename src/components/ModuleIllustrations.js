/**
 * Interactive Physical & Logical Field Illustrations for all 7 Fixed Telecom Modules.
 * Each module provides 2 switchable diagram tabs + clickable numbered callouts (①–④)
 * using semantic CSS variables so both Dark NOC and Light Documentation modes look crisp.
 */

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function zoneCls(activeSpot, num) {
  return activeSpot === num ? 'illus-spot is-highlighted' : 'illus-spot';
}

function badgeCircle(x, y, num, activeSpot, color = 'var(--accent-primary)') {
  const isHi = activeSpot === num;
  return `
    <g class="illus-badge" data-spot="${num}" style="cursor:pointer">
      <circle cx="${x}" cy="${y}" r="${isHi ? 12 : 10.5}" fill="${isHi ? color : 'var(--bg-panel)'}" stroke="${color}" stroke-width="2"></circle>
      <text x="${x}" y="${y + 4}" text-anchor="middle" fill="${isHi ? '#06111c' : 'var(--text-primary)'}" font-size="11" font-weight="700" font-family="var(--font-mono)">${num}</text>
    </g>
  `;
}

function rackIcon(x, y, w, h, title, sub, stroke = 'var(--border-strong)', barColor = 'var(--accent-primary)') {
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--bg-elevated)" stroke="${stroke}" stroke-width="1.8"></rect>
      <rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${barColor}"></rect>
      <text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700">${esc(title)}</text>
      <text x="${x + w / 2}" y="${y + 43}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-family="var(--font-mono)">${esc(sub)}</text>
    </g>
  `;
}

const ILLUSTRATIONS = {
  'mod-1': {
    title: 'Ilustrasi Fisik & Layanan Fixed Telco',
    tabs: [
      {
        label: 'Fisik Kabel: Ruang Server → Sentral Telco',
        callouts: [
          { num: 1, title: 'LAN Gedung Pelanggan (UTP RJ45)', desc: 'Server/PC terhubung ke port LAN Gi0/1 Router CE memakai kabel UTP biru standar Ethernet (tembaga Cat6).' },
          { num: 2, title: 'Patch Cord FO Kuning (LC → OTB)', desc: 'Port WAN SFP Gi0/0 Router CE dicolok kabel fiber optik kuning (SMF LC-UPC) menuju kotak roset dinding (OTB).' },
          { num: 3, title: 'Garis Demarkasi & Kabel Luar', desc: 'OTB adalah batas tanggung jawab! Dari OTB keluar via tiang/tanah ke ODF Sentral Telco (POP/STO) & Switch Metro-E.' },
          { num: 4, title: 'Router PE → P-Core → Service Edge', desc: 'Router PE menerima paket Corporate, P-Core meneruskan label MPLS cepat, lalu dibagi ke On-Net CDN / IXP / IGW.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 285" role="img" aria-label="Ilustrasi kabel fisik dari Server dan CE pelanggan menuju OTB, ODF Sentral Telco, PE, Core, dan Edge">
            <!-- Zone backgrounds -->
            <rect x="14" y="20" width="352" height="245" rx="12" fill="var(--accent-primary-soft)" opacity="0.28" stroke="var(--border-subtle)"></rect>
            <text x="28" y="42" fill="var(--text-primary)" font-size="11.5" font-weight="700">GEDUNG PELANGGAN (Ruang Server)</text>

            <rect x="386" y="20" width="480" height="245" rx="12" fill="var(--bg-panel)" stroke="var(--border-subtle)"></rect>
            <text x="402" y="42" fill="var(--text-primary)" font-size="11.5" font-weight="700">JARINGAN TELCO (POP / Sentral / Core Backbone)</text>

            <!-- Demarcation line -->
            <line x1="376" y1="14" x2="376" y2="270" stroke="var(--status-warn)" stroke-width="2" stroke-dasharray="6 5"></line>
            <rect x="322" y="248" width="108" height="20" rx="5" fill="var(--status-warn)"></rect>
            <text x="376" y="262" text-anchor="middle" fill="#07111c" font-size="9.5" font-weight="700">GARIS DEMARKASI</text>

            <!-- Spot 1: Server -> UTP -> CE -->
            <g class="${zoneCls(spot, 1)}">
              ${rackIcon(24, 92, 86, 58, 'Server / PC', 'LAN Internal', 'var(--border-strong)', 'var(--accent-mpls)')}
              <line x1="110" y1="121" x2="162" y2="121" stroke="var(--accent-mpls)" stroke-width="4"></line>
              <line x1="110" y1="121" x2="162" y2="121" class="illus-flow-line" stroke="var(--text-primary)" stroke-width="1.6"></line>
              <text x="136" y="109" text-anchor="middle" fill="var(--accent-mpls)" font-size="8.6" font-weight="700">UTP Biru</text>
              <text x="136" y="138" text-anchor="middle" fill="var(--text-secondary)" font-size="8">RJ45 Cat6</text>
              ${rackIcon(162, 82, 102, 78, 'Router CE', 'LAN:0/1 | WAN:0/0', 'var(--accent-primary)', 'var(--accent-primary)')}
              <rect x="169" y="137" width="37" height="14" rx="3" fill="var(--accent-mpls-soft)" stroke="var(--accent-mpls)" stroke-width="1"></rect>
              <text x="187.5" y="147" text-anchor="middle" fill="var(--text-primary)" font-size="7.6" font-family="var(--font-mono)">Gi0/1</text>
              <rect x="219" y="137" width="37" height="14" rx="3" fill="var(--status-warn-soft)" stroke="var(--status-warn)" stroke-width="1"></rect>
              <text x="237.5" y="147" text-anchor="middle" fill="var(--text-primary)" font-size="7.6" font-family="var(--font-mono)">SFP0/0</text>
            </g>

            <!-- Spot 2: Patch cord FO -> OTB -->
            <g class="${zoneCls(spot, 2)}">
              <line x1="264" y1="121" x2="314" y2="121" stroke="var(--status-warn)" stroke-width="4"></line>
              <line x1="264" y1="121" x2="314" y2="121" class="illus-flow-line" stroke="#fff" stroke-width="1.5"></line>
              <text x="289" y="109" text-anchor="middle" fill="var(--status-warn)" font-size="8.4" font-weight="700">FO Kuning</text>
              <text x="289" y="138" text-anchor="middle" fill="var(--text-secondary)" font-size="8">SFP LC</text>
              <rect x="314" y="96" width="44" height="50" rx="6" fill="var(--bg-elevated)" stroke="var(--status-warn)" stroke-width="2"></rect>
              <text x="336" y="118" text-anchor="middle" fill="var(--text-primary)" font-size="10.2" font-weight="700">OTB</text>
              <text x="336" y="132" text-anchor="middle" fill="var(--text-secondary)" font-size="8.2">Roset</text>
            </g>

            <!-- Spot 3: Outdoor FO -> ODF -> Metro-E -->
            <g class="${zoneCls(spot, 3)}">
              <line x1="358" y1="121" x2="404" y2="121" stroke="var(--status-warn)" stroke-width="4"></line>
              <line x1="358" y1="121" x2="404" y2="121" class="illus-flow-line" stroke="#07111c" stroke-width="1.4"></line>
              <rect x="348" y="70" width="60" height="28" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1"></rect>
              <text x="378" y="82" text-anchor="middle" fill="var(--text-primary)" font-size="8.4" font-weight="700">Kabel FO</text>
              <text x="378" y="93" text-anchor="middle" fill="var(--text-secondary)" font-size="7.6">Tanah/Tiang</text>
              <rect x="404" y="96" width="52" height="50" rx="6" fill="var(--bg-elevated)" stroke="var(--status-warn)" stroke-width="1.8"></rect>
              <text x="430" y="118" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="700">ODF</text>
              <text x="430" y="132" text-anchor="middle" fill="var(--text-secondary)" font-size="8.2">Rak STO</text>
              <line x1="456" y1="121" x2="482" y2="121" stroke="var(--accent-qinq)" stroke-width="3"></line>
              ${rackIcon(482, 92, 96, 58, 'Metro-SW', 'Agregasi L2', 'var(--accent-qinq)', 'var(--accent-qinq)')}
            </g>

            <!-- Spot 4: PE -> P-Core -> Edge -->
            <g class="${zoneCls(spot, 4)}">
              <line x1="578" y1="121" x2="604" y2="121" stroke="var(--accent-primary)" stroke-width="3.5"></line>
              <line x1="578" y1="121" x2="604" y2="121" class="illus-flow-line" stroke="#fff" stroke-width="1.3"></line>
              ${rackIcon(604, 92, 86, 58, 'Router PE', 'L3 / VRF', 'var(--accent-primary)', 'var(--accent-primary)')}
              <line x1="690" y1="121" x2="714" y2="121" stroke="var(--accent-mpls)" stroke-width="3.5"></line>
              ${rackIcon(714, 92, 68, 58, 'P-Core', 'MPLS', 'var(--accent-mpls)', 'var(--accent-mpls)')}
              <!-- Split to CDN / IXP / IGW -->
              <path d="M 782 110 L 800 84 L 806 84" stroke="var(--status-up)" stroke-width="2.5" fill="none"></path>
              <path d="M 782 121 L 806 121" stroke="var(--status-warn)" stroke-width="2.5" fill="none"></path>
              <path d="M 782 132 L 800 160 L 806 160" stroke="var(--accent-mpls)" stroke-width="2.5" fill="none"></path>
              <rect x="806" y="70" width="48" height="28" rx="6" fill="var(--status-up-soft)" stroke="var(--status-up)"></rect>
              <text x="830" y="88" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">CDN</text>
              <rect x="806" y="107" width="48" height="28" rx="6" fill="var(--status-warn-soft)" stroke="var(--status-warn)"></rect>
              <text x="830" y="125" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">IXP</text>
              <rect x="806" y="146" width="48" height="28" rx="6" fill="var(--accent-mpls-soft)" stroke="var(--accent-mpls)"></rect>
              <text x="830" y="164" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">IGW</text>
            </g>

            <!-- Summary strip inside SVG -->
            <rect x="24" y="190" width="328" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)"></rect>
            <text x="188" y="209" text-anchor="middle" fill="var(--text-primary)" font-size="10.2" font-weight="700">Tanggung Jawab Tim IT Pelanggan</text>
            <text x="188" y="224" text-anchor="middle" fill="var(--text-secondary)" font-size="9.2">Server, Kabel UTP, Firewall, Konfig CE (jika un-managed)</text>

            <rect x="404" y="190" width="448" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)"></rect>
            <text x="628" y="209" text-anchor="middle" fill="var(--text-primary)" font-size="10.2" font-weight="700">Tanggung Jawab Engineer Fixed Telco (ISP / Carrier)</text>
            <text x="628" y="224" text-anchor="middle" fill="var(--text-secondary)" font-size="9.2">OTB/FO Outdoor, Redaman dBm, Metro-SW, PE/VRF, Core MPLS, CDN/IGW</text>

            ${badgeCircle(136, 74, 1, spot, 'var(--accent-mpls)')}
            ${badgeCircle(289, 74, 2, spot, 'var(--status-warn)')}
            ${badgeCircle(480, 74, 3, spot, 'var(--accent-qinq)')}
            ${badgeCircle(694, 74, 4, spot, 'var(--accent-primary)')}
          </svg>
        `
      },
      {
        label: 'Perbandingan Pipa: DIA vs L2VPN vs L3VPN',
        callouts: [
          { num: 1, title: 'DIA Leased Line (Layer 3 Internet)', desc: 'Satu kantor tersambung langsung ke Internet global lewat IP WAN /30 milik Telco.' },
          { num: 2, title: 'L2VPN Metro-E (Kabel Virtual)', desc: 'Jaringan Telco tidak membaca IP pelanggan — dua kantor serasa dicolok 1 switch LAN panjang.' },
          { num: 3, title: 'MPLS L3VPN (Cloud VRF Privat)', desc: 'Tiap cabang bertukar rute Layer 3 ke router PE Telco di dalam ruang privat (VRF) yang aman.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 285" role="img" aria-label="Perbandingan 3 layanan Corporate: DIA, L2VPN, dan MPLS L3VPN">
            <!-- Lane 1: DIA -->
            <g class="${zoneCls(spot, 1)}">
              <rect x="20" y="20" width="840" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--border-subtle)"></rect>
              <rect x="20" y="20" width="175" height="72" rx="10" fill="var(--accent-primary-soft)"></rect>
              <text x="107" y="50" text-anchor="middle" fill="var(--accent-primary)" font-size="11.5" font-weight="700">1. DIA Leased Line</text>
              <text x="107" y="68" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5">Internet 1:1 (L3)</text>
              ${rackIcon(225, 30, 108, 52, 'CE Kantor', '0.0.0.0/0 → PE', 'var(--accent-primary)', 'var(--accent-primary)')}
              <line x1="333" y1="56" x2="445" y2="56" stroke="var(--accent-primary)" stroke-width="3.5"></line>
              <line x1="333" y1="56" x2="445" y2="56" class="illus-flow-line" stroke="#fff" stroke-width="1.4"></line>
              <text x="389" y="47" text-anchor="middle" fill="var(--text-secondary)" font-size="9.2" font-family="var(--font-mono)">WAN /30</text>
              ${rackIcon(445, 30, 128, 52, 'PE Telco', 'Static / eBGP', 'var(--accent-primary)', 'var(--accent-primary)')}
              <line x1="573" y1="56" x2="675" y2="56" stroke="var(--status-up)" stroke-width="3.5"></line>
              <rect x="675" y="34" width="150" height="44" rx="22" fill="var(--status-up-soft)" stroke="var(--status-up)" stroke-width="1.8"></rect>
              <text x="750" y="60" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700">Internet / CDN</text>
            </g>

            <!-- Lane 2: L2VPN -->
            <g class="${zoneCls(spot, 2)}">
              <rect x="20" y="106" width="840" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--border-subtle)"></rect>
              <rect x="20" y="106" width="175" height="72" rx="10" fill="var(--accent-qinq-soft)"></rect>
              <text x="107" y="136" text-anchor="middle" fill="var(--accent-qinq)" font-size="11.5" font-weight="700">2. L2VPN Metro-E</text>
              <text x="107" y="154" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5">Kabel LAN Virtual (L2)</text>
              ${rackIcon(225, 116, 108, 52, 'CE HQ (JKT)', '192.168.10.10', 'var(--accent-qinq)', 'var(--accent-qinq)')}
              <rect x="360" y="120" width="320" height="44" rx="22" fill="var(--accent-qinq-soft)" stroke="var(--accent-qinq)" stroke-width="2" stroke-dasharray="6 4"></rect>
              <text x="520" y="139" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="700">Pipa QinQ Telco (S-VLAN 2500)</text>
              <text x="520" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="9">Telco TIDAK baca IP • TTL tidak turun</text>
              <line x1="333" y1="142" x2="360" y2="142" stroke="var(--accent-qinq)" stroke-width="3.5"></line>
              <line x1="680" y1="142" x2="710" y2="142" stroke="var(--accent-qinq)" stroke-width="3.5"></line>
              ${rackIcon(710, 116, 120, 52, 'CE DRC (SBY)', '192.168.10.50', 'var(--accent-qinq)', 'var(--accent-qinq)')}
            </g>

            <!-- Lane 3: L3VPN -->
            <g class="${zoneCls(spot, 3)}">
              <rect x="20" y="192" width="840" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--border-subtle)"></rect>
              <rect x="20" y="192" width="175" height="72" rx="10" fill="var(--accent-mpls-soft)"></rect>
              <text x="107" y="222" text-anchor="middle" fill="var(--accent-mpls)" font-size="11.5" font-weight="700">3. MPLS L3VPN</text>
              <text x="107" y="240" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5">Multi-Cabang VRF (L3)</text>
              ${rackIcon(225, 202, 108, 52, 'CE Bank HQ', '10.10.1.0/24', 'var(--accent-mpls)', 'var(--accent-mpls)')}
              <line x1="333" y1="228" x2="368" y2="228" stroke="var(--accent-mpls)" stroke-width="3"></line>
              <rect x="368" y="204" width="304" height="48" rx="10" fill="var(--accent-mpls-soft)" stroke="var(--accent-mpls)" stroke-width="2"></rect>
              <text x="520" y="224" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="700">Cloud VRF-BANK (MP-BGP + MPLS)</text>
              <text x="520" y="241" text-anchor="middle" fill="var(--text-muted)" font-size="9">Terisolasi dari VRF pelanggan lain</text>
              <line x1="672" y1="228" x2="710" y2="228" stroke="var(--accent-mpls)" stroke-width="3"></line>
              ${rackIcon(710, 202, 120, 52, 'CE Bank SBY', '10.20.1.0/24', 'var(--accent-mpls)', 'var(--accent-mpls)')}
            </g>

            ${badgeCircle(36, 36, 1, spot, 'var(--accent-primary)')}
            ${badgeCircle(36, 122, 2, spot, 'var(--accent-qinq)')}
            ${badgeCircle(36, 208, 3, spot, 'var(--accent-mpls)')}
          </svg>
        `
      }
    ]
  },

  'mod-2': {
    title: 'Ilustrasi Port IP WAN /30 vs LAN /29 & Saringan LPM',
    tabs: [
      {
        label: 'Peta Port & Kabel: WAN /30 vs Publik /29',
        callouts: [
          { num: 1, title: 'Sisi LAN Pelanggan (/29 = 6 IP Usable)', desc: 'Dari port UTP Gi0/1 CE (.9) turun ke Switch LAN untuk Firewall (.10), Web Server (.11), dan Mail Server (.12).' },
          { num: 2, title: 'Sisi WAN P2P (/30 = 2 IP Usable)', desc: 'Satu kabel fiber kuning P2P menghubungkan CE SFP Gi0/0 (.2) dan PE SFP Gi0/1/0 (.1). Tidak ada IP lain!' },
          { num: 3, title: 'Mengapa PE Butuh Tahu Blok /29?', desc: 'Kabel /30 cuma alamat jalan antar-gerbang. Blok /29 di belakang CE harus dirutekan ke IP .2!' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 280" role="img" aria-label="Peta port kabel UTP LAN blok /29 dan fiber optik WAN /30 antara Router CE dan PE">
            <g class="${zoneCls(spot, 1)}">
              <rect x="20" y="34" width="265" height="214" rx="12" fill="var(--bg-panel)" stroke="var(--accent-mpls)" stroke-width="1.6"></rect>
              <text x="152" y="56" text-anchor="middle" fill="var(--accent-mpls)" font-size="11" font-weight="700">BLOK PUBLIK PELANGGAN /29</text>
              <text x="152" y="72" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-family="var(--font-mono)">103.50.20.8/29 (6 Usable: .9–.14)</text>
              ${rackIcon(38, 102, 86, 46, 'Switch LAN', 'UTP RJ45', 'var(--border-strong)', 'var(--accent-mpls)')}
              <line x1="124" y1="125" x2="152" y2="105" stroke="var(--accent-mpls)" stroke-width="2.5"></line>
              <line x1="124" y1="125" x2="152" y2="152" stroke="var(--accent-mpls)" stroke-width="2.5"></line>
              <line x1="124" y1="125" x2="152" y2="198" stroke="var(--accent-mpls)" stroke-width="2.5"></line>
              <rect x="152" y="88" width="118" height="34" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)"></rect>
              <text x="211" y="109" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">Firewall .10</text>
              <rect x="152" y="135" width="118" height="34" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)"></rect>
              <text x="211" y="156" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">Web Srv  .11</text>
              <rect x="152" y="182" width="118" height="34" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)"></rect>
              <text x="211" y="203" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">Mail Srv .12</text>
            </g>

            <!-- UTP bridge from Switch to CE -->
            <line x1="285" y1="125" x2="328" y2="125" stroke="var(--accent-mpls)" stroke-width="4"></line>
            <text x="306" y="114" text-anchor="middle" fill="var(--accent-mpls)" font-size="8.8" font-weight="700">UTP</text>

            <!-- CE Faceplate -->
            <g>
              <rect x="328" y="82" width="150" height="106" rx="10" fill="var(--bg-elevated)" stroke="var(--accent-primary)" stroke-width="2.2"></rect>
              <rect x="328" y="82" width="150" height="26" rx="10" fill="var(--accent-primary-soft)"></rect>
              <text x="403" y="99" text-anchor="middle" fill="var(--accent-primary)" font-size="11.5" font-weight="700">ROUTER CE</text>
              <rect x="339" y="120" width="60" height="54" rx="5" fill="var(--bg-panel)" stroke="var(--accent-mpls)" stroke-width="1.5"></rect>
              <text x="369" y="138" text-anchor="middle" fill="var(--text-primary)" font-size="9" font-weight="700">Gi0/1</text>
              <text x="369" y="151" text-anchor="middle" fill="var(--accent-mpls)" font-size="8" font-family="var(--font-mono)">.9 /29</text>
              <text x="369" y="164" text-anchor="middle" fill="var(--text-muted)" font-size="7.5">LAN GW</text>
              <rect x="407" y="120" width="60" height="54" rx="5" fill="var(--bg-panel)" stroke="var(--status-warn)" stroke-width="1.5"></rect>
              <text x="437" y="138" text-anchor="middle" fill="var(--text-primary)" font-size="9" font-weight="700">Gi0/0</text>
              <text x="437" y="151" text-anchor="middle" fill="var(--status-warn)" font-size="8" font-family="var(--font-mono)">.2 /30</text>
              <text x="437" y="164" text-anchor="middle" fill="var(--text-muted)" font-size="7.5">SFP WAN</text>
            </g>

            <!-- Spot 2: WAN /30 Yellow Fiber -->
            <g class="${zoneCls(spot, 2)}">
              <line x1="478" y1="147" x2="670" y2="147" stroke="var(--status-warn)" stroke-width="5"></line>
              <line x1="478" y1="147" x2="670" y2="147" class="illus-flow-line" stroke="#07111c" stroke-width="1.6"></line>
              <rect x="498" y="96" width="152" height="38" rx="8" fill="var(--status-warn-soft)" stroke="var(--status-warn)"></rect>
              <text x="574" y="112" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">LINK WAN /30 (2 IP!)</text>
              <text x="574" y="126" text-anchor="middle" fill="var(--text-secondary)" font-size="9" font-family="var(--font-mono)">203.130.10.0/30</text>
              <text x="574" y="166" text-anchor="middle" fill="var(--text-muted)" font-size="8.8">.0 = Net | .3 = Bcast</text>
              <text x="574" y="179" text-anchor="middle" fill="var(--text-secondary)" font-size="8.8">Modern: /31 hemat 50% IP</text>
            </g>

            <!-- Spot 3: PE Faceplate -->
            <g class="${zoneCls(spot, 3)}">
              <rect x="670" y="82" width="176" height="106" rx="10" fill="var(--bg-elevated)" stroke="var(--status-up)" stroke-width="2.2"></rect>
              <rect x="670" y="82" width="176" height="26" rx="10" fill="var(--status-up-soft)"></rect>
              <text x="758" y="99" text-anchor="middle" fill="var(--status-up)" font-size="11.5" font-weight="700">PE TELCO</text>
              <rect x="684" y="120" width="66" height="54" rx="5" fill="var(--bg-panel)" stroke="var(--status-warn)" stroke-width="1.5"></rect>
              <text x="717" y="138" text-anchor="middle" fill="var(--text-primary)" font-size="9" font-weight="700">Gi0/1/0</text>
              <text x="717" y="151" text-anchor="middle" fill="var(--status-warn)" font-size="8" font-family="var(--font-mono)">.1 /30</text>
              <text x="717" y="164" text-anchor="middle" fill="var(--text-muted)" font-size="7.5">SFP Access</text>
              <rect x="758" y="120" width="76" height="54" rx="5" fill="var(--bg-panel)" stroke="var(--status-up)" stroke-width="1.2"></rect>
              <text x="796" y="140" text-anchor="middle" fill="var(--text-primary)" font-size="8.5" font-weight="700">Route Balik:</text>
              <text x="796" y="153" text-anchor="middle" fill="var(--status-up)" font-size="7.8" font-family="var(--font-mono)">/29 → .2</text>
            </g>

            ${badgeCircle(42, 46, 1, spot, 'var(--accent-mpls)')}
            ${badgeCircle(574, 78, 2, spot, 'var(--status-warn)')}
            ${badgeCircle(758, 66, 3, spot, 'var(--status-up)')}
          </svg>
        `
      },
      {
        label: 'Saringan Router: Longest Prefix Match',
        callouts: [
          { num: 1, title: 'Paket Masuk Mencari Tujuan', desc: 'Paket tujuan 103.50.10.5 dibandingkan dengan seluruh baris tabel routing secara bersamaan.' },
          { num: 2, title: 'Static /16 Kalah Meski AD 1!', desc: 'Jangan terkecoh AD kecil. Prefix /16 hanya cocok 16 bit — kalah dari /24 yang lebih spesifik.' },
          { num: 3, title: 'OSPF /24 MENANG!', desc: 'Karena 24 bit cocok lebih spesifik (Longest Prefix Match), paket keluar lewat jalur OSPF /24.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 265" role="img" aria-label="Ilustrasi saringan Longest Prefix Match di dalam router">
            <g class="${zoneCls(spot, 1)}">
              <rect x="24" y="96" width="150" height="72" rx="10" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="2"></rect>
              <text x="99" y="122" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700">PAKET MASUK</text>
              <text x="99" y="142" text-anchor="middle" fill="var(--accent-primary)" font-size="10.5" font-family="var(--font-mono)" font-weight="700">Dst: 103.50.10.5</text>
            </g>

            <line x1="174" y1="132" x2="232" y2="62" stroke="var(--border-strong)" stroke-width="2.5"></line>
            <line x1="174" y1="132" x2="232" y2="132" stroke="var(--status-warn)" stroke-width="2.5"></line>
            <line x1="174" y1="132" x2="232" y2="205" stroke="var(--status-up)" stroke-width="4"></line>
            <line x1="174" y1="132" x2="232" y2="205" class="illus-flow-line" stroke="#fff" stroke-width="1.5"></line>

            <rect x="232" y="34" width="380" height="54" rx="8" fill="var(--bg-elevated)" stroke="var(--border-subtle)" stroke-dasharray="5 4"></rect>
            <text x="252" y="57" fill="var(--text-secondary)" font-size="11" font-family="var(--font-mono)">0.0.0.0/0   (0 bit cocok)   • Static AD 1</text>
            <text x="252" y="75" fill="var(--text-muted)" font-size="9.5">Terlalu umum — dipakai hanya jika tidak ada rute lain</text>
            <rect x="640" y="45" width="210" height="32" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)"></rect>
            <text x="745" y="65" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-weight="600">KALAH (0 bit)</text>

            <g class="${zoneCls(spot, 2)}">
              <rect x="232" y="104" width="380" height="56" rx="8" fill="var(--status-warn-soft)" stroke="var(--status-warn)" stroke-width="1.6"></rect>
              <text x="252" y="128" fill="var(--text-primary)" font-size="11" font-family="var(--font-mono)">103.50.0.0/16  (16 bit)  • Static AD 1</text>
              <text x="252" y="146" fill="var(--text-secondary)" font-size="9.5">Jebakan CCNA: AD 1 memang kecil, tapi prefix kalah panjang!</text>
              <rect x="640" y="116" width="210" height="32" rx="6" fill="var(--status-warn-soft)" stroke="var(--status-warn)"></rect>
              <text x="745" y="136" text-anchor="middle" fill="var(--status-warn)" font-size="10" font-weight="700">KALAH (16 &lt; 24 bit)</text>
            </g>

            <g class="${zoneCls(spot, 3)}">
              <rect x="232" y="176" width="380" height="58" rx="8" fill="var(--status-up-soft)" stroke="var(--status-up)" stroke-width="2.4"></rect>
              <text x="252" y="200" fill="var(--text-primary)" font-size="11" font-family="var(--font-mono)" font-weight="700">103.50.10.0/24 (24 bit)  • OSPF AD 110</text>
              <text x="252" y="219" fill="var(--status-up)" font-size="9.5" font-weight="600">Paling spesifik! Longest Prefix Match SELALU nomor 1.</text>
              <line x1="612" y1="205" x2="640" y2="205" stroke="var(--status-up)" stroke-width="3.5"></line>
              <rect x="640" y="186" width="210" height="38" rx="6" fill="var(--status-up)"></rect>
              <text x="745" y="209" text-anchor="middle" fill="#07111c" font-size="11" font-weight="700">&#10003; DIPILIH! KELUAR OSPF</text>
            </g>

            ${badgeCircle(36, 96, 1, spot, 'var(--accent-primary)')}
            ${badgeCircle(232, 104, 2, spot, 'var(--status-warn)')}
            ${badgeCircle(232, 176, 3, spot, 'var(--status-up)')}
          </svg>
        `
      }
    ]
  },

  'mod-3': {
    title: 'Ilustrasi Aktivasi Leased Line 2 Arah & Backup Floating',
    tabs: [
      {
        label: 'Wajib 2 Arah: Rute Pergi & Rute Balik',
        callouts: [
          { num: 1, title: 'Arah Pergi (Default Route di CE)', desc: 'CE mengirim semua trafik internet (0.0.0.0/0) ke IP WAN PE (203.130.10.1).' },
          { num: 2, title: 'Arah Pulang (Static Route di PE)', desc: 'PE wajib menyimpan rute balik ke blok publik /29 pelanggan mengarah ke IP WAN CE (203.130.10.2)!' },
          { num: 3, title: 'Asymmetric Blackhole', desc: 'Jika baris rute balik di PE lupa dipasang, paket pergi tembus namun balasan mati di PE (RTO).' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 260" role="img" aria-label="Ilustrasi alur pergi dan pulang dua arah antara Server, CE, PE, dan Internet">
            ${rackIcon(36, 96, 126, 62, 'Server Corp', '103.50.20.10/29', 'var(--border-strong)', 'var(--accent-mpls)')}
            ${rackIcon(248, 96, 136, 62, 'Router CE', 'WAN .2 /30', 'var(--accent-primary)', 'var(--accent-primary)')}
            ${rackIcon(496, 96, 136, 62, 'PE Telco', 'WAN .1 /30', 'var(--status-up)', 'var(--status-up)')}
            ${rackIcon(720, 96, 124, 62, 'Internet', '8.8.8.8', 'var(--border-strong)', 'var(--accent-mpls)')}

            <!-- Spot 1: Forward path top -->
            <g class="${zoneCls(spot, 1)}">
              <path d="M 100 94 C 160 28, 710 28, 780 94" stroke="var(--status-up)" stroke-width="3.5" fill="none"></path>
              <path d="M 100 94 C 160 28, 710 28, 780 94" class="illus-flow-line" stroke="#fff" stroke-width="1.4" fill="none"></path>
              <rect x="295" y="24" width="290" height="28" rx="6" fill="var(--status-up-soft)" stroke="var(--status-up)"></rect>
              <text x="440" y="42" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-weight="700">1. PERGI: CE default 0.0.0.0/0 → 203.130.10.1 &#8594;</text>
            </g>

            <!-- Physical cables -->
            <line x1="162" y1="127" x2="248" y2="127" stroke="var(--border-strong)" stroke-width="3"></line>
            <line x1="384" y1="127" x2="496" y2="127" stroke="var(--status-warn)" stroke-width="4"></line>
            <text x="440" y="144" text-anchor="middle" fill="var(--status-warn)" font-size="9" font-family="var(--font-mono)">FO WAN /30</text>
            <line x1="632" y1="127" x2="720" y2="127" stroke="var(--border-strong)" stroke-width="3"></line>

            <!-- Spot 2: Return path bottom -->
            <g class="${zoneCls(spot, 2)}">
              <path d="M 780 160 C 710 228, 160 228, 100 160" stroke="var(--accent-primary)" stroke-width="3.5" fill="none"></path>
              <path d="M 780 160 C 710 228, 160 228, 100 160" class="illus-flow-line" stroke="#fff" stroke-width="1.4" fill="none"></path>
              <rect x="280" y="206" width="320" height="28" rx="6" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)"></rect>
              <text x="440" y="224" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-weight="700">&#8592; 2. PULANG: PE static /29 → 203.130.10.2</text>
            </g>

            <!-- Spot 3: Drop alert marker on PE -->
            <g class="${zoneCls(spot, 3)}">
              <rect x="498" y="166" width="132" height="28" rx="6" fill="var(--status-down-soft)" stroke="var(--status-down)" stroke-dasharray="4 3"></rect>
              <text x="564" y="184" text-anchor="middle" fill="var(--status-down)" font-size="8.8" font-weight="700">Lupa rute = DROP sini!</text>
            </g>

            ${badgeCircle(284, 38, 1, spot, 'var(--status-up)')}
            ${badgeCircle(268, 220, 2, spot, 'var(--accent-primary)')}
            ${badgeCircle(638, 178, 3, spot, 'var(--status-down)')}
          </svg>
        `
      },
      {
        label: 'Kabel Utama (AD 1) vs Backup (AD 250)',
        callouts: [
          { num: 1, title: 'Link Utama: FO Merah-Hijau (AD 1)', desc: 'Selama kabel fiber utama UP, rute AD 1 selalu aktif membawa 100% trafik.' },
          { num: 2, title: 'Link Cadangan: Floating Static (AD 250)', desc: 'Kabel/radio backup tetap terpasang tetapi disembunyikan (STANDBY) karena AD 250 > AD 1.' },
          { num: 3, title: 'Auto-Failover Saat Kabel Putus', desc: 'Begitu link utama DOWN, router otomatis mengaktifkan rute backup AD 250 dalam hitungan detik!' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 265" role="img" aria-label="Dua kabel fisik antara CE dan PE: jalur utama Static AD 1 dan backup Floating Static AD 250">
            ${rackIcon(80, 102, 150, 62, 'Router CE', 'Dual Link WAN', 'var(--accent-primary)', 'var(--accent-primary)')}
            ${rackIcon(650, 102, 150, 62, 'PE Telco', 'POP Aggregation', 'var(--status-up)', 'var(--status-up)')}

            <g class="${zoneCls(spot, 1)}">
              <path d="M 230 116 C 340 44, 540 44, 650 116" stroke="var(--status-up)" stroke-width="5" fill="none"></path>
              <path d="M 230 116 C 340 44, 540 44, 650 116" class="illus-flow-line" stroke="#fff" stroke-width="1.6" fill="none"></path>
              <rect x="330" y="34" width="220" height="40" rx="8" fill="var(--status-up-soft)" stroke="var(--status-up)"></rect>
              <text x="440" y="51" text-anchor="middle" fill="var(--status-up)" font-size="10.5" font-weight="700">FO UTAMA • AKTIF (100%)</text>
              <text x="440" y="66" text-anchor="middle" fill="var(--text-secondary)" font-size="9" font-family="var(--font-mono)">ip route 0.0.0.0/0 → .1 (AD 1)</text>
            </g>

            <g class="${zoneCls(spot, 2)}">
              <path d="M 230 150 C 340 222, 540 222, 650 150" stroke="var(--status-warn)" stroke-width="3.5" stroke-dasharray="7 5" fill="none"></path>
              <rect x="320" y="186" width="240" height="40" rx="8" fill="var(--status-warn-soft)" stroke="var(--status-warn)"></rect>
              <text x="440" y="203" text-anchor="middle" fill="var(--status-warn)" font-size="10.5" font-weight="700">BACKUP • STANDBY (AD 250)</text>
              <text x="440" y="218" text-anchor="middle" fill="var(--text-secondary)" font-size="9" font-family="var(--font-mono)">ip route 0.0.0.0/0 → .99 (AD 250)</text>
            </g>

            <g class="${zoneCls(spot, 3)}">
              <rect x="320" y="112" width="240" height="42" rx="8" fill="var(--bg-panel)" stroke="var(--border-subtle)"></rect>
              <text x="440" y="129" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-weight="600">Aturan Failover Otomatis:</text>
              <text x="440" y="144" text-anchor="middle" fill="var(--text-muted)" font-size="9">Utama UP → AD 1 | Utama PUTUS → AD 250</text>
            </g>

            ${badgeCircle(318, 54, 1, spot, 'var(--status-up)')}
            ${badgeCircle(308, 206, 2, spot, 'var(--status-warn)')}
            ${badgeCircle(574, 132, 3, spot, 'var(--accent-primary)')}
          </svg>
        `
      }
    ]
  },

  'mod-4': {
    title: 'Ilustrasi Cincin Fiber Kota (Ring Metro-E) & OSPF',
    tabs: [
      {
        label: 'Normal: Jalur Utara 10G (Cost 10)',
        callouts: [
          { num: 1, title: 'Topologi Cincin (Ring Fiber)', desc: 'Setiap Sentral POP terhubung ke 2 arah berbeda (Utara & Selatan) agar tidak pernah terisolasi saat 1 kabel kena galian.' },
          { num: 2, title: 'Jalur Utama 10G (Cost Total = 20)', desc: 'Dengan Reference Bandwidth 100 Gbps, link 10G mendapat Cost 10 — jauh lebih disukai daripada 1G!' },
          { num: 3, title: 'Jalur Proteksi 1G (Cost Total = 200)', desc: 'Siaga penuh! Selama jalur utara sehat, tidak ada trafik melewati selatan.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 280" role="img" aria-label="Topologi Ring Metro-Ethernet normal melalui jalur utara 10G OSPF Cost 10">
            <g class="${zoneCls(spot, 2)}">
              <path d="M 160 140 L 385 68 L 495 68 L 720 140" stroke="var(--status-up)" stroke-width="5" fill="none"></path>
              <path d="M 160 140 L 385 68 L 495 68 L 720 140" class="illus-flow-line" stroke="#fff" stroke-width="1.6" fill="none"></path>
              <text x="272" y="84" text-anchor="middle" fill="var(--status-up)" font-size="9.5" font-weight="700">10G • Cost 10</text>
              <text x="608" y="84" text-anchor="middle" fill="var(--status-up)" font-size="9.5" font-weight="700">10G • Cost 10</text>
            </g>

            <g class="${zoneCls(spot, 3)}">
              <path d="M 160 140 L 385 214 L 495 214 L 720 140" stroke="var(--status-warn)" stroke-width="3" stroke-dasharray="6 5" fill="none"></path>
              <text x="272" y="200" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">1G • Cost 100</text>
              <text x="608" y="200" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">1G • Cost 100</text>
            </g>

            <g class="${zoneCls(spot, 1)}">
              ${rackIcon(58, 112, 134, 56, 'PE-ACCESS', 'Area 0 Barat', 'var(--accent-primary)', 'var(--accent-primary)')}
              ${rackIcon(372, 36, 136, 56, 'METRO-UTARA', 'Highway 10G', 'var(--status-up)', 'var(--status-up)')}
              ${rackIcon(372, 188, 136, 56, 'METRO-SELATAN', 'Proteksi 1G', 'var(--status-warn)', 'var(--status-warn)')}
              ${rackIcon(688, 112, 134, 56, 'CORE-POP', 'Area 0 Timur', 'var(--accent-primary)', 'var(--accent-primary)')}
            </g>

            <rect x="332" y="122" width="216" height="36" rx="8" fill="var(--status-up-soft)" stroke="var(--status-up)"></rect>
            <text x="440" y="144" text-anchor="middle" fill="var(--status-up)" font-size="10.2" font-weight="700">&#10003; Aktif Utara: Cost 10+10 = 20</text>

            ${badgeCircle(48, 140, 1, spot, 'var(--accent-primary)')}
            ${badgeCircle(526, 48, 2, spot, 'var(--status-up)')}
            ${badgeCircle(526, 214, 3, spot, 'var(--status-warn)')}
          </svg>
        `
      },
      {
        label: 'FO Utara Putus Galian → Auto-Reroute 1G',
        callouts: [
          { num: 1, title: 'Kabel Fiber Utara Terputus', desc: 'Ekskavator memutus kabel 10G! Link mendadak down/down (Loss of Signal).' },
          { num: 2, title: 'Berita LSA Menyebar Otomatis', desc: 'Router mendeteksi hilangnya OSPF Hello dan langsung menyebarkan LSA ke seluruh anggota Ring.' },
          { num: 3, title: 'Trafik Belok ke Selatan 1G', desc: 'Algoritma Dijkstra menghitung jalur baru tanpa campur tangan manusia — layanan tetap hidup!' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 280" role="img" aria-label="Ilustrasi kabel fiber utara putus akibat galian dan trafik OSPF otomatis berpindah ke ring selatan 1G">
            <g class="${zoneCls(spot, 1)}">
              <path d="M 160 140 L 385 68" stroke="var(--status-down)" stroke-width="4" stroke-dasharray="6 5" fill="none"></path>
              <path d="M 495 68 L 720 140" stroke="var(--border-strong)" stroke-width="3" fill="none"></path>
              <circle cx="272" cy="104" r="16" fill="var(--status-down)"></circle>
              <text x="272" y="109" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">&times;</text>
              <rect x="208" y="124" width="128" height="20" rx="4" fill="var(--status-down-soft)" stroke="var(--status-down)"></rect>
              <text x="272" y="138" text-anchor="middle" fill="var(--status-down)" font-size="9" font-weight="700">PUTUS GALIAN!</text>
            </g>

            <g class="${zoneCls(spot, 3)}">
              <path d="M 160 140 L 385 214 L 495 214 L 720 140" stroke="var(--status-warn)" stroke-width="5" fill="none"></path>
              <path d="M 160 140 L 385 214 L 495 214 L 720 140" class="illus-flow-line" stroke="#07111c" stroke-width="1.6" fill="none"></path>
              <text x="272" y="202" text-anchor="middle" fill="var(--status-warn)" font-size="9.5" font-weight="700">REROUTE 1G!</text>
              <text x="608" y="202" text-anchor="middle" fill="var(--status-warn)" font-size="9.5" font-weight="700">Cost 100+100=200</text>
            </g>

            ${rackIcon(58, 112, 134, 56, 'PE-ACCESS', 'Kirim LSA Alert!', 'var(--status-warn)', 'var(--status-warn)')}
            ${rackIcon(372, 36, 136, 56, 'METRO-UTARA', 'Terputus dari Barat', 'var(--status-down)', 'var(--status-down)')}
            ${rackIcon(372, 188, 136, 56, 'METRO-SELATAN', 'Jalur Aktif Sementara', 'var(--status-warn)', 'var(--status-warn)')}
            ${rackIcon(688, 112, 134, 56, 'CORE-POP', 'SPF Hitung Ulang', 'var(--accent-primary)', 'var(--accent-primary)')}

            <g class="${zoneCls(spot, 2)}">
              <rect x="338" y="122" width="204" height="36" rx="8" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)"></rect>
              <text x="440" y="144" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-weight="700">LSA Update → Auto-Failover!</text>
            </g>

            ${badgeCircle(272, 76, 1, spot, 'var(--status-down)')}
            ${badgeCircle(556, 140, 2, spot, 'var(--accent-primary)')}
            ${badgeCircle(526, 218, 3, spot, 'var(--status-warn)')}
          </svg>
        `
      }
    ]
  },

  'mod-5': {
    title: 'Ilustrasi L2VPN QinQ (Amplop Ganda) vs MPLS L3VPN (Brankas VRF)',
    tabs: [
      {
        label: 'L2VPN QinQ: Bungkus S-VLAN 2500 & MTU',
        callouts: [
          { num: 1, title: 'Frame Asli Pelanggan (C-VLAN 10)', desc: 'Pelanggan mengirim paket IP 1500B dengan tag VLAN 10 miliknya sendiri dari Router CE HQ.' },
          { num: 2, title: 'Amplop Luar Telco (S-VLAN 2500)', desc: 'Switch Metro Telco membungkus frame (+4 byte = 1504B). Trunk Telco wajib MTU >= 1508 (standar 9216 Jumbo)!' },
          { num: 3, title: 'TTL Tidak Pernah Turun di Telco!', desc: 'Seluruh switch Metro bekerja di Layer 2 — stiker luar dicopot di ujung Surabaya lalu keluar utuh ke DRC.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 275" role="img" aria-label="Ilustrasi enkapsulasi ganda L2VPN QinQ C-VLAN 10 di dalam S-VLAN 2500 dengan overhead MTU 4 byte">
            <!-- Incoming frame -->
            <g class="${zoneCls(spot, 1)}">
              ${rackIcon(24, 98, 108, 56, 'CE-HQ (JKT)', 'C-VLAN 10', 'var(--border-strong)', 'var(--accent-mpls)')}
              <rect x="44" y="182" width="144" height="44" rx="6" fill="var(--bg-elevated)" stroke="var(--accent-mpls)" stroke-width="1.6"></rect>
              <rect x="44" y="182" width="52" height="44" rx="6" fill="var(--accent-mpls-soft)"></rect>
              <text x="70" y="201" text-anchor="middle" fill="var(--accent-mpls)" font-size="8.8" font-weight="700">C-VLAN</text>
              <text x="70" y="215" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-family="var(--font-mono)">10</text>
              <text x="142" y="201" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">IP 1500B</text>
              <text x="142" y="216" text-anchor="middle" fill="var(--text-muted)" font-size="8.8" font-family="var(--font-mono)">TTL: 63</text>
            </g>

            <line x1="132" y1="126" x2="188" y2="126" stroke="var(--accent-mpls)" stroke-width="3.5"></line>

            <!-- Spot 2: Wrapped inside S-VLAN 2500 -->
            <g class="${zoneCls(spot, 2)}">
              <rect x="188" y="42" width="504" height="196" rx="14" fill="var(--accent-qinq-soft)" opacity="0.55" stroke="var(--accent-qinq)" stroke-width="2" stroke-dasharray="7 4"></rect>
              <text x="440" y="64" text-anchor="middle" fill="var(--accent-qinq)" font-size="11" font-weight="700">JARINGAN METRO-ETHERNET TELCO (PIPA TRUNK MTU 9216 JUMBO)</text>
              ${rackIcon(206, 98, 122, 56, 'Metro-SW-JKT', 'PUSH S-VLAN 2500', 'var(--accent-qinq)', 'var(--accent-qinq)')}
              <line x1="328" y1="126" x2="552" y2="126" stroke="var(--accent-qinq)" stroke-width="5"></line>
              <line x1="328" y1="126" x2="552" y2="126" class="illus-flow-line" stroke="#07111c" stroke-width="1.6"></line>
              ${rackIcon(552, 98, 122, 56, 'Metro-SW-SBY', 'POP S-VLAN 2500', 'var(--accent-qinq)', 'var(--accent-qinq)')}

              <!-- Double-tagged envelope -->
              <rect x="306" y="176" width="268" height="50" rx="8" fill="var(--bg-panel)" stroke="var(--accent-qinq)" stroke-width="2.2"></rect>
              <rect x="306" y="176" width="76" height="50" rx="8" fill="var(--accent-qinq-soft)"></rect>
              <text x="344" y="198" text-anchor="middle" fill="var(--accent-qinq)" font-size="9" font-weight="700">S-VLAN</text>
              <text x="344" y="214" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="700" font-family="var(--font-mono)">2500 (+4B)</text>
              <rect x="388" y="182" width="56" height="38" rx="5" fill="var(--accent-mpls-soft)"></rect>
              <text x="416" y="199" text-anchor="middle" fill="var(--accent-mpls)" font-size="8.2" font-weight="700">C-VLAN</text>
              <text x="416" y="212" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">10</text>
              <text x="508" y="198" text-anchor="middle" fill="var(--text-primary)" font-size="9.8" font-weight="700">Total 1504B</text>
              <text x="508" y="214" text-anchor="middle" fill="var(--status-up)" font-size="8.8" font-family="var(--font-mono)">TTL tetap 63!</text>
            </g>

            <!-- Unwrapped outgoing frame -->
            <line x1="692" y1="126" x2="748" y2="126" stroke="var(--accent-mpls)" stroke-width="3.5"></line>
            <g class="${zoneCls(spot, 3)}">
              ${rackIcon(748, 98, 108, 56, 'CE-DRC (SBY)', 'C-VLAN 10', 'var(--border-strong)', 'var(--accent-mpls)')}
              <rect x="692" y="182" width="144" height="44" rx="6" fill="var(--bg-elevated)" stroke="var(--accent-mpls)" stroke-width="1.6"></rect>
              <rect x="692" y="182" width="52" height="44" rx="6" fill="var(--accent-mpls-soft)"></rect>
              <text x="718" y="201" text-anchor="middle" fill="var(--accent-mpls)" font-size="8.8" font-weight="700">C-VLAN</text>
              <text x="718" y="215" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-family="var(--font-mono)">10</text>
              <text x="790" y="201" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">Utuh 1500B</text>
              <text x="790" y="216" text-anchor="middle" fill="var(--text-muted)" font-size="8.8" font-family="var(--font-mono)">TTL: 63</text>
            </g>

            ${badgeCircle(36, 178, 1, spot, 'var(--accent-mpls)')}
            ${badgeCircle(296, 172, 2, spot, 'var(--accent-qinq)')}
            ${badgeCircle(844, 178, 3, spot, 'var(--status-up)')}
          </svg>
        `
      },
      {
        label: 'MPLS L3VPN: 2 Brankas VRF di 1 Router PE',
        callouts: [
          { num: 1, title: 'IP Sama Tidak Pernah Bentrok!', desc: 'Bank A dan Retail B sama-sama memakai 10.10.1.0/24, tetapi disimpan di laci brankas VRF terpisah!' },
          { num: 2, title: 'Route-Target & Push Label MPLS', desc: 'PE-Jakarta menempel stiker label 1042 untuk Bank A dan label 2042 untuk Retail B sesuai RT masing-masing.' },
          { num: 3, title: 'P-Core Hanya Menukar Label', desc: 'P-Core menukar 1042→2088 tanpa mengintip IP pelanggan, lalu PE-Surabaya mencopot label ke VRF yang cocok.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 280" role="img" aria-label="Ilustrasi dua VRF terpisah di Router PE dengan IP overlap dan pertukaran label MPLS di P-Core">
            <!-- Left CEs -->
            <g class="${zoneCls(spot, 1)}">
              ${rackIcon(20, 48, 126, 56, 'CPE-BANK-HQ', '10.10.1.0/24', 'var(--accent-mpls)', 'var(--accent-mpls)')}
              ${rackIcon(20, 174, 126, 56, 'CPE-RETAIL-HQ', '10.10.1.0/24!', 'var(--status-warn)', 'var(--status-warn)')}
              <line x1="146" y1="76" x2="210" y2="76" stroke="var(--accent-mpls)" stroke-width="3.5"></line>
              <line x1="146" y1="202" x2="210" y2="202" stroke="var(--status-warn)" stroke-width="3.5"></line>
            </g>

            <!-- Spot 2: PE-JKT with 2 VRF cabinets -->
            <g class="${zoneCls(spot, 2)}">
              <rect x="210" y="20" width="174" height="238" rx="12" fill="var(--bg-elevated)" stroke="var(--accent-primary)" stroke-width="2"></rect>
              <text x="297" y="42" text-anchor="middle" fill="var(--accent-primary)" font-size="11" font-weight="700">PE-JAKARTA</text>
              <rect x="224" y="54" width="146" height="84" rx="8" fill="var(--accent-mpls-soft)" stroke="var(--accent-mpls)" stroke-width="1.6"></rect>
              <text x="297" y="75" text-anchor="middle" fill="var(--text-primary)" font-size="10.2" font-weight="700">VRF-BANK-A</text>
              <text x="297" y="92" text-anchor="middle" fill="var(--text-secondary)" font-size="8.8" font-family="var(--font-mono)">RT 65000:101</text>
              <text x="297" y="110" text-anchor="middle" fill="var(--accent-mpls)" font-size="9.5" font-weight="700" font-family="var(--font-mono)">PUSH Label 1042</text>

              <line x1="224" y1="149" x2="370" y2="149" stroke="var(--border-strong)" stroke-dasharray="4 3"></line>

              <rect x="224" y="160" width="146" height="84" rx="8" fill="var(--status-warn-soft)" stroke="var(--status-warn)" stroke-width="1.6"></rect>
              <text x="297" y="181" text-anchor="middle" fill="var(--text-primary)" font-size="10.2" font-weight="700">VRF-RETAIL-B</text>
              <text x="297" y="198" text-anchor="middle" fill="var(--text-secondary)" font-size="8.8" font-family="var(--font-mono)">RT 65000:202</text>
              <text x="297" y="216" text-anchor="middle" fill="var(--status-warn)" font-size="9.5" font-weight="700" font-family="var(--font-mono)">PUSH Label 2042</text>
            </g>

            <!-- Spot 3: P-Core & PE-SBY -->
            <g class="${zoneCls(spot, 3)}">
              <line x1="384" y1="96" x2="430" y2="132" stroke="var(--accent-mpls)" stroke-width="3.5"></line>
              <line x1="384" y1="202" x2="430" y2="152" stroke="var(--status-warn)" stroke-width="3.5"></line>
              <rect x="430" y="92" width="128" height="96" rx="10" fill="var(--bg-elevated)" stroke="var(--accent-mpls)" stroke-width="2"></rect>
              <text x="494" y="118" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700">P-CORE MPLS</text>
              <text x="494" y="138" text-anchor="middle" fill="var(--accent-mpls)" font-size="9" font-family="var(--font-mono)">1042 &#8594; 2088</text>
              <text x="494" y="155" text-anchor="middle" fill="var(--status-warn)" font-size="9" font-family="var(--font-mono)">2042 &#8594; 2099</text>
              <text x="494" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="8.4">No IP Lookup!</text>

              <line x1="558" y1="132" x2="604" y2="96" stroke="var(--accent-mpls)" stroke-width="3.5"></line>
              <line x1="558" y1="152" x2="604" y2="202" stroke="var(--status-warn)" stroke-width="3.5"></line>
            </g>

            <rect x="604" y="20" width="124" height="238" rx="12" fill="var(--bg-elevated)" stroke="var(--accent-primary)" stroke-width="2"></rect>
            <text x="666" y="42" text-anchor="middle" fill="var(--accent-primary)" font-size="10.5" font-weight="700">PE-SURABAYA</text>
            <rect x="616" y="58" width="100" height="72" rx="7" fill="var(--accent-mpls-soft)" stroke="var(--accent-mpls)"></rect>
            <text x="666" y="88" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">POP 2088</text>
            <text x="666" y="106" text-anchor="middle" fill="var(--accent-mpls)" font-size="8.5" font-family="var(--font-mono)">VRF-BANK-A</text>
            <rect x="616" y="166" width="100" height="72" rx="7" fill="var(--status-warn-soft)" stroke="var(--status-warn)"></rect>
            <text x="666" y="196" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">POP 2099</text>
            <text x="666" y="214" text-anchor="middle" fill="var(--status-warn)" font-size="8.5" font-family="var(--font-mono)">VRF-RETAIL-B</text>

            <line x1="728" y1="86" x2="756" y2="86" stroke="var(--accent-mpls)" stroke-width="3"></line>
            <line x1="728" y1="202" x2="756" y2="202" stroke="var(--status-warn)" stroke-width="3"></line>
            ${rackIcon(756, 56, 108, 56, 'BANK-SBY', '10.20.1.0/24', 'var(--accent-mpls)', 'var(--accent-mpls)')}
            ${rackIcon(756, 174, 108, 56, 'RETAIL-SBY', '10.30.1.0/24', 'var(--status-warn)', 'var(--status-warn)')}

            ${badgeCircle(34, 42, 1, spot, 'var(--status-warn)')}
            ${badgeCircle(297, 16, 2, spot, 'var(--accent-primary)')}
            ${badgeCircle(494, 78, 3, spot, 'var(--accent-mpls)')}
          </svg>
        `
      }
    ]
  },

  'mod-6': {
    title: 'Ilustrasi 3 Pipa Service Edge Telco (CDN / IXP / IGW)',
    tabs: [
      {
        label: 'Normal: 3 Pipa Terpisah & Hemat Biaya',
        callouts: [
          { num: 1, title: 'On-Net CDN Lokal Kita (~2 ms)', desc: 'Server cache YouTube/Meta/Akamai ditanam di DC kita sendiri. Super cepat & GRATIS kuota kabel laut!' },
          { num: 2, title: 'Peering IXP Domestik (~5 ms)', desc: 'Trafik bank, e-commerce, dan ISP lokal Indonesia lewat IIX/OpenIXP tanpa keluar negeri.' },
          { num: 3, title: 'Kabel Laut Internasional / IGW (22–48 ms)', desc: 'Jalur mahal menuju Tier-1 Singapura (Utama) & Hong Kong (Backup) khusus konten luar negeri.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 285" role="img" aria-label="Ilustrasi 3 pipa Service Edge Telco: On-Net CDN lokal, IXP Domestik, dan Kabel Laut Internasional IGW">
            ${rackIcon(24, 114, 116, 56, 'CPE Corp', '103.90.50.0/24', 'var(--accent-primary)', 'var(--accent-primary)')}
            <line x1="140" y1="142" x2="188" y2="142" stroke="var(--accent-primary)" stroke-width="3.5"></line>
            ${rackIcon(188, 108, 134, 68, 'CORE-BACKBONE', 'LP: CDN>IXP>IGW', 'var(--accent-primary)', 'var(--accent-primary)')}

            <!-- Pipe 1: On-Net CDN -->
            <g class="${zoneCls(spot, 1)}">
              <path d="M 322 126 C 400 62, 430 62, 495 62" stroke="var(--status-up)" stroke-width="5" fill="none"></path>
              <path d="M 322 126 C 400 62, 430 62, 495 62" class="illus-flow-line" stroke="#fff" stroke-width="1.6" fill="none"></path>
              <rect x="495" y="24" width="235" height="72" rx="10" fill="var(--status-up-soft)" stroke="var(--status-up)" stroke-width="2"></rect>
              <text x="612" y="48" text-anchor="middle" fill="var(--status-up)" font-size="11" font-weight="700">RAK ON-NET CDN LOKAL KITA</text>
              <text x="612" y="65" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">GGC / Akamai / Meta (/24)</text>
              <text x="612" y="82" text-anchor="middle" fill="var(--text-secondary)" font-size="9">Latency ~2 ms • HEMAT IGW!</text>
            </g>

            <!-- Pipe 2: IXP Domestik -->
            <g class="${zoneCls(spot, 2)}">
              <line x1="322" y1="142" x2="495" y2="142" stroke="var(--status-warn)" stroke-width="4"></line>
              <line x1="322" y1="142" x2="495" y2="142" class="illus-flow-line" stroke="#07111c" stroke-width="1.4"></line>
              <rect x="495" y="112" width="235" height="60" rx="10" fill="var(--status-warn-soft)" stroke="var(--status-warn)" stroke-width="1.8"></rect>
              <text x="612" y="137" text-anchor="middle" fill="var(--status-warn)" font-size="11" font-weight="700">PEERING IXP DOMESTIK</text>
              <text x="612" y="155" text-anchor="middle" fill="var(--text-secondary)" font-size="9.2">IIX / OpenIXP (/16) • ~5 ms</text>
            </g>

            <!-- Pipe 3: International Submarine IGW -->
            <g class="${zoneCls(spot, 3)}">
              <path d="M 322 158 C 400 226, 430 226, 495 226" stroke="var(--accent-mpls)" stroke-width="4.5" fill="none"></path>
              <path d="M 322 158 C 400 226, 430 226, 495 226" class="illus-flow-line" stroke="#fff" stroke-width="1.5" fill="none"></path>
              <rect x="495" y="190" width="128" height="70" rx="10" fill="var(--accent-mpls-soft)" stroke="var(--accent-mpls)" stroke-width="1.8"></rect>
              <text x="559" y="218" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="700">IGW-BORDER</text>
              <text x="559" y="236" text-anchor="middle" fill="var(--text-muted)" font-size="8.8">0.0.0.0/0</text>
              <text x="559" y="250" text-anchor="middle" fill="var(--accent-mpls)" font-size="8.2">Kabel Laut</text>
              <line x1="623" y1="212" x2="682" y2="206" stroke="var(--accent-mpls)" stroke-width="3"></line>
              <line x1="623" y1="240" x2="682" y2="246" stroke="var(--border-strong)" stroke-width="2" stroke-dasharray="5 4"></line>
              <rect x="682" y="190" width="174" height="32" rx="6" fill="var(--bg-elevated)" stroke="var(--accent-mpls)"></rect>
              <text x="769" y="210" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-weight="700">SG Utama (~22 ms)</text>
              <rect x="682" y="230" width="174" height="32" rx="6" fill="var(--bg-elevated)" stroke="var(--border-subtle)"></rect>
              <text x="769" y="250" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">HK Backup (~48 ms)</text>
            </g>

            ${badgeCircle(480, 56, 1, spot, 'var(--status-up)')}
            ${badgeCircle(480, 142, 2, spot, 'var(--status-warn)')}
            ${badgeCircle(480, 224, 3, spot, 'var(--accent-mpls)')}
          </svg>
        `
      },
      {
        label: 'Gangguan CDN Tromboning (Bocor ke SG!)',
        callouts: [
          { num: 1, title: 'Sesi BGP On-Net CDN Mati', desc: 'Prefix spesifik /24 dari rak CDN lokal menghilang dari tabel CORE-BACKBONE.' },
          { num: 2, title: 'Jatuh ke Default Route 0.0.0.0/0', desc: 'Tanpa rute /24, trafik video YouTube ikut tersedot ke pipa IGW Singapura yang mahal!' },
          { num: 3, title: 'Dampak di Pelanggan & NOC', desc: 'Latency melonjak dari 2 ms menjadi 28 ms & pipa kabel laut penuh sesak (WO-04!).' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 275" role="img" aria-label="Ilustrasi CDN Tromboning ketika BGP CDN lokal mati sehingga trafik streaming bocor ke kabel laut Singapura">
            ${rackIcon(30, 110, 126, 56, 'CPE Pelanggan', 'Streaming Video', 'var(--accent-primary)', 'var(--accent-primary)')}
            <line x1="156" y1="138" x2="210" y2="138" stroke="var(--status-down)" stroke-width="4"></line>
            ${rackIcon(210, 102, 150, 72, 'CORE-BACKBONE', 'Tidak ada /24 CDN!', 'var(--status-down)', 'var(--status-down)')}

            <!-- Dead CDN link -->
            <g class="${zoneCls(spot, 1)}">
              <path d="M 360 122 L 505 62" stroke="var(--status-down)" stroke-width="3.5" stroke-dasharray="6 5" fill="none"></path>
              <circle cx="430" cy="92" r="15" fill="var(--status-down)"></circle>
              <text x="430" y="97" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">&times;</text>
              <rect x="505" y="30" width="235" height="62" rx="10" fill="var(--bg-elevated)" stroke="var(--status-down)" stroke-dasharray="5 4"></rect>
              <text x="622" y="57" text-anchor="middle" fill="var(--status-down)" font-size="10.5" font-weight="700">On-Net CDN Lokal (BGP DOWN)</text>
              <text x="622" y="75" text-anchor="middle" fill="var(--text-muted)" font-size="9">Tidak bisa menerima trafik</text>
            </g>

            <!-- Leaked red path to SG -->
            <g class="${zoneCls(spot, 2)}">
              <path d="M 360 154 C 425 215, 455 215, 505 215" stroke="var(--status-down)" stroke-width="5.5" fill="none"></path>
              <path d="M 360 154 C 425 215, 455 215, 505 215" class="illus-flow-line" stroke="#fff" stroke-width="1.8" fill="none"></path>
              <rect x="372" y="218" width="124" height="20" rx="4" fill="var(--status-down-soft)" stroke="var(--status-down)"></rect>
              <text x="434" y="232" text-anchor="middle" fill="var(--status-down)" font-size="8.8" font-weight="700">FALLBACK 0.0.0.0/0</text>
            </g>

            <g class="${zoneCls(spot, 3)}">
              <rect x="505" y="176" width="340" height="72" rx="10" fill="var(--status-down-soft)" stroke="var(--status-down)" stroke-width="2"></rect>
              <text x="675" y="201" text-anchor="middle" fill="var(--status-down)" font-size="11" font-weight="700">IGW → KABEL LAUT SINGAPURA (OVERLOAD!)</text>
              <text x="675" y="219" text-anchor="middle" fill="var(--text-primary)" font-size="9.5">Trafik streaming lokal muter ke luar negeri!</text>
              <text x="675" y="235" text-anchor="middle" fill="var(--text-secondary)" font-size="9">Latency melonjak: 2 ms &rarr; 28 ms (Coba WO-04!)</text>
            </g>

            ${badgeCircle(488, 60, 1, spot, 'var(--status-down)')}
            ${badgeCircle(382, 198, 2, spot, 'var(--status-down)')}
            ${badgeCircle(830, 174, 3, spot, 'var(--status-down)')}
          </svg>
        `
      }
    ]
  },

  'mod-7': {
    title: 'Ilustrasi Panel Lampu SFP Optik & Tangga Diagnosis NOC',
    tabs: [
      {
        label: 'Panel Fisik Router: Lampu SFP Sehat vs LOS',
        callouts: [
          { num: 1, title: 'Status Sehat (Normal -14.2 dBm)', desc: 'Lampu LINK menyala hijau, LOS padam, dan daya terima RX antara -8 s.d. -20 dBm — lanjut cek Layer 2/3.' },
          { num: 2, title: 'Kabel FO Putus / Bending (LOS Merah)', desc: 'Jika lampu LOS merah berkedip dan RX di bawah -27 dBm (mis. -38.5 dBm), segera cek patch cord kuning / kirim teknisi FO!' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 250" role="img" aria-label="Perbandingan panel depan modul SFP router normal hijau dan gangguan LOS merah">
            <!-- Healthy SFP Panel -->
            <g class="${zoneCls(spot, 1)}">
              <rect x="28" y="34" width="394" height="184" rx="12" fill="var(--bg-elevated)" stroke="var(--status-up)" stroke-width="2"></rect>
              <rect x="28" y="34" width="394" height="34" rx="12" fill="var(--status-up-soft)"></rect>
              <text x="225" y="56" text-anchor="middle" fill="var(--status-up)" font-size="12" font-weight="700">&#10003; KONDISI NORMAL (up/up)</text>

              <!-- SFP Cage -->
              <rect x="64" y="96" width="120" height="70" rx="6" fill="var(--bg-terminal)" stroke="var(--border-strong)" stroke-width="2"></rect>
              <rect x="82" y="114" width="36" height="34" rx="3" fill="var(--status-warn)" opacity="0.85"></rect>
              <rect x="128" y="114" width="36" height="34" rx="3" fill="var(--status-warn)" opacity="0.85"></rect>
              <text x="124" y="185" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5" font-family="var(--font-mono)">SFP Gi0/0 (LC)</text>

              <!-- LEDs & DDM -->
              <circle cx="222" cy="112" r="7" fill="var(--status-up)"></circle>
              <text x="238" y="116" fill="var(--text-primary)" font-size="10.5" font-weight="700">LINK: HIJAU</text>
              <circle cx="222" cy="138" r="7" fill="var(--border-subtle)" stroke="var(--border-strong)"></circle>
              <text x="238" y="142" fill="var(--text-muted)" font-size="10.5">LOS: MATI</text>
              <rect x="210" y="158" width="186" height="38" rx="6" fill="var(--status-up-soft)" stroke="var(--status-up)"></rect>
              <text x="303" y="175" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-family="var(--font-mono)" font-weight="700">RX Power: -14.2 dBm</text>
              <text x="303" y="189" text-anchor="middle" fill="var(--status-up)" font-size="8.8">Normal (-8 s.d. -20 dBm)</text>
            </g>

            <!-- Faulty SFP Panel -->
            <g class="${zoneCls(spot, 2)}">
              <rect x="458" y="34" width="394" height="184" rx="12" fill="var(--bg-elevated)" stroke="var(--status-down)" stroke-width="2"></rect>
              <rect x="458" y="34" width="394" height="34" rx="12" fill="var(--status-down-soft)"></rect>
              <text x="655" y="56" text-anchor="middle" fill="var(--status-down)" font-size="12" font-weight="700">&#9888; GANGGUAN FISIK (down/down)</text>

              <!-- SFP Cage -->
              <rect x="494" y="96" width="120" height="70" rx="6" fill="var(--bg-terminal)" stroke="var(--status-down)" stroke-width="2"></rect>
              <rect x="512" y="114" width="36" height="34" rx="3" fill="var(--status-warn)" opacity="0.4"></rect>
              <rect x="558" y="114" width="36" height="34" rx="3" fill="var(--status-warn)" opacity="0.4"></rect>
              <text x="554" y="185" text-anchor="middle" fill="var(--status-down)" font-size="9.5" font-family="var(--font-mono)">NO SIGNAL (LOS)</text>

              <!-- LEDs & DDM -->
              <circle cx="652" cy="112" r="7" fill="var(--border-subtle)" stroke="var(--border-strong)"></circle>
              <text x="668" y="116" fill="var(--text-muted)" font-size="10.5">LINK: MATI</text>
              <circle cx="652" cy="138" r="7" fill="var(--status-down)"></circle>
              <text x="668" y="142" fill="var(--status-down)" font-size="10.5" font-weight="700">LOS: MERAH KEDIP</text>
              <rect x="640" y="158" width="186" height="38" rx="6" fill="var(--status-down-soft)" stroke="var(--status-down)"></rect>
              <text x="733" y="175" text-anchor="middle" fill="var(--text-primary)" font-size="10" font-family="var(--font-mono)" font-weight="700">RX Power: -38.5 dBm</text>
              <text x="733" y="189" text-anchor="middle" fill="var(--status-down)" font-size="8.8">Cek kabel FO / konektor!</text>
            </g>

            ${badgeCircle(44, 50, 1, spot, 'var(--status-up)')}
            ${badgeCircle(474, 50, 2, spot, 'var(--status-down)')}
          </svg>
        `
      },
      {
        label: '4 Anak Tangga Diagnosis NOC (L1 → BGP)',
        callouts: [
          { num: 1, title: 'Tangga 1: Fisik (Layer 1)', desc: 'Pastikan status interface up/up dan redaman SFP normal sebelum menyalahkan konfigurasi routing!' },
          { num: 2, title: 'Tangga 2: Demarkasi (Layer 2)', desc: 'Cek C-VLAN/S-VLAN QinQ, MAC address terpelajari, dan ping size 1500 df-bit untuk isu MTU.' },
          { num: 3, title: 'Tangga 3: IP & Routing (Layer 3)', desc: 'Ping IP P2P /30 dulu, lalu cek show ip route di kedua arah (forward & return path).' },
          { num: 4, title: 'Tangga 4: OSPF / BGP / CDN', desc: 'Pastikan OSPF Full, BGP Established, Route-Target VRF cocok, serta cek arah pipa CDN vs IGW.' }
        ],
        renderSvg: (spot) => `
          <svg class="illus-svg" viewBox="0 0 880 250" role="img" aria-label="Empat anak tangga diagnosis sistematis NOC dari Layer 1 fisik hingga BGP dan policy CDN">
            <g class="${zoneCls(spot, 1)}">
              <rect x="30" y="148" width="186" height="72" rx="10" fill="var(--status-down-soft)" stroke="var(--status-down)" stroke-width="2"></rect>
              <text x="123" y="176" text-anchor="middle" fill="var(--status-down)" font-size="11" font-weight="700">1. LAYER 1 (FISIK)</text>
              <text x="123" y="196" text-anchor="middle" fill="var(--text-primary)" font-size="9.5">up/up? RX dBm aman?</text>
            </g>

            <path d="M 216 170 L 238 148" stroke="var(--border-strong)" stroke-width="2.5"></path>

            <g class="${zoneCls(spot, 2)}">
              <rect x="238" y="112" width="186" height="72" rx="10" fill="var(--accent-qinq-soft)" stroke="var(--accent-qinq)" stroke-width="2"></rect>
              <text x="331" y="140" text-anchor="middle" fill="var(--accent-qinq)" font-size="11" font-weight="700">2. LAYER 2 (VLAN)</text>
              <text x="331" y="160" text-anchor="middle" fill="var(--text-primary)" font-size="9.5">QinQ? MAC? MTU 1500?</text>
            </g>

            <path d="M 424 134 L 446 112" stroke="var(--border-strong)" stroke-width="2.5"></path>

            <g class="${zoneCls(spot, 3)}">
              <rect x="446" y="76" width="186" height="72" rx="10" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" stroke-width="2"></rect>
              <text x="539" y="104" text-anchor="middle" fill="var(--accent-primary)" font-size="11" font-weight="700">3. LAYER 3 (IP/RIB)</text>
              <text x="539" y="124" text-anchor="middle" fill="var(--text-primary)" font-size="9.5">Ping /30 &amp; rute balik?</text>
            </g>

            <path d="M 632 98 L 654 76" stroke="var(--border-strong)" stroke-width="2.5"></path>

            <g class="${zoneCls(spot, 4)}">
              <rect x="654" y="40" width="194" height="72" rx="10" fill="var(--status-up-soft)" stroke="var(--status-up)" stroke-width="2"></rect>
              <text x="751" y="68" text-anchor="middle" fill="var(--status-up)" font-size="11" font-weight="700">4. OSPF / BGP / EDGE</text>
              <text x="751" y="88" text-anchor="middle" fill="var(--text-primary)" font-size="9.5">Full? VRF RT? Pipa CDN?</text>
            </g>

            ${badgeCircle(46, 148, 1, spot, 'var(--status-down)')}
            ${badgeCircle(254, 112, 2, spot, 'var(--accent-qinq)')}
            ${badgeCircle(462, 76, 3, spot, 'var(--accent-primary)')}
            ${badgeCircle(670, 40, 4, spot, 'var(--status-up)')}
          </svg>
        `
      }
    ]
  }
};

export function renderModuleIllustration(mountEl, moduleId, ctx) {
  const def = ILLUSTRATIONS[moduleId];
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
          <span class="illus-kicker">Visualisasi Konsep &amp; Kabel Lapangan</span>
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

      <div class="illus-stage">
        ${activeTab.renderSvg(st.spot)}
      </div>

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
        <strong>Sorotan Bagian ${activeCallout.num}:</strong> ${esc(activeCallout.desc)}
      </div>
    </section>
  `;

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
      renderModuleIllustration(mountEl, moduleId, ctx);
    });
  });

  mountEl.querySelectorAll('.illus-badge').forEach((badge) => {
    badge.addEventListener('click', () => {
      st.spot = Number(badge.dataset.spot);
      renderModuleIllustration(mountEl, moduleId, ctx);
    });
  });
}
