/**
 * 18 Scenario-based Questions aligned with Cisco CCNA 200-301 & real Fixed Telco Corporate cases.
 */

export const EXAM_QUESTIONS = [
  {
    id: 'ex-1',
    domain: 'Routing Fundamentals & LPM',
    question: 'Router PE Telco memiliki tabel routing berikut:\n• C 103.50.0.0/16\n• S 103.50.20.0/24 [1/0] via 10.0.0.2\n• O 103.50.20.8/29 [110/20] via 203.130.10.2\n• S* 0.0.0.0/0 [1/0] via 172.16.0.1\n\nPaket menuju 103.50.20.10 akan diteruskan ke next-hop mana?',
    options: ['10.0.0.2 (Static AD 1)', '203.130.10.2 (OSPF /29)', '172.16.0.1 (Default Route)', 'Directly Connected'],
    correct: 1,
    explanation: 'Router selalu menerapkan Longest Prefix Match terlebih dahulu. /29 (103.50.20.8–15) mencakup IP 103.50.20.10 dan lebih spesifik daripada /24, /16, dan /0.'
  },
  {
    id: 'ex-2',
    domain: 'Routing Fundamentals & LPM',
    question: 'Sebuah router Cisco menerima prefix 192.0.2.0/24 dari tiga protokol berbeda secara bersamaan: Static (AD 1), eBGP (AD 20), dan OSPF (AD 110). Rute mana yang dipasang di tabel RIB?',
    options: ['eBGP karena paling stabil', 'OSPF karena cost dinamis', 'Static karena AD 1 paling kecil', 'Ketiganya di-load balance'],
    correct: 2,
    explanation: 'Saat panjang prefix sama (/24), Cisco memilih Administrative Distance terkecil. AD Static (1) < eBGP (20) < OSPF (110).'
  },
  {
    id: 'ex-3',
    domain: 'Routing Fundamentals & LPM',
    question: 'Perhatian jebakan multi-vendor! Pada router Huawei VRP (HCIA-Datacom), jika ada rute Static default preference (60) dan OSPF internal default preference (10) untuk prefix yang sama, mana yang dipilih?',
    options: ['Static (60)', 'OSPF (10)', 'Sama saja seperti Cisco', 'Drop paket'],
    correct: 1,
    explanation: 'Berbeda dari Cisco IOS (Static AD 1 < OSPF 110), di Huawei VRP nilai preference OSPF internal (10) lebih kecil daripada Static (60), sehingga OSPF menang!'
  },
  {
    id: 'ex-4',
    domain: 'WAN Subnetting & Leased Line',
    question: 'Pelanggan korporat memesan Dedicated Leased Line dengan link WAN 203.130.44.16/30. Jika interface PE Telco memakai .17, IP berapakah yang dipasang pada interface WAN router CPE?',
    options: ['203.130.44.16', '203.130.44.18', '203.130.44.19', '203.130.44.20'],
    correct: 1,
    explanation: 'Blok 203.130.44.16/30 terdiri dari .16 (Network), .17 (Usable #1 PE), .18 (Usable #2 CPE), dan .19 (Broadcast).'
  },
  {
    id: 'ex-5',
    domain: 'WAN Subnetting & Leased Line',
    question: 'Mengapa banyak ISP Fixed Telco beralih dari /30 ke /31 (RFC 3021) untuk link Point-to-Point PE–CPE?',
    options: ['Karena /31 mempercepat latency fiber optik', 'Karena /31 menyediakan 2 IP usable tanpa membuang Network & Broadcast (hemat 50% IPv4)', 'Karena /31 mendukung hingga 6 pelanggan', 'Karena /31 wajib untuk VLAN QinQ'],
    correct: 1,
    explanation: 'RFC 3021 mengizinkan subnet /31 pada link point-to-point memakai kedua alamat IP langsung, menghemat setengah ruang IPv4 publik ISP.'
  },
  {
    id: 'ex-6',
    domain: 'WAN Subnetting & Leased Line',
    question: 'Customer memesan blok IP publik tambahan untuk 10 server dan 1 firewall gateway (total 11 IP usable). Prefix CIDR terkecil yang tepat adalah?',
    options: ['/30 (2 usable)', '/29 (6 usable)', '/28 (14 usable)', '/27 (30 usable)'],
    correct: 2,
    explanation: '/29 hanya memuat 6 usable (kurang). /28 memuat 16 alamat total dikurangi 2 = 14 usable IP, cukup efisien untuk 11 perangkat.'
  },
  {
    id: 'ex-7',
    domain: 'Static Routing & Failover',
    question: 'Pelanggan Leased Line bisa mengirim paket ping keluar (tercatat sampai server tujuan) tetapi tidak menerima balasan. Link /30 UP. Konfigurasi apa yang kemungkinan besar terlewat saat provisioning?',
    options: ['Static route balik ke blok publik /29 pelanggan di router PE Telco', 'BGP AS-Path Prepend di CPE', 'OSPF Reference Bandwidth', 'DHCP Server di PE'],
    correct: 0,
    explanation: 'Komunikasi IP membutuhkan rute dua arah. Jika PE tidak memiliki rute balik menuju blok /29 pelanggan via IP WAN CPE, paket balasan akan ter-drop.'
  },
  {
    id: 'ex-8',
    domain: 'Static Routing & Failover',
    question: 'Engineer memasang `ip route 0.0.0.0 0.0.0.0 203.130.99.1 250` di CPE pelanggan yang sudah memakai eBGP (AD 20). Kapan rute static tersebut muncul di routing table?',
    options: ['Setiap saat bersama eBGP', 'Hanya saat rute default dari eBGP hilang/down', 'Tidak akan pernah dipakai', 'Menggantikan eBGP karena AD lebih besar'],
    correct: 1,
    explanation: 'Ini adalah Floating Static Route. Karena AD 250 > eBGP AD 20, rute ini disembunyikan saat normal dan otomatis naik sebagai backup bila jalur eBGP mati.'
  },
  {
    id: 'ex-9',
    domain: 'OSPF Ring Metro-E',
    question: 'Di topologi Ring Metro-Ethernet 10G (Utara) dan 1G (Selatan) dengan konfigurasi Cisco default tanpa ubah reference-bandwidth, mengapa router memilih jalur lewat 1G padahal 10G lebih cepat?',
    options: ['Karena 1G memiliki latency lebih besar', 'Karena default reference-bandwidth 100 Mbps membuat 10G dan 1G sama-sama ber-Cost 1', 'Karena OSPF melarang interface 10G', 'Karena AD 1G lebih kecil'],
    correct: 1,
    explanation: 'Cost = 100 / BW (Mbps), minimal 1. Baik 10G maupun 1G menghasilkan Cost 1 sehingga OSPF bisa memilih hop yang salah kecuali reference-bandwidth dinaikkan (mis. 100000).'
  },
  {
    id: 'ex-10',
    domain: 'OSPF Ring Metro-E',
    question: 'Status `show ip ospf neighbor` antara dua PE yang dihubungkan Metro-E terus nyangkut di `EXSTART/BDR`. Akar masalah paling klasik adalah?',
    options: ['Mismatch Subnet Mask', 'Mismatch MTU pada interface kedua PE', 'Mismatch Wildcard Mask', 'Link speed duplex half'],
    correct: 1,
    explanation: 'Pada state ExStart/Exchange, router bertukar paket DBD dengan cek MTU. Perbedaan MTU (mis. 1500 vs 9000 akibat QinQ) membuat adjacency gagal mencapai Full.'
  },
  {
    id: 'ex-11',
    domain: 'OSPF Ring Metro-E',
    question: 'Tahapan OSPF neighbor mana yang menandakan proses pertukaran LSDB sudah selesai dan kedua router siap menghitung SPF Dijkstra?',
    options: ['INIT', '2-WAY', 'EXSTART', 'FULL'],
    correct: 3,
    explanation: 'State FULL adalah kondisi stabil di mana LSDB kedua router sudah tersinkronisasi penuh.'
  },
  {
    id: 'ex-12',
    domain: 'L2VPN vs MPLS L3VPN',
    question: 'Pada layanan Corporate L2VPN (Metro-Ethernet 802.1ad QinQ), paket Ethernet 1500 byte dari pelanggan diberi tambahan S-VLAN outer tag 4 byte. Berapa minimal MTU trunk switch Metro agar paket besar tidak drop?',
    options: ['1492 byte', '1500 byte', 'Minimal 1504–1508 byte (rekomendasi Jumbo 9216)', '1280 byte'],
    correct: 2,
    explanation: 'Overhead 802.1ad QinQ menambah 4 byte di atas frame Ethernet standar (dan bisa +4 lagi jika double VLAN pelanggan). MTU wajib minimal 1504/1508 byte (umumnya diset 9216 di Telco).'
  },
  {
    id: 'ex-13',
    domain: 'L2VPN vs MPLS L3VPN',
    question: 'Perbedaan paling mendasar saat memantau nilai TTL IP paket ketika melintasi layanan L2VPN Metro-E vs MPLS L3VPN adalah?',
    options: ['Di L2VPN TTL turun di tiap switch Metro, di L3VPN tidak', 'Di L2VPN TTL TIDAK berkurang sepanjang switch Metro L2; di L3VPN TTL berkurang di hop PE/P-Core', 'Keduanya tidak pernah mengubah TTL', 'Keduanya mereset TTL ke 255'],
    correct: 1,
    explanation: 'Switch L2VPN beroperasi murni di Layer 2 (tidak membaca/mengubah header IP/TTL), sedangkan L3VPN meneruskan paket melalui router PE dan P-Core yang memproses TTL.'
  },
  {
    id: 'ex-14',
    domain: 'L2VPN vs MPLS L3VPN',
    question: 'Dua pelanggan korporat (Bank A dan Retail B) sama-sama memakai subnet privat 10.10.1.0/24 pada satu router PE Telco yang sama. Fitur apa yang mengisolasi tabel routing keduanya?',
    options: ['STP', 'VRF (Virtual Routing and Forwarding) dipadukan RD/RT pada MP-BGP', 'NAT Port Forwarding', 'Port Security'],
    correct: 1,
    explanation: 'VRF membuat tabel routing virtual terpisah per pelanggan di PE, sementara Route Distinguisher (RD) membuat prefix identik unik di tabel MP-BGP.'
  },
  {
    id: 'ex-15',
    domain: 'L2VPN vs MPLS L3VPN',
    question: 'Urutan aksi label MPLS yang benar ketika paket pelanggan bergerak dari PE-Jakarta → P-Core → PE-Surabaya adalah?',
    options: ['POP → PUSH → SWAP', 'SWAP → POP → PUSH', 'PUSH (PE-JKT) → SWAP (P-Core) → POP (PE-SBY)', 'PUSH → PUSH → DROP'],
    correct: 2,
    explanation: 'Ingress PE menambahkan label (PUSH), router backbone P-Core mengganti label (SWAP) berdasar LFIB tanpa baca IP, dan Egress PE mencopot label (POP).'
  },
  {
    id: 'ex-16',
    domain: 'BGP, On-Net CDN & IGW',
    question: 'Apa keuntungan utama Telco menempatkan server cache On-Net CDN lokal (GGC/Akamai/Meta) langsung di dalam Data Center sendiri dibanding mengambil via Uplink Internasional (IGW)?',
    options: ['Latency turun drastis (~1–3 ms) dan menghemat kapasitas pipa kabel laut internasional yang mahal', 'Mengganti fungsi OSPF di Metro', 'Membuat alamat IP menjadi privat otomatis', 'Menghilangkan kebutuhan VLAN'],
    correct: 0,
    explanation: 'Trafik populer (video, update OS, media sosial) disajikan langsung dari DC lokal dengan latency minimal tanpa menghabiskan bandwidth internasional berbiaya tinggi.'
  },
  {
    id: 'ex-17',
    domain: 'BGP, On-Net CDN & IGW',
    question: 'Sesi eBGP antara Core Telco dan cluster On-Net CDN Kita down sehingga prefix spesifik /24 CDN hilang dari RIB. Trafik streaming pelanggan tetap jalan namun latency melonjak dari 2 ms ke 28 ms. Mengapa?',
    options: ['Paket beralih ke default route 0.0.0.0/0 menuju Uplink Internasional (CDN Tromboning)', 'Switch switchport masuk mode error-disable', 'SFP berubah menjadi 10 Mbps', 'DNS berhenti bekerja'],
    correct: 0,
    explanation: 'Saat prefix spesifik /24 CDN menghilang, pencocokan LPM jatuh ke default route 0.0.0.0/0 menuju IGW Singapura sehingga trafik lokal muter ke luar negeri.'
  },
  {
    id: 'ex-18',
    domain: 'BGP, On-Net CDN & IGW',
    question: 'Perusahaan Dual-Homing ingin memaksa trafik KELUAR (outbound) lewat ISP Primary dan trafik MASUK (inbound) juga mengutamakan ISP Primary. Kombinasi atribut BGP yang paling tepat adalah?',
    options: ['Outbound: Local-Pref lebih tinggi di Primary | Inbound: AS-Path Prepend lebih panjang di Backup', 'Outbound: AS-Path Prepend | Inbound: VLAN ID', 'Keduanya cukup pakai STP Priority', 'Keduanya cukup pakai Static AD 1'],
    correct: 0,
    explanation: 'Local Preference mengendalikan jalur outbound di dalam AS kita (lebih tinggi menang), sedangkan AS-Path Prepend diumumkan ke luar untuk membuat jalur Backup terlihat lebih panjang bagi upstream.'
  },
  {
    id: 'ex-19',
    domain: 'SD-WAN & Anti-DDoS',
    question: 'Cabang retail memakai SD-WAN dengan underlay MPLS dan Broadband IPsec. Port MPLS masih up/up tetapi mengalami brownout (packet loss 8%, jitter 65 ms). Apa kelebihan SD-WAN, dan penyesuaian MTU apa yang wajib diperhatikan pada tunnel IPsec?',
    options: [
      'SD-WAN memindahkan aplikasi VoIP/ERP otomatis ke link sehat berdasar SLA probe; wajib sesuaikan MTU / TCP MSS clamping karena overhead IPsec (~50–73 byte)',
      'SD-WAN menunggu port MPLS down/down; MTU IPsec dinaikkan menjadi 9216 di internet publik',
      'SD-WAN mengganti IP privat cabang otomatis tanpa tunnel',
      'SD-WAN mematikan fitur routing BGP di semua perangkat'
    ],
    correct: 0,
    explanation: 'SD-WAN secara proaktif mengukur latency/loss/jitter (bukan sekadar link up/down) sehingga bisa merespons brownout dalam hitungan detik. Karena enkapsulasi IPsec menambah header ~50–73 byte, TCP MSS clamping mencegah paket besar macet.'
  },
  {
    id: 'ex-20',
    domain: 'SD-WAN & Anti-DDoS',
    question: 'Sebuah server e-commerce pelanggan Leased Line 200 Mbps diserang UDP flood 8 Gbps. Manakah perbedaan utama antara mitigasi BGP RTBH dan Anti-DDoS Scrubbing (Clean Pipe)?',
    options: [
      'RTBH membuang semua trafik ke IP korban (link selamat tapi layanan korban mati), sedangkan Scrubbing menyaring di pusat mitigasi lalu mengirim trafik bersih via GRE agar layanan tetap hidup',
      'RTBH menyaring trafik per aplikasi L7, sedangkan Scrubbing hanya menutup port BGP',
      'Keduanya bekerja di firewall pelanggan setelah kabel 200 Mbps penuh',
      'Scrubbing memutus koneksi MPLS cabang selamanya'
    ],
    correct: 0,
    explanation: 'RTBH (community blackhole) adalah tindakan darurat untuk menyelamatkan backbone ISP tetapi mengorbankan reachability IP korban. Scrubbing mengalihkan trafik via BGP ke Scrubbing Center lalu mengembalikan trafik bersih via tunnel GRE sehingga layanan tetap online.'
  }
];
