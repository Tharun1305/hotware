export type CategorySlug = 
  | 'cpus' 
  | 'desktop-cpus'
  | 'laptop-cpus'
  | 'gpus' 
  | 'desktop-gpus'
  | 'laptop-gpus'
  | 'laptops' 
  | 'desktop-pcs'
  | 'ram' 
  | 'ssds' 
  | 'hdds'
  | 'motherboards' 
  | 'power-supplies' 
  | 'cooling' 
  | 'case-fans'
  | 'pc-cases'
  | 'monitors'
  | 'keyboards'
  | 'mice'
  | 'headsets'
  | 'webcams'
  | 'microphones'
  | 'capture-cards'
  | 'docking-stations'
  | 'ups'
  | 'networking'
  | 'external-storage'
  | 'usb-hubs'
  | 'peripherals'
  | 'smartphones';

export interface ProductCategory {
  id: string;
  name: string;
  slug: CategorySlug;
  description: string;
  itemCount?: number;
  iconName?: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  originCountry: string;
  foundedYear: number;
  websiteUrl: string;
  overview: string;
  categories: CategorySlug[];
  ticker?: string;
  logoUrl?: string;
}

export interface BaseProduct {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  brandId: string;
  modelNumber: string;
  releaseDate: string; // YYYY-MM-DD
  shortSummary: string;
  status: 'active' | 'unannounced' | 'discontinued';
  msrpINR: number;
  currentLowestPriceINR: number;
  estimatedPriceMinINR?: number;
  estimatedPriceMaxINR?: number;
  hasLiveRetailerData?: boolean;
  thumbnailUrl?: string;
  isVerified: boolean;
  verificationSource: string;
}

export interface CPUSpecifications {
  manufacturer: 'AMD' | 'Intel' | 'Apple' | string;
  productFamily: string; // e.g. "Ryzen 7", "Core i7", "Core Ultra 7"
  architecture: string; // e.g. "Zen 4", "Raptor Lake Refresh", "Arrow Lake"
  launchDate: string;
  manufacturingProcess: string; // e.g. "TSMC 4nm", "Intel 7 (10nm ESF)"
  socket: string; // e.g. "AM5", "LGA1700", "BGA (Soldered Mobile)"
  totalCores: number;
  performanceCores?: number;
  efficiencyCores?: number;
  threads: number;
  baseClockGHz: number;
  maxBoostClockGHz: number;
  l1CacheMB?: number;
  l2CacheMB?: number;
  l3CacheMB?: number;
  basePowerTDPWatts: number; // Processor Base Power (PBP) or Default TDP
  maxTurboPowerWatts?: number; // MTP or Boost TDP
  configurableTDPWatts?: { min: number; max: number };
  integratedGraphics?: string;
  memorySupport: string; // e.g. "DDR5-5600, DDR4-3200"
  maxMemoryGB?: number;
  pcieGeneration?: string; // e.g. "PCIe 5.0"
  pcieLanes?: number;
  maxOperatingTempC?: number;
  coolingRequired?: 'Included' | 'Requires 240mm AIO or High-End Air' | 'Standard Air Cooler' | 'Laptop Thermal Solution' | string;
  isLaptopCPU?: boolean;
  deviceType?: 'Desktop CPU' | 'Laptop CPU';
  generation?: string;
  npuTOPS?: number;
  npuName?: string;
  suffix?: string;
  lithography?: string;
}

export interface GPUSpecifications {
  manufacturer: 'NVIDIA' | 'AMD' | 'Intel' | '3dfx' | 'Matrox' | 'XGI' | string;
  productFamily: string; // e.g. "GeForce RTX 40-Series", "Radeon RX 7000"
  architecture: string; // "Ada Lovelace", "RDNA 3", "Battlemage"
  chipModel: string; // "AD106", "Navi 32"
  isLaptopGPU: boolean;
  vramGB: number;
  vramType: 'GDDR6' | 'GDDR6X' | 'GDDR7' | 'GDDR5' | 'GDDR5X' | 'GDDR4' | 'GDDR3' | 'HBM' | 'HBM2' | 'HBM3' | string;
  memoryBusWidthBits: number;
  memoryBandwidthGBs: number;
  cudaOrComputeUnits: number; // CUDA Cores or AMD Compute Units
  tensorOrAICores?: number;
  rayTracingCores?: number;
  tmus?: number;
  rops?: number;
  baseClockMHz: number;
  boostClockMHz: number;
  tgpWatts: { min: number; max: number; typical: number }; // Crucial for laptops!
  pcieInterface: string; // "PCIe 4.0 x16"
  powerConnectors?: string; // "1x 16-pin 12V-2x6" or "2x 8-pin"
  recommendedPSUWatts?: number;
  slotWidth?: number; // 2-slot, 3.5-slot
  lengthMM?: number;
  upscalingTech: string[]; // ["DLSS 3.7", "Frame Gen", "Ray Reconstruction"] or ["FSR 3.1"]
  encoders: string[]; // ["8th Gen NVENC (Dual)", "AV1"]
}

export interface LaptopSpecifications {
  modelNumber: string;
  sku: string;
  cpuModel: string;
  cpuCores: number;
  cpuThreads: number;
  cpuBaseTDPWatts: number;
  gpuModel: string;
  gpuVramGB: number;
  gpuConfiguredTGPWatts: number; // The exact configured graphics power limit!
  ramGB: number;
  ramType: 'DDR5' | 'LPDDR5' | 'LPDDR5X' | 'DDR4';
  ramSpeedMHz: number;
  isRamSoldered: boolean;
  ramSlotsAvailable: number;
  ramMaxUpgradableGB: number;
  storageGB: number;
  storageType: 'NVMe PCIe 4.0' | 'NVMe PCIe 5.0';
  storageExpansionSlots: number;
  displaySizeInches: number;
  displayResolution: string; // e.g. "2560 x 1600 (QHD+)"
  displayAspectRatio: '16:10' | '16:9';
  displayRefreshHz: number;
  displayPanelType: 'IPS' | 'OLED' | 'Mini-LED' | 'VA';
  displayBrightnessNits: number;
  displaySRGBPercent: number;
  displayDCIP3Percent: number;
  displayResponseTimeMs: number;
  batteryWattHours: number;
  chargerWattage: number;
  testedBatteryLifeHoursWeb: number;
  testedBatteryLifeHoursVideo: number;
  weightKg: number;
  thicknessMm: number;
  chassisMaterial: string;
  fanCount: number;
  heatPipesCount: number;
  ports: string[];
  hasThunderboltOrUsb4: boolean;
  hasEthernetRJ45: boolean;
  hasSdCardReader: boolean;
  webcam: string;
  os: string;
}

export interface MotherboardSpecifications {
  socket: string; // AM5, LGA1700, LGA1851
  chipset: string; // B650, X670E, Z790, B760
  formFactor: 'ATX' | 'Micro-ATX' | 'Mini-ITX' | 'E-ATX';
  memoryType: 'DDR5' | 'DDR4';
  memorySlots: number;
  maxMemoryGB: number;
  maxMemorySpeedMHz: number;
  pcieSlots: string[]; // ["1x PCIe 5.0 x16", "2x PCIe 4.0 x16"]
  m2Slots: string[]; // ["1x M.2 PCIe 5.0 x4", "3x M.2 PCIe 4.0 x4"]
  sataPorts: number;
  powerPhases: string; // e.g. "16+2+2 Power Stages"
  networking: string; // "Intel 2.5GbE + Wi-Fi 6E"
  audioChipset: string;
  rearUsbCount: number;
}

export interface PowerSupplySpecifications {
  wattage: number; // 750, 850, 1000
  efficiencyRating: '80 Plus Bronze' | '80 Plus Gold' | '80 Plus Platinum' | '80 Plus Titanium';
  modularity: 'Full Modular' | 'Semi-Modular' | 'Non-Modular';
  formFactor: 'ATX' | 'SFX' | 'SFX-L';
  atx30Compliant: boolean;
  pcie12VHPWRConnectors: number; // 12V-2x6 / 12VHPWR cables
  pcie8PinConnectors: number;
  fanBearingType: string;
  zeroRpmMode: boolean;
  warrantyYears: number;
}

export interface CoolerSpecifications {
  coolerType: 'Air Dual-Tower' | 'Air Single-Tower' | 'AIO 240mm' | 'AIO 360mm' | 'AIO 420mm';
  fanSizeMm: number; // 120, 140
  fanRpmMax: number;
  noiseLevelDba: number;
  maxTdpDissipationWatts: number; // e.g. 280W
  socketSupport: string[]; // ["AM5", "AM4", "LGA1700", "LGA1851"]
  heightMm?: number; // for air coolers
  radiatorThicknessMm?: number; // for AIO
  rgbLighting: boolean;
}

export interface CaseSpecifications {
  formFactor: 'Mid-Tower' | 'Full-Tower' | 'Small Form Factor (ITX)';
  supportedMotherboards: string[]; // ["E-ATX", "ATX", "Micro-ATX", "Mini-ITX"]
  maxGpuLengthMm: number;
  maxCpuCoolerHeightMm: number;
  maxPsuLengthMm: number;
  frontRadiatorSupportMm: number;
  topRadiatorSupportMm: number;
  includedFansCount: number;
  sidePanelMaterial: 'Tempered Glass' | 'Mesh' | 'Solid Steel';
  frontIoPorts: string[];
}

export interface StorageSpecifications {
  storageType: 'NVMe PCIe 4.0' | 'NVMe PCIe 5.0' | 'SATA III SSD' | '3.5" HDD';
  capacityGB: number;
  formFactor: 'M.2 2280' | '2.5"' | '3.5"';
  sequentialReadMBs: number;
  sequentialWriteMBs: number;
  randomReadIOPS?: number;
  randomWriteIOPS?: number;
  dramCacheMB?: number;
  nandType?: string; // "3D TLC", "3D QLC", "CMR (PMR)"
  enduranceTBW?: number;
  rotationalSpeedRPM?: number; // for HDD
}

export interface RAMSpecifications {
  generation: 'DDR5' | 'DDR4';
  capacityGB: number;
  moduleCount: number; // 2x16GB, 1x32GB
  speedMHz: number; // 6000, 5600, 3200
  casLatency: number; // CL30, CL36
  formFactor: 'DIMM (Desktop)' | 'SO-DIMM (Laptop)';
  profilesSupported: string[]; // ["AMD EXPO", "Intel XMP 3.0"]
  rgbLighting: boolean;
  voltageVolts: number;
}

export interface MonitorSpecifications {
  screenSizeInches: number;
  resolution: string; // "2560 x 1440 (QHD)", "3840 x 2160 (4K)"
  panelType: 'OLED' | 'QD-OLED' | 'Fast IPS' | 'Mini-LED' | 'VA';
  refreshRateHz: number;
  responseTimeMs: number;
  aspectRatio: '16:9' | '21:9' | '32:9';
  curvature?: string; // "Flat", "800R", "1800R"
  brightnessNits: number;
  srgbCoveragePercent: number;
  dciP3CoveragePercent: number;
  hdrCertification: string; // "DisplayHDR True Black 400", "DisplayHDR 1000"
  vrrTechnologies: string[]; // ["G-Sync Compatible", "FreeSync Premium Pro"]
  videoInputs: string[];
}

export interface PeripheralSpecifications {
  deviceType: 'Mechanical Keyboard' | 'Optical Keyboard' | 'Wireless Gaming Mouse' | 'Wired Gaming Mouse' | 'Audio / Stream';
  connectivity: '2.4GHz Wireless + Bluetooth + USB-C' | 'USB Wired' | 'Bluetooth';
  switchOrSensorModel?: string; // "Razer Gen 2 Analog Optical", "HERO 2 32K"
  actuationForceOrDpi?: string; // "0.1mm - 4.0mm Rapid Trigger", "32,000 DPI"
  pollingRateHz?: number; // 1000, 4000, 8000
  weightGrams?: number;
  batteryLifeHours?: number;
  keyLayoutOrButtons?: string; // "75% ANSI", "5 Programmable Buttons"
}

export interface DesktopPCSpecifications {
  cpuModel: string;
  gpuModel: string;
  ramGB: number;
  storageGB: number;
  motherboardChipset: string;
  psuWattage: number;
  os: string;
  formFactor: string;
}

export interface SmartphoneSpecifications {
  series: string; // Standard, Pro, Pro Max, Plus, mini, SE, Air, Foldable, Ultra
  releaseYear: number;
  launchDateLabel: string; // e.g., "2025-09-19" or "2007-06-29"
  displaySizeInches?: number; // Undefined if unconfirmed
  displayType: string;
  resolution: string;
  ppi?: number;
  refreshRateHz?: number;
  chipset: string;
  cpuArchitecture: string;
  cpuCores: string;
  gpu: string;
  ramOptions: string[];
  ramMaxGB?: number; // Numeric ceiling in GB (e.g., 0.128, 8, 16) for filtering/sorting
  storageOptions: string[];
  storageMaxGB?: number; // Numeric ceiling in GB (e.g., 256, 1024, 2048)
  rearCamera: string;
  frontCamera: string;
  videoRecording: string;
  batteryMah?: number;
  batteryNote: string;
  wiredCharging: string;
  wirelessCharging: string;
  connector: string;
  osAtLaunch: string;
  latestSupportedOs: string;
  dimensions: string;
  weightGrams?: number;
  buildMaterials: string;
  ipRating: string;
  connectivity: {
    cellular: string;
    wifi: string;
    bluetooth: string;
    nfc: string;
  };
  biometrics: string;
  launchPriceIndiaINR?: number;
  launchPriceIntl: string;
  verificationNotes: string;
}

export interface BenchmarkMetrics {
  cpuMark?: number; // PassMark CPU Mark
  threadMark?: number; // PassMark Single Thread Mark
  cpuValue?: number;
  threadValue?: number;
  geekbench6SingleCore?: number;
  geekbench6MultiCore?: number;
  cinebenchR23SingleCore?: number;
  cinebenchR23MultiCore?: number;
  timeSpyGraphicsScore?: number;
  blenderCyclesScore?: number;
  gaming1080pUltraAvgFPS?: number;
  gaming1440pUltraAvgFPS?: number;
  gaming4kUltraAvgFPS?: number;
  gamingRayTracing1440pAvgFPS?: number;
  averageLoadPowerWatts?: number;
  performancePerWattIndex?: number; // Computed score
  testConfigurationNotes?: string;
  benchmarkedDate?: string;
}

export interface RetailerPricePoint {
  retailerId: string;
  retailerName: string;
  priceINR: number;
  productUrl: string;
  inStock: boolean;
  lastCheckedDate: string; // YYYY-MM-DD
}

export interface PriceSnapshot {
  date: string; // YYYY-MM-DD
  priceINR: number;
  retailerName: string;
}

export interface ProductComplete extends BaseProduct {
  cpuSpecs?: CPUSpecifications;
  gpuSpecs?: GPUSpecifications;
  laptopSpecs?: LaptopSpecifications;
  motherboardSpecs?: MotherboardSpecifications;
  psuSpecs?: PowerSupplySpecifications;
  coolerSpecs?: CoolerSpecifications;
  caseSpecs?: CaseSpecifications;
  storageSpecs?: StorageSpecifications;
  ramSpecs?: RAMSpecifications;
  monitorSpecs?: MonitorSpecifications;
  peripheralSpecs?: PeripheralSpecifications;
  desktopPcSpecs?: DesktopPCSpecifications;
  smartphoneSpecs?: SmartphoneSpecifications;
  benchmarks: BenchmarkMetrics;
  retailerPrices: RetailerPricePoint[];
  priceHistory: PriceSnapshot[];
  tags: string[];
  specSummaryPairs?: Array<{ label: string; value: string }>;
}

export interface NewsArticle {
  id: string;
  headline: string;
  slug: string;
  summary: string;
  contentSnippet: string;
  publisher: string;
  publisherLogo?: string;
  imageUrl?: string;
  sourceUrl: string;
  publishedAt: string; // ISO 8601
  category: string;
  classification: 'CONFIRMED' | 'OFFICIAL_ANNOUNCEMENT' | 'LEAK_RUMOR';
  relatedBrandId: string;
  relatedProductIds: string[];
}

export interface GlossaryTerm {
  term: string;
  slug: string;
  shortDef: string;
  category: 'Processor' | 'Graphics' | 'Memory & Storage' | 'Display' | 'Power & Thermals';
  whyItMatters: string;
  realWorldExample: string;
  relatedTerms: string[];
}
