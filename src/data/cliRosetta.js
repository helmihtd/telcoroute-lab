/**
 * Side-by-side CLI Rosetta Stone: Cisco IOS (CCNA) vs Huawei VRP (HCIA) vs MikroTik RouterOS (MTCNA/MTCRE)
 */

export const AD_COMPARISON = [
  { routeType: 'Connected / Direct', cisco: '0', huawei: '0', mikrotik: '0', note: 'Langsung terhubung di interface UP' },
  { routeType: 'Static Route', cisco: '1', huawei: '60', mikrotik: '1', note: 'Hati-hati! Di Huawei, OSPF (10) lebih dipercaya daripada Static (60)!' },
  { routeType: 'eBGP (External BGP)', cisco: '20', huawei: '255', mikrotik: '20', note: 'Huawei menyamakan preference eBGP & iBGP di 255' },
  { routeType: 'OSPF Internal', cisco: '110', huawei: '10', mikrotik: '110', note: 'Nilai kecil = lebih dipercaya (menang)' },
  { routeType: 'iBGP (Internal BGP)', cisco: '200', huawei: '255', mikrotik: '200', note: 'Berjalan di dalam satu AS' },
  { routeType: 'Floating Static Backup', cisco: '250 (custom)', huawei: '250 (custom)', mikrotik: '250 (custom)', note: 'Diset lebih tinggi dari protokol utama' }
];

export const CLI_CATEGORIES = [
  'Semua',
  'Dasar & Verifikasi',
  'Static Route',
  'VLAN & L2VPN QinQ',
  'OSPF Ring',
  'BGP & CDN/IGW',
  'MPLS L3VPN / VRF',
  'SD-WAN & Anti-DDoS'
];

export const CLI_ROSETTA = [
  {
    category: 'Dasar & Verifikasi',
    task: 'Lihat ringkasan status interface & IP',
    cisco: 'show ip interface brief',
    huawei: 'display ip interface brief',
    mikrotik: '/ip address print ; /interface print',
    note: 'Langkah pertama cek Layer 1/2 (UP/UP) saat komplain Leased Line.'
  },
  {
    category: 'Dasar & Verifikasi',
    task: 'Lihat seluruh tabel routing IPv4 (RIB)',
    cisco: 'show ip route',
    huawei: 'display ip routing-table',
    mikrotik: '/ip route print',
    note: 'Periksa simbol C (Connected), S (Static), O (OSPF), B (BGP).'
  },
  {
    category: 'Dasar & Verifikasi',
    task: 'Lihat rute spesifik ke IP tujuan (Longest Prefix Match)',
    cisco: 'show ip route 103.200.1.10',
    huawei: 'display ip routing-table 103.200.1.10',
    mikrotik: '/ip route print where dst-address in 103.200.1.10',
    note: 'Membuktikan rute mana yang benar-benar dipilih menuju CDN atau IGW.'
  },
  {
    category: 'Dasar & Verifikasi',
    task: 'Cek redaman daya optik SFP fiber (DOM/DDM)',
    cisco: 'show interfaces transceiver detail',
    huawei: 'display transceiver diagnosis interface GE0/0/1',
    mikrotik: '/interface ethernet monitor sfp-sfpplus1 once',
    note: 'Normal umumnya -8 s.d. -20 dBm. Di bawah -27 dBm rawan flapping/loss.'
  },
  {
    category: 'Dasar & Verifikasi',
    task: 'Ping dengan source IP & ukuran MTU besar (DF bit)',
    cisco: 'ping 203.130.10.1 size 1500 df-bit',
    huawei: 'ping -s 1472 -f 203.130.10.1',
    mikrotik: '/ping 203.130.10.1 size=1500 do-not-fragment',
    note: 'Wajib untuk menguji isu MTU pada jalur Metro-E QinQ atau GRE.'
  },
  {
    category: 'Dasar & Verifikasi',
    task: 'Traceroute jalur paket hop-by-hop',
    cisco: 'traceroute 8.8.8.8',
    huawei: 'tracert 8.8.8.8',
    mikrotik: '/tool traceroute 8.8.8.8',
    note: 'Membantu melihat apakah trafik CDN membelok ke Singapura (tromboning).'
  },
  {
    category: 'Dasar & Verifikasi',
    task: 'Simpan konfigurasi permanen',
    cisco: 'write memory / copy run start',
    huawei: 'save',
    mikrotik: 'Otomatis tersimpan (backup: /export file=bak)',
    note: 'Jangan sampai konfigurasi hilang saat perangkat di-reboot!'
  },
  {
    category: 'Static Route',
    task: 'Buat Default Route ke PE Telco',
    cisco: 'ip route 0.0.0.0 0.0.0.0 203.130.10.1',
    huawei: 'ip route-static 0.0.0.0 0 203.130.10.1',
    mikrotik: '/ip route add dst-address=0.0.0.0/0 gateway=203.130.10.1',
    note: 'Dipasang di CPE pelanggan Leased Line menuju IP WAN PE.'
  },
  {
    category: 'Static Route',
    task: 'Buat Static Route balik ke blok /29 pelanggan',
    cisco: 'ip route 103.50.20.0 255.255.255.248 203.130.10.2',
    huawei: 'ip route-static 103.50.20.0 29 203.130.10.2',
    mikrotik: '/ip route add dst-address=103.50.20.0/29 gateway=203.130.10.2',
    note: 'Dipasang di PE Telco agar balasan dari internet kembali ke pelanggan.'
  },
  {
    category: 'Static Route',
    task: 'Floating Static Route backup (AD 250)',
    cisco: 'ip route 0.0.0.0 0.0.0.0 203.130.99.1 250',
    huawei: 'ip route-static 0.0.0.0 0 203.130.99.1 preference 250',
    mikrotik: '/ip route add dst-address=0.0.0.0/0 gateway=203.130.99.1 distance=250',
    note: 'Hanya aktif otomatis ketika link utama DOWN.'
  },
  {
    category: 'Static Route',
    task: 'Blackhole Route (cegah loop subnet pelanggan)',
    cisco: 'ip route 103.50.20.0 255.255.255.248 Null0',
    huawei: 'ip route-static 103.50.20.0 29 NULL0',
    mikrotik: '/ip route add dst-address=103.50.20.0/29 type=blackhole',
    note: 'IP pelanggan yang tak terpakai langsung dibuang di Core.'
  },
  {
    category: 'VLAN & L2VPN QinQ',
    task: 'Aktifkan port QinQ (bungkus C-VLAN di S-VLAN 2500)',
    cisco: 'switchport mode dot1q-tunnel\nswitchport access vlan 2500',
    huawei: 'port link-type dot1q-tunnel\nport default vlan 2500',
    mikrotik: '/interface vlan add name=svlan2500 vlan-id=2500 use-service-tag=yes',
    note: 'Outer EtherType 0x88a8 (802.1ad) menambah 4 byte overhead.'
  },
  {
    category: 'VLAN & L2VPN QinQ',
    task: 'Set MTU Jumbo / Baby Giant untuk L2VPN Metro-E',
    cisco: 'interface Gi0/1\n mtu 9216',
    huawei: 'interface GE0/0/1\n jumboframe enable 9216',
    mikrotik: '/interface ethernet set ether1 mtu=9216 l2mtu=9216',
    note: 'Wajib >= 1508 byte agar paket 1500B + QinQ tag tidak ter-drop!'
  },
  {
    category: 'VLAN & L2VPN QinQ',
    task: 'Lihat tabel MAC Address pelanggan pada VLAN',
    cisco: 'show mac address-table vlan 2500',
    huawei: 'display mac-address vlan 2500',
    mikrotik: '/interface bridge host print',
    note: 'Pastikan MAC pelanggan HQ dan DRC sama-sama terpelajari (learning).'
  },
  {
    category: 'OSPF Ring',
    task: 'Cek status adjacency neighbor OSPF (Full?)',
    cisco: 'show ip ospf neighbor',
    huawei: 'display ospf peer brief',
    mikrotik: '/routing ospf neighbor print',
    note: 'Jika stuck di EXSTART/EXCHANGE, periksa MTU kedua ujung.'
  },
  {
    category: 'OSPF Ring',
    task: 'Naikkan Reference Bandwidth untuk 10G/100G',
    cisco: 'auto-cost reference-bandwidth 100000',
    huawei: 'bandwidth-reference 100000',
    mikrotik: 'Atur cost manual per interface template',
    note: 'Agar link 10G mendapat Cost 10 dan link 1G mendapat Cost 100.'
  },
  {
    category: 'OSPF Ring',
    task: 'Ubah OSPF Cost manual pada satu interface',
    cisco: 'interface Ten0/0/1\n ip ospf cost 10',
    huawei: 'interface 10GE0/0/1\n ospf cost 10',
    mikrotik: '/routing ospf interface-template set [find] cost=10',
    note: 'Dipakai saat rekayasa jalur aktif/backup di Ring Metro.'
  },
  {
    category: 'OSPF Ring',
    task: 'Lihat database LSDB OSPF',
    cisco: 'show ip ospf database',
    huawei: 'display ospf lsdb',
    mikrotik: '/routing ospf lsa print',
    note: 'Semua router dalam satu Area memiliki LSDB yang identik.'
  },
  {
    category: 'BGP & CDN/IGW',
    task: 'Cek ringkasan sesi peering BGP (Established?)',
    cisco: 'show ip bgp summary',
    huawei: 'display bgp peer',
    mikrotik: '/routing bgp session print',
    note: 'Angka di kolom State/PfxRcd berarti sesi Established & menerima prefix!'
  },
  {
    category: 'BGP & CDN/IGW',
    task: 'Lihat prefix yang diterima dari CDN/Upstream',
    cisco: 'show ip bgp neighbors 10.0.0.2 received-routes',
    huawei: 'display bgp routing-table peer 10.0.0.2 received-routes',
    mikrotik: '/routing route print where bgp',
    note: 'Penting saat mendiagnosis kasus CDN Tromboning.'
  },
  {
    category: 'BGP & CDN/IGW',
    task: 'Set Local Preference tinggi (utamakan outbound)',
    cisco: 'route-map LP-HIGH permit 10\n set local-preference 200',
    huawei: 'route-policy LP-HIGH permit node 10\n apply local-preference 200',
    mikrotik: '/routing filter rule add rule="set bgp-local-pref 200; accept"',
    note: 'Biasa dipasang pada peering On-Net CDN (LP 300) > IXP (200) > IGW (100).'
  },
  {
    category: 'BGP & CDN/IGW',
    task: 'AS-Path Prepend pada link backup (inbound)',
    cisco: 'set as-path prepend 65010 65010 65010',
    huawei: 'apply as-path 65010 65010 65010 additive',
    mikrotik: 'set bgp-path-prepend 3',
    note: 'Membuat jalur backup terlihat lebih jauh bagi upstream internasional.'
  },
  {
    category: 'BGP & CDN/IGW',
    task: 'Iklankan prefix /24 publik ke Uplink Internasional',
    cisco: 'router bgp 65010\n network 103.90.50.0 mask 255.255.255.0',
    huawei: 'bgp 65010\n network 103.90.50.0 24',
    mikrotik: '/routing bgp connection set output.network=CORP-24',
    note: 'Syarat wajib: prefix harus ada persis di RIB agar di-advertise!'
  },
  {
    category: 'MPLS L3VPN / VRF',
    task: 'Tampilkan daftar VRF & konfigurasi RD/RT',
    cisco: 'show vrf detail',
    huawei: 'display ip vpn-instance verbose',
    mikrotik: '/ip vrf print detail',
    note: 'Verifikasi Route-Target Import/Export antar PE Jakarta & Surabaya.'
  },
  {
    category: 'MPLS L3VPN / VRF',
    task: 'Lihat tabel routing khusus di dalam satu VRF',
    cisco: 'show ip route vrf VRF-BANK-A',
    huawei: 'display ip routing-table vpn-instance VRF-BANK-A',
    mikrotik: '/ip route print where routing-table=VRF-BANK-A',
    note: 'Isolasi penuh: tidak tercampur dengan VRF-RETAIL-B.'
  },
  {
    category: 'MPLS L3VPN / VRF',
    task: 'Ping di dalam VRF pelanggan tertentu',
    cisco: 'ping vrf VRF-BANK-A 10.20.1.20',
    huawei: 'ping -vpn-instance VRF-BANK-A 10.20.1.20',
    mikrotik: '/ping 10.20.1.20 vrf=VRF-BANK-A',
    note: 'Menguji konektivitas end-to-end cabang dari sisi PE Telco.'
  },
  {
    category: 'MPLS L3VPN / VRF',
    task: 'Lihat tabel label MPLS LFIB (Push/Swap/Pop)',
    cisco: 'show mpls forwarding-table',
    huawei: 'display mpls lsp',
    mikrotik: '/mpls forwarding-table print',
    note: 'Digunakan di P-Core dan PE untuk memeriksa kelancaran tunnel MPLS.'
  },
  {
    category: 'MPLS L3VPN / VRF',
    task: 'Cek tabel rute VPNv4 MP-BGP antar PE',
    cisco: 'show bgp vpnv4 unicast all summary',
    huawei: 'display bgp vpnv4 all peer',
    mikrotik: '/routing bgp session print',
    note: 'Memastikan PE-Jakarta dan PE-Surabaya saling bertukar rute VRF.'
  },
  {
    category: 'SD-WAN & Anti-DDoS',
    task: 'Sesuaikan MTU & TCP MSS Clamping pada tunnel IPsec',
    cisco: 'interface Tunnel10\n ip mtu 1400\n ip tcp adjust-mss 1360',
    huawei: 'interface Tunnel0/0/10\n mtu 1400\n tcp adjust-mss 1360',
    mikrotik: '/ip firewall mangle add chain=forward protocol=tcp tcp-flags=syn action=change-mss new-mss=1360',
    note: 'Wajib karena enkapsulasi IPsec menambah overhead ~50–73 byte!'
  },
  {
    category: 'SD-WAN & Anti-DDoS',
    task: 'Pantau kualitas link (SLA Probe / Failover brownout)',
    cisco: 'show ip sla summary\nshow track brief',
    huawei: 'display nqa results',
    mikrotik: '/tool netwatch print detail',
    note: 'Mengukur latency/loss/jitter agar failover tetap jalan saat port masih up/up.'
  },
  {
    category: 'SD-WAN & Anti-DDoS',
    task: 'Aktifkan BGP RTBH Blackhole darurat untuk IP korban DDoS',
    cisco: 'ip route 192.0.2.1 255.255.255.255 Null0\n! route-map RTBH: set ip next-hop 192.0.2.1 + community 65000:666',
    huawei: 'ip route-static 192.0.2.1 32 NULL0\n! route-policy RTBH: apply ip-address next-hop 192.0.2.1 + community 65000:666',
    mikrotik: '/ip route add dst-address=103.50.20.10/32 blackhole\n! Advertise ke upstream dengan BGP community blackhole',
    note: 'Menyelamatkan kapasitas backbone ISP saat serangan volumetrik; untuk layanan tetap hidup gunakan Scrubbing Clean Pipe.'
  }
];
