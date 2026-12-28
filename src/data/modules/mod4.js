export default {
  id: 'mod-4',
  number: 4,
  level: 'Menengah',
  duration: '26 mnt',
  title: 'Dynamic Routing OSPF & Rahasia Jaringan Cincin Fiber Metro-Ethernet',
  subtitle: 'Dari nol: kenapa static route kewalahan di jaringan inti, cara OSPF berkenalan dan menyusun peta, 7 tahapan neighbor, rumus Cost, jebakan fiber 10G/100G, Area 0, dan proteksi ring Metro-E.',
  analogy: 'OSPF seperti aplikasi GPS bersama. Setiap router saling menyapa tetangganya, bertukar potongan peta jalan, lalu semua menyusun peta kota yang identik. Jika satu ruas jalan putus, semua GPS menghitung ulang rute tercepat dalam hitungan detik — tanpa engineer mengetik apa pun.',
  targetTopologyId: 'topo-ring',
  sections: [
    {
      heading: '1. Kenapa Static Route Kewalahan di Jaringan Inti Telco?',
      paragraphs: [
        'Bayangkan 40 sentral POP se-Jabodetabek yang dihubungkan dalam beberapa ring fiber. Bila kabel antar-sentral putus pukul 2 pagi, trafik harus pindah ke arah sebaliknya ring. Dengan static route, engineer harus login ke belasan router dan mengubah rute satu per satu — terlalu lambat dan rawan salah.',
        'Solusinya adalah Dynamic Routing, khususnya IGP (Interior Gateway Protocol) yang dipakai di dalam satu jaringan milik sendiri. Yang paling umum di Telco adalah OSPF (Open Shortest Path First) dan IS-IS. Router saling bertukar informasi, mendeteksi kabel putus, dan menghitung ulang jalur sendiri.'
      ]
    },
    {
      heading: '2. Cara Kerja OSPF dari Nol: Hello, LSA, LSDB, SPF',
      paragraphs: [
        'Pertama, setiap router mengirim paket Hello (default tiap 10 detik pada link Ethernet) untuk menyapa tetangga. Kedua, router yang sudah saling kenal bertukar LSA (Link State Advertisement), yaitu potongan "peta" berisi: saya punya link ke mana saja dan berapa biayanya. Ketiga, kumpulan LSA disimpan di LSDB (Link State Database) — semua router dalam satu area memiliki LSDB yang identik, seperti peta kota yang sama. Keempat, tiap router menjalankan algoritma SPF (Dijkstra) untuk menghitung jalur terpendek dari dirinya ke semua tujuan, lalu hasilnya dimasukkan ke tabel routing berkode O.'
      ],
      bullets: [
        'Hello: Sapaan berkala. Jika tak terdengar selama Dead Interval (default 40 detik), tetangga dianggap mati.',
        'LSA: Potongan informasi topologi yang disebarkan ke seluruh area.',
        'LSDB: Peta lengkap yang disimpan setiap router.',
        'SPF: Rumus penghitung jalur terbaik berdasarkan Cost.'
      ]
    },
    {
      heading: '3. Tujuh Tahapan Kenalan OSPF dan Artinya Saat Macet',
      table: {
        headers: ['State', 'Arti Bahasa Manusia', 'Jika Tersangkut di Sini'],
        rows: [
          ['Down', 'Belum ada Hello diterima', 'Cek link, IP, subnet, network statement'],
          ['Init', 'Hello dari tetangga terlihat, tapi tetangga belum melihat kita', 'Komunikasi satu arah: kabel/filter/firewall/ACL'],
          ['2-Way', 'Saling melihat dua arah', 'Normal untuk router non-DR pada segmen broadcast'],
          ['ExStart', 'Menentukan siapa master/slave tukar database', 'Klasik: MTU tidak sama antar ujung!'],
          ['Exchange', 'Saling kirim ringkasan LSDB', 'Biasanya lewat cepat'],
          ['Loading', 'Meminta LSA yang belum dimiliki', 'Bisa lambat bila link kualitas buruk'],
          ['Full', 'LSDB sinkron, tetangga siap', 'Ini kondisi sehat']
        ]
      },
      paragraphs: [
        'Untuk dapat menjadi tetangga, dua router harus sepakat pada subnet, Area ID, interval Hello/Dead, dan tipe autentikasi, serta MTU sama. Jika satu saja berbeda, mereka berhenti di tahap tertentu.'
      ],
      tip: {
        label: 'Jebakan MTU di Metro-E',
        text: 'Pada link yang melewati switch Metro-E dengan QinQ, MTU efektif bisa lebih kecil. Jika satu ujung 1500 dan ujung lain 1508/9000, OSPF macet di ExStart. Samakan MTU atau gunakan ip ospf mtu-ignore sementara.'
      }
    },
    {
      heading: '4. Cara OSPF Menghitung Jalur Terbaik (Cost) dan Jebakan Fiber 10G/100G',
      paragraphs: [
        'OSPF memilih jalur dengan total Cost terkecil. Rumus per link: Cost = Reference Bandwidth ÷ Bandwidth Link. Nilai bawaan lama Reference Bandwidth adalah 100 Mbps. Akibatnya link 100M, 1G, dan 10G sama-sama bernilai Cost 1 (karena hasil dibulatkan minimal 1). OSPF tidak bisa membedakan kabel 10G dari 1G, sehingga trafik bisa lari ke jalur 1G yang kecil dan penuh.',
        'Perbaikannya: naikkan Reference Bandwidth ke angka lebih tinggi, misalnya 100000 (100 Gbps), di semua router OSPF. Dengan itu 10G memiliki Cost 10, 1G memiliki Cost 100, 100M memiliki Cost 1000. Penting: setelan harus seragam di semua router agar perhitungan konsisten.'
      ],
      table: {
        headers: ['Bandwidth Link', 'Cost (Ref 100 Mbps)', 'Cost (Ref 100 Gbps)'],
        rows: [
          ['100 Mbps', '1', '1000'],
          ['1 Gbps', '1', '100'],
          ['10 Gbps', '1', '10'],
          ['100 Gbps', '1', '1']
        ]
      }
    },
    {
      heading: '5. Area OSPF, Area 0 Backbone, ABR dan Proteksi Ring Metro-E',
      paragraphs: [
        'Pada jaringan besar, semua router tidak ditaruh dalam satu peta karena akan berat. OSPF membaginya menjadi Area. Area 0 disebut Backbone dan wajib ada; area lain harus terhubung ke Area 0. Router yang menempel di dua area disebut ABR (Area Border Router).',
        'Pada ring Metro-Ethernet, sentral-sentral disambung melingkar. Saat kabel di satu ruas terkena galian, OSPF mendeteksi link down, LSA baru disebar, SPF dihitung ulang, dan trafik berbalik arah mengitari ring ke sisi sebaliknya. Dengan tuning timer atau BFD, failover bisa kurang dari 1 detik.'
      ],
      tip: {
        label: 'Syarat Wajib Bertetangga',
        text: 'Checklist cepat bila OSPF tidak mau Full: (1) subnet sama, (2) Area ID sama, (3) Hello/Dead sama, (4) autentikasi sama, (5) MTU sama, (6) interface tidak passive, (7) tidak diblok ACL.'
      }
    }
  ],
  cliSnippet: `router ospf 1
 router-id 10.255.0.1                         ! Identitas unik router (disarankan IP loopback)
 auto-cost reference-bandwidth 100000         ! Wajib seragam: 10G=cost 10, 1G=cost 100
 passive-interface GigabitEthernet0/1/0       ! Port pelanggan: jangan kirim Hello OSPF ke luar
 network 10.0.0.0 0.0.0.255 area 0            ! Ikutkan link ring ke Area 0
!
interface TenGigabitEthernet0/0/1
 description RING-POP-A-to-POP-B
 ip ospf network point-to-point               ! Hindari pemilihan DR/BDR di link P2P
 bfd interval 100 min_rx 100 multiplier 3     ! Deteksi putus cepat
!
! Verifikasi
show ip ospf neighbor                         ! Semua harus FULL
show ip route ospf                            ! Rute berkode O`,
  quizzes: [
    {
      id: 'm4-q1',
      question: 'OSPF tetangga tersangkut di state ExStart padahal IP dan area sudah benar. Penyebab paling klasik?',
      options: ['MTU tidak sama antar ujung link', 'Default route hilang', 'Kode BGP salah', 'Terlalu banyak VRF'],
      correct: 0,
      explanation: 'MTU mismatch membuat DBD packet tidak bisa dipertukarkan, sehingga stuck di ExStart/Exchange.'
    },
    {
      id: 'm4-q2',
      question: 'Dengan Reference Bandwidth bawaan 100 Mbps, berapa Cost link 10G?',
      options: ['10', '1', '100', '0'],
      correct: 1,
      explanation: '100M ÷ 10G = 0,01, dibulatkan ke minimum 1. Karena itu 1G dan 10G sama-sama Cost 1 dan OSPF tidak bisa membedakannya.'
    },
    {
      id: 'm4-q3',
      question: 'Apa fungsi Area 0 dalam OSPF multi-area?',
      options: ['Area khusus pelanggan', 'Backbone yang harus menghubungkan semua area lain', 'Area tanpa routing', 'Area yang hanya berisi switch'],
      correct: 1,
      explanation: 'Area 0 adalah backbone; semua area lain harus terhubung ke Area 0, biasanya melalui ABR.'
    },
    {
      id: 'm4-q4',
      question: 'Di ring Metro-E, satu kabel putus. Apa yang terjadi pada OSPF?',
      options: ['Seluruh jaringan mati', 'LSA baru disebar, SPF dihitung ulang, trafik memutar ke arah ring lain', 'Engineer harus menambah static route', 'Router reboot otomatis'],
      correct: 1,
      explanation: 'OSPF mendeteksi link down lalu semua router menghitung ulang jalur terbaik dan memakai arah sebaliknya ring.'
    }
  ]
};
