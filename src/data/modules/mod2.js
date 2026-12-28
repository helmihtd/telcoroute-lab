export default {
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
  };
