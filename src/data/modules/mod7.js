export default {
  id: 'mod-7',
  number: 7,
  level: 'Sertifikasi & NOC',
  duration: '24 mnt',
  title: 'Troubleshooting NOC Layer 1–4 & Strategi Lulus Sertifikasi CCNA',
  subtitle: 'Metode bottom-up, membaca status interface dan redaman optik, isolasi dengan ping bertahap, tabel gejala-penyebab-perintah, serta peta jalan CCNA/HCIA.',
  analogy: 'Troubleshooting seperti dokter: mulai dari pemeriksaan dasar (napas, nadi) sebelum menduga penyakit langka. Jangan langsung curiga BGP padahal kabelnya putus.',
  targetTopologyId: 'topo-dual',
  sections: [
    {
      heading: '1. Pola Pikir Engineer Andal: Jangan Menebak dari Tengah',
      paragraphs: [
        'Sebagian besar gangguan Fixed di lapangan berakar pada fisik (kabel, konektor, SFP) atau salah satu arah rute. Karena itu gunakan kerangka bottom-up OSI: periksa Layer 1 (fisik), lalu Layer 2 (VLAN/MTU), lalu Layer 3 (IP/rute), baru protokol (OSPF/BGP/VRF). Dengan urutan ini Anda tidak menghabiskan berjam-jam memeriksa BGP padahal kabelnya tertekuk.'
      ]
    },
    {
      heading: '2. Langkah 1: Cek Fisik dan Cahaya Fiber (Layer 1)',
      paragraphs: [
        'Baca status interface dengan teliti. up/up berarti fisik dan protokol sehat. down/down berarti tidak ada link: kabel putus, SFP mati, atau lampu LOS merah. administratively down berarti port dimatikan manual — belum diketik no shutdown.',
        'Redaman optik dibaca dari RX/TX Power SFP dalam satuan dBm (semakin mendekati nol semakin kuat). Rentang sehat sekitar -8 hingga -20 dBm. Sekitar -25 hingga -27 dBm sudah berbahaya (konektor kotor atau kabel tertekuk) dan menyebabkan packet loss. Lebih kecil dari -30 dBm sampai -40 dBm berarti hampir/sama sekali putus.'
      ],
      table: {
        headers: ['RX Power (dBm)', 'Kondisi', 'Tindakan'],
        rows: [
          ['-8 s.d. -20', 'Sehat', 'Tidak perlu tindakan'],
          ['-21 s.d. -24', 'Mulai lemah', 'Bersihkan konektor, pantau'],
          ['-25 s.d. -27', 'Bahaya, packet loss', 'Cek tekukan kabel, ganti patch cord'],
          ['< -30', 'Hampir/putus total', 'Dispatch teknisi lapangan, cek OTDR']
        ]
      }
    },
    {
      heading: '3. Langkah 2 dan 3: VLAN/MTU (Layer 2) dan Estafet IP (Layer 3)',
      paragraphs: [
        'Isolasi dengan ping bertahap. Mulai dari ping IP diri sendiri (cek interface). Lanjut ping IP /30 lawan di ujung kabel (cek link dan Layer 2). Kemudian ping ukuran besar dengan df-bit untuk menangkap jebakan MTU QinQ. Terakhir traceroute dan cek rute balik di kedua sisi — ingat hukum jalan pergi dan jalan pulang.'
      ],
      tip: {
        label: 'Urutan Ping Andalan',
        text: '1) ping IP sendiri → 2) ping IP lawan /30 → 3) ping size 1500 df-bit → 4) ping tujuan akhir → 5) traceroute, lalu cek tabel routing di KEDUA ujung.'
      }
    },
    {
      heading: '4. Langkah 4: Diagnosis Cepat OSPF, BGP, VRF, dan CDN',
      table: {
        headers: ['Gejala Komplain', 'Penyebab Paling Sering', 'Perintah Cek Cepat (Cisco / Huawei / MikroTik)'],
        rows: [
          ['Link up tapi tidak bisa ping', 'Rute balik hilang atau IP /30 salah', 'show ip route / display ip routing-table / ip route print'],
          ['OSPF tidak Full', 'MTU/Area/Hello beda', 'show ip ospf neighbor / display ospf peer / routing ospf neighbor print'],
          ['BGP bukan Established', 'ASN salah, TCP 179 diblok, update-source', 'show ip bgp summary / display bgp peer / routing bgp session print'],
          ['Cabang L3VPN tidak terlihat', 'Route Target tidak cocok, VRF salah', 'show ip route vrf X / display ip routing-table vpn-instance X'],
          ['Video lambat, latency tinggi', 'CDN Tromboning (BGP CDN mati)', 'show ip bgp neighbors | cek prefix CDN']
        ]
      }
    },
    {
      heading: '5. Peta Jalan dan Strategi Lulus Sertifikasi Dasar',
      paragraphs: [
        'Untuk Cisco CCNA 200-301 atau Huawei HCIA-Datacom, fokuskan belajar pada topik berbobot besar: IP connectivity (tabel routing, AD, LPM, static, OSPF), IP services, network fundamentals, dan dasar keamanan. Rumus anti-terjebak soal tabel routing: pertama LPM, lalu AD, lalu Metric. Latih subnetting hingga bisa menghitung blok /24–/30 dalam kurang dari 10 detik.',
        'Gunakan fitur TelcoRoute Lab secara berulang: Peta Belajar untuk teori, Simulator Topologi untuk melihat alur paket, Subnet Workbench untuk drill hitung, Kamus CLI multi-vendor untuk menghafal perintah, dan Simulasi Ujian untuk latihan soal skenario.'
      ],
      tip: {
        label: 'Jebakan Multi-Vendor',
        text: 'Cisco: Static AD 1 mengalahkan OSPF 110. Huawei VRP: OSPF Preference 10 mengalahkan Static 60. Rute yang sama bisa dipilih berbeda antar vendor!'
      }
    }
  ],
  cliSnippet: `! Checklist 4 perintah andalan (Cisco IOS) — dari bawah ke atas
show interfaces status                 ! L1: up/up? err-disabled?
show interfaces transceiver detail     ! L1: RX/TX Power dBm (sehat -8 s.d. -20)
ping 203.130.10.2                      ! L2/L3: link /30 ke lawan
ping 10.0.0.2 size 1500 df-bit         ! Tangkap masalah MTU
show ip route 103.50.20.10             ! L3: rute ke tujuan ada? via mana?
traceroute 8.8.8.8                     ! Di mana jalan pergi terhenti?
!
! Padanan Huawei VRP: display interface brief | display transceiver | display ip routing-table
! Padanan MikroTik : /interface print | /ip route print | /tool traceroute`,
  quizzes: [
    {
      id: 'm7-q1',
      question: 'Interface berstatus "administratively down". Artinya?',
      options: ['Kabel putus', 'Port dimatikan manual (belum no shutdown)', 'SFP rusak', 'BGP gagal'],
      correct: 1,
      explanation: 'Administratively down = port di-shutdown lewat konfigurasi. Ketik no shutdown.'
    },
    {
      id: 'm7-q2',
      question: 'RX Power SFP terbaca -26 dBm dan terjadi packet loss. Kesimpulan paling tepat?',
      options: ['Sehat sempurna', 'Redaman berbahaya: cek konektor kotor atau kabel tertekuk', 'Masalah OSPF area', 'Masalah AS-Path'],
      correct: 1,
      explanation: '-25 sampai -27 dBm sudah di zona bahaya penyebab packet loss; bersihkan konektor dan periksa tekukan kabel.'
    },
    {
      id: 'm7-q3',
      question: 'Urutan troubleshooting bottom-up yang benar?',
      options: ['BGP → OSPF → kabel', 'Layer 1 → Layer 2 → Layer 3 → protokol', 'Layer 3 → Layer 1 → Layer 2', 'Reboot semua router'],
      correct: 1,
      explanation: 'Mulai dari fisik, lalu VLAN/MTU, lalu IP/rute, baru protokol dinamis.'
    },
    {
      id: 'm7-q4',
      question: 'Rute Static AD 1 dan OSPF AD 110 untuk prefix SAMA persis di Cisco; mana dipakai? Dan di Huawei VRP default?',
      options: ['Cisco: Static; Huawei: OSPF', 'Cisco: OSPF; Huawei: Static', 'Keduanya Static', 'Keduanya OSPF'],
      correct: 0,
      explanation: 'Cisco memakai AD 1 (Static) vs 110. Huawei memakai Preference OSPF 10 vs Static 60, sehingga OSPF menang.'
    }
  ]
};
