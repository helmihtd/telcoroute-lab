export default {
  id: 'mod-6',
  number: 6,
  level: 'Mahir',
  duration: '28 mnt',
  title: 'BGP Corporate, On-Net CDN Kita, IXP Domestik & Uplink Internasional (IGW)',
  subtitle: 'Dari nol: apa itu BGP dan ASN, kapan pelanggan wajib eBGP, mengemudikan trafik inbound/outbound, tiga pipa trafik ISP, serta dua insiden NOC: CDN Tromboning dan lupa export prefix di IGW.',
  analogy: 'BGP seperti perjanjian penerbangan antar-negara. Setiap maskapai (operator) punya kode resmi (ASN) dan saling memberi tahu rute mana yang bisa dilayani. Tidak ada satu pusat komando; semua berdasarkan kesepakatan dan kebijakan masing-masing.',
  targetTopologyId: 'topo-edge',
  sections: [
    {
      heading: '1. Apa Itu BGP dan ASN?',
      paragraphs: [
        'BGP (Border Gateway Protocol) adalah bahasa yang dipakai antar-organisasi di internet. OSPF tidak cocok untuk internet karena ia membuat satu peta bersama yang tak mungkin dipakai bersama oleh ribuan operator berbeda. BGP bekerja berdasarkan kebijakan: siapa mau menerima rute dari siapa.',
        'Setiap organisasi yang ikut BGP memiliki ASN (Autonomous System Number), semacam kode negara resmi, misalnya AS 17974 (publik) atau AS 65010 (privat untuk lab dan pelanggan). eBGP dipakai antar-ASN berbeda (misalnya pelanggan ke Telco), sedangkan iBGP dipakai di dalam satu ASN (antar router milik sendiri).'
      ]
    },
    {
      heading: '2. Kapan Pelanggan Cukup Static, Kapan Wajib eBGP?',
      paragraphs: [
        'Pelanggan dengan satu link cukup memakai static route. Namun perusahaan yang ingin anti-mati menyewa dua Leased Line ke dua PE atau dua ISP berbeda (Dual-Homing) dan memiliki blok IP publik /24 sendiri. Di sinilah eBGP wajib: ia memberitahu internet lewat jalan mana pelanggan bisa dicapai dan otomatis memindahkan trafik saat salah satu link mati.'
      ]
    },
    {
      heading: '3. Mengemudikan Trafik: Local Preference vs AS-Path Prepend',
      paragraphs: [
        'Ada dua arah trafik yang dikendalikan dengan alat berbeda. Outbound (keluar dari kantor kita ke internet) dikemudikan dengan Local Preference: angka lebih besar menang, default 100. Beri 200 pada link utama dan router akan memakainya untuk keluar.',
        'Inbound (masuk dari internet ke kantor kita) tidak bisa dikontrol langsung, karena keputusannya ada di dunia luar. Trik umumnya AS-Path Prepend: kita menambahkan ASN sendiri berulang kali pada iklan lewat link cadangan, sehingga jalur itu tampak lebih panjang dan dunia luar cenderung memilih link utama. Link cadangan baru dipakai saat utama putus.'
      ],
      table: {
        headers: ['Arah Trafik', 'Alat', 'Aturan Menang', 'Contoh'],
        rows: [
          ['Outbound', 'Local Preference', 'Angka lebih BESAR menang', 'Utama 200, cadangan 100'],
          ['Inbound', 'AS-Path Prepend', 'Jalur lebih PENDEK menang', 'Cadangan di-prepend 3x']
        ]
      },
      tip: {
        label: 'Cara Mengingat',
        text: 'Local-Pref: "Saya memutuskan keluar lewat mana" (besar menang). Prepend: "Saya membujuk dunia agar masuk lewat mana" (pendek menang).'
      }
    },
    {
      heading: '4. Rahasia Dapur ISP: Tiga Pipa Trafik',
      table: {
        headers: ['Pipa', 'Tujuan', 'Latency Khas', 'Biaya Telco'],
        rows: [
          ['1. On-Net CDN lokal', 'Cache YouTube/GGC, Meta, Netflix, Akamai di DC kita', '~2 ms', 'Hampir gratis, hemat kuota luar negeri'],
          ['2. IXP domestik (IIX/OpenIXP)', 'Bank, portal, situs Indonesia', '~5 ms', 'Murah'],
          ['3. IGW internasional', 'Kabel laut ke Singapura/Hong Kong', '~22–48 ms', 'Mahal']
        ]
      },
      paragraphs: [
        'Trafik pelanggan tidak seluruhnya dikirim ke luar negeri. Telco membaginya ke tiga pipa dengan biaya dan kecepatan berbeda (lihat tabel). Semakin banyak trafik dilayani pipa 1 dan 2, semakin cepat pengalaman pelanggan dan semakin murah biaya operasional ISP.'
      ]
    },
    {
      heading: '5. Dua Insiden Besar di NOC: CDN Tromboning dan Lupa Export Prefix',
      paragraphs: [
        'CDN Tromboning: BGP ke rak CDN lokal mati sehingga rute /24 CDN hilang. Trafik video yang seharusnya dilayani cache lokal jatuh ke default route 0.0.0.0/0 dan menyedot kabel laut Singapura, sehingga latency naik dan link internasional penuh. Obatnya memulihkan sesi BGP dan mengiklankan prefix CDN kembali.',
        'Lupa export prefix pelanggan di IGW: paket pelanggan keluar sampai luar negeri, tetapi balasan mati karena dunia luar belum mengenal blok /24 pelanggan. Gejalanya khas: traceroute keluar jalan sampai jauh, namun tidak pernah ada balasan. Pastikan prefix pelanggan diiklankan lewat network atau redistribusi dan lolos filter prefix-list ke upstream.'
      ],
      tip: {
        label: 'Insting NOC',
        text: 'Latency video tiba-tiba melonjak dari ~2 ms ke 30–48 ms? Cek sesi BGP ke rak CDN dulu. Ping keluar sukses tetapi balasan tidak pernah kembali? Cek apakah prefix pelanggan sudah diekspor ke upstream.'
      }
    }
  ],
  cliSnippet: `router bgp 65010
 neighbor 203.130.10.1 remote-as 17974          ! Link utama ke PE Telco (eBGP)
 neighbor 203.130.20.1 remote-as 17974          ! Link cadangan
 network 103.50.20.0 mask 255.255.255.0         ! Iklankan blok /24 milik kita
 neighbor 203.130.10.1 route-map OUT-UTAMA out
 neighbor 203.130.10.1 route-map LP-UTAMA in
 neighbor 203.130.20.1 route-map PREPEND-BACKUP out
!
route-map LP-UTAMA permit 10
 set local-preference 200                       ! Outbound: utamakan link utama
route-map PREPEND-BACKUP permit 10
 set as-path prepend 65010 65010 65010          ! Inbound: bikin jalur cadangan tampak lebih jauh
!
! Verifikasi
show ip bgp summary                             ! Status sesi: Established?
show ip bgp 103.50.20.0/24                      ! Lihat atribut`,
  quizzes: [
    {
      id: 'm6-q1',
      question: 'Untuk mengutamakan link utama pada trafik OUTBOUND (keluar), atribut BGP yang tepat adalah?',
      options: ['AS-Path Prepend pada link utama', 'Local Preference lebih tinggi pada link utama', 'MED paling besar', 'Menurunkan MTU'],
      correct: 1,
      explanation: 'Local Preference mengatur keputusan keluar; angka lebih besar menang (default 100).'
    },
    {
      id: 'm6-q2',
      question: 'Untuk membujuk internet agar INBOUND masuk lewat link utama, apa yang dilakukan pada link cadangan?',
      options: ['Menaikkan Local Preference', 'AS-Path Prepend agar tampak lebih panjang', 'Menghapus ASN', 'Mematikan BGP'],
      correct: 1,
      explanation: 'Jalur dengan AS-Path lebih pendek dipilih. Prepend membuat jalur cadangan tampak lebih panjang.'
    },
    {
      id: 'm6-q3',
      question: 'BGP ke rak CDN lokal mati; trafik video menyedot kabel laut. Fenomena ini disebut?',
      options: ['Route flapping', 'CDN Tromboning', 'Split horizon', 'ARP storm'],
      correct: 1,
      explanation: 'Rute /24 CDN hilang sehingga trafik jatuh ke default route menuju IGW internasional.'
    },
    {
      id: 'm6-q4',
      question: 'Paket pelanggan sampai luar negeri tetapi balasan tidak pernah kembali. Penyebab umum di IGW?',
      options: ['Prefix /24 pelanggan belum diekspor/diiklankan ke upstream', 'SFP terlalu dingin', 'Hello OSPF tidak terkirim', 'VLAN native salah'],
      correct: 0,
      explanation: 'Dunia luar tidak tahu cara kembali ke blok pelanggan jika prefix tidak diiklankan.'
    }
  ]
};
