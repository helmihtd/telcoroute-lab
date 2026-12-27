/**
 * Deterministic IPv4 Subnetting & WAN Allocation Engine for Fixed Telco Labs.
 */

export function ipToInt(ipStr) {
  const parts = String(ipStr).trim().split('.');
  if (parts.length !== 4) {
    throw new Error(`Invalid IPv4 address: ${ipStr}`);
  }
  let result = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) {
      throw new Error(`Invalid IPv4 octet: ${part}`);
    }
    const n = Number(part);
    if (n < 0 || n > 255) {
      throw new Error(`IPv4 octet out of range: ${part}`);
    }
    result = ((result << 8) + n) >>> 0;
  }
  return result >>> 0;
}

export function intToIp(intVal) {
  const n = intVal >>> 0;
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255
  ].join('.');
}

export function prefixToMaskInt(prefixLen) {
  const p = Number(prefixLen);
  if (!Number.isInteger(p) || p < 0 || p > 32) {
    throw new Error(`Invalid prefix length: ${prefixLen}`);
  }
  if (p === 0) return 0;
  return (0xffffffff << (32 - p)) >>> 0;
}

export function parsePrefix(cidrStr) {
  const [ipPart, lenPart] = String(cidrStr).trim().split('/');
  const prefixLen = lenPart === undefined ? 32 : Number(lenPart);
  const ipInt = ipToInt(ipPart);
  const maskInt = prefixToMaskInt(prefixLen);
  const networkInt = (ipInt & maskInt) >>> 0;
  return { ipInt, prefixLen, maskInt, networkInt };
}

export function ipInPrefix(ipStr, cidrStr) {
  try {
    const ipInt = ipToInt(ipStr);
    const { maskInt, networkInt, prefixLen } = parsePrefix(cidrStr);
    if (prefixLen === 0) return true;
    return ((ipInt & maskInt) >>> 0) === networkInt;
  } catch {
    return false;
  }
}

export function getTelcoUseCase(prefixLen) {
  if (prefixLen === 32) return 'Loopback Router (RID OSPF / Next-Hop BGP / Host Route)';
  if (prefixLen === 31) return 'WAN Point-to-Point Modern RFC 3021 (hemat IP publik CPE–PE, tanpa broadcast)';
  if (prefixLen === 30) return 'WAN Point-to-Point Klasik Leased Line (2 IP usable: PE & CPE)';
  if (prefixLen === 29) return 'Blok IP Publik Corporate kecil (6 IP usable untuk Gateway/Firewall/Server)';
  if (prefixLen === 28) return 'Blok IP Publik Corporate menengah (14 IP usable)';
  if (prefixLen === 27) return 'Blok IP Publik DC / Hosting pelanggan (30 IP usable)';
  if (prefixLen === 24) return 'Ukuran minimum prefix IPv4 yang diizinkan di tabel BGP Global / Uplink Internasional';
  if (prefixLen >= 25 && prefixLen <= 26) return 'Subnet LAN cabang besar / DMZ pelanggan';
  return 'Alokasi agregasi blok IP / Supernet ISP atau Core Network';
}

export function parseCidr(ipStr, prefixLen) {
  const p = Number(prefixLen);
  const ipInt = ipToInt(ipStr);
  const maskInt = prefixToMaskInt(p);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - p);

  let usableHosts;
  let firstUsable;
  let lastUsable;
  let peIp;
  let cpeIp;

  if (p === 32) {
    usableHosts = 1;
    firstUsable = intToIp(networkInt);
    lastUsable = intToIp(networkInt);
    peIp = firstUsable;
    cpeIp = '— (Host Route)';
  } else if (p === 31) {
    // RFC 3021 Point-to-Point Link
    usableHosts = 2;
    firstUsable = intToIp(networkInt);
    lastUsable = intToIp(broadcastInt);
    peIp = firstUsable;
    cpeIp = lastUsable;
  } else {
    usableHosts = Math.max(0, totalAddresses - 2);
    firstUsable = intToIp((networkInt + 1) >>> 0);
    lastUsable = intToIp((broadcastInt - 1) >>> 0);
    peIp = firstUsable;
    cpeIp = p <= 30 ? intToIp((networkInt + 2) >>> 0) : intToIp((networkInt + 2) >>> 0);
  }

  const networkIp = intToIp(networkInt);
  const broadcastIp = intToIp(broadcastInt);
  const octets = networkIp.split('.').map((octet) => Number(octet).toString(2).padStart(8, '0'));
  const binaryOctets = octets.map((bin, octetIdx) => ({
    decimal: networkIp.split('.')[octetIdx],
    bits: bin.split('').map((bit, bitIdx) => ({
      bit,
      isNetwork: octetIdx * 8 + bitIdx < p
    }))
  }));

  return {
    cidr: `${networkIp}/${p}`,
    inputIp: intToIp(ipInt),
    prefixLen: p,
    network: networkIp,
    broadcast: p === 31 ? '— (RFC 3021 P2P)' : p === 32 ? '— (Host /32)' : broadcastIp,
    rawBroadcast: broadcastIp,
    netmask: intToIp(maskInt),
    wildcard: intToIp(wildcardInt),
    totalAddresses,
    usableHosts,
    firstUsable,
    lastUsable,
    peIp,
    cpeIp,
    binaryOctets,
    useCase: getTelcoUseCase(p)
  };
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateSubnetDrill() {
  const templates = [
    () => {
      const third = randomInt(10, 240);
      const block = randomInt(0, 62) * 4;
      const ip = `203.130.${third}.${block + 1}`;
      const info = parseCidr(ip, 30);
      const wrongA = `203.130.${third}.${block + 3}`;
      const wrongB = `203.130.${third}.${block}`;
      const wrongC = `203.130.${third}.${block + 4}`;
      return {
        tag: 'WAN Leased Line /30',
        prompt: `Customer memesan Leased Line dengan link WAN ${ip}/30. Jika sisi PE Telco memakai IP ${info.peIp}, IP berapa yang harus dipasang di router CPE pelanggan?`,
        options: [info.cpeIp, wrongA, wrongB, wrongC],
        correct: info.cpeIp,
        explanation: `Subnet ${info.network}/30 memiliki blok 4 IP: Network ${info.network}, Usable #1 (${info.firstUsable}) untuk PE Telco, Usable #2 (${info.lastUsable}) untuk CPE pelanggan, dan Broadcast ${info.rawBroadcast}.`
      };
    },
    () => {
      const third = randomInt(1, 200);
      const block = randomInt(0, 30) * 8;
      const ip = `103.15.${third}.${block + 2}`;
      const info = parseCidr(ip, 29);
      return {
        tag: 'Blok Publik Corporate /29',
        prompt: `Berapakah alamat Broadcast dari blok IP publik pelanggan ${ip}/29?`,
        options: [info.rawBroadcast, `103.15.${third}.${block + 6}`, `103.15.${third}.${block + 8}`, info.network],
        correct: info.rawBroadcast,
        explanation: `/29 memiliki ukuran blok 2^(32-29) = 8 IP. Dimulai dari ${info.network} sehingga IP terakhir (Broadcast) adalah ${info.network} + 7 = ${info.rawBroadcast} (6 IP usable: ${info.firstUsable} – ${info.lastUsable}).`
      };
    },
    () => {
      const prefixChoices = [
        { p: 31, mask: '255.255.255.254', wc: '0.0.0.1', label: 'RFC 3021 Point-to-Point' },
        { p: 30, mask: '255.255.255.252', wc: '0.0.0.3', label: 'WAN P2P Klasik' },
        { p: 29, mask: '255.255.255.248', wc: '0.0.0.7', label: 'Corporate /29' },
        { p: 28, mask: '255.255.255.240', wc: '0.0.0.15', label: 'Corporate /28' },
        { p: 26, mask: '255.255.255.192', wc: '0.0.0.63', label: 'LAN /26' }
      ];
      const pick = prefixChoices[randomInt(0, prefixChoices.length - 1)];
      const distractors = prefixChoices.filter((x) => x.p !== pick.p).slice(0, 3).map((x) => x.wc);
      return {
        tag: 'OSPF Wildcard Mask',
        prompt: `Saat mengkonfigurasi statement network OSPF di Cisco IOS untuk prefix /${pick.p} (${pick.label}), wildcard mask mana yang tepat?`,
        options: [pick.wc, ...distractors],
        correct: pick.wc,
        explanation: `Wildcard mask = 255.255.255.255 dikurangi subnet mask (${pick.mask}) = ${pick.wc}.`
      };
    },
    () => {
      const third = randomInt(20, 220);
      const block = randomInt(0, 120) * 2;
      const ip = `172.16.${third}.${block}`;
      const info = parseCidr(ip, 31);
      return {
        tag: 'RFC 3021 /31',
        prompt: `Di link P2P modern memakai ${ip}/31 (RFC 3021), pasangan IP mana yang valid digunakan langsung antara PE Telco dan CPE?`,
        options: [
          `${info.peIp} dan ${info.cpeIp}`,
          'Tidak ada (0 IP usable)',
          `${info.peIp} dan 172.16.${third}.${block + 2}`,
          `Hanya ${info.peIp} saja`
        ],
        correct: `${info.peIp} dan ${info.cpeIp}`,
        explanation: `RFC 3021 mengizinkan subnet /31 dipakai di link Point-to-Point tanpa menyisakan alamat Network & Broadcast, sehingga kedua IP (${info.peIp} dan ${info.cpeIp}) dapat langsung dipakai — menghemat 50% alokasi IPv4 ISP.`
      };
    },
    () => {
      const choices = [
        { hosts: 12, ans: '/28 (14 IP usable)', wrong: ['/29 (6 IP usable)', '/30 (2 IP usable)', '/27 (30 IP usable)'] },
        { hosts: 5, ans: '/29 (6 IP usable)', wrong: ['/30 (2 IP usable)', '/28 (14 IP usable)', '/27 (30 IP usable)'] },
        { hosts: 28, ans: '/27 (30 IP usable)', wrong: ['/28 (14 IP usable)', '/26 (62 IP usable)', '/29 (6 IP usable)'] },
        { hosts: 58, ans: '/26 (62 IP usable)', wrong: ['/27 (30 IP usable)', '/25 (126 IP usable)', '/28 (14 IP usable)'] }
      ];
      const pick = choices[randomInt(0, choices.length - 1)];
      return {
        tag: 'Perencanaan IP Corporate',
        prompt: `Pelanggan korporat meminta blok IP publik yang cukup untuk ${pick.hosts} perangkat (gateway, firewall, mail server, VPN, dll). Prefix paling efisien adalah?`,
        options: [pick.ans, ...pick.wrong],
        correct: pick.ans,
        explanation: `Untuk kebutuhan ${pick.hosts} host usable, kita memilih blok terkecil dengan jumlah usable >= ${pick.hosts}, yaitu ${pick.ans}.`
      };
    }
  ];

  const chosen = templates[randomInt(0, templates.length - 1)]();
  // Shuffle options deterministically per generation
  const options = [...chosen.options].sort(() => Math.random() - 0.5);
  return { ...chosen, options };
}
