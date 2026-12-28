export default {
  id: 'mod-8',
  number: 8,
  level: 'Mahir (Produk B2B)',
  duration: '30 mnt',
  title: 'Produk B2B Lanjutan: SD-WAN & Anti-DDoS (Managed Security)',
  subtitle: 'Dua produk yang kini jadi tulang punggung bisnis Fixed B2B: SD-WAN untuk mengelola jaringan antar-cabang secara pintar di atas banyak jenis link, dan Anti-DDoS untuk melindungi link pelanggan dari serangan banjir trafik.',
  analogy: 'SD-WAN seperti aplikasi navigasi pintar untuk kurir perusahaan: ia memantau kemacetan semua jalan (MPLS, internet, 4G) dan otomatis memilih jalan terbaik untuk tiap jenis paket. Anti-DDoS seperti pos satpam di jalan masuk kota: saat ribuan mobil palsu menyerbu gerbang, semua mobil dialihkan dulu ke pos pemeriksaan, yang jahat dibuang, yang asli dipersilakan lanjut.',
  targetTopologyId: 'topo-b2b-sec',
  sections: [
    {
      heading: '1. Kenapa SD-WAN Lahir? Masalah Nyata Perusahaan Multi-Cabang',
      paragraphs: [
        'Bayangkan retail dengan 200 toko. Dulu semua toko disambung lewat MPLS L3VPN (Modul 5) — aman dan stabil, tetapi mahal per Mbps dan butuh waktu berminggu-minggu untuk memasang satu cabang baru. Sementara itu aplikasi kantor makin banyak yang pindah ke cloud (Microsoft 365, Google Workspace, ERP SaaS). Kalau semua trafik toko dipaksa memutar ke kantor pusat lewat MPLS dulu baru keluar ke internet, jaringan pusat padat dan aplikasi terasa lambat.',
        'SD-WAN (Software-Defined Wide Area Network) menjawab masalah ini. Idenya: perusahaan boleh memakai banyak jenis link sekaligus — MPLS, Leased Line, broadband fiber murah, bahkan 4G/5G — lalu sebuah perangkat pintar di setiap cabang memilih link terbaik untuk setiap aplikasi, dikelola dari satu dasbor pusat. Murah, cepat dipasang, dan tahan gangguan.'
      ],
      bullets: [
        'Underlay: Jalan fisiknya — link MPLS, Leased Line, broadband, atau LTE yang dibeli dari Telco/ISP. Underlay tetap memakai routing biasa yang sudah Anda pelajari.',
        'Overlay: Terowongan virtual terenkripsi (biasanya IPsec atau VXLAN) yang dibangun SD-WAN di atas underlay, sehingga semua cabang tampak seperti satu jaringan privat walau lewat internet publik.',
        'Edge / CPE SD-WAN: Perangkat di tiap cabang yang membangun tunnel, mengukur kualitas link, dan memilih jalur per aplikasi.',
        'Controller / Orchestrator: Otak terpusat (dasbor) tempat engineer menulis kebijakan sekali, lalu disebar ke semua edge secara otomatis (Zero-Touch Provisioning).'
      ]
    },
    {
      heading: '2. Cara Kerja SD-WAN: Mengukur, Memilih, dan Pindah Otomatis',
      paragraphs: [
        'Setiap edge terus mengirim paket probe kecil melalui tiap tunnel untuk mengukur tiga hal: latency (waktu tempuh), jitter (naik-turunnya waktu tempuh), dan packet loss (persentase paket hilang). Hasilnya dibandingkan dengan SLA aplikasi. Panggilan suara/video (VoIP, Zoom) sensitif pada jitter dan loss, sehingga butuh jalur paling stabil, sedangkan unduhan pembaruan perangkat lunak toleran dan bisa memakai link murah.',
        'Ketika link utama memburuk walau belum putus total (disebut brownout — loss naik, latency melonjak), routing biasa tidak sadar karena port masih up. SD-WAN sadar karena ia mengukur kualitas, bukan sekadar status kabel. Dalam hitungan detik, trafik penting dipindahkan ke link lain, tanpa pelanggan perlu menelepon NOC.'
      ],
      table: {
        headers: ['Jenis Trafik', 'Sensitivitas', 'Kebijakan SD-WAN yang Lazim'],
        rows: [
          ['Suara / video call', 'Sangat sensitif jitter dan loss', 'Pilih link dengan loss < 1%, jitter rendah (biasanya MPLS/Leased Line)'],
          ['ERP / transaksi kasir', 'Sensitif putus', 'Link utama + failover otomatis sub-detik'],
          ['SaaS (M365, Google)', 'Butuh jalur langsung', 'Local Internet Breakout di cabang, tidak memutar ke pusat'],
          ['Backup / update massal', 'Toleran', 'Link broadband murah atau 4G cadangan']
        ]
      },
      tip: {
        label: 'Jebakan Lapangan: Overhead Tunnel',
        text: 'Tunnel IPsec menambah header sekitar 50–73 byte. Jika MTU tidak diturunkan (atau MSS clamping tidak dipasang), paket besar terfragmentasi atau dibuang — gejalanya mirip masalah MTU QinQ di Modul 5: ping kecil lancar, transfer file besar macet.'
      }
    },
    {
      heading: '3. SD-WAN vs MPLS L3VPN: Pilih yang Mana?',
      paragraphs: [
        'SD-WAN tidak otomatis menggantikan MPLS. Di banyak proyek perusahaan besar, hasil akhirnya hibrida: MPLS atau Leased Line tetap dipakai untuk trafik kritis, sementara broadband internet menambah kapasitas murah. Bagi Telco, SD-WAN adalah produk bernilai tambah: Telco menjual Managed SD-WAN lengkap dengan edge, controller, dan monitoring 24 jam dari NOC.'
      ],
      table: {
        headers: ['Aspek', 'MPLS L3VPN', 'SD-WAN'],
        rows: [
          ['Jenis link', 'Satu jenis, link Telco', 'Campuran: MPLS, Leased Line, broadband, 4G/5G'],
          ['Biaya per Mbps', 'Tinggi', 'Lebih rendah (memakai broadband)'],
          ['Pemasangan cabang baru', 'Hitungan minggu', 'Hitungan hari (Zero-Touch)'],
          ['Pemilihan jalur', 'Berdasarkan rute (BGP/OSPF)', 'Berdasarkan kualitas dan jenis aplikasi'],
          ['Jaminan kualitas end-to-end', 'SLA Telco kuat', 'Tergantung kualitas underlay; MPLS tetap untuk kelas kritis'],
          ['Keamanan', 'Privat karena terisolasi VRF', 'Terenkripsi IPsec di atas internet publik']
        ]
      }
    },
    {
      heading: '4. Anti-DDoS: Apa Itu Serangan DDoS dan Kenapa Link Pelanggan Bisa Mati?',
      paragraphs: [
        'DDoS (Distributed Denial of Service) adalah serangan banjir trafik dari ribuan perangkat yang terinfeksi (botnet — bisa berupa PC, kamera CCTV, atau router rumah yang diretas) menuju satu target. Tujuannya bukan mencuri data, melainkan membuat layanan tidak bisa dipakai. Bayangkan jalan menuju kantor Anda tiba-tiba dipenuhi ribuan mobil kosong sehingga pegawai dan tamu asli tidak bisa lewat.',
        'Pada layanan Leased Line 200 Mbps, serangan sebesar 5 Gbps membuat kabel pelanggan penuh 100% — bahkan firewall tercanggih milik pelanggan tidak berguna, karena kabelnya sudah macet sebelum paket sampai ke firewall. Itulah sebabnya perlindungan harus dilakukan di sisi Telco, sebelum trafik memasuki kabel pelanggan.'
      ],
      table: {
        headers: ['Jenis Serangan', 'Cara Kerja Singkat', 'Contoh', 'Yang Terdampak'],
        rows: [
          ['Volumetrik', 'Membanjiri bandwidth dengan trafik besar', 'UDP flood, amplifikasi DNS/NTP/Memcached', 'Kapasitas link (kabel penuh)'],
          ['Protokol / State', 'Menghabiskan tabel koneksi perangkat', 'SYN flood, ACK flood', 'Firewall, load balancer'],
          ['Layer Aplikasi (L7)', 'Banyak permintaan web tampak sah', 'HTTP GET flood ke halaman login', 'Server web / aplikasi']
        ]
      }
    },
    {
      heading: '5. Tiga Senjata Telco Melawan DDoS: ACL, RTBH, dan Scrubbing',
      paragraphs: [
        'Pertama, deteksi. Router edge mengirim data NetFlow/sFlow ke sistem deteksi yang mengenali lonjakan abnormal (misalnya tiba-tiba 4 Gbps UDP ke satu IP). Setelah terdeteksi, ada tiga tingkat respons yang bisa dipilih.',
        'ACL / Rate-limit memblokir atau membatasi trafik berdasarkan pola sederhana (port, protokol). Cepat, tetapi kasar. RTBH (Remotely Triggered Black Hole) memakai BGP untuk menyuruh semua router edge membuang semua trafik menuju satu IP korban — kabel selamat, tetapi IP korban tetap mati (penyerang tetap menang untuk IP itu). Karena itu RTBH adalah pilihan terakhir.',
        'Scrubbing adalah solusi premium. Telco mengiklankan prefix korban (misalnya /24 atau /32) lewat BGP ke Scrubbing Center, sehingga seluruh trafik menuju korban dibelokkan ke sana. Perangkat scrubbing menyaring: trafik serangan dibuang, trafik bersih (clean traffic) dikembalikan ke pelanggan lewat tunnel GRE atau jalur bersih khusus. Layanan sah tetap berjalan meski sedang diserang.'
      ],
      table: {
        headers: ['Metode', 'Cara Kerja', 'Kelebihan', 'Kekurangan'],
        rows: [
          ['ACL / Rate-limit', 'Filter port/protokol di router edge', 'Murah, cepat dipasang', 'Kasar, bisa memblokir trafik sah'],
          ['RTBH (Blackhole)', 'BGP community menyuruh semua edge membuang trafik ke IP korban', 'Menyelamatkan link dan pelanggan lain', 'IP korban tetap tidak bisa diakses'],
          ['Scrubbing (Clean Pipe)', 'Dialihkan lewat BGP ke pusat pembersihan, lalu dikembalikan bersih', 'Layanan tetap hidup saat diserang', 'Biaya lebih tinggi, tambahan latency kecil']
        ]
      },
      tip: {
        label: 'Model Layanan yang Dijual',
        text: 'Always-On: semua trafik selalu lewat scrubbing (perlindungan instan, biaya lebih tinggi). On-Demand: baru dialihkan saat serangan terdeteksi atau pelanggan menelepon NOC (lebih murah, ada jeda beberapa menit). Selalu tanyakan jenis SLA mitigasi (time-to-mitigate) saat mengisi Work Order.'
      }
    },
    {
      heading: '6. Menyatukan Semuanya: Paket Managed B2B Lengkap',
      paragraphs: [
        'Dalam proposal ke pelanggan besar, produk-produk di Modul 1–8 biasanya dirangkai: Leased Line atau DIA sebagai jalur utama, MPLS L3VPN atau L2VPN untuk antar-cabang, SD-WAN untuk cabang kecil dan efisiensi cloud, serta Anti-DDoS untuk melindungi jalur internet. Memahami cara tiap produk bekerja membuat Anda bisa menjawab pertanyaan teknis pelanggan dengan meyakinkan dan merancang troubleshooting yang cepat.'
      ],
      bullets: [
        'Bank: Leased Line DIA + Anti-DDoS Always-On + MPLS L3VPN ke ratusan cabang.',
        'Retail: SD-WAN hibrida (broadband murah + 4G cadangan) + Local Internet Breakout untuk kasir cloud.',
        'Game / E-commerce: IP Transit + BGP + Anti-DDoS Scrubbing karena sering menjadi target serangan.'
      ]
    }
  ],
  cliSnippet: `! ===== RTBH di Router Edge Telco (Cisco IOS) =====
! 1) Rute statis ke Null0 sebagai "next-hop lubang hitam"
ip route 192.0.2.1 255.255.255.255 Null0
!
! 2) Saat IP korban 103.50.20.10 diserang, NOC mengiklankannya via BGP
!    dengan next-hop 192.0.2.1 dan community blackhole (65000:666)
route-map RTBH permit 10
 set ip next-hop 192.0.2.1
 set community 65000:666
router bgp 65000
 network 103.50.20.10 mask 255.255.255.255 route-map RTBH
!
! ===== Pengalihan Scrubbing (konsep) =====
! Iklankan /24 korban dari Scrubbing Center dengan prefix yang lebih spesifik
! atau Local-Pref lebih tinggi, lalu kembalikan trafik bersih lewat tunnel GRE.
interface Tunnel100
 description CLEAN-PIPE-KE-CUSTOMER-A
 tunnel source Loopback0
 tunnel destination 203.130.10.2
!
! ===== SD-WAN (konsep tunnel IPsec + SLA) =====
! Pada edge SD-WAN, kebijakan ditulis di controller, bukan di CLI tiap cabang:
!   App VoIP  -> link dengan loss < 1%, jitter < 30 ms
!   App Backup -> broadband murah`,
  quizzes: [
    {
      id: 'm8-q1',
      question: 'Pada SD-WAN, apa yang dimaksud dengan underlay dan overlay?',
      options: [
        'Underlay = tunnel terenkripsi, overlay = kabel fisik',
        'Underlay = jalan fisik (MPLS/broadband/4G), overlay = tunnel virtual terenkripsi di atasnya',
        'Underlay = controller, overlay = edge',
        'Keduanya sama'
      ],
      correct: 1,
      explanation: 'Underlay adalah jaringan transport nyata dari ISP/Telco, sedangkan overlay adalah tunnel virtual (IPsec/VXLAN) yang dibangun SD-WAN di atasnya.'
    },
    {
      id: 'm8-q2',
      question: 'Link MPLS cabang masih up/up tetapi packet loss 8% dan jitter tinggi sehingga VoIP terputus-putus. Keunggulan SD-WAN di sini?',
      options: [
        'Mengganti IP cabang secara otomatis',
        'Mengukur kualitas link (loss/latency/jitter) dan memindahkan trafik penting ke link lain otomatis',
        'Mematikan semua link',
        'Menurunkan AD static route'
      ],
      correct: 1,
      explanation: 'Routing biasa hanya melihat status port, sedangkan SD-WAN mengukur kualitas dan menangani brownout dengan memindahkan trafik per aplikasi.'
    },
    {
      id: 'm8-q3',
      question: 'Pelanggan Leased Line 200 Mbps diserang 5 Gbps. Kenapa firewall milik pelanggan tidak menyelamatkan?',
      options: [
        'Firewall tidak mengenali UDP',
        'Kabel WAN sudah penuh sebelum trafik mencapai firewall, jadi harus dimitigasi di sisi Telco',
        'Firewall hanya untuk IPv6',
        'Karena MTU terlalu besar'
      ],
      correct: 1,
      explanation: 'Serangan volumetrik menjenuhkan bandwidth link. Mitigasi harus dilakukan upstream di Telco (scrubbing/RTBH) sebelum masuk kabel pelanggan.'
    },
    {
      id: 'm8-q4',
      question: 'Apa kekurangan utama RTBH (Remotely Triggered Black Hole) dibanding Scrubbing?',
      options: [
        'Tidak bisa memakai BGP',
        'IP korban tetap tidak dapat diakses karena semua trafiknya dibuang, termasuk yang sah',
        'Membutuhkan MPLS',
        'Menaikkan Local Preference'
      ],
      correct: 1,
      explanation: 'RTBH menyelamatkan link dan pelanggan lain, tetapi IP korban tetap mati. Scrubbing membuang trafik jahat dan meneruskan trafik bersih sehingga layanan tetap hidup.'
    }
  ]
};
