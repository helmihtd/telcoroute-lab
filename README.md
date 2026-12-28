# TelcoRoute Lab

Platform belajar interaktif berbahasa Indonesia untuk menguasai **Routing Fixed Telecommunications** dari dasar hingga layanan **Corporate & Carrier Edge**, lengkap dengan visualisasi alur paket hop-by-hop, simulasi *Work Order (WO)*, komparasi perintah multi-vendor (**Cisco IOS / CCNA**, **Huawei VRP / HCIA**, **MikroTik RouterOS**), dan latihan sertifikasi.

## Fitur Utama

- **Kurikulum 8 Modul Terstruktur**: Dari anatomi jaringan Fixed Telco, subnetting WAN (`/30`, `/31`, `/29`), static routing, OSPF Ring Metro-E, perbandingan L2VPN QinQ vs MPLS L3VPN, BGP & ekosistem **On-Net CDN / IXP Domestik / Uplink Internasional (IGW)**, metodologi troubleshooting NOC, hingga produk B2B lanjutan SD-WAN & Anti-DDoS.
- **Visual Topology & Packet X-Ray Studio (6 Topologi Nyata)**:
  1. Corporate Dedicated Leased Line (DIA / Astinet)
  2. Corporate L2VPN (Metro-Ethernet QinQ / Double VLAN Tag & MTU)
  3. Corporate MPLS L3VPN (Multi-Branch VRF, Overlapping IP & Push/Swap/Pop Label)
  4. Ring Metro-Ethernet & OSPF 10G/1G Fast Convergence
  5. Corporate Dual-Homing Redundant Leased Line (eBGP Local-Pref & AS-Path Prepend)
  6. Telco Service Edge: **On-Net CDN Lokal Kita** vs **IXP Domestik (IIX/OpenIXP)** vs **Uplink Internasional (IGW SG/HK)**
- **4 Misi Praktik Corporate Work Order (`WO-01` – `WO-04`)** dengan validasi otomatis lewat **Guided Mini-CLI Terminal**.
- **Toolkit Sertifikasi CCNA & Multi-Vendor**:
  - Kamus CLI **Cisco IOS vs Huawei VRP vs MikroTik RouterOS** + tabel Administrative Distance vs Route Preference.
  - Kalkulator & Generator Drill Subnetting WAN (`/31`, `/30`, `/29`, `/28`, `/24`).
  - Bank Soal Skenario **CCNA 200-301 & Kasus Corporate Fixed Telco** (18 soal).
- **Progres Offline-First**: Disimpan otomatis di `localStorage` dengan fitur Export/Import Backup JSON.

## Menjalankan di Lokal

```bash
npm install
npm test      # Jalankan pengujian engine routing & subnetting
npm run dev   # Buka di http://127.0.0.1:4173
npm run build # Build produksi ke dist/
```

## Hosting Gratis

- **GitHub Pages (Otomatis)**: Workflow `.github/workflows/deploy-pages.yml` mem-build dan mempublikasikan ke `https://helmihtd.github.io/telcoroute-lab/`.
- **Netlify Free Tier (1-Klik)**: Proyek sudah menyertakan `netlify.toml`. Cukup masuk ke Netlify → **Add new site** → **Import an existing project** → pilih repository `helmihtd/telcoroute-lab` → **Deploy**.
