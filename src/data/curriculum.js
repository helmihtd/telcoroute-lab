/**
 * 7 Structured Modules: From Fixed Telco Zero to Corporate Connectivity,
 * Carrier Edge (On-Net CDN / IXP / International IGW), and CCNA Readiness.
 */

export const CURRICULUM_MODULES = [
  {
    id: 'mod-1',
    number: 1,
    level: 'Dasar',
    duration: '12 mnt',
    title: 'Anatomi Jaringan Fixed Telco & Katalog Layanan Corporate',
    subtitle: 'Memahami rantai perangkat dari CPE pelanggan hingga Core Backbone, IGW, IXP, dan perbedaan produk Leased Line vs L2VPN vs L3VPN.',
    analogy: 'Bayangkan jaringan Fixed Telco seperti sistem jalan tol nasional. Kabel fiber optik di depan gedung pelanggan adalah gerbang tol (Last-Mile), Metro-Ethernet adalah jalan lingkar kota tempat semua kantor digabung, PE-Router adalah gerbang pemeriksaan karcis & identitas pelanggan, P-Core adalah jalur bebas hambatan antar-kota, dan IGW/IXP/CDN adalah terminal tujuan ke mal lokal maupun bandara internasional.',
    targetTopologyId: 'topo-edge',
    sections: [
      {
        heading: 'Rantai Perangkat Fixed Telco (Hulu ke Hilir)',
        bullets: [
          'CPE / CE (Customer Premises Equipment): Router atau switch yang berada di ruang server pelanggan (mis. Cisco ISR, MikroTik CCR, Huawei NetEngine kecil).',
          'Access / Last-Mile: Kabel fiber optik dari gedung pelanggan ke Sentral Telco (POP/STO). Untuk Corporate biasanya Fiber Point-to-Point aktif; untuk retail rumah memakai GPON/FTTH (ONT → ODP → OLT).',
          'Metro-Ethernet Aggregation (Metro-SW): Switch berkapasitas besar (10G/100G) yang mengumpulkan trafik pelanggan dengan VLAN/QinQ menuju router PE.',
          'PE (Provider Edge) vs BRAS/BNG: PE melayani pelanggan Corporate (Static, BGP, L2VPN, MPLS L3VPN). BRAS/BNG mengakhiri sesi PPPoE/IPoE broadband retail.',
          'P-Core Backbone: Router berkecepatan sangat tinggi yang hanya meneruskan label MPLS antar kota tanpa mengintip tabel IP pelanggan.',
          'Service Edge (On-Net CDN, IXP, IGW): Titik keluar trafik menuju server cache CDN lokal di DC kita, pertukaran trafik domestik (IIX/OpenIXP), dan kabel laut internasional (IGW).'
        ]
      },
      {
        heading: 'Katalog Layanan Corporate yang Wajib Dikenali',
        table: {
          headers: ['Layanan', 'Layer Kerja Telco', 'Siapa Pegang Routing?', 'Contoh Pesanan Pelanggan'],
          rows: [
            ['Dedicated Leased Line (DIA)', 'Layer 3 (IPv4/IPv6)', 'Telco beri IP WAN /30 & blok publik /29; pelanggan arahkan default route ke PE', 'Kantor bank/enterprise butuh internet simetris 1:1 200 Mbps'],
            ['L2VPN (Metro-E / Clear Channel)', 'Layer 2 (VLAN / QinQ)', 'Pelanggan sendiri (Telco seperti kabel LAN virtual panjang)', 'HQ Jakarta ke Data Center/DRC dengan IP VLAN sendiri'],
            ['MPLS L3VPN (IP-VPN)', 'Layer 3 (VRF + MPLS)', 'Telco tukar rute dengan tiap cabang via eBGP/Static di dalam VRF terisolasi', 'Perbankan/retail 50 cabang butuh jalur privat aman antar cabang'],
            ['IP Transit / Uplink Internasional', 'Layer 3 (BGP Full Table)', 'ISP/Enterprise punya ASN & blok /24 sendiri untuk iklan rute ke dunia', 'ISP lokal membeli kapasitas uplink global ke Singapura/HK']
          ]
        }
      }
    ],
    cliSnippet: `! Gambaran demarkasi klasik di sisi PE Telco
interface GigabitEthernet0/1/0.100
 description CUST-CORP-A | SID: LL-2026-001 | 200Mbps
 encapsulation dot1Q 100
 ip address 203.130.10.1 255.255.255.252`,
    quizzes: [
      {
        id: 'm1-q1',
        question: 'Pelanggan bank ingin menghubungkan HQ Jakarta ke DRC Bekasi seolah-olah terhubung satu switch LAN agar dapat mengatur VLAN dan routing sendiri tanpa campur tangan tabel IP Telco. Layanan apa yang paling tepat?',
        options: ['Dedicated Internet Access (DIA)', 'L2VPN (Metro-Ethernet / Clear Channel)', 'FTTH Broadband PPPoE', 'NAT Overload'],
        correct: 1,
        explanation: 'L2VPN (Metro-E / QinQ / VPWS) bekerja di Layer 2 sehingga Telco hanya meneruskan frame Ethernet/VLAN pelanggan tanpa membaca atau mengatur tabel IP routing pelanggan.'
      },
      {
        id: 'm1-q2',
        question: 'Perangkat Fixed Telco manakah yang bertugas meneruskan paket berkecepatan tinggi menggunakan MPLS Label Swap tanpa menyimpan tabel IPv4 pelanggan?',
        options: ['ONT', 'CPE', 'P-Core Router', 'Switch Akses Kantor'],
        correct: 2,
        explanation: 'P (Provider) Core Router di backbone MPLS hanya melihat label terluar (LFIB) untuk Swap Label dengan cepat, sementara tabel IP/VRF pelanggan cukup berada di PE Router.'
      }
    ]
  },
  {
    id: 'mod-2',
    number: 2,
    level: 'Dasar',
    duration: '15 mnt',
    title: 'IPv4, Subnetting WAN (/30, /31, /29) & Cara Kerja Tabel Routing',
    subtitle: 'Memahami alokasi IP Leased Line di lapangan serta tiga aturan emas router: Longest Prefix Match, AD, dan Metric.',
    analogy: 'Saat paket tiba di router, router bekerja seperti kurir yang melihat buku alamat. Kalau ada dua instruksi — "semua surat ke Indonesia kirim ke Jakarta (0.0.0.0/0)" dan "surat ke Jl. Sudirman No.5 kirim langsung ke kurir lokal (/24)" — kurir pasti memilih alamat yang paling spesifik dulu (Longest Prefix Match)!',
    targetTopologyId: 'topo-ll',
    sections: [
      {
        heading: 'Standar Subnetting Fixed Telco di Lapangan',
        bullets: [
          '/30 (4 IP, 2 Usable): Standar klasik link WAN Point-to-Point PE–CPE (mis. 203.130.10.1 PE dan 203.130.10.2 CPE).',
          '/31 (2 IP, 2 Usable — RFC 3021): Standar Telco modern untuk menghemat IPv4 publik karena tidak membuang alamat Network & Broadcast.',
          '/29 (8 IP, 6 Usable) & /28 (16 IP, 14 Usable): Blok IP publik tambahan yang disewakan ke server/firewall Corporate (dirutekan ke IP WAN CPE).',
          '/24 (256 IP): Prefix IPv4 paling kecil yang diterima di tabel BGP global / Uplink Internasional.'
        ]
      },
      {
        heading: 'Urutan Keputusan Router (Wajib Hafal untuk CCNA!)',
        bullets: [
          '1. Longest Prefix Match (LPM): Prefix terpanjang (/32 > /24 > /16 > /0) SELALU menang, mengalahkan protokol apa pun (bahkan jika AD lebih besar!).',
          '2. Administrative Distance (AD — Cisco) / Route Preference (Huawei): Jika panjang prefix sama persis, router memilih sumber rute paling terpercaya (Connected 0, Static 1, eBGP 20, OSPF 110, iBGP 200).',
          '3. Metric / Cost: Jika prefix dan AD sama, router memilih cost/metric terkecil (mis. OSPF 10G Cost 10 mengalahkan 1G Cost 100).'
        ]
      }
    ],
    cliSnippet: `! Contoh klasik jebakan CCNA — mana yang dipilih untuk tujuan 103.50.10.5?
O   103.50.10.0/24 [110/20] via 10.0.0.2   <-- MENANG! (/24 lebih spesifik)
S   103.50.0.0/16  [1/0]   via 10.0.0.1   <-- Kalah meski Static AD 1!
S*  0.0.0.0/0      [1/0]   via 203.130.10.1`,
    quizzes: [
      {
        id: 'm2-q1',
        question: 'Router memiliki rute Static ke 103.10.0.0/16 (AD 1) dan rute OSPF ke 103.10.5.0/24 (AD 110). Untuk paket tujuan 103.10.5.20, rute mana yang dipilih?',
        options: ['Static /16 karena AD 1 lebih kecil dari 110', 'OSPF /24 karena Longest Prefix Match (/24 > /16)', 'Load balancing 50/50', 'Paket di-drop'],
        correct: 1,
        explanation: 'Aturan #1 router adalah Longest Prefix Match (prefix terpanjang). Nilai Administrative Distance (AD) hanya dibandingkan jika kedua rute memiliki panjang prefix yang persis sama.'
      },
      {
        id: 'm2-q2',
        question: 'Berapa jumlah IP usable di link point-to-point modern /31 (RFC 3021) dan mengapa ISP menyukainya?',
        options: ['0 IP usable', '1 IP usable', '2 IP usable (menghemat 50% IPv4 publik dibanding /30)', '4 IP usable'],
        correct: 2,
        explanation: 'RFC 3021 mengizinkan keduanya dipakai langsung oleh PE dan CPE pada link point-to-point sehingga tidak ada IP yang terbuang untuk Network/Broadcast.'
      }
    ]
  },
  {
    id: 'mod-3',
    number: 3,
    level: 'Dasar–Menengah',
    duration: '14 mnt',
    title: 'Static Routing, Default Route & Aktivasi Leased Line',
    subtitle: 'Praktik menyambungkan rute dua arah CPE–PE, Floating Static failover, mencegah routing loop, dan penggunaan Null0.',
    analogy: 'Komunikasi jaringan itu seperti kirim surat dengan perangko balasan. Jika CPE pelanggan sudah tahu cara mengirim surat ke PE Telco (default route), tetapi PE lupa menulis rute balik ke blok IP publik pelanggan, surat sampai ke tujuan tetapi balasannya hilang di jalan (Asymmetric Blackhole)!',
    targetTopologyId: 'topo-ll',
    sections: [
      {
        heading: 'Checklist Aktivasi Dedicated Leased Line (DIA)',
        bullets: [
          'Konfigurasi IP WAN /30 atau /31 di interface PE Telco dan CPE Pelanggan hingga bisa saling ping (Layer 1–2 & ARP aman).',
          'Pasang Default Route di CPE: ip route 0.0.0.0 0.0.0.0 <IP-WAN-PE> agar semua trafik keluar masuk ke Telco.',
          'Pasang Static Route Balik di PE: ip route <Blok-Publik-/29-Pelanggan> <IP-WAN-CPE> agar balasan dari internet tahu jalan pulang ke pelanggan.',
          'Gunakan Floating Static Route (mis. AD 250) sebagai link cadangan otomatis jika link utama DOWN.'
        ]
      },
      {
        heading: 'Bahaya Routing Loop & Trik Blackhole Null0',
        bullets: [
          'Routing Loop terjadi bila Router A mengarahkan paket ke B, lalu B mengarahkan kembali ke A untuk prefix yang sama — TTL turun terus hingga 0 (Request Timed Out).',
          'Di Telco, blok IP pelanggan sering dipasang static route ke Null0 (ip route 103.50.20.0 255.255.255.248 Null0) di router Core agar IP yang sedang tidak terpakai langsung dibuang, bukan berputar lewat default route.'
        ]
      }
    ],
    cliSnippet: `! Di router PE Telco (rute balik ke blok /29 pelanggan):
ip route 103.50.20.0 255.255.255.248 203.130.10.2

! Di router CPE Pelanggan (default route utama + backup floating AD 250):
ip route 0.0.0.0 0.0.0.0 203.130.10.1
ip route 0.0.0.0 0.0.0.0 203.130.99.1 250`,
    quizzes: [
      {
        id: 'm3-q1',
        question: 'Pelanggan baru mengeluh bisa mengirim paket keluar (outbound terlihat masuk di server tujuan), tetapi tidak pernah menerima balasan. Link WAN /30 status UP dan ping ke IP PE sukses. Penyebab paling sering adalah?',
        options: ['Kabel fiber putus total', 'PE Telco lupa menambahkan static route balik menuju blok IP /29 pelanggan', 'TTL default terlalu kecil', 'Interface loopback down'],
        correct: 1,
        explanation: 'Default route di CPE sudah mengantar trafik ke luar, tetapi tanpa rute balik ke /29 pelanggan di router PE, paket balasan akan gagal menemukan jalur kembali ke CPE.'
      },
      {
        id: 'm3-q2',
        question: 'Untuk membuat Floating Static Route sebagai backup dari rute OSPF (AD 110), berapa nilai AD minimal yang harus diberikan?',
        options: ['AD 1', 'AD 20', 'AD 100', 'Lebih besar dari 110 (misal AD 200 atau 250)'],
        correct: 3,
        explanation: 'Floating Static Route harus memiliki nilai AD lebih tinggi (kurang dipercaya) daripada rute utama agar baru muncul di RIB saat rute OSPF utama menghilang.'
      }
    ]
  },
  {
    id: 'mod-4',
    number: 4,
    level: 'Menengah',
    duration: '16 mnt',
    title: 'Dynamic IGP: OSPF di Ring Metro-Ethernet & Core Backbone',
    subtitle: 'Mengapa jaringan cincin fiber 10G/1G wajib memakai routing dinamis, siklus adjacency, serta penyesuaian Reference Bandwidth.',
    analogy: 'Jika Static Routing adalah peta cetak yang harus diubah manual setiap jalanan ditutup, maka OSPF adalah GPS lalu lintas real-time. Begitu kabel fiber 10G di sisi utara kota putus (terkena galian!), router tetangga langsung menyebarkan berita (LSA) dan dalam hitungan detik membelokkan seluruh trafik lewat Ring selatan 1G.',
    targetTopologyId: 'topo-ring',
    sections: [
      {
        heading: 'Siklus Hidup OSPF Neighbor Adjacency',
        bullets: [
          'Down → Init → 2-Way (pemilihan DR/BDR di jaringan Ethernet multi-access) → ExStart/Exchange (tukar ringkasan LSDB) → Loading → Full.',
          'Syarat wajib neighbor membentuk Full: Area ID sama, Subnet/Mask sama, Hello/Dead timer sama, MTU sama, dan Autentikasi cocok.',
          'Catatan lapangan klasik: OSPF nyangkut di state EXSTART biasanya disebabkan perbedaan MTU antar dua ujung link Metro-E!'
        ]
      },
      {
        heading: 'Jebakan Klasik OSPF Cost pada Jaringan Fiber 10G & 100G',
        bullets: [
          'Rumus default Cisco: Cost = Reference Bandwidth (100 Mbps) / Bandwidth Interface.',
          'Akibatnya link 100 Mbps, 1G, dan 10G sama-sama mendapat Cost = 1! Router tidak bisa membedakan pipa cepat 10G vs backup 1G.',
          'Solusi wajib di Telco: naikkan Reference Bandwidth, misal auto-cost reference-bandwidth 100000 (100 Gbps), atau atur cost eksplisit (ip ospf cost 10 di 10G, cost 100 di 1G).'
        ]
      }
    ],
    cliSnippet: `! Penyesuaian Reference Bandwidth agar 10G lebih diutamakan daripada 1G
router ospf 1
 router-id 10.255.0.1
 auto-cost reference-bandwidth 100000
 network 10.0.0.0 0.0.255.255 area 0`,
    quizzes: [
      {
        id: 'm4-q1',
        question: 'Mengapa pada konfigurasi default Cisco IOS tanpa mengubah auto-cost reference-bandwidth, link 10G dan 1G sama-sama memiliki OSPF Cost 1?',
        options: ['Karena OSPF hanya membaca latency', 'Karena reference bandwidth default Cisco hanya 100 Mbps dan cost minimal adalah 1', 'Karena area 0 mengunci cost ke 1', 'Karena fiber optik tidak punya bandwidth'],
        correct: 1,
        explanation: 'Dengan reference bandwidth default 100 Mbps, 100/10000 dan 100/1000 sama-sama dibulatkan menjadi 1. Menaikkannya ke 100000 Mbps membuat 10G = 10 dan 1G = 100.'
      },
      {
        id: 'm4-q2',
        question: 'Di lapangan, dua router PE yang terhubung melalui jalur Metro-E stuck pada status OSPF EXSTART/EXCHANGE. Apa penyebab paling umum yang harus dicek pertama?',
        options: ['BGP ASN berbeda', 'Mismatch MTU antara dua interface router', 'Password enable berbeda', 'Loopback belum dipasang'],
        correct: 1,
        explanation: 'Pada fase ExStart/Exchange, router saling bertukar Database Description (DBD). Perbedaan ukuran MTU (misal akibat overhead QinQ) akan membuat paket DBD ditolak dan adjacency stuck.'
      }
    ]
  },
  {
    id: 'mod-5',
    number: 5,
    level: 'Menengah–Mahir',
    duration: '20 mnt',
    title: 'Praktik Corporate: L2VPN (Metro-E QinQ) vs MPLS L3VPN (VRF)',
    subtitle: 'Membedah dua layanan tulang punggung korporat terbesar di Fixed Telco — double VLAN tag, isu MTU, VRF, RD/RT, dan label Push/Swap/Pop.',
    analogy: 'L2VPN QinQ itu seperti menyewa kontainer besi tersegel: Telco hanya menempelkan stiker rute luar (S-VLAN) di atas kotak pelanggan (C-VLAN) tanpa pernah membuka isinya. Sedangkan MPLS L3VPN seperti menyewa brankas khusus (VRF) di setiap gedung Telco: pelanggan Bank dan Retail boleh sama-sama memakai nomor loker 10.10.1.0/24 tanpa pernah tertukar karena setiap paket diberi label warna MPLS berbeda di jalan tol P-Core!',
    targetTopologyId: 'topo-l2vpn',
    sections: [
      {
        heading: 'L2VPN (Metro-Ethernet 802.1ad QinQ / VPWS)',
        bullets: [
          'Enkapsulasi Ganda (Double Tag): Frame dari pelanggan membawa C-VLAN (mis. VLAN 10). Switch Metro Telco menambahkan S-VLAN (mis. VLAN 2500) di bagian luar saat masuk (PUSH), meneruskan murni di Layer 2, lalu mencopotnya (POP) saat keluar ke cabang pelanggan.',
          'Karena Telco bekerja di Layer 2, nilai TTL IP TIDAK BERKURANG saat melintasi jaringan Metro Telco!',
          'Isu lapangan paling sering: (1) S-VLAN mismatch di salah satu ujung Metro; (2) MTU Baby Giant — tambahan 4 byte header QinQ membuat paket 1500B menjadi 1504B, sehingga port trunk Telco wajib diset MTU >= 1508 (biasanya 9000/9216 Jumbo Frame).'
        ]
      },
      {
        heading: 'MPLS L3VPN (VRF, RD, RT & Label Switching)',
        bullets: [
          'VRF (Virtual Routing and Forwarding): Tabel routing virtual terpisah per pelanggan korporat di router PE — memungkinkan VRF-BANK dan VRF-RETAIL sama-sama memakai subnet privat 10.10.1.0/24 di satu router yang sama.',
          'RD (Route Distinguisher): Penanda unik (mis. 65000:101) agar prefix identik menjadi unik di tabel MP-BGP (VPNv4).',
          'RT (Route Target): Tag kontrol impor/ekspor (route-target both 65000:101) yang menentukan cabang mana saja yang boleh saling menerima rute. Jika RT mismatch di salah satu PE, trafik antar cabang langsung terputus!',
          'Operasi Label di Backbone: PE Ingress melakukan PUSH label, P-Core melakukan SWAP label tanpa melihat IP pelanggan, dan PE Egress melakukan POP label.'
        ]
      }
    ],
    cliSnippet: `! Contoh L2VPN QinQ di Switch Metro Telco
interface GigabitEthernet0/1
 description UNI-CUST-CORP-L2VPN
 switchport mode dot1q-tunnel
 switchport access vlan 2500
 mtu 9216

! Contoh VRF pelanggan di PE MPLS L3VPN
ip vrf VRF-BANK-A
 rd 65000:101
 route-target export 65000:101
 route-target import 65000:101`,
    quizzes: [
      {
        id: 'm5-q1',
        question: 'Paket IP dengan TTL 64 dikirim dari CPE-HQ melewati 3 switch Metro-Ethernet L2VPN QinQ Telco menuju CPE-Cabang. Berapa nilai TTL saat tiba di port LAN CPE-Cabang?',
        options: ['61 (berkurang 3 di tiap switch)', '63 (berkurang 1 saat diterima router CPE-Cabang)', '64 (tetap 64 sepanjang jalur termasuk router)', '60'],
        correct: 1,
        explanation: 'Switch Metro-Ethernet L2VPN bekerja di Layer 2 sehingga TIDAK mengurangi TTL. TTL hanya berkurang 1 saat melewati hop Layer 3 (CPE-Cabang).'
      },
      {
        id: 'm5-q2',
        question: 'Pada layanan MPLS L3VPN, atribut mana yang menentukan apakah rute cabang Surabaya di-impor ke dalam tabel VRF pelanggan HQ Jakarta?',
        options: ['OSPF Hello Interval', 'Route-Target (RT) Import/Export', 'VLAN Native ID', 'Subnet Mask /30'],
        correct: 1,
        explanation: 'RD hanya membedakan prefix yang sama di VPNv4, sedangkan Route-Target (RT) adalah kebijakan komunitas BGP yang menentukan VRF mana yang meng-impor rute tersebut.'
      }
    ]
  },
  {
    id: 'mod-6',
    number: 6,
    level: 'Mahir',
    duration: '22 mnt',
    title: 'BGP Corporate, Uplink Internasional (IGW), IXP & On-Net CDN Kita',
    subtitle: 'Arsitektur nyata Service Edge ISP/Telco: memisahkan pipa CDN lokal murah/cepat, IXP domestik, dan kabel laut internasional (IGW).',
    analogy: 'Pikirkan jaringan Telco seperti gudang supermarket. Kalau pelanggan mencari air mineral populer (YouTube/Meta/Netflix), lebih cepat & murah ambil dari rak gudang lokal kita sendiri (On-Net CDN, 2 ms)! Untuk barang produk lokal antar-toko kita ke pasar induk kota (IIX/OpenIXP, 5 ms). Baru untuk barang impor dari luar negeri kita pesan lewat kargo internasional mahal melalui pelabuhan Singapura/Hong Kong (IGW, 22–48 ms)!',
    targetTopologyId: 'topo-edge',
    sections: [
      {
        heading: 'Mengapa Telco Memisahkan 3 Pipa Service Edge?',
        bullets: [
          'On-Net CDN Lokal (GGC, Akamai, Meta/FNA, Netflix OCA): Server cache ditanam langsung di Data Center kita. Latency ~1–3 ms dan TIDAK memakan kuota kapasitas kabel laut internasional yang sangat mahal!',
          'Peering Domestik (IIX / OpenIXP / NCIX): Pertukaran trafik antar-ISP dan konten lokal Indonesia (bank, e-commerce, instansi). Latency ~4–8 ms.',
          'Service Uplink Internasional (IGW — International Gateway): Koneksi BGP ke Tier-1 Global Transit melalui kabel laut utama (Singapura) & backup (Hong Kong). Dipakai untuk trafik luar negeri (AWS US, GitHub, Microsoft global) dengan biaya per Mbps jauh lebih mahal.'
        ]
      },
      {
        heading: 'Rekayasa BGP & Kasus Lapangan Paling Sering Terjadi',
        bullets: [
          'CDN Tromboning: Jika sesi BGP dengan CDN-Node lokal kita putus atau prefix spesifik /24 tidak teriklan, router Core otomatis mengikuti default route (0.0.0.0/0) ke Uplink Internasional Singapura! Akibatnya latency melonjak dari 2 ms ke 28 ms dan pipa internasional langsung penuh.',
          'Dual-Homing Corporate Active/Backup: Gunakan Local Preference (semakin TINGGI semakin dipilih) untuk mengendalikan trafik KELUAR (outbound), dan AS-Path Prepend (menambah jumlah ASN sendiri agar jalur terlihat lebih jauh) untuk mengendalikan trafik MASUK (inbound).',
          'Kebijakan Export Prefix Pelanggan: Blok publik /24 pelanggan BGP yang tidak di-advertise keluar melalui policy IGW akan menyebabkan paket sampai server luar tetapi balasannya mati (blackhole).'
        ]
      }
    ],
    cliSnippet: `! Policy BGP Dual-Homing Corporate: utamakan Link Utama (Local-Pref 200)
route-map RM-IN-PRIMARY permit 10
 set local-preference 200

! Perpanjang AS-Path pada jalur Backup agar trafik masuk memilih Link Utama
route-map RM-OUT-BACKUP permit 10
 set as-path prepend 65010 65010 65010`,
    quizzes: [
      {
        id: 'm6-q1',
        question: 'Pelanggan tiba-tiba mengeluh streaming YouTube melambat (latency naik dari 2 ms ke 28 ms) dan utilisasi pipa Uplink Internasional Singapura melonjak drastis. Fenomena apakah ini?',
        options: ['STP Blocking', 'CDN Tromboning (rute spesifik On-Net CDN hilang sehingga trafik lari ke default route IGW)', 'OSPF Area mismatch', 'ARP Poisoning'],
        correct: 1,
        explanation: 'Saat iklan prefix spesifik /24 dari cluster On-Net CDN lokal hilang, Longest Prefix Match akan jatuh ke default route 0.0.0.0/0 menuju Uplink Internasional (Singapura).'
      },
      {
        id: 'm6-q2',
        question: 'Pada koneksi Dual-Homing BGP Corporate, atribut manakah yang lazim digunakan untuk mengatur jalur KELUAR (outbound) dari jaringan kita ke dua upstream?',
        options: ['Local Preference (nilai tertinggi menang)', 'OSPF Router ID', 'S-VLAN QinQ', 'STP Bridge Priority'],
        correct: 0,
        explanation: 'Local Preference dibagikan ke seluruh router dalam AS sendiri (iBGP) dan menjadi penentu utama pemilihan jalur outbound (default 100; nilai lebih tinggi diutamakan).'
      }
    ]
  },
  {
    id: 'mod-7',
    number: 7,
    level: 'Sertifikasi & NOC',
    duration: '12 mnt',
    title: 'Metodologi Troubleshooting NOC & Strategi Lulus CCNA',
    subtitle: 'Checklist sistematis menangani tiket komplain Corporate dari Layer 1 hingga Layer 3 serta tips menghadapi soal skenario ujian 200-301.',
    analogy: 'Engineer berpengalaman tidak pernah menebak-nebak saat telepon komplain pelanggan berbunyi. Sama seperti dokter mengecek tensi dulu sebelum menyarankan operasi, engineer NOC selalu memeriksa berurutan dari Layer 1 (redaman optik/status port) → Layer 2 (MAC/VLAN/MTU) → Layer 3 (IP/RIB/Next-Hop) → BGP/Policy.',
    targetTopologyId: 'topo-dual',
    sections: [
      {
        heading: 'Urutan Cek Cepat Komplain Corporate (5 Menit Pertama)',
        bullets: [
          'Layer 1 (Fisik & Optik): Apakah interface up/up atau down/down? Cek RX/TX power SFP fiber (biasanya -8 s.d. -20 dBm normal; di bawah -27 dBm rawan flapping).',
          'Layer 2 (Demarkasi / VLAN): Pada L2VPN Metro-E, cek apakah C-VLAN & S-VLAN QinQ cocok di kedua ujung dan apakah MTU >= 1508/9216.',
          'Layer 3 (Subnet & Routing): Cek ping point-to-point /30 terlebih dahulu sebelum ping tujuan akhir. Periksa show ip route di kedua sisi (forward + return path!).',
          'Dinamis & Edge Policy: Cek state OSPF (Full?), state BGP (Established? Prefix diterima?), VRF Route-Target import/export, serta arah pipa On-Net CDN vs IGW.'
        ]
      },
      {
        heading: 'Strategi Menjawab Soal Routing Ujian Cisco CCNA 200-301',
        bullets: [
          'Selalu terapkan urutan: Longest Prefix Match → Lowest Administrative Distance → Lowest Metric. Jangan terkecoh AD kecil bila panjang prefix kalah!',
          'Latih kecepatan hitung subnet /30, /29, /28, /27, /26 di bawah 20 detik menggunakan tab Subnetting WAN.',
          'Biasakan membaca tabel output perintah Cisco (show ip route, show ip ospf neighbor, show ip interface brief) serta padanannya di Huawei & MikroTik.'
        ]
      }
    ],
    cliSnippet: `! Checklist 4 perintah andalan di Cisco IOS (padanan Huawei / MikroTik ada di Kamus)
show ip interface brief
show ip route <ip-tujuan>
show ip ospf neighbor
show ip bgp summary`,
    quizzes: [
      {
        id: 'm7-q1',
        question: 'Pelanggan Leased Line melapor koneksi total putus. Saat Anda mengecek PE Telco, status interface GigabitEthernet0/1/0 adalah "down/down". Layer mana yang pertama kali harus diinvestigasi?',
        options: ['BGP Local Preference', 'Layer 1 (kabel fiber cut, SFP rusak, atau CPE pelanggan mati listrik)', 'Route-Target VRF', 'Wildcard Mask OSPF'],
        correct: 1,
        explanation: 'Status down/down menandakan tidak ada sinyal fisik (Loss of Signal / LOS) pada kabel fiber optik, modul SFP, atau perangkat pelanggan dalam kondisi mati.'
      },
      {
        id: 'm7-q2',
        question: 'Di antara langkah troubleshooting berikut, manakah yang membuktikan masalah bukan di link fisik/WAN tetapi di sisi routing return-path?',
        options: ['Interface up/down', 'Ping ke IP WAN PE sukses, traceroute sampai tujuan, tetapi tidak ada balasan', 'SFP RX Power -40 dBm', 'Lampu power CPE padam'],
        correct: 1,
        explanation: 'Ping sukses antar IP point-to-point PE–CPE memastikan L1/L2 sehat. Paket sampai tujuan tanpa balasan biasanya mengindikasikan routing balik atau firewall/export policy.'
      }
    ]
  }
];
