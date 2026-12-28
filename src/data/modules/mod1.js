export default {
  id: 'mod-1',
  number: 1,
  level: 'Dasar',
  duration: '24 mnt',
  title: 'Anatomi Jaringan Fixed Telco, Kabel Fisik & Katalog Layanan Corporate',
  subtitle: 'Panduan dari nol: apa itu jaringan Fixed, perjalanan kabel dari ruang server pelanggan sampai gedung Sentral Telco, perangkat apa saja di dalamnya, dan 4 produk Corporate yang wajib Anda kenali.',
  analogy: 'Bayangkan jaringan Fixed Telco seperti sistem jalan tol nasional. Kabel fiber di depan gedung pelanggan adalah gerbang tol (Last-Mile), Metro-Ethernet adalah jalan lingkar kota tempat semua kantor digabung, Router PE adalah gerbang pemeriksaan karcis dan identitas pelanggan, P-Core adalah jalan bebas hambatan antar-kota, dan IGW/IXP/CDN adalah terminal tujuan: mal lokal maupun bandara internasional.',
  targetTopologyId: 'topo-edge',
  sections: [
    {
      heading: '1. Apa Itu Jaringan "Fixed" Telecom? (Beda dengan Seluler)',
      paragraphs: [
        'Jaringan telekomunikasi secara kasar dibagi dua: Mobile (seluler 4G/5G, sinyalnya lewat udara ke HP) dan Fixed (tetap, sinyalnya lewat kabel — terutama fiber optik — yang tertanam di tanah atau tergantung di tiang dan berujung di gedung pelanggan). Kata "Fixed" artinya lokasi ujung layanannya tetap: kantor bank di Sudirman, rumah sakit di Bekasi, atau data center di Cibitung.',
        'Banyak pemula mengira Fixed hanya urusan internet rumah (IndiHome/FTTH). Padahal bisnis Fixed yang paling bernilai adalah layanan Corporate: jalur khusus yang disewa perusahaan dengan jaminan kualitas (SLA, misalnya uptime 99,5%–99,99%). Bahkan menara BTS seluler sendiri di ujungnya tersambung fiber Fixed — tanpa kabel Fixed, sinyal 5G tidak punya jalan menuju internet.',
        'Sebagai engineer Fixed Telco, pekerjaan Anda pada dasarnya satu: memastikan paket data pelanggan dari titik A sampai ke titik B melewati jalur yang benar, aman, dan cepat. Untuk itu Anda perlu tahu perangkat apa saja yang dilewati paket di sepanjang jalan — itulah isi modul ini.'
      ],
      bullets: [
        'Fixed vs Mobile: Fixed memakai kabel dan lokasi tetap, sehingga kualitas dan bandwidth bisa dijamin (simetris, latency stabil). Mobile fleksibel tapi kualitasnya berubah-ubah.',
        'Corporate vs Retail: Corporate (Leased Line, VPN) dilayani router PE dengan kontrak SLA. Retail rumahan (FTTH) dilayani BNG/BRAS dan OLT dengan sesi PPPoE atau IPoE.'
      ]
    },
    {
      heading: '2. Perjalanan Fisik Kabel: Dari Ruang Server Pelanggan ke Gedung Sentral Telco',
      paragraphs: [
        'Cara paling mudah memahami Fixed Telco adalah mengikuti kabelnya. Mulai dari server di ruang IT pelanggan, kabel UTP berkonektor RJ45 (pendek, maksimal 100 meter, warna biru/abu) menyambung ke Router CE. CE (Customer Edge) atau CPE adalah router milik pelanggan atau yang dipasang Telco di lokasi pelanggan.',
        'Dari router CE, sinyal listrik diubah menjadi cahaya oleh Transceiver SFP, yaitu modul kecil seukuran korek api yang ditancap ke port router. Dari modul SFP keluar patch cord fiber optik berwarna kuning berkonektor LC. Patch cord ini disambung ke kotak OTB (Optical Termination Box) atau Roset di dinding ruang server. Di titik inilah biasanya terletak garis demarkasi: batas tanggung jawab antara pelanggan dan Telco.',
        'Dari OTB, kabel fiber last-mile menyeberang di bawah tanah (duct/trench) atau di tiang menuju gedung Sentral Telco (STO/POP). Di sana kabel berhenti di ODF (Optical Distribution Frame), yaitu rak penghubung ribuan serat. Dari ODF, patch cord lain menuju perangkat Telco. Perhatikan: semua perpindahan ini murni fisik. Kalau satu konektor kotor atau tertekuk, seluruh layanan pelanggan mati meski semua konfigurasi benar.'
      ],
      table: {
        headers: ['Urutan', 'Komponen', 'Fungsi Sederhana', 'Siapa Pemiliknya'],
        rows: [
          ['1', 'Server / Firewall', 'Sumber dan tujuan data pelanggan', 'Pelanggan'],
          ['2', 'Kabel UTP RJ45', 'Menyambung server ke router CE (listrik, maks. 100 m)', 'Pelanggan'],
          ['3', 'Router CE / CPE', 'Pintu keluar jaringan pelanggan menuju Telco', 'Pelanggan atau Telco (managed)'],
          ['4', 'Transceiver SFP + patch cord LC kuning', 'Mengubah sinyal listrik menjadi cahaya', 'Sesuai kesepakatan'],
          ['5', 'OTB / Roset + Demarkasi', 'Titik sambung dan batas tanggung jawab', 'Telco'],
          ['6', 'Kabel fiber last-mile (tanah/tiang)', 'Jalur cahaya ke sentral, bisa puluhan kilometer', 'Telco'],
          ['7', 'ODF di STO/POP', 'Rak penghubung semua serat pelanggan', 'Telco']
        ]
      },
      tip: {
        label: 'Tips Praktik di Lapangan',
        text: 'Saat pelanggan komplain "internet mati", tanyakan lebih dulu: apakah lampu LINK di port SFP menyala hijau atau LOS merah? Jika LOS merah, masalah ada di fisik (kabel putus, konektor kotor, SFP mati) — jangan buang waktu memeriksa routing.'
      }
    },
    {
      heading: '3. Di Dalam Gedung Sentral Telco (POP): Siapa Mengerjakan Apa?',
      paragraphs: [
        'Setelah masuk ke ODF di gedung sentral, trafik pelanggan bertemu perangkat Telco berlapis-lapis. Pertama, Switch Metro-Ethernet: switch besar (10G/100G) yang mengumpulkan trafik banyak pelanggan dalam satu kota, memisahkannya dengan VLAN agar tidak tercampur. Switch ini bekerja di Layer 2 (membaca alamat MAC dan VLAN, bukan IP).',
        'Kedua, trafik naik ke Router PE (Provider Edge) untuk pelanggan Corporate. Router PE-lah yang membaca IP, menjalankan routing, dan memisahkan pelanggan dalam VRF. Untuk pelanggan rumahan FTTH, serat berujung di OLT (GPON) lalu sesi PPPoE diakhiri di BNG/BRAS, bukan di PE.',
        'Ketiga, dari PE, trafik masuk ke P-Core (Provider Core) lewat MPLS. Router P adalah jalan tol: ia hanya membaca label MPLS di luar paket dan meneruskannya super cepat tanpa membuka isi IP pelanggan. Keempat, di tepi terjauh ada Service Edge: server cache CDN di data center kita, pertukaran trafik domestik (IXP seperti IIX/OpenIXP), dan IGW (Internet Gateway) menuju kabel laut internasional.'
      ],
      bullets: [
        'Switch Metro-E: Pengumpul trafik Layer 2 di satu kota. Tidak peduli IP pelanggan.',
        'Router PE: Pintu masuk pelanggan Corporate. Tempat static route, BGP, VRF, dan L2VPN/L3VPN dikonfigurasi.',
        'BNG/BRAS: Mengakhiri sesi login pelanggan rumahan (PPPoE/IPoE), bukan untuk Leased Line.',
        'Router P-Core: Hanya meneruskan label MPLS. Tidak menyimpan tabel IP pelanggan sehingga cepat dan stabil.',
        'CDN / IXP / IGW: Tiga pintu keluar trafik: server cache lokal, pertukaran domestik, dan jalur internasional.'
      ]
    },
    {
      heading: '4. Kenapa Harus Paham Beda Layer 2 vs Layer 3?',
      paragraphs: [
        'Ini fondasi memahami semua produk Telco. Bayangkan kurir di dalam satu gedung kantor: ia cukup membaca nama ruangan dan nomor meja (analog dengan MAC address dan VLAN). Itulah Layer 2 — cepat, sederhana, tapi hanya berlaku di satu lingkungan. Sedangkan kurir pos antar-kota membaca alamat lengkap (kota, kompleks, nomor rumah) lalu membuka buku panduan rute — itulah Layer 3 (IP dan Tabel Routing).',
        'Di produk Telco, perbedaan ini menentukan siapa yang mengurus routing. Pada layanan Layer 2 (L2VPN), Telco hanya menyampaikan frame Ethernet seperti kabel LAN panjang; pelanggan mengatur IP dan routing sendiri. Pada layanan Layer 3 (Leased Line IP, MPLS L3VPN), Telco ikut membaca IP dan bertukar rute dengan pelanggan.'
      ],
      tip: {
        label: 'Aturan Praktis',
        text: 'Jika pelanggan bilang "saya mau pakai VLAN dan IP saya sendiri antar-kantor" → Layer 2 (L2VPN). Jika pelanggan bilang "saya mau internet / saya mau antar-cabang tapi Telco yang urus routing" → Layer 3.'
      }
    },
    {
      heading: '5. Katalog 6 Produk Utama Fixed Telco Corporate',
      paragraphs: [
        'Hampir semua pesanan Corporate yang akan Anda tangani jatuh ke salah satu dari enam produk di bawah. Hafalkan perbedaannya karena inilah dasar membaca dokumen SID (Service ID) dan Work Order.'
      ],
      table: {
        headers: ['Layanan', 'Layer', 'Siapa Pegang Routing?', 'Contoh Pesanan Pelanggan'],
        rows: [
          ['Dedicated Leased Line / DIA', 'Layer 3', 'Telco beri IP WAN /30 dan blok publik /29; pelanggan arahkan default route ke PE', 'Kantor bank butuh internet simetris 200 Mbps'],
          ['L2VPN (Metro-E / Clear Channel)', 'Layer 2', 'Pelanggan sendiri (Telco seperti kabel LAN virtual)', 'HQ Jakarta ke DRC Bekasi satu segmen VLAN'],
          ['MPLS L3VPN (IP-VPN)', 'Layer 3 + VRF', 'Telco tukar rute dengan tiap cabang via static atau eBGP di VRF terisolasi', 'Retail 50 cabang butuh jaringan privat antar-cabang'],
          ['IP Transit / Uplink Internasional', 'Layer 3 (BGP)', 'Pelanggan punya ASN dan blok /24 sendiri', 'ISP lokal membeli kapasitas ke Singapura/HK'],
          ['Managed SD-WAN', 'Overlay L3/L4–L7 (IPsec Tunnel)', 'Controller terpusat memilih link terbaik (MPLS + Internet + 4G) per aplikasi', 'Retail/F&B 200 cabang butuh failover cepat & akses SaaS langsung'],
          ['Managed Anti-DDoS (Clean Pipe)', 'L3–L7 Security (BGP Diversion + GRE)', 'BGP Telco membelokkan serangan ke Scrubbing Center, trafik bersih dikirim via GRE', 'Bank / E-commerce / Game butuh link DIA tetap hidup saat diserang 10 Gbps']
        ]
      },
      tip: {
        label: 'Tips Membaca SID',
        text: 'Pada deskripsi interface PE biasanya tertulis SID, nama pelanggan, jenis layanan, dan bandwidth (contoh: CUST-CORP-A | SID: LL-2026-001 | 200Mbps). Biasakan membaca description sebelum mengubah apa pun — salah pelanggan berarti insiden besar.'
      }
    }
  ],
  cliSnippet: `! Gambaran demarkasi klasik di sisi PE Telco (Cisco IOS-XE)
interface GigabitEthernet0/1/0.100
 description CUST-CORP-A | SID: LL-2026-001 | 200Mbps   ! Selalu isi description: nama, SID, kecepatan
 encapsulation dot1Q 100                                 ! Pelanggan dipisah memakai VLAN 100
 ip address 203.130.10.1 255.255.255.252                 ! Sisi PE dari link WAN /30
!
! Rute balik ke blok server pelanggan (/29) lewat IP CE
ip route 103.50.20.8 255.255.255.248 203.130.10.2`,
  quizzes: [
    {
      id: 'm1-q1',
      question: 'Bank ingin menghubungkan HQ Jakarta ke DRC Bekasi seolah satu switch LAN agar bisa mengatur VLAN dan routing sendiri. Layanan yang paling tepat?',
      options: ['Dedicated Internet Access (DIA)', 'L2VPN (Metro-Ethernet / Clear Channel)', 'FTTH Broadband PPPoE', 'NAT Overload'],
      correct: 1,
      explanation: 'L2VPN bekerja di Layer 2: Telco hanya meneruskan frame Ethernet/VLAN pelanggan tanpa mengurus tabel IP pelanggan.'
    },
    {
      id: 'm1-q2',
      question: 'Perangkat mana yang meneruskan paket dengan MPLS Label Swap tanpa menyimpan tabel IP pelanggan?',
      options: ['ONT', 'CPE', 'P-Core Router', 'Switch akses kantor'],
      correct: 2,
      explanation: 'Router P hanya melihat label terluar (LFIB). Tabel IP/VRF pelanggan cukup berada di PE.'
    },
    {
      id: 'm1-q3',
      question: 'Lampu LOS merah menyala di port SFP router CE pelanggan. Apa langkah pertama yang paling masuk akal?',
      options: ['Mengubah default route', 'Menambah OSPF area baru', 'Periksa fisik: konektor, patch cord, kabel, redaman optik', 'Mengganti IP /30 menjadi /29'],
      correct: 2,
      explanation: 'LOS (Loss of Signal) berarti tidak ada cahaya diterima — masalah Layer 1. Routing tidak relevan sampai link fisik up.'
    },
    {
      id: 'm1-q4',
      question: 'Pelanggan rumahan FTTH dengan login PPPoE diterminasi di perangkat mana?',
      options: ['P-Core Router', 'BNG / BRAS', 'ODF', 'Switch ring Metro-E'],
      correct: 1,
      explanation: 'BNG/BRAS mengakhiri sesi PPPoE/IPoE pelanggan broadband retail. Pelanggan Corporate Leased Line dilayani Router PE.'
    }
  ]
};
