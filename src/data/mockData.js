const generateWalletAddress = (seed = '') => deterministicHash(`wallet-${seed}`).slice(0, 42);

export const SUPPLY_CHAIN_STAGES = [
  {
    key: 'manufactured',
    title: 'Product Manufactured',
    txType: 'PRODUCT_REGISTER',
    defaultRole: 'Manufacturing Facility',
  },
  {
    key: 'inspection',
    title: 'Quality Inspection Completed',
    txType: 'QUALITY_CHECK',
    defaultRole: 'ISO-9001 QA Oracle',
  },
  {
    key: 'warehouse',
    title: 'Product Received at Warehouse',
    txType: 'WAREHOUSE_RECEIPT',
    defaultRole: 'Global Logistics Hub',
  },
  {
    key: 'dispatched',
    title: 'Shipment Dispatched',
    txType: 'SHIPMENT_DISPATCH',
    defaultRole: 'Freight & Customs Carrier',
  },
  {
    key: 'retailer',
    title: 'Product Reached Retailer',
    txType: 'RETAIL_HANDOFF',
    defaultRole: 'Authorized Retail Partner',
  },
  {
    key: 'delivered',
    title: 'Product Delivered to Customer',
    txType: 'CUSTOMER_DELIVERY',
    defaultRole: 'Final Destination Custody',
  },
];

export const PRODUCT_CATEGORIES = [
  'Semiconductors & AI Hardware',
  'Pharmaceuticals & Biologics',
  'Luxury & Collectibles',
  'EV & Clean Energy',
  'Aerospace & Robotics',
  'Medical Devices',
  'Sustainable Agri-Tech',
];

export function makeProductSvgDataUri(title, category, accent = '#00FFA3') {
  const safeTitle = (title || 'TRACECHAIN ASSET').slice(0, 26).replace(/[<>&"]/g, '');
  const safeCat = (category || 'VERIFIED').slice(0, 24).replace(/[<>&"]/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0A111B"/>
          <stop offset="55%" stop-color="#0D1926"/>
          <stop offset="100%" stop-color="#070B11"/>
        </linearGradient>
        <linearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#00D1FF" stop-opacity="0.08"/>
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#bg)"/>
      <circle cx="490" cy="110" r="160" fill="url(#glow)"/>
      <circle cx="130" cy="310" r="130" fill="#00D1FF" fill-opacity="0.08"/>
      <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
        <line x1="0" y1="80" x2="640" y2="80"/>
        <line x1="0" y1="160" x2="640" y2="160"/>
        <line x1="0" y1="240" x2="640" y2="240"/>
        <line x1="0" y1="320" x2="640" y2="320"/>
        <line x1="160" y1="0" x2="160" y2="400"/>
        <line x1="320" y1="0" x2="320" y2="400"/>
        <line x1="480" y1="0" x2="480" y2="400"/>
      </g>
      <g transform="translate(320, 175)">
        <polygon points="0,-78 68,-39 68,39 0,78 -68,39 -68,-39" fill="rgba(0,255,163,0.07)" stroke="${accent}" stroke-width="2.5"/>
        <polygon points="0,-48 42,-24 42,24 0,48 -42,24 -42,-24" fill="rgba(0,209,255,0.08)" stroke="#00D1FF" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="14" fill="${accent}"/>
      </g>
      <rect x="28" y="28" width="170" height="28" rx="14" fill="rgba(0,255,163,0.12)" stroke="rgba(0,255,163,0.4)"/>
      <text x="113" y="47" font-family="monospace" font-size="12" font-weight="bold" fill="${accent}" text-anchor="middle">TRACECHAIN ASSET</text>
      <text x="32" y="328" font-family="sans-serif" font-size="22" font-weight="bold" fill="#F8FAFC">${safeTitle}</text>
      <text x="32" y="356" font-family="monospace" font-size="13" fill="#94A3B8">${safeCat.toUpperCase()}</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function deterministicHash(seed) {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  let out = '0x';
  for (let i = 0; i < 64; i++) {
    const ch = seed.charCodeAt(i % seed.length);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ (ch + i), 1597334677);
    const nib = ((h1 >>> 0) ^ (h2 >>> 0) ^ (i * 13)) % 16;
    out += nib.toString(16);
  }
  return out;
}

function buildProduct({
  id,
  name,
  category,
  manufacturer,
  origin,
  mfgDate,
  description,
  completedStagesCount,
  locations,
  actors,
  accent,
  baseBlock,
}) {
  const status =
    completedStagesCount >= 6
      ? 'Delivered'
      : completedStagesCount >= 3
      ? 'In Transit'
      : 'Manufacturing';

  const currentLocation = locations[Math.min(completedStagesCount - 1, locations.length - 1)] || origin;
  const startDate = new Date(`${mfgDate}T08:30:00Z`);

  const timeline = SUPPLY_CHAIN_STAGES.map((stage, idx) => {
    const isCompleted = idx < completedStagesCount;
    const stageDate = new Date(startDate.getTime() + idx * 31 * 3600 * 1000);
    const txHash = isCompleted ? deterministicHash(`${id}-${stage.key}-${idx}`) : null;
    const senderWallet = generateWalletAddress(`${manufacturer}-${idx}`);
    const receiverWallet = generateWalletAddress(`${actors[idx] || stage.defaultRole}-${id}`);

    return {
      stageIndex: idx + 1,
      key: stage.key,
      title: stage.title,
      txType: stage.txType,
      timestamp: isCompleted ? stageDate.toISOString() : null,
      location: isCompleted ? locations[idx] || currentLocation : locations[idx] || 'Scheduled Route Hub',
      actor: actors[idx] || stage.defaultRole,
      txHash,
      blockNumber: isCompleted ? baseBlock + idx * 142 : null,
      senderWallet,
      receiverWallet,
      verified: isCompleted,
      status: isCompleted ? 'Verified' : idx === completedStagesCount ? 'Pending' : 'Scheduled',
    };
  });

  const registrationTxHash = timeline[0].txHash;

  return {
    id,
    name,
    category,
    manufacturer,
    origin,
    mfgDate,
    description,
    image: makeProductSvgDataUri(name, category, accent),
    currentLocation,
    status,
    verificationStatus: 'Verified',
    completedStages: completedStagesCount,
    registrationTxHash,
    blockNumber: baseBlock,
    createdAt: startDate.toISOString(),
    timeline,
  };
}

export const INITIAL_PRODUCTS = [
  buildProduct({
    id: 'TC-264821-NX9',
    name: 'QuantumCore A18 Neural Processor',
    category: 'Semiconductors & AI Hardware',
    manufacturer: 'NovaSilicon Foundry',
    origin: 'Hsinchu, Taiwan',
    mfgDate: '2026-11-18',
    description:
      '3nm AI inference accelerator serialized at wafer-die level with cryptographic provenance and thermal shock attestation.',
    completedStagesCount: 6,
    locations: [
      'Hsinchu Fab 12, Taiwan',
      'Taipei Cleanroom QA Lab, Taiwan',
      'Singapore Bonded Tech Vault',
      'Anchorage Air Cargo Hub, USA',
      'San Jose Enterprise Depot, USA',
      'Austin AI Cluster Facility, USA',
    ],
    actors: [
      'NovaSilicon Foundry',
      'Taiwan Micro-Metrology Lab',
      'ApexBond Logistics SG',
      'AeroChain Freight 747',
      'SiliconValley Tech Distributors',
      'Helios Compute Corp',
    ],
    accent: '#00FFA3',
    baseBlock: 19842110,
  }),
  buildProduct({
    id: 'TC-265104-BIO',
    name: 'CryoVax-9 Biologic Cold-Chain Batch',
    category: 'Pharmaceuticals & Biologics',
    manufacturer: 'AetherBio Therapeutics',
    origin: 'Basel, Switzerland',
    mfgDate: '2026-12-01',
    description:
      'Temperature-monitored biologic vials maintained at -70°C with immutable IoT telemetry checkpoints at every handoff.',
    completedStagesCount: 4,
    locations: [
      'Basel Biopark Unit 4, Switzerland',
      'Zurich Pharmacovigilance Center',
      'Frankfurt Cold-Chain Terminal',
      'London Heathrow Pharma Gateway',
      'Boston Medical Distribution',
      'Massachusetts General Clinic',
    ],
    actors: [
      'AetherBio Therapeutics',
      'SwissMed QA Authority',
      'CryoVault Europe GmbH',
      'SkyMed Cold Freight',
      'New England Pharma Retail',
      'MassGen Care Network',
    ],
    accent: '#00D1FF',
    baseBlock: 19865300,
  }),
  buildProduct({
    id: 'TC-263910-CHR',
    name: 'Chronos Tourbillon Titanium Ed.',
    category: 'Luxury & Collectibles',
    manufacturer: 'Vanguard Horology Geneva',
    origin: 'Geneva, Switzerland',
    mfgDate: '2026-11-10',
    description:
      'Limited-edition mechanical tourbillon timepiece paired with NFC-linked TraceChain certificate to prevent gray-market counterfeits.',
    completedStagesCount: 6,
    locations: [
      'Geneva Atelier, Switzerland',
      'COSC Chronometer Testing, Biel',
      'Zurich Armored Custody Vault',
      'Brinks Secure Air Transit',
      'Fifth Avenue Flagship Boutique, NY',
      'Private Collector Custody, NY',
    ],
    actors: [
      'Vanguard Horology Geneva',
      'Swiss Chronometer Guild',
      'Helvetia Armored Storage',
      'Brinks Global Services',
      'Vanguard NY Flagship',
      'Verified Owner #0x91A4',
    ],
    accent: '#00FFA3',
    baseBlock: 19811420,
  }),
  buildProduct({
    id: 'TC-266290-EV8',
    name: 'SolidState 98kWh EV Battery Pack',
    category: 'EV & Clean Energy',
    manufacturer: 'VoltForge Mobility',
    origin: 'Munich, Germany',
    mfgDate: '2026-12-04',
    description:
      'Cobalt-free solid-state automotive battery module with EU Battery Passport compliance and ethical mineral sourcing proof.',
    completedStagesCount: 4,
    locations: [
      'Munich Gigaplant, Germany',
      'Stuttgart Safety & Cell Lab',
      'Rotterdam Port Automated Depot',
      'North Sea Ro-Ro Vessel #14',
      'Detroit EV Assembly Hub, USA',
      'End Vehicle Chassis #EV-884',
    ],
    actors: [
      'VoltForge Mobility GmbH',
      'TUV Automotive Certification',
      'EuroPort Green Logistics',
      'Atlantic Clean Freight',
      'Detroit Mobility Partner',
      'Verified Fleet Buyer',
    ],
    accent: '#00D1FF',
    baseBlock: 19874900,
  }),
  buildProduct({
    id: 'TC-264418-AER',
    name: 'Aegis Carbon-Ceramic Turbine Blade',
    category: 'Aerospace & Robotics',
    manufacturer: 'Orbital Dynamics Corp',
    origin: 'Seattle, USA',
    mfgDate: '2026-11-22',
    description:
      'Flight-certified propulsion turbine component with non-destructive ultrasonic inspection hash sealed on-chain.',
    completedStagesCount: 5,
    locations: [
      'Seattle Composite Foundry, USA',
      'FAA Non-Destructive Test Bay',
      'Dallas Aerospace Parts Hub',
      'Toulouse Airlift Cargo',
      'Toulouse Hangar Assembly Partner',
      'Commercial Fleet Integration',
    ],
    actors: [
      'Orbital Dynamics Corp',
      'AeroVerify Inspection Inc.',
      'SkyHub Logistics Texas',
      'TransAtlantic Air Cargo',
      'EuroAero MRO Center',
      'Fleet Operator',
    ],
    accent: '#00FFA3',
    baseBlock: 19851240,
  }),
  buildProduct({
    id: 'TC-267011-MED',
    name: 'NeuroScan Portable MRI Coil',
    category: 'Medical Devices',
    manufacturer: 'Lumina MedTech',
    origin: 'Tokyo, Japan',
    mfgDate: '2026-12-08',
    description:
      'High-sensitivity superconducting diagnostic array with factory calibration signature and shock-sensor audit trail.',
    completedStagesCount: 2,
    locations: [
      'Tokyo Precision Lab, Japan',
      'Yokohama Medical Calibration Center',
      'Osaka Port Export Facility',
      'Pacific Maritime Freight',
      'Singapore MedSupply Hub',
      'Regional Hospital Network',
    ],
    actors: [
      'Lumina MedTech KK',
      'Japan MedQuality Board',
      'Kansai Logistics',
      'Oceanic Freight',
      'AsiaMed Distributors',
      'Hospital End User',
    ],
    accent: '#00D1FF',
    baseBlock: 19890120,
  }),
  buildProduct({
    id: 'TC-263305-AGR',
    name: 'Single-Origin FairTrade Coffee Lot #44',
    category: 'Sustainable Agri-Tech',
    manufacturer: 'Andes Harvest Cooperative',
    origin: 'Medellin, Colombia',
    mfgDate: '2026-11-05',
    description:
      'Direct-trade micro-lot coffee beans tracked from highland farm washing station to specialty roastery with farmer payout proof.',
    completedStagesCount: 6,
    locations: [
      'Antioquia Highland Farm, Colombia',
      'Medellin Moisture & Cupping Lab',
      'Cartagena Export Warehouse',
      'Miami Maritime Terminal, USA',
      'Portland Specialty Roastery, USA',
      'Verified Consumer Batch #44',
    ],
    actors: [
      'Andes Harvest Cooperative',
      'CoffeeChain Certifiers',
      'Cartagena Agri-Port',
      'Caribbean Sea Carriers',
      'Cascade Roasters LLC',
      'Retail Subscriber Network',
    ],
    accent: '#00FFA3',
    baseBlock: 19799810,
  }),
  buildProduct({
    id: 'TC-267450-ROB',
    name: 'Dexter-7 Surgical Actuator Module',
    category: 'Aerospace & Robotics',
    manufacturer: 'Kinetix Robotics',
    origin: 'Bengaluru, India',
    mfgDate: '2026-12-10',
    description:
      'Sub-millimeter haptic servo actuator for robotic surgery suites undergoing final cleanroom stress verification.',
    completedStagesCount: 1,
    locations: [
      'Bengaluru Electronic City Fab',
      'Bengaluru ISO-13485 QA Lab',
      'Chennai Export Logistics Park',
      'Air India Cargo Freighter',
      'Dubai Healthcare City Depot',
      'Surgical Robotics Integrator',
    ],
    actors: [
      'Kinetix Robotics Pvt Ltd',
      'MedTech QA India',
      'SouthAsia Logistics',
      'Global Air Express',
      'MENA MedPartner',
      'Clinic Integrator',
    ],
    accent: '#00FFA3',
    baseBlock: 19898440,
  }),
  buildProduct({
    id: 'TC-265872-GPU',
    name: 'HyperGrid H200 Liquid-Cooled Blade',
    category: 'Semiconductors & AI Hardware',
    manufacturer: 'Vertex Compute Systems',
    origin: 'Shenzhen, China',
    mfgDate: '2026-12-02',
    description:
      'High-density datacenter compute sled verified against firmware tampering with cryptographic hardware root-of-trust.',
    completedStagesCount: 3,
    locations: [
      'Shenzhen Hardware Park',
      'Hong Kong Firmware Audit Lab',
      'Singapore Regional Hub',
      'Indian Ocean Freight Corridor',
      'Frankfurt Cloud Integration Center',
      'Nordic Sovereign Data Center',
    ],
    actors: [
      'Vertex Compute Systems',
      'SiliconTrust Security Lab',
      'SG Tech Vault',
      'Maersk Tech Express',
      'EuroCloud Systems',
      'Nordic AI Cloud',
    ],
    accent: '#00D1FF',
    baseBlock: 19869210,
  }),
  buildProduct({
    id: 'TC-264990-SOL',
    name: 'Helios Perovskite Solar Array 550W',
    category: 'EV & Clean Energy',
    manufacturer: 'Solstice CleanTech',
    origin: 'Austin, USA',
    mfgDate: '2026-11-26',
    description:
      'High-efficiency tandem solar panel serialized with carbon-footprint attestation and 25-year smart warranty hash.',
    completedStagesCount: 5,
    locations: [
      'Austin Solar Fab, USA',
      'NREL Efficiency Test Bench',
      'Houston Clean Energy Depot',
      'Rail Freight Corridor West',
      'Phoenix Solar Distributor',
      'Arizona Microgrid Installation',
    ],
    actors: [
      'Solstice CleanTech Inc.',
      'SunCert Metrology',
      'LoneStar Logistics',
      'GreenRail Freight',
      'SunBelt Energy Retail',
      'Mesa Community Microgrid',
    ],
    accent: '#00FFA3',
    baseBlock: 19858700,
  }),
];

export function deriveTransactionsFromProducts(products) {
  const txs = [];
  products.forEach((product) => {
    product.timeline.forEach((stage) => {
      if (stage.verified && stage.txHash) {
        txs.push({
          hash: stage.txHash,
          blockNumber: stage.blockNumber,
          senderWallet: stage.senderWallet,
          receiverWallet: stage.receiverWallet,
          timestamp: stage.timestamp,
          type: stage.txType,
          status: 'Confirmed',
          productId: product.id,
          productName: product.name,
          location: stage.location,
          actor: stage.actor,
          stageTitle: stage.title,
          gasUsed: `${(42000 + (stage.stageIndex * 7310)).toLocaleString()} gas`,
        });
      }
    });
  });

  return txs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export const HERO_BASELINE_STATS = {
  registered: 1284,
  verifiedTransactions: 8492,
  inTransit: 326,
  verificationRate: 99.9,
};
