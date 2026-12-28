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
    duration: '28 mnt',
    title: 'Memahami IP Address, Subnetting WAN & Cara Kerja Tabel Routing dari Nol',
    subtitle: 'Panduan lengkap dari nol untuk pemula Fixed Telco: cara membaca alamat IPv4, arti garis miring (/30, /29, /24), alasan Leased Line butuh 2 blok IP, hingga cara membaca dan menguji Tabel Routing langkah demi langkah.',
    analogy: 'Bayangkan jaringan komputer seperti layanan pengiriman paket pos. Alamat IPv4 adalah alamat lengkap tujuan (misalnya Kompleks Sudirman Nomor 10). Garis miring (/24, /29, /30) adalah batas antara "Nama Kompleks" dan "Nomor Rumah". Nah, Router adalah petugas sortir paket yang memegang sebuah buku panduan bernama Tabel Routing (Routing Table). Tugas router bukan menghafal seluruh kota di dunia, melainkan cukup membaca "Kompleks Tujuan" pada paket lalu mengopernya ke petugas tetangga terdekat (Next-Hop) yang paling tahu jalan ke sana.',
    targetTopologyId: 'topo-ll',
    sections: [
      {
        heading: '1. Apa Itu IP Address Sebenarnya? (Analogi Kompleks Perumahan & Nomor Rumah)',
        paragraphs: [
          'Setiap perangkat yang terhubung ke jaringan — mulai dari laptop kantor, server, firewall, hingga port di router Telco — wajib memiliki alamat unik yang disebut IP Address (contoh: 203.130.10.2). Alamat IPv4 selalu terdiri dari 4 angka yang dipisahkan titik, di mana setiap angka bernilai antara 0 sampai 255.',
          'Di balik layar, komputer sebenarnya menyimpan alamat tersebut dalam bentuk angka biner (0 dan 1). Setiap satu bagian angka mewakili 8 bit, sehingga total panjang satu alamat IPv4 adalah 4 × 8 = 32 bit. Kabar baiknya: dalam pekerjaan sehari-hari di Fixed Telco, Anda akan selalu melihat satu IP terbagi menjadi dua bagian penting — Bagian Nama Kompleks (Network) dan Bagian Nomor Rumah (Host). Tugas Router adalah mengantar paket berpindah antar-kompleks (antar-Network).'
        ],
        bullets: [
          'IP Privat (Lokal dalam Gedung): Alamat gratis yang boleh dipakai bebas di jaringan internal kantor (LAN), seperti 192.168.x.x, 10.x.x.x, dan 172.16.x.x s.d. 172.31.x.x. Karena dipakai oleh jutaan gedung di seluruh dunia secara bersamaan, IP privat tidak bisa langsung digunakan di internet publik.',
          'IP Publik (Resmi Global): Alamat unik sedunia yang diatur oleh lembaga pengelola IP (di kawasan Asia Pasifik oleh APNIC), contohnya 203.130.10.2 atau 103.50.20.10. Pada layanan Corporate Leased Line, pelanggan menyewa IP Publik dari Telco agar server, CCTV, atau VPN kantornya bisa diakses langsung dari luar negeri.'
        ]
      },
      {
        heading: '2. Apa Arti Garis Miring (/24, /29, /30, /31) dan Kenapa Ada 2 IP yang "Tidak Boleh Dipakai"?',
        paragraphs: [
          'Saat melihat tulisan 203.130.10.0/30, angka setelah garis miring (/30) disebut Prefix atau CIDR. Fungsi garis miring ini sederhana: ia adalah garis pembatas yang memberi tahu router berapa banyak bit dari kiri (dari total 32 bit) yang menjadi Nama Kompleks (Network). Sisanya (32 dikurangi angka prefix) otomatis dipakai untuk Nomor Rumah (Host).',
          'Cara hitung cepat tanpa pusing: cukup hitung sisa bit = 32 − prefix, lalu pangkatkan 2. Contoh: untuk /30, sisa bitnya 32 − 30 = 2 bit → 2² = 4 alamat total. Untuk /29, sisa bitnya 32 − 29 = 3 bit → 2³ = 8 alamat total. Untuk /24, sisa bitnya 32 − 24 = 8 bit → 2⁸ = 256 alamat total.',
          'Kenapa pada subnet biasa jumlah IP yang boleh dipasang ke perangkat selalu dikurangi 2? Karena 2 alamat dipakai untuk keperluan sistem: (1) IP paling pertama disebut Network ID (ibarat plang nama kompleks di gerbang, contoh 203.130.10.0), dan (2) IP paling terakhir disebut Broadcast (ibarat pengeras suara untuk memanggil semua perangkat di kompleks itu sekaligus, contoh 203.130.10.3). Jadi untuk /30, yang boleh dipasang ke router hanyalah 2 IP di tengahnya (.1 dan .2).'
        ],
        table: {
          headers: ['Prefix (CIDR)', 'Subnet Mask', 'Total Alamat', 'Bisa Dipakai (Usable)', 'Kegunaan Nyata di Fixed Telco'],
          rows: [
            ['/32', '255.255.255.255', '1 IP', '1 IP (tepat 1 mesin)', 'Alamat Loopback router (identitas OSPF / Next-Hop BGP) atau rute 1 host spesifik'],
            ['/31 (RFC 3021)', '255.255.255.254', '2 IP', '2 IP (tanpa buang Net/Bcast)', 'Standar modern link kabel P2P PE–CE untuk menghemat 50% IPv4 publik'],
            ['/30', '255.255.255.252', '4 IP', '2 IP (.1 dan .2)', 'Standar klasik link kabel WAN Point-to-Point Leased Line (PE Telco ↔ CE Pelanggan)'],
            ['/29', '255.255.255.248', '8 IP', '6 IP', 'Blok IP Publik Corporate kecil (Firewall, Web Server, Mail Server, VPN)'],
            ['/28', '255.255.255.240', '16 IP', '14 IP', 'Blok IP Publik Corporate menengah / kantor pusat'],
            ['/24', '255.255.255.0', '256 IP', '254 IP', 'Ukuran LAN satu lantai & batas prefix IPv4 terkecil di tabel BGP Global / IGW'],
            ['/0 (0.0.0.0/0)', '0.0.0.0', 'Semua IPv4', 'Default Route', 'Rute sapu jagat: "untuk alamat mana pun yang tidak tertulis khusus di tabel"']
          ]
        }
      },
      {
        heading: '3. Pertanyaan Paling Sering Pemula Telco: "Kenapa Pelanggan Leased Line Dikasih DUA Blok IP (/30 dan /29)?"',
        paragraphs: [
          'Saat menerima dokumen aktivasi (Work Order / BAST) pelanggan Corporate Leased Line, pemula hampir selalu bingung karena tertulis dua blok IP yang benar-benar berbeda — misalnya IP WAN Point-to-Point: 203.130.10.0/30 dan Blok IP Publik Pelanggan: 103.50.20.8/29. Kenapa tidak disatukan saja?',
          'Alasannya sangat logis: kabel fiber optik dari gedung Sentral Telco (router PE) menuju ruang server pelanggan (router CE) hanya menghubungkan 2 lubang port SFP saja. Karena itu, jembatan kecil di antara keduanya cukup diberi subnet /30 (203.130.10.1 dipasang di port PE Telco, dan 203.130.10.2 dipasang di port SFP WAN router CE pelanggan). Dengan cara ini Telco tidak membuang-buang IP publik.',
          'Sementara itu, blok 103.50.20.8/29 (berisi 6 IP usable: .9 sampai .14) dipasang di belakang router CE (sisi LAN pelanggan) untuk dibagikan ke Firewall, Web Server, Mail Server, atau server aplikasi perusahaan. Supaya dunia internet bisa menjangkau server tersebut, router PE Telco menyimpan satu catatan penting: "Jika ada paket menuju kompleks 103.50.20.8/29, oper saja lewat jembatan 203.130.10.2!"'
        ],
        tip: {
          label: 'Tips Praktik di Lapangan (Membaca Work Order)',
          text: 'Cara tercepat membedakan keduanya di lembar order: subnet /30 atau /31 selalu dipasang di port WAN (ujung kabel fiber optik antar router PE dan CE), sedangkan blok /29 atau /28 selalu berada di sisi LAN pelanggan (port RJ45 menuju switch/firewall pelanggan).'
        }
      },
      {
        heading: '4. Apa Itu Tabel Routing (Routing Table) dan Dari Mana Isinya Berasal?',
        paragraphs: [
          'Router tidak memiliki "peta ajaib" seluruh dunia di dalam ingatannya. Setiap kali ada paket masuk ke salah satu port, router hanya membaca alamat IP Tujuan (Destination IP) pada amplop paket tersebut, lalu membuka buku direktori di dalam memorinya yang bernama Tabel Routing (dalam istilah resmi disebut RIB — Routing Information Base).',
          'Isi buku direktori ini hanyalah daftar baris aturan sederhana: "Kalau ada paket ke kompleks X, oper ke tetangga Y lewat lubang port Z." Jika tidak ada satu pun baris yang cocok — dan router juga tidak punya jalur cadangan Default Route (0.0.0.0/0) — maka router langsung membuang paket tersebut (DROP) dan pengirim akan menerima pesan Destination Host Unreachable atau Request Timed Out.'
        ],
        table: {
          headers: ['Kode Huruf', 'Nama Sumber Rute', 'Dari Mana Rute Ini Masuk ke Otak Router?', 'Contoh di Jaringan Telco'],
          rows: [
            ['C', 'Connected', 'Otomatis muncul sendiri saat Anda memasang IP di port dan status kabelnya UP.', 'Link WAN 203.130.10.0/30 yang langsung menempel di port router.'],
            ['L', 'Local (/32)', 'Otomatis dibuat router (Cisco IOS modern) khusus untuk alamat IP dirinya sendiri.', '203.130.10.1/32 pada port PE.'],
            ['S', 'Static Route', 'Diketik manual satu per satu oleh engineer di CLI router.', 'Rute balik di PE menuju blok publik /29 pelanggan Leased Line.'],
            ['S*', 'Default Route (0.0.0.0/0)', 'Tanda bintang (*) artinya "jalur sapu jagat" untuk semua tujuan lain yang tak terdaftar.', 'Default route di router CE pelanggan mengarah ke PE Telco.'],
            ['O', 'OSPF (Dynamic IGP)', 'Dipelajari otomatis lewat obrolan antar-router di dalam satu jaringan Telco sendiri.', 'Jalur Ring Metro-Ethernet 10G/1G antar sentral POP.'],
            ['B', 'BGP (Dynamic EGP)', 'Dipelajari otomatis antar-operator ISP, ke On-Net CDN, IXP, dan kabel laut internasional.', 'Rute prefix internet global atau pelanggan Corporate Dual-Homing.']
          ]
        }
      },
      {
        heading: '5. Cara Membaca Satu Baris Tabel Routing dari Kiri ke Kanan (Tanpa Bingung!)',
        paragraphs: [
          'Ketika engineer mengetik perintah show ip route di Cisco (display ip routing-table di Huawei, atau /ip route print di MikroTik), mungkin awalnya terlihat seperti barisan angka yang membingungkan. Padahal setiap baris punya susunan yang selalu sama! Mari bedah satu baris nyata berikut ini:',
          'O   103.50.10.0/24 [110/20] via 203.130.10.2, 01:15:30, GigabitEthernet0/0'
        ],
        bullets: [
          'Kode Huruf (O): Sumber informasinya — huruf O berarti rute ini didapat dari protokol dinamis OSPF.',
          'Prefix Tujuan (103.50.10.0/24): Kompleks alamat tujuan yang dicakup oleh baris ini (yakni IP 103.50.10.0 sampai 103.50.10.255).',
          'Angka Pertama [110/...] — Administrative Distance (AD): Nilai tingkat kepercayaan terhadap sumber rute tersebut. Semakin KECIL angkanya, semakin dipercaya! Nilai default Cisco: Connected = 0, Static = 1, eBGP = 20, OSPF = 110, iBGP = 200. (Hati-hati di router Huawei: istilahnya Preference, dengan Direct = 0, OSPF = 10, Static = 60!)',
          'Angka Kedua [.../20] — Metric / Cost: Nilai ongkos atau jarak tempuh menuju tujuan menurut protokol itu (di OSPF dihitung dari kecepatan fiber). Semakin KECIL, semakin cepat/dekat jalurnya.',
          'via 203.130.10.2 (Next-Hop): Ini prinsip estafet! Router tidak perlu tahu rute sampai benua lain — ia cukup tahu siapa IP router tetangga terdekat yang harus menerima operan paket ini selanjutnya.',
          'GigabitEthernet0/0 (Exit Interface): Lubang port fisik di badan router tempat kabel menuju Next-Hop tadi dicolokkan.'
        ]
      },
      {
        heading: '6. Tiga Aturan Emas Cara Router Memilih Jalan Saat Ada Banyak Rute yang Cocok',
        paragraphs: [
          'Di jaringan nyata, sering sekali satu alamat IP tujuan — misalnya 103.50.10.55 — ternyata cocok dengan 3 baris sekaligus di tabel routing: baris 0.0.0.0/0, baris 103.50.0.0/16, dan baris 103.50.10.0/24. Router tidak pernah bingung atau lempar koin! Router selalu memakai 3 aturan seleksi ketat secara berurutan dari nomor 1 ke nomor 3:'
        ],
        bullets: [
          'Urutan 1 — Longest Prefix Match (LPM / Paling Spesifik Menang Mutlak!): Bandingkan angka garis miringnya terlebih dahulu (/32 > /30 > /29 > /24 > /16 > /0). Semakin besar angkanya, semakin sempit & spesifik alamatnya — dan baris itu LANGSUNG MENANG, mengalahkan nilai AD sekecil apa pun!',
          'Urutan 2 — Administrative Distance (AD) Terkecil (Hanya Jika Panjang "/" Seri!): Jika ada dua baris dengan panjang prefix yang persis sama (misal sama-sama 103.50.10.0/24), barulah router memilih sumber yang lebih dipercaya (AD paling kecil, contoh Static AD 1 mengalahkan OSPF AD 110).',
          'Urutan 3 — Metric / Cost Terkecil (Jika Panjang "/" DAN AD Sama-Sama Seri!): Jika prefix dan protokolnya kembar (misal dua rute OSPF 103.50.10.0/24), router memilih angka Metric terkecil (misal fiber 10G Cost 20 mengalahkan 1G Cost 100). Jika Cost-nya juga persis sama, router membagi beban rata ke kedua jalur (ECMP Load Balancing).'
        ],
        tip: {
          label: 'Jebakan Terbesar Pemula & Ujian Cisco CCNA!',
          text: 'Jangan pernah langsung memilih rute Static hanya karena AD-nya 1! Jika ada rute Static 103.50.0.0/16 [1/0] dan rute OSPF 103.50.10.0/24 [110/20], lalu ada paket menuju 103.50.10.55, pemenangnya tetap OSPF /24 karena /24 lebih spesifik (24 bit cocok) dibandingkan /16 (hanya 16 bit cocok). Coba buktikan langsung di simulasi interaktif di bawah ini!'
        }
      }
    ],
    cliSnippet: `! Contoh output nyata "show ip route" di PE Telco (dibaca untuk tujuan 103.50.10.55)
C   203.130.10.0/30 is directly connected, Gi0/1/0    ! Link kabel WAN P2P (PE .1 ↔ CE .2)
S   103.50.20.8/29  [1/0]   via 203.130.10.2          ! Rute balik ke blok server /29 pelanggan
O   103.50.10.0/24  [110/20] via 10.0.0.2, Gi0/0/1    ! MENANG! (/24 paling spesifik, kalahkan /16!)
O   103.50.10.0/24  [110/100] via 10.0.0.6, Gi0/0/2   ! Kalah Metric (100 > 20) — jalur cadangan 1G
S   103.50.0.0/16   [1/0]   via 10.0.0.1, Gi0/0/0     ! Kalah LPM (/16 < /24 meski AD 1!)
B*  0.0.0.0/0       [20/0]  via 172.16.0.1, Ten0/0/0  ! Default Route (sapu jagat ke Internet)`,
    quizzes: [
      {
        id: 'm2-q1',
        question: 'Pada lembar aktivasi Corporate Leased Line tertulis WAN 203.130.10.0/30 (PE=.1, CE=.2) dan Blok Publik 103.50.20.8/29. Di manakah kedua blok IP ini dipasang?',
        options: [
          'Keduanya dipasang bersama-sama di port LAN menuju switch karyawan',
          '/30 di kabel WAN P2P antar port SFP PE–CE; blok /29 di sisi LAN pelanggan (firewall/server) di belakang CE',
          '/29 dipasang di kabel WAN PE–CE, lalu /30 diberikan ke server pelanggan',
          'Subnet /30 dipakai sebagai alamat broadcast saja'
        ],
        correct: 1,
        explanation: 'Link kabel P2P antar router PE dan CE hanya butuh 2 IP usable (/30 atau /31) agar hemat IP publik. Sedangkan blok /29 (6 IP usable) ditaruh di belakang CE untuk perangkat server/firewall pelanggan.'
      },
      {
        id: 'm2-q2',
        question: 'Perhatikan baris tabel routing Cisco berikut:\nO  103.50.10.0/24 [110/20] via 203.130.10.2, GigabitEthernet0/0\n\nApakah arti angka [110/20] dan alamat 203.130.10.2?',
        options: [
          '110 = bandwidth (Mbps), 20 = jumlah VLAN, 203.130.10.2 = IP tujuan akhir',
          '110 = Administrative Distance (kepercayaan OSPF), 20 = Metric/Cost jalur, 203.130.10.2 = Next-Hop (router penerima operan berikutnya)',
          '110 = nomor kabel, 20 = latency (ms), 203.130.10.2 = Broadcast Address',
          '110 = Metric, 20 = AD, 203.130.10.2 = alamat DNS'
        ],
        correct: 1,
        explanation: 'Dalam format Cisco [AD/Metric], angka pertama (110) adalah Administrative Distance OSPF (semakin kecil semakin dipercaya), angka kedua (20) adalah Metric/Cost (semakin kecil semakin cepat), dan "via" menunjukkan IP Next-Hop tetangga terdekat.'
      },
      {
        id: 'm2-q3',
        question: 'Router memiliki rute Static ke 103.50.0.0/16 (AD 1) dan rute OSPF ke 103.50.10.0/24 (AD 110). Untuk paket tujuan 103.50.10.55, rute mana yang dipilih?',
        options: ['Static /16 karena AD 1 lebih kecil dari 110', 'OSPF /24 karena Longest Prefix Match (/24 lebih spesifik daripada /16)', 'Load balancing 50/50 di antara keduanya', 'Paket di-drop karena konflik protokol'],
        correct: 1,
        explanation: 'Aturan emas #1 router adalah Longest Prefix Match (prefix paling panjang/spesifik selalu menang mutlak). Nilai AD baru dibandingkan jika dua rute memiliki panjang garis miring (/) yang sama persis.'
      },
      {
        id: 'm2-q4',
        question: 'Kapan router menggunakan Default Route (0.0.0.0/0), dan berapa jumlah IP usable pada link point-to-point modern /31 (RFC 3021)?',
        options: [
          'Default route dipakai untuk semua trafik; /31 memiliki 0 IP usable',
          'Default route dipakai jika tidak ada prefix lain yang lebih spesifik; /31 memiliki 2 IP usable (hemat 50% IPv4 publik)',
          'Default route hanya untuk DNS; /31 memiliki 4 IP usable',
          'Default route menggantikan Connected route; /31 memiliki 1 IP usable'
        ],
        correct: 1,
        explanation: 'Karena 0.0.0.0/0 panjang prefix-nya 0 bit, ia selalu menjadi pilihan terakhir ("sapu jagat") bila tidak ada rute lebih spesifik. Sementara RFC 3021 (/31) mengizinkan 2 IP dipakai langsung di link P2P tanpa membuang Network dan Broadcast.'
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
