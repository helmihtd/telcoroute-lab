export default {
  id: 'mod-5',
  number: 5,
  level: 'Menengah–Mahir',
  duration: '26 mnt',
  title: 'Layanan Antar-Cabang Corporate: L2VPN (Metro-E QinQ) vs MPLS L3VPN (VRF)',
  subtitle: 'Dari nol: kenapa perusahaan butuh jaringan privat, cara kerja QinQ, dua hal wajib di L2VPN (TTL dan MTU), VRF sebagai brankas terpisah, serta RD, RT, MP-BGP, dan Label MPLS.',
  analogy: 'L2VPN seperti menyewa kabel LAN virtual sepanjang antar-kota: Telco hanya mengantar. MPLS L3VPN seperti menyewa gedung dengan laci brankas khusus per pelanggan di router PE: Telco ikut mengatur rute, tetapi setiap pelanggan terisolasi total di brankasnya sendiri.',
  targetTopologyId: 'topo-l2vpn',
  sections: [
    {
      heading: '1. Kebutuhan Nyata: Menghubungkan Kantor Pusat, Cabang, dan Data Center Secara Privat',
      paragraphs: [
        'Bank atau retail besar punya kantor pusat, puluhan cabang, dan data center (DRC). Mereka tidak ingin data transaksi lewat internet publik. Telco menawarkan dua solusi privat: L2VPN dan MPLS L3VPN. Keduanya sama-sama jaringan privat, tetapi berbeda siapa yang mengurus routing.'
      ],
      table: {
        headers: ['Aspek', 'L2VPN (Metro-E)', 'MPLS L3VPN'],
        rows: [
          ['Layer', 'Layer 2 (Ethernet/VLAN)', 'Layer 3 (IP)'],
          ['Routing antar-cabang', 'Diatur pelanggan sendiri', 'Telco bertukar rute di VRF'],
          ['Cocok untuk', 'HQ ke DRC, replikasi data, butuh VLAN sama', 'Banyak cabang (hub & spoke / full mesh)'],
          ['IP pelanggan boleh bentrok?', 'Tidak relevan (L2 transparan)', 'Boleh, terisolasi VRF'],
          ['Teknologi inti', '802.1Q + 802.1ad QinQ / VPWS', 'VRF + MP-BGP + label MPLS']
        ]
      }
    },
    {
      heading: '2. Cara Kerja L2VPN: QinQ dan S-VLAN',
      paragraphs: [
        'Pelanggan biasanya sudah memakai VLAN di jaringannya (disebut C-VLAN, memakai standar 802.1Q). Masalahnya, Telco melayani ribuan pelanggan; jika semua memakai VLAN 10, 20, 30 sendiri-sendiri, akan bentrok di switch Metro.',
        'Solusinya QinQ (802.1ad): di pintu masuk Telco, frame pelanggan dibungkus lagi dengan "amplop luar" bernama Service VLAN (S-VLAN) milik Telco, misalnya S-VLAN 2500 untuk pelanggan A. Di sepanjang jaringan Metro, switch hanya membaca amplop luar untuk memisahkan pelanggan. Di ujung tujuan, amplop dilepas (POP) dan frame pelanggan keluar utuh seperti semula.'
      ]
    },
    {
      heading: '3. Dua Hal Wajib Tahu di L2VPN: TTL dan MTU',
      paragraphs: [
        'Pertama, TTL IP tidak berkurang sama sekali di sepanjang switch Metro, karena switch Layer 2 tidak menyentuh header IP. Bagi pelanggan, dua kantornya terlihat seperti satu hop, seakan disambung kabel langsung. Ini bukti bahwa L2VPN tidak ikut routing.',
        'Kedua, MTU. Frame Ethernet standar membawa 1500 byte data. QinQ menambah 4 byte amplop sehingga menjadi 1504 byte. Jika port Metro hanya mengizinkan 1500, paket besar dibuang. Karena itu MTU link Telco wajib dinaikkan (misalnya 1508, atau Jumbo 9216). Gejala klasik: ping kecil sukses tetapi transfer file besar tersendat atau OSPF pelanggan macet di ExStart.'
      ],
      tip: {
        label: 'Tes MTU Cepat',
        text: 'Gunakan ping dengan ukuran besar dan bit Don\'t Fragment: ping 10.0.0.2 size 1500 df-bit. Jika gagal tetapi size 1400 sukses, curigai MTU di jalur L2VPN.'
      }
    },
    {
      heading: '4. Cara Kerja MPLS L3VPN: VRF Sebagai Laci Brankas',
      paragraphs: [
        'Pada router PE, satu perangkat fisik melayani banyak pelanggan. VRF (Virtual Routing and Forwarding) membuat setiap pelanggan memiliki tabel routing sendiri-sendiri di dalam satu router, seperti laci brankas terpisah. Karena terisolasi, Bank A dan Retail B boleh sama-sama memakai IP 10.10.1.0/24 tanpa bentrok.',
        'Setiap interface pelanggan ditempelkan ke VRF-nya (ip vrf forwarding). Rute dari pelanggan masuk ke tabel VRF itu, bukan ke tabel global Telco.'
      ]
    },
    {
      heading: '5. Bahasa MPLS L3VPN: RD, RT, MP-BGP, dan Label',
      paragraphs: [
        'Agar cabang di kota berbeda saling mengenal rute, router PE bertukar rute pelanggan memakai MP-BGP (BGP yang mampu membawa banyak tabel VRF). Dua istilah wajib: RD (Route Distinguisher) adalah nomor pembeda sehingga dua rute 10.10.1.0/24 milik pelanggan berbeda tidak tertukar. RT (Route Target) adalah kunci izin: PE hanya mengimpor rute yang RT-nya cocok.',
        'Untuk mengirim paket, PE masuk memasang label MPLS (PUSH) lalu P-Core hanya menukar label (SWAP) tanpa membaca IP, dan PE keluar melepas label (POP). Karena P-Core tak membuka isi IP, ia cepat dan tidak perlu mengenal pelanggan.'
      ],
      bullets: [
        'VRF: Tabel routing terpisah per pelanggan.',
        'RD: Nomor pembeda agar rute tidak tertukar antar pelanggan.',
        'RT: Kunci izin siapa boleh menukar rute siapa.',
        'MP-BGP: Protokol pembawa rute VRF antar PE.',
        'Label MPLS: PUSH di PE masuk, SWAP di P-Core, POP di PE keluar.'
      ],
      tip: {
        label: 'Kesalahan Paling Umum',
        text: 'Cabang tidak saling terlihat di L3VPN hampir selalu karena Route Target export/import tidak cocok. Periksa nilai RT, bukan IP-nya.'
      }
    }
  ],
  cliSnippet: `! ===== L2VPN QinQ di Switch Metro =====
interface TenGigabitEthernet1/0/1
 description CUST-BANK-A | S-VLAN 2500
 switchport mode dot1q-tunnel          ! Aktifkan QinQ: bungkus frame pelanggan
 switchport access vlan 2500           ! S-VLAN milik Telco
 mtu 9216                              ! Beri ruang amplop tambahan (4 byte)
!
! ===== MPLS L3VPN di Router PE =====
vrf definition BANK-A
 rd 65000:101                          ! Pembeda rute
 address-family ipv4
  route-target export 65000:101        ! Cap kunci saat mengirim rute
  route-target import 65000:101        ! Hanya terima rute yang berkunci sama
interface GigabitEthernet0/1/1
 vrf forwarding BANK-A                 ! Tempel port pelanggan ke brankas VRF
 ip address 172.16.1.1 255.255.255.252`,
  quizzes: [
    {
      id: 'm5-q1',
      question: 'Kenapa TTL IP pelanggan tidak berkurang di sepanjang switch Metro pada L2VPN?',
      options: ['Karena switch Layer 2 tidak mengubah header IP', 'Karena TTL dimatikan Telco', 'Karena memakai BGP', 'Karena paket dienkripsi'],
      correct: 0,
      explanation: 'Switch bekerja di Layer 2 dan tidak menyentuh header IP sehingga TTL tetap.'
    },
    {
      id: 'm5-q2',
      question: 'Ping kecil sukses, tetapi transfer file besar gagal lewat L2VPN QinQ. Penyebab paling mungkin?',
      options: ['MTU kurang untuk tambahan 4 byte S-VLAN', 'Default route salah', 'AS-Path terlalu panjang', 'OSPF area salah'],
      correct: 0,
      explanation: 'QinQ menambah 4 byte. Jika MTU link hanya 1500, paket penuh dibuang. Naikkan MTU atau jumbo.'
    },
    {
      id: 'm5-q3',
      question: 'Apa fungsi Route Target (RT) pada MPLS L3VPN?',
      options: ['Membuat label baru', 'Kunci izin yang menentukan rute VRF mana boleh diekspor dan diimpor', 'Menghitung Cost OSPF', 'Menambah bandwidth'],
      correct: 1,
      explanation: 'RT menentukan VRF mana yang boleh mengimpor rute dari VRF lain.'
    },
    {
      id: 'm5-q4',
      question: 'Apa yang dilakukan router P-Core pada paket MPLS?',
      options: ['PUSH label dan membaca IP', 'SWAP label tanpa membaca IP pelanggan', 'POP label dan membaca VRF', 'Mengubah RD'],
      correct: 1,
      explanation: 'P-Core hanya menukar label (SWAP) berdasarkan LFIB, tidak membaca IP pelanggan.'
    }
  ]
};
