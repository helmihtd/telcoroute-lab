export default {
  id: 'mod-3',
  number: 3,
  level: 'Dasar–Menengah',
  duration: '26 mnt',
  title: 'Static Routing, Default Route, Failover Floating Static & Aktivasi Leased Line dari Nol',
  subtitle: 'Mengapa ujung PE–CE pelanggan hampir selalu memakai static route, kenapa harus ada jalan pergi DAN jalan pulang, urutan kerja aktivasi, jalur cadangan otomatis, dan dua penyakit klasik: loop dan blackhole.',
  analogy: 'Static route seperti petunjuk arah tertulis tangan di papan: "Ke kompleks X, belok lewat gerbang Y". Selalu benar selama jalannya tidak berubah, tapi kalau jalan ditutup, papan tidak akan memperbaiki dirinya sendiri — Anda harus menggantinya manual atau menyiapkan papan cadangan.',
  targetTopologyId: 'topo-ll',
  sections: [
    {
      heading: '1. Apa Itu Static Routing dan Kenapa Dipakai di Ujung Leased Line?',
      paragraphs: [
        'Static Route adalah rute yang diketik manual oleh engineer: "Untuk tujuan jaringan X, oper ke Next-Hop Y." Ia tidak berbicara dengan router lain, tidak mengirim pesan berkala, dan tidak memakan CPU. Kelemahannya: kalau topologi berubah, Anda harus mengubahnya sendiri.',
        'Di ujung Leased Line antara PE Telco dan CE pelanggan hanya ada satu kabel dan satu pelanggan. Tidak ada banyak pilihan jalan, sehingga rute dinamis tidak memberi banyak keuntungan. Karena itu static route dipilih: ringan, mudah ditebak, aman (tidak ada risiko pelanggan menyebar rute salah ke jaringan Telco), dan gampang dibaca saat troubleshooting.'
      ],
      bullets: [
        'Kelebihan: Sederhana, tanpa beban CPU, hasilnya selalu bisa diprediksi, tanpa celah keamanan protokol.',
        'Kekurangan: Tidak otomatis beradaptasi saat kabel putus, dan merepotkan kalau jumlah rute ratusan.',
        'Kapan dipakai: Ujung PE–CE satu link, kantor cabang kecil, dan rute cadangan (floating static).'
      ]
    },
    {
      heading: '2. Hukum Wajib: Harus Ada Jalan Pergi DAN Jalan Pulang!',
      paragraphs: [
        'Komunikasi IP selalu dua arah. Ketika server pelanggan 103.50.20.10 mengirim paket ke internet, paket berjalan: Server → CE → PE → Internet. Server di internet lalu membalas, dan balasan itu harus bisa menemukan jalan kembali: Internet → PE → CE → Server. Jika salah satu arah tidak punya rute, ping gagal meski arah satunya sempurna.',
        'Inilah kesalahan nomor satu pemula. Di sisi CE, cukup satu Default Route (0.0.0.0/0 via IP PE) agar semua paket "keluar". Tetapi PE sendiri tidak otomatis tahu bahwa blok 103.50.20.8/29 berada di belakang CE. Anda harus mengetik static route di PE: "tujuan 103.50.20.8/29, oper via IP CE (203.130.10.2)". Tanpanya, paket balasan tersesat di PE dan dibuang.'
      ],
      tip: {
        label: 'Aturan Emas',
        text: 'Setiap kali ping gagal, tanyakan dua hal: apakah router punya rute menuju tujuan, DAN apakah router di ujung sana punya rute kembali ke alamat sumber? Cek kedua arah, selalu.'
      }
    },
    {
      heading: '3. Urutan Kerja Engineer Saat Aktivasi Leased Line Baru',
      paragraphs: [
        'Aktivasi yang rapi mengikuti urutan dari bawah ke atas. Jangan melompat ke routing sebelum fisik beres, karena akan sulit membedakan penyebab kegagalan.'
      ],
      table: {
        headers: ['Langkah', 'Apa yang Dilakukan', 'Bukti Berhasil'],
        rows: [
          ['1. Cek fisik', 'Pastikan SFP terpasang, fiber tersambung, redaman wajar', 'Interface status up/up, lampu LINK hijau'],
          ['2. Pasang IP WAN /30', 'PE pakai .1, CE pakai .2, lalu ping titik-ke-titik', 'ping 203.130.10.2 dari PE sukses'],
          ['3. Default route di CE', 'ip route 0.0.0.0 0.0.0.0 203.130.10.1', 'CE bisa ping 203.130.10.1 dan internet'],
          ['4. Static balik di PE', 'ip route 103.50.20.8 255.255.255.248 203.130.10.2', 'PE melihat baris S untuk blok /29'],
          ['5. Uji dari luar', 'Ping dari internet ke IP server pelanggan', 'Reply diterima dua arah']
        ]
      }
    },
    {
      heading: '4. Jalur Cadangan Otomatis: Floating Static Route',
      paragraphs: [
        'Bayangkan pelanggan punya dua link: fiber utama dan radio atau fiber kedua sebagai cadangan. Kita ingin cadangan "tidur" saat utama sehat, dan "bangun" otomatis saat utama putus. Caranya: pasang dua static route ke tujuan yang sama, tetapi beri jalur cadangan angka Administrative Distance (AD) lebih tinggi, misalnya 250.',
        'Router selalu memilih AD terkecil, sehingga rute utama (AD 1) dipakai dan rute cadangan (AD 250) tidak masuk tabel routing. Begitu kabel utama putus dan rute utama hilang, router otomatis memasukkan rute cadangan. Disebut "floating" karena ia mengambang di bawah, muncul hanya saat dibutuhkan.'
      ],
      tip: {
        label: 'Catatan Penting',
        text: 'Rute static hanya hilang jika interface-nya down. Jika kabel fiber putus di tengah jalan tapi port Anda tetap up (misalnya lewat media converter), rute utama tidak hilang dan failover tidak terjadi. Gunakan IP SLA / BFD untuk mendeteksinya.'
      }
    },
    {
      heading: '5. Dua Penyakit Klasik: Routing Loop dan Blackhole',
      paragraphs: [
        'Routing Loop terjadi ketika dua router saling melempar paket: A bilang "lewat B", B bilang "lewat A". Paket bolak-balik sampai TTL (Time To Live, penghitung mundur di dalam paket) berkurang jadi 0 lalu dibuang. Sumber umum loop: default route di kedua sisi dan blok IP pelanggan yang belum dipasang static route rinci.',
        'Obat paling elegan untuk sisa IP publik /29 yang belum dipakai adalah Blackhole Route: static route ke Null0 (lubang hitam). Paket ke alamat kosong langsung dibuang di PE, sehingga tidak ada paket berputar tanpa tujuan dan serangan ke IP kosong tidak membebani link pelanggan.'
      ],
      tip: {
        label: 'Trik Praktis',
        text: 'Gunakan traceroute: bila hop yang sama (misal dua IP) muncul bergantian berulang-ulang, itulah loop. Perbaiki rute pada router yang salah menunjuk balik.'
      }
    }
  ],
  cliSnippet: `! === Di router CE pelanggan ===
ip route 0.0.0.0 0.0.0.0 203.130.10.1            ! Default route: semua tujuan lain lewat PE (AD 1)
ip route 0.0.0.0 0.0.0.0 172.20.0.1 250          ! Floating static: cadangan via link kedua, AD 250

! === Di router PE Telco ===
ip route 103.50.20.8 255.255.255.248 203.130.10.2   ! Jalan pulang ke blok /29 pelanggan
ip route 103.50.20.0 255.255.255.0 Null0            ! Blackhole: sisa blok yang belum dipakai dibuang
! Lengkapnya diurutkan: LPM memilih /29 untuk IP terpakai, /24 Null0 untuk sisanya`,
  quizzes: [
    {
      id: 'm3-q1',
      question: 'Pelanggan bisa ping dari CE ke internet, tapi server di belakang CE tidak bisa dijangkau dari luar. Penyebab paling mungkin?',
      options: ['Default route di CE salah', 'PE belum punya static route balik ke blok /29 pelanggan', 'SFP rusak', 'OSPF Area 0 hilang'],
      correct: 1,
      explanation: 'Jalan keluar (default route di CE) bekerja, tetapi balasan tidak bisa kembali karena PE tidak tahu blok /29 berada di belakang CE.'
    },
    {
      id: 'm3-q2',
      question: 'Floating static route cadangan sebaiknya diberi AD berapa dibanding rute utama AD 1?',
      options: ['0', '1', 'Lebih besar dari 1 (mis. 250)', 'Sama dengan 1'],
      correct: 2,
      explanation: 'AD lebih besar membuat rute cadangan kalah saat jalur utama sehat, dan baru masuk tabel routing saat rute utama hilang.'
    },
    {
      id: 'm3-q3',
      question: 'Apa fungsi static route ke Null0 untuk sisa IP publik pelanggan yang belum terpakai?',
      options: ['Mempercepat OSPF', 'Membuang paket ke alamat kosong sehingga tidak berputar (blackhole)', 'Menaikkan bandwidth', 'Mengubah IP menjadi privat'],
      correct: 1,
      explanation: 'Null0 adalah antarmuka virtual pembuang paket. Ini mencegah loop dan melindungi link dari trafik ke IP yang tidak ada.'
    },
    {
      id: 'm3-q4',
      question: 'Paket TTL=64 terus dilempar A↔B hingga TTL=0 lalu hilang. Gejala apakah ini?',
      options: ['Routing loop', 'MTU mismatch', 'Duplex mismatch', 'VLAN pruning'],
      correct: 0,
      explanation: 'Paket yang bolak-balik antar router sampai TTL habis adalah ciri khas routing loop.'
    }
  ]
};
