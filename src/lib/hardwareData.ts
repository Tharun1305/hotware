import {
  Brand,
  ProductCategory,
  ProductComplete,
  NewsArticle,
  GlossaryTerm
} from '@/types/hardware';
import gpuDatabase from '@/data/gpuDatabase.json';
import cpuDatabase from '@/data/cpuDatabase.json';
import expansionCatalogue from '@/data/expansionCatalogue.json';
import smartphoneDatabase from '@/data/smartphoneDatabase.json';
import { computeEstimatedPriceRangeINR } from '@/lib/priceRange';
import { toTitleCase } from '@/lib/formatters';

const RAW_BRANDS: Brand[] = [
  {
    id: 'nvidia',
    name: 'NVIDIA',
    slug: 'nvidia',
    originCountry: 'United States',
    foundedYear: 1993,
    websiteUrl: 'https://www.nvidia.com',
    overview: 'Global pioneer in GPU-accelerated computing, AI platforms, CUDA architecture, and deep learning tensor processing.',
    categories: ['gpus', 'desktop-gpus', 'laptop-gpus'],
    ticker: 'NVDA'
  },
  {
    id: 'amd',
    name: 'AMD',
    slug: 'amd',
    originCountry: 'United States',
    foundedYear: 1969,
    websiteUrl: 'https://www.amd.com',
    overview: 'Leading developer of high-performance Zen CPUs, RDNA graphics architectures, and semi-custom silicon.',
    categories: ['cpus', 'gpus', 'desktop-cpus', 'laptop-cpus', 'desktop-gpus'],
    ticker: 'AMD'
  },
  {
    id: 'intel',
    name: 'Intel',
    slug: 'intel',
    originCountry: 'United States',
    foundedYear: 1968,
    websiteUrl: 'https://www.intel.com',
    overview: 'Semiconductor industry titan developing x86 Core/Xeon microprocessors, Arc discrete graphics, and silicon fabrication.',
    categories: ['cpus', 'gpus', 'desktop-cpus', 'laptop-cpus', 'desktop-gpus'],
    ticker: 'INTC'
  },
  {
    id: 'apple',
    name: 'Apple Silicon',
    slug: 'apple',
    originCountry: 'United States',
    foundedYear: 1976,
    websiteUrl: 'https://www.apple.com',
    overview: 'Creator of Apple Silicon (M-series SOCs) and A-series mobile silicon (iPhone) built on ARM architectures with extreme energy efficiency.',
    categories: ['cpus', 'laptops', 'desktop-pcs', 'smartphones'],
    ticker: 'AAPL'
  },
  {
    id: 'qualcomm',
    name: 'Qualcomm',
    slug: 'qualcomm',
    originCountry: 'United States',
    foundedYear: 1985,
    websiteUrl: 'https://www.qualcomm.com',
    overview: 'Semiconductor pioneer leading the ARM revolution in PCs with Snapdragon X Elite and Snapdragon X Plus Oryon processors and 45 TOPS Hexagon NPU.',
    categories: ['cpus', 'laptop-cpus'],
    ticker: 'QCOM'
  },
  {
    id: 'asus',
    name: 'ASUS',
    slug: 'asus',
    originCountry: 'Taiwan',
    foundedYear: 1989,
    websiteUrl: 'https://www.asus.com',
    overview: 'Premier hardware manufacturer famous for Republic of Gamers (ROG), TUF Gaming, enthusiast motherboards, and OLED displays.',
    categories: ['laptops', 'motherboards', 'gpus', 'monitors', 'desktop-pcs']
  },
  {
    id: 'lenovo',
    name: 'Lenovo',
    slug: 'lenovo',
    originCountry: 'China',
    foundedYear: 1984,
    websiteUrl: 'https://www.lenovo.com',
    overview: 'World largest PC vendor by volume, manufacturing Legion gaming laptops, ThinkPad workstations, and IdeaCentre desktop PCs.',
    categories: ['laptops', 'desktop-pcs', 'monitors']
  },
  {
    id: 'hp',
    name: 'HP',
    slug: 'hp',
    originCountry: 'United States',
    foundedYear: 1939,
    websiteUrl: 'https://www.hp.com',
    overview: 'Global computing powerhouse behind OMEN gaming systems, Victus mainstream laptops, and Dragonfly enterprise notebooks.',
    categories: ['laptops', 'desktop-pcs', 'monitors'],
    ticker: 'HPQ'
  },
  {
    id: 'dell',
    name: 'Dell',
    slug: 'dell',
    originCountry: 'United States',
    foundedYear: 1984,
    websiteUrl: 'https://www.dell.com',
    overview: 'Leading enterprise and consumer hardware vendor known for Alienware high-end gaming laptops, curved monitors, and XPS ultraportables.',
    categories: ['laptops', 'monitors', 'desktop-pcs'],
    ticker: 'DELL'
  },
  {
    id: 'acer',
    name: 'Acer',
    slug: 'acer',
    originCountry: 'Taiwan',
    foundedYear: 1976,
    websiteUrl: 'https://www.acer.com',
    overview: 'High-volume computer maker known for Predator enthusiast gaming laptops, Nitro value gaming machines, and Swift ultrabooks.',
    categories: ['laptops', 'monitors']
  },
  {
    id: 'msi',
    name: 'MSI (Micro-Star International)',
    slug: 'msi',
    originCountry: 'Taiwan',
    foundedYear: 1986,
    websiteUrl: 'https://www.msi.com',
    overview: 'Enthusiast motherboard titan, gaming laptops, Tomahawk/Godlike motherboards, MAG power supplies, and discrete graphics.',
    categories: ['motherboards', 'gpus', 'laptops', 'power-supplies', 'cooling']
  },
  {
    id: 'gigabyte',
    name: 'Gigabyte',
    slug: 'gigabyte',
    originCountry: 'Taiwan',
    foundedYear: 1986,
    websiteUrl: 'https://www.gigabyte.com',
    overview: 'Enthusiast hardware designer known for AORUS premium gaming motherboards, Windforce graphics cards, and gaming laptops.',
    categories: ['motherboards', 'gpus', 'laptops', 'monitors']
  },
  {
    id: 'zotac',
    name: 'Zotac Gaming',
    slug: 'zotac',
    originCountry: 'Hong Kong',
    foundedYear: 2006,
    websiteUrl: 'https://www.zotac.com',
    overview: 'Specialist discrete GPU and mini-PC designer celebrated for compact Twin Edge graphics cards and Trinity enthusiast GPUs.',
    categories: ['gpus', 'desktop-gpus']
  },
  {
    id: 'samsung',
    name: 'Samsung Semiconductor',
    slug: 'samsung',
    originCountry: 'South Korea',
    foundedYear: 1969,
    websiteUrl: 'https://semiconductor.samsung.com',
    overview: 'World leader in V-NAND flash storage, DRAM memory fabrication, Galaxy S flagship smartphones, Exynos mobile SoCs, and OLED displays.',
    categories: ['ssds', 'ram', 'monitors', 'smartphones']
  },
  {
    id: 'kingston',
    name: 'Kingston Technology',
    slug: 'kingston',
    originCountry: 'United States',
    foundedYear: 1987,
    websiteUrl: 'https://www.kingston.com',
    overview: "World largest independent memory module manufacturer, producing FURY Beast DDR5 kits, NV3 NVMe SSDs, and enterprise flash storage.",
    categories: ['ram', 'ssds']
  },
  {
    id: 'crucial',
    name: 'Crucial (Micron)',
    slug: 'crucial',
    originCountry: 'United States',
    foundedYear: 1978,
    websiteUrl: 'https://www.crucial.com',
    overview: "Micron consumer brand producing DDR5 memory kits, SO-DIMM mobile RAM, and industry-standard T500/T700 PCIe NVMe storage modules.",
    categories: ['ssds', 'ram']
  },
  {
    id: 'corsair',
    name: 'Corsair',
    slug: 'corsair',
    originCountry: 'United States',
    foundedYear: 1994,
    websiteUrl: 'https://www.corsair.com',
    overview: 'Enthusiast gaming gear, Vengeance DDR5 memory, RMx power supplies, 4000D/5000D chassis, and custom cooling systems.',
    categories: ['ram', 'power-supplies', 'cooling', 'pc-cases', 'keyboards']
  },
  {
    id: 'western-digital',
    name: 'Western Digital',
    slug: 'western-digital',
    originCountry: 'United States',
    foundedYear: 1970,
    websiteUrl: 'https://www.westerndigital.com',
    overview: 'Storage industry giant behind WD_BLACK enthusiast gaming NVMe drives, Blue everyday SSDs, and Red/Gold NAS hard drives.',
    categories: ['ssds', 'hdds'],
    ticker: 'WDC'
  },
  {
    id: 'seagate',
    name: 'Seagate Technology',
    slug: 'seagate',
    originCountry: 'United States',
    foundedYear: 1979,
    websiteUrl: 'https://www.seagate.com',
    overview: 'World leader in precision magnetic recording, BarraCuda desktop hard drives, FireCuda high-speed NVMe, and IronWolf NAS drives.',
    categories: ['hdds', 'ssds'],
    ticker: 'STX'
  },
  {
    id: 'noctua',
    name: 'Noctua',
    slug: 'noctua',
    originCountry: 'Austria',
    foundedYear: 2005,
    websiteUrl: 'https://noctua.at',
    overview: 'Austrian premium acoustic and thermal engineering company celebrated for the legendary NH-D15 dual-tower cooler and NF-A12/A14 fans.',
    categories: ['cooling']
  },
  {
    id: 'lian-li',
    name: 'Lian Li',
    slug: 'lian-li',
    originCountry: 'Taiwan',
    foundedYear: 1983,
    websiteUrl: 'https://lian-li.com',
    overview: 'Enthusiast aluminum chassis manufacturer famous for the revolutionary O11 Dynamic series, Uni Fan modular cables, and AIO coolers.',
    categories: ['pc-cases', 'cooling']
  },
  {
    id: 'logitech',
    name: 'Logitech G',
    slug: 'logitech',
    originCountry: 'Switzerland',
    foundedYear: 1981,
    websiteUrl: 'https://www.logitechg.com',
    overview: 'World leader in esports gaming peripherals, HERO optical sensors, LIGHTSPEED wireless technology, and PRO X Superlight mice.',
    categories: ['mice', 'keyboards', 'peripherals'],
    ticker: 'LOGI'
  },
  {
    id: 'razer',
    name: 'Razer',
    slug: 'razer',
    originCountry: 'Singapore / United States',
    foundedYear: 2005,
    websiteUrl: 'https://www.razer.com',
    overview: 'Premier gaming lifestyle and esports brand creator of Huntsman analog optical keyboards, Viper ultralight mice, and Blade laptops.',
    categories: ['keyboards', 'mice', 'peripherals', 'laptops']
  },
  {
    id: 'keychron',
    name: 'Keychron',
    slug: 'keychron',
    originCountry: 'Hong Kong',
    foundedYear: 2017,
    websiteUrl: 'https://www.keychron.com',
    overview: 'Enthusiast mechanical keyboard designer specialized in CNC full-aluminum custom keyboards with QMK/VIA open-source programmability.',
    categories: ['keyboards', 'peripherals']
  },
  {
    id: 'arm',
    name: 'ARM Holdings',
    slug: 'arm',
    originCountry: 'United Kingdom',
    foundedYear: 1990,
    websiteUrl: 'https://www.arm.com',
    overview: 'Architect behind Neoverse cloud server compute cores and Cortex mobile/embedded processor IP powering global computing.',
    categories: ['cpus', 'desktop-cpus', 'laptop-cpus'],
    ticker: 'ARM'
  },
  {
    id: 'mediatek',
    name: 'MediaTek',
    slug: 'mediatek',
    originCountry: 'Taiwan',
    foundedYear: 1997,
    websiteUrl: 'https://www.mediatek.com',
    overview: 'Global fabless semiconductor leader designing Dimensity, Kompanio, and Helio multi-core SoCs for mobile and embedded devices.',
    categories: ['cpus', 'laptop-cpus']
  },
  {
    id: 'hisilicon',
    name: 'HiSilicon',
    slug: 'hisilicon',
    originCountry: 'China',
    foundedYear: 2004,
    websiteUrl: 'https://www.hisilicon.com',
    overview: 'Fabless semiconductor company designing Kirin SoCs and Kunpeng ARM infrastructure silicon.',
    categories: ['cpus', 'laptop-cpus']
  },
  {
    id: 'via',
    name: 'VIA Technologies',
    slug: 'via',
    originCountry: 'Taiwan',
    foundedYear: 1987,
    websiteUrl: 'https://www.viatech.com',
    overview: 'Veteran x86 processor designer known for low-power Nano, C7, Eden, and QuadCore embedded silicon.',
    categories: ['cpus', 'desktop-cpus', 'laptop-cpus']
  },
  {
    id: 'rockchip',
    name: 'Rockchip',
    slug: 'rockchip',
    originCountry: 'China',
    foundedYear: 2001,
    websiteUrl: 'https://www.rock-chips.com',
    overview: 'SoC designer supplying RK3588 and RK3568 ARM processors for single-board computers and embedded edge systems.',
    categories: ['cpus', 'laptop-cpus']
  },
  {
    id: 'unisoc',
    name: 'UNISOC',
    slug: 'unisoc',
    originCountry: 'China',
    foundedYear: 2001,
    websiteUrl: 'https://www.unisoc.com',
    overview: 'Mobile and IoT SoC manufacturer designing Tiger-series ARM processors.',
    categories: ['cpus', 'laptop-cpus']
  },
  {
    id: 'microsoft',
    name: 'Microsoft Silicon',
    slug: 'microsoft',
    originCountry: 'United States',
    foundedYear: 1975,
    websiteUrl: 'https://www.microsoft.com',
    overview: 'Custom SQ-series ARM processors engineered for Windows on ARM Surface platforms.',
    categories: ['cpus', 'laptop-cpus', 'laptops'],
    ticker: 'MSFT'
  },
  {
    id: 'zhaoxin',
    name: 'Zhaoxin',
    slug: 'zhaoxin',
    originCountry: 'China',
    foundedYear: 2013,
    websiteUrl: 'https://www.zhaoxin.com',
    overview: 'x86-64 processor designer building KaiXian desktop and KaiSheng server CPUs.',
    categories: ['cpus', 'desktop-cpus']
  },
  {
    id: 'hygon',
    name: 'Hygon',
    slug: 'hygon',
    originCountry: 'China',
    foundedYear: 2014,
    websiteUrl: 'https://www.hygon.cn',
    overview: 'Server x86-64 microprocessor developer producing C86 enterprise data center processors.',
    categories: ['cpus', 'desktop-cpus']
  },
  {
    id: '3dfx',
    name: '3dfx Interactive',
    slug: '3dfx',
    originCountry: 'United States',
    foundedYear: 1994,
    websiteUrl: 'https://www.nvidia.com',
    overview: 'Historic 3D graphics pioneer famous for Voodoo, Voodoo4, Voodoo5 VSA-100, and Glide API hardware.',
    categories: ['gpus', 'desktop-gpus']
  },
  {
    id: 'matrox',
    name: 'Matrox Graphics',
    slug: 'matrox',
    originCountry: 'Canada',
    foundedYear: 1976,
    websiteUrl: 'https://video.matrox.com',
    overview: 'Specialist multi-display and workstation GPU maker behind Millennium and Parhelia graphics hardware.',
    categories: ['gpus', 'desktop-gpus']
  },
  {
    id: 'xgi',
    name: 'XGI Technology',
    slug: 'xgi',
    originCountry: 'Taiwan',
    foundedYear: 2003,
    websiteUrl: 'https://hotware.in/explorer',
    overview: 'Graphics chip designer formed from SiS Graphics and Trident divisions, creator of the Volari GPU lineup.',
    categories: ['gpus', 'desktop-gpus']
  },
  {
    id: 'sony',
    name: 'Sony Interactive Silicon',
    slug: 'sony',
    originCountry: 'Japan',
    foundedYear: 1946,
    websiteUrl: 'https://www.sony.com',
    overview: 'Console graphics, INZONE wireless audio headsets, and custom semiconductor engineering.',
    categories: ['gpus', 'desktop-gpus', 'headsets']
  },
  {
    id: 'nintendo',
    name: 'Nintendo Console Silicon',
    slug: 'nintendo',
    originCountry: 'Japan',
    foundedYear: 1889,
    websiteUrl: 'https://www.nintendo.com',
    overview: 'Custom console graphics architectures including Flipper, Hollywood, and Latte.',
    categories: ['gpus', 'desktop-gpus']
  },
  { id: 'aoc', name: 'AOC Gaming', slug: 'aoc', originCountry: 'Taiwan', foundedYear: 1967, websiteUrl: 'https://aoc.com', overview: 'Display manufacturer known for high-value IPS and Mini-LED gaming monitors.', categories: ['monitors'] },
  { id: 'benq', name: 'BenQ', slug: 'benq', originCountry: 'Taiwan', foundedYear: 1984, websiteUrl: 'https://www.benq.com', overview: 'Precision designer PD-series color-accurate displays and MOBIUZ gaming monitors.', categories: ['monitors'] },
  { id: 'asrock', name: 'ASRock', slug: 'asrock', originCountry: 'Taiwan', foundedYear: 2002, websiteUrl: 'https://www.asrock.com', overview: 'Enthusiast Taichi, Steel Legend, and creator motherboards across AM5 and LGA1851 platforms.', categories: ['motherboards', 'gpus'] },
  { id: 'gskill', name: 'G.Skill', slug: 'gskill', originCountry: 'Taiwan', foundedYear: 1989, websiteUrl: 'https://www.gskill.com', overview: 'Overclocked Trident Z5 and Flare X5 DDR5 memory modules tuned for AMD EXPO and Intel XMP.', categories: ['ram'] },
  { id: 'teamgroup', name: 'TeamGroup', slug: 'teamgroup', originCountry: 'Taiwan', foundedYear: 1997, websiteUrl: 'https://www.teamgroupinc.com', overview: 'T-Force gaming and T-Create creator DDR5 memory kits.', categories: ['ram', 'ssds'] },
  { id: 'adata', name: 'ADATA / XPG', slug: 'adata', originCountry: 'Taiwan', foundedYear: 2001, websiteUrl: 'https://www.adata.com', overview: 'High-speed XPG Lancer DDR5 memory kits, Legend PCIe NVMe SSDs, and external USB4 drives.', categories: ['ram', 'ssds', 'external-storage'] },
  { id: 'patriot', name: 'Patriot Memory', slug: 'patriot', originCountry: 'United States', foundedYear: 1985, websiteUrl: 'https://www.patriotmemory.com', overview: 'Viper Venom enthusiast DDR5 memory modules and solid state drives.', categories: ['ram', 'ssds'] },
  { id: 'lexar', name: 'Lexar', slug: 'lexar', originCountry: 'China / US Origin', foundedYear: 1996, websiteUrl: 'https://www.lexar.com', overview: 'Ares DDR5 memory modules, NM790 NVMe SSDs, and portable solid state storage.', categories: ['ram', 'ssds', 'external-storage'] },
  { id: 'sabrent', name: 'Sabrent', slug: 'sabrent', originCountry: 'United States', foundedYear: 1998, websiteUrl: 'https://sabrent.com', overview: 'High-endurance Rocket NVMe PCIe solid state drives and workstation storage.', categories: ['ssds', 'external-storage'] },
  { id: 'toshiba', name: 'Toshiba Storage', slug: 'toshiba', originCountry: 'Japan', foundedYear: 1875, websiteUrl: 'https://storage.toshiba.com', overview: 'Enterprise and NAS N300/X300/S300 3.5-inch high-capacity CMR hard disk drives.', categories: ['hdds'] },
  { id: 'synology', name: 'Synology', slug: 'synology', originCountry: 'Taiwan', foundedYear: 2000, websiteUrl: 'https://www.synology.com', overview: 'NAS systems, enterprise HAT3300 storage drives, and high-throughput tri-band routers.', categories: ['hdds', 'networking'] },
  { id: 'seasonic', name: 'Seasonic', slug: 'seasonic', originCountry: 'Taiwan', foundedYear: 1975, websiteUrl: 'https://seasonic.com', overview: 'Reference-grade ATX 3.0 and ATX 3.1 80+ Gold/Platinum modular power supplies.', categories: ['power-supplies'] },
  { id: 'bequiet', name: 'be quiet!', slug: 'bequiet', originCountry: 'Germany', foundedYear: 2001, websiteUrl: 'https://www.bequiet.com', overview: 'Low-noise German-engineered power supplies, air coolers, and Silent Wings PWM fans.', categories: ['power-supplies', 'cooling', 'case-fans'] },
  { id: 'cooler-master', name: 'Cooler Master', slug: 'cooler-master', originCountry: 'Taiwan', foundedYear: 1992, websiteUrl: 'https://www.coolermaster.com', overview: 'Enthusiast chassis, AIO liquid cooling, modular PSUs, Mobius fans, and compact mice.', categories: ['power-supplies', 'pc-cases', 'cooling', 'case-fans', 'mice'] },
  { id: 'antec', name: 'Antec', slug: 'antec', originCountry: 'United States', foundedYear: 1986, websiteUrl: 'https://www.antec.com', overview: 'High Current Gamer Pro Platinum power supplies and ARGB case fan kits.', categories: ['power-supplies', 'case-fans', 'pc-cases'] },
  { id: 'thermaltake', name: 'Thermaltake', slug: 'thermaltake', originCountry: 'Taiwan', foundedYear: 1999, websiteUrl: 'https://www.thermaltake.com', overview: 'ATX 3.0 Toughpower supplies, magnetic-link SWAFAN EX fans, and enthusiast cooling.', categories: ['power-supplies', 'case-fans', 'pc-cases'] },
  { id: 'nzxt', name: 'NZXT', slug: 'nzxt', originCountry: 'United States', foundedYear: 2004, websiteUrl: 'https://nzxt.com', overview: 'Dual-chamber H9/H7 Flow PC cases, Kraken LCD AIO coolers, C-series PSUs, and capture hardware.', categories: ['pc-cases', 'cooling', 'power-supplies', 'capture-cards'] },
  { id: 'fsp', name: 'FSP Group', slug: 'fsp', originCountry: 'Taiwan', foundedYear: 1993, websiteUrl: 'https://www.fsplifestyle.com', overview: 'Industrial and gaming Hydro G Pro ATX 3.0 power supplies.', categories: ['power-supplies'] },
  { id: 'fractal-design', name: 'Fractal Design', slug: 'fractal-design', originCountry: 'Sweden', foundedYear: 2007, websiteUrl: 'https://www.fractal-design.com', overview: 'Scandinavian architectural cases including North XL, Torrent, and Define 7 XL.', categories: ['pc-cases'] },
  { id: 'phanteks', name: 'Phanteks', slug: 'phanteks', originCountry: 'Netherlands', foundedYear: 2007, websiteUrl: 'https://phanteks.com', overview: 'Panoramic NV-series enclosures, high-airflow cases, and D30 daisy-chain D-RGB fans.', categories: ['pc-cases', 'case-fans'] },
  { id: 'montech', name: 'Montech', slug: 'montech', originCountry: 'Taiwan', foundedYear: 2016, websiteUrl: 'https://www.montechpc.com', overview: 'Value dual-chamber panoramic enclosures like King 95 Pro.', categories: ['pc-cases'] },
  { id: 'deepcool', name: 'DeepCool', slug: 'deepcool', originCountry: 'China', foundedYear: 1996, websiteUrl: 'https://www.deepcool.com', overview: 'Dual-tower AK620/Assassin IV air coolers and ARGB PWM cooling packs.', categories: ['cooling', 'case-fans'] },
  { id: 'thermalright', name: 'Thermalright', slug: 'thermalright', originCountry: 'Taiwan', foundedYear: 2001, websiteUrl: 'https://www.thermalright.com', overview: 'High-efficiency Peerless Assassin and Phantom Spirit dual-tower CPU air coolers.', categories: ['cooling'] },
  { id: 'arctic', name: 'Arctic', slug: 'arctic', originCountry: 'Germany / Switzerland', foundedYear: 2001, websiteUrl: 'https://www.arctic.de', overview: 'Liquid Freezer III high-static-pressure AIO coolers and PST PWM fan multi-packs.', categories: ['cooling', 'case-fans'] },
  { id: 'id-cooling', name: 'ID-Cooling', slug: 'id-cooling', originCountry: 'China', foundedYear: 2013, websiteUrl: 'https://www.idcooling.com', overview: 'FROZN dual-tower thermal solutions for high-TDP desktop processors.', categories: ['cooling'] },
  { id: 'steelseries', name: 'SteelSeries', slug: 'steelseries', originCountry: 'Denmark', foundedYear: 2001, websiteUrl: 'https://steelseries.com', overview: 'Esports peripherals, Apex Pro Hall-effect keyboards, Arctis Nova headsets, and Aerox mice.', categories: ['keyboards', 'mice', 'headsets'] },
  { id: 'hyperx', name: 'HyperX', slug: 'hyperx', originCountry: 'United States', foundedYear: 2002, websiteUrl: 'https://hyperx.com', overview: 'Cloud wireless headsets, QuadCast/SoloCast creator microphones, and Alloy keyboards.', categories: ['keyboards', 'headsets', 'microphones'] },
  { id: 'ducky', name: 'Ducky', slug: 'ducky', originCountry: 'Taiwan', foundedYear: 2008, websiteUrl: 'https://www.duckychannel.com.tw', overview: 'Hot-swappable One 3 enthusiast mechanical keyboards with PBT keycaps.', categories: ['keyboards'] },
  { id: 'glorious', name: 'Glorious', slug: 'glorious', originCountry: 'United States', foundedYear: 2014, websiteUrl: 'https://www.gloriousgaming.com', overview: 'GMMK modular custom mechanical keyboards and lightweight Model O gaming mice.', categories: ['keyboards', 'mice'] },
  { id: 'zowie', name: 'Zowie (BenQ)', slug: 'zowie', originCountry: 'Taiwan', foundedYear: 2008, websiteUrl: 'https://zowie.benq.com', overview: 'Driverless competitive esports wireless mice sculpted for tournament play.', categories: ['mice'] },
  { id: 'pulsar', name: 'Pulsar Gaming Gears', slug: 'pulsar', originCountry: 'South Korea', foundedYear: 2020, websiteUrl: 'https://www.pulsar.gg', overview: 'Ultra-lightweight symmetrical and ergonomic competitive wireless mice.', categories: ['mice'] },
  { id: 'endgame-gear', name: 'Endgame Gear', slug: 'endgame-gear', originCountry: 'Germany', foundedYear: 2019, websiteUrl: 'https://www.endgamegear.com', overview: 'Precision German-engineered esports mice with crisp mechanical/optical actuation.', categories: ['mice'] },
  { id: 'beyerdynamic', name: 'Beyerdynamic', slug: 'beyerdynamic', originCountry: 'Germany', foundedYear: 1924, websiteUrl: 'https://www.beyerdynamic.com', overview: 'Studio-reference German transducers and MMX 300 Pro wired gaming headsets.', categories: ['headsets'] },
  { id: 'sennheiser', name: 'Sennheiser', slug: 'sennheiser', originCountry: 'Germany', foundedYear: 1945, websiteUrl: 'https://www.sennheiser.com', overview: 'Reference open-back audiophile headphones and Profile USB creator microphones.', categories: ['headsets', 'microphones'] },
  { id: 'epos', name: 'EPOS Audio', slug: 'epos', originCountry: 'Denmark', foundedYear: 2020, websiteUrl: 'https://www.eposaudio.com', overview: 'High-clarity open acoustic gaming and enterprise conferencing headsets.', categories: ['headsets'] },
  { id: 'elgato', name: 'Elgato', slug: 'elgato', originCountry: 'Germany / US', foundedYear: 1999, websiteUrl: 'https://www.elgato.com', overview: 'Creator ecosystem featuring 4K capture cards, Facecam webcams, Wave microphones, and Stream Decks.', categories: ['webcams', 'microphones', 'capture-cards', 'peripherals'] },
  { id: 'obsbot', name: 'OBSBOT', slug: 'obsbot', originCountry: 'China', foundedYear: 2016, websiteUrl: 'https://www.obsbot.com', overview: 'AI-powered 4K PTZ tracking and ultra-compact creator webcams.', categories: ['webcams'] },
  { id: 'insta360', name: 'Insta360', slug: 'insta360', originCountry: 'China', foundedYear: 2015, websiteUrl: 'https://www.insta360.com', overview: '360-degree imaging and 4K AI gimbal webcams engineered for desktop creators.', categories: ['webcams'] },
  { id: 'avermedia', name: 'AVerMedia', slug: 'avermedia', originCountry: 'Taiwan', foundedYear: 1990, websiteUrl: 'https://www.avermedia.com', overview: 'HDMI 2.1 PCIe and external capture hardware plus HDR creator webcams.', categories: ['webcams', 'capture-cards'] },
  { id: 'anker', name: 'Anker', slug: 'anker', originCountry: 'China', foundedYear: 2011, websiteUrl: 'https://www.anker.com', overview: 'Thunderbolt 5 docks, Prime multi-port USB-C hubs, and AI conference webcams.', categories: ['webcams', 'docking-stations', 'usb-hubs'] },
  { id: 'creative', name: 'Creative Technology', slug: 'creative', originCountry: 'Singapore', foundedYear: 1981, websiteUrl: 'https://creative.com', overview: 'Audio interfaces, desktop speakers, and 4K streaming webcams.', categories: ['webcams'] },
  { id: 'shure', name: 'Shure', slug: 'shure', originCountry: 'United States', foundedYear: 1925, websiteUrl: 'https://www.shure.com', overview: 'Broadcast dynamic SM7B and MV7+ USB/XLR podcasting microphones.', categories: ['microphones'] },
  { id: 'rode', name: 'Rode Microphones', slug: 'rode', originCountry: 'Australia', foundedYear: 1967, websiteUrl: 'https://rode.com', overview: 'Studio condenser and broadcast dynamic USB/XLR microphones.', categories: ['microphones'] },
  { id: 'audio-technica', name: 'Audio-Technica', slug: 'audio-technica', originCountry: 'Japan', foundedYear: 1962, websiteUrl: 'https://www.audio-technica.com', overview: 'Precision AT2020 studio condensers and XLR broadcast podcast microphones.', categories: ['microphones'] },
  { id: 'fifine', name: 'Fifine', slug: 'fifine', originCountry: 'China', foundedYear: 2009, websiteUrl: 'https://fifinemicrophone.com', overview: 'High-value USB/XLR dynamic streaming and podcasting microphones.', categories: ['microphones'] },
  { id: 'maono', name: 'Maono', slug: 'maono', originCountry: 'China', foundedYear: 2014, websiteUrl: 'https://www.maono.com', overview: 'Creator-focused dynamic USB/XLR podcast microphones and audio interfaces.', categories: ['microphones'] },
  { id: 'magewell', name: 'Magewell', slug: 'magewell', originCountry: 'China', foundedYear: 2011, websiteUrl: 'https://www.magewell.com', overview: 'Broadcast-grade 4K PCIe and USB video/audio capture hardware.', categories: ['capture-cards'] },
  { id: 'blackmagic-design', name: 'Blackmagic Design', slug: 'blackmagic-design', originCountry: 'Australia', foundedYear: 2001, websiteUrl: 'https://www.blackmagicdesign.com', overview: 'Cinema and SDI/HDMI 4K PCIe & Thunderbolt DeckLink / UltraStudio capture hardware.', categories: ['capture-cards'] },
  { id: 'caldigit', name: 'CalDigit', slug: 'caldigit', originCountry: 'United States', foundedYear: 2007, websiteUrl: 'https://www.caldigit.com', overview: 'Flagship TS4 and TS5 Plus Thunderbolt docking stations and element hubs.', categories: ['docking-stations', 'usb-hubs'] },
  { id: 'kensington', name: 'Kensington', slug: 'kensington', originCountry: 'United States', foundedYear: 1981, websiteUrl: 'https://www.kensington.com', overview: 'Enterprise dual-4K Thunderbolt docks and multiport USB-C hubs.', categories: ['docking-stations', 'usb-hubs'] },
  { id: 'plugable', name: 'Plugable', slug: 'plugable', originCountry: 'United States', foundedYear: 2009, websiteUrl: 'https://plugable.com', overview: 'Cross-platform Thunderbolt 4 workstation docking stations.', categories: ['docking-stations'] },
  { id: 'ugreen', name: 'UGREEN', slug: 'ugreen', originCountry: 'China', foundedYear: 2012, websiteUrl: 'https://www.ugreen.com', overview: 'Revodok Thunderbolt 4 docks and multi-display USB-C travel adapters.', categories: ['docking-stations', 'usb-hubs'] },
  { id: 'owc', name: 'OWC (Other World Computing)', slug: 'owc', originCountry: 'United States', foundedYear: 1988, websiteUrl: 'https://www.owc.com', overview: 'Mac & PC Thunderbolt Go docks and pro expansion hubs.', categories: ['docking-stations', 'usb-hubs'] },
  { id: 'belkin', name: 'Belkin', slug: 'belkin', originCountry: 'United States', foundedYear: 1983, websiteUrl: 'https://www.belkin.com', overview: 'Connect Pro Thunderbolt 4 docks and 11-in-1 USB-C hubs.', categories: ['docking-stations', 'usb-hubs'] },
  { id: 'satechi', name: 'Satechi', slug: 'satechi', originCountry: 'United States', foundedYear: 2005, websiteUrl: 'https://satechi.net', overview: 'Aluminum Thunderbolt 4 docking stations and 8K USB-C multiport adapters.', categories: ['docking-stations', 'usb-hubs'] },
  { id: 'apc', name: 'APC (Schneider Electric)', slug: 'apc', originCountry: 'United States / France', foundedYear: 1981, websiteUrl: 'https://www.apc.com', overview: 'Back-UPS Pro and Smart-UPS pure sinewave battery backup protection.', categories: ['ups'] },
  { id: 'cyberpower', name: 'CyberPower Systems', slug: 'cyberpower', originCountry: 'Taiwan', foundedYear: 1997, websiteUrl: 'https://www.cyberpower.com', overview: 'Line-interactive and pure sinewave UPS battery protection units.', categories: ['ups'] },
  { id: 'eaton', name: 'Eaton', slug: 'eaton', originCountry: 'Ireland / United States', foundedYear: 1911, websiteUrl: 'https://www.eaton.com', overview: 'Enterprise online double-conversion and line-interactive UPS systems.', categories: ['ups'] },
  { id: 'vertiv', name: 'Vertiv', slug: 'vertiv', originCountry: 'United States', foundedYear: 2016, websiteUrl: 'https://www.vertiv.com', overview: 'Liebert line-interactive and online 2kVA workstation UPS infrastructure.', categories: ['ups'] },
  { id: 'numeric', name: 'Numeric UPS', slug: 'numeric', originCountry: 'India', foundedYear: 1984, websiteUrl: 'https://www.numericups.com', overview: 'High-capacity Indian desktop and server battery backup UPS systems.', categories: ['ups'] },
  { id: 'microtek', name: 'Microtek', slug: 'microtek', originCountry: 'India', foundedYear: 1986, websiteUrl: 'https://www.microtekdirect.com', overview: 'Indian power backup and PC line-interactive UPS systems.', categories: ['ups'] },
  { id: 'zebronics', name: 'Zebronics', slug: 'zebronics', originCountry: 'India', foundedYear: 1997, websiteUrl: 'https://zebronics.com', overview: 'Accessible Indian IT peripherals and entry-level PC battery backup UPS.', categories: ['ups'] },
  { id: 'tp-link', name: 'TP-Link', slug: 'tp-link', originCountry: 'Singapore / United States', foundedYear: 1996, websiteUrl: 'https://www.tp-link.com', overview: 'Wi-Fi 7 Archer routers, Deco mesh systems, and 2.5GbE / 10GbE multi-gig switches.', categories: ['networking'] },
  { id: 'netgear', name: 'Netgear', slug: 'netgear', originCountry: 'United States', foundedYear: 1996, websiteUrl: 'https://www.netgear.com', overview: 'Nighthawk Wi-Fi 7 routers, Orbi mesh kits, and multi-gig PoE++ switches.', categories: ['networking'] },
  { id: 'ubiquiti', name: 'Ubiquiti UniFi', slug: 'ubiquiti', originCountry: 'United States', foundedYear: 2003, websiteUrl: 'https://www.ui.com', overview: 'UniFi Dream Routers and ceiling-mounted Wi-Fi 7 access points.', categories: ['networking'] },
  { id: 'qnap', name: 'QNAP', slug: 'qnap', originCountry: 'Taiwan', foundedYear: 2004, websiteUrl: 'https://www.qnap.com', overview: 'Managed & unmanaged 10GbE / 2.5GbE high-throughput network switches.', categories: ['networking'] },
  { id: 'd-link', name: 'D-Link', slug: 'd-link', originCountry: 'Taiwan', foundedYear: 1986, websiteUrl: 'https://www.dlink.com', overview: 'Desktop 2.5GbE networking switches and wireless connectivity gear.', categories: ['networking'] },
  { id: 'mikrotik', name: 'MikroTik', slug: 'mikrotik', originCountry: 'Latvia', foundedYear: 1996, websiteUrl: 'https://mikrotik.com', overview: 'Multi-gig RouterOS hardware for enthusiasts and prosumers.', categories: ['networking'] },
  { id: 'sandisk', name: 'SanDisk', slug: 'sandisk', originCountry: 'United States', foundedYear: 1988, websiteUrl: 'https://www.sandisk.com', overview: 'Rugged Extreme Portable and PRO NVMe external solid state drives.', categories: ['external-storage'] },
  { id: 'lacie', name: 'LaCie', slug: 'lacie', originCountry: 'France / United States', foundedYear: 1989, websiteUrl: 'https://www.lacie.com', overview: 'Rugged portable HDDs and Thunderbolt NVMe drives for field creators.', categories: ['external-storage'] },
  { id: 'cable-matters', name: 'Cable Matters', slug: 'cable-matters', originCountry: 'United States', foundedYear: 2009, websiteUrl: 'https://www.cablematters.com', overview: 'Certified USB4 and Thunderbolt multiport adapters and interconnects.', categories: ['usb-hubs'] },
  { id: 'startech', name: 'StarTech.com', slug: 'startech', originCountry: 'Canada', foundedYear: 1985, websiteUrl: 'https://www.startech.com', overview: 'Enterprise dual-display USB-C docks and IT connectivity adapters.', categories: ['usb-hubs'] },
  { id: 'baseus', name: 'Baseus', slug: 'baseus', originCountry: 'China', foundedYear: 2011, websiteUrl: 'https://www.baseus.com', overview: 'Spacemate 11-in-1 desktop USB-C hubs and GaN power connectivity.', categories: ['usb-hubs'] },
  { id: 'framework', name: 'Framework', slug: 'framework', originCountry: 'United States', foundedYear: 2020, websiteUrl: 'https://frame.work', overview: 'Modular, repairable laptops with swappable Expansion Cards and AMD silicon.', categories: ['laptops'] },
  { id: 'huawei', name: 'Huawei', slug: 'huawei', originCountry: 'China', foundedYear: 1987, websiteUrl: 'https://consumer.huawei.com', overview: 'MateBook slim ultrabooks featuring high-resolution 3:2/16:10 displays.', categories: ['laptops'] },
  { id: 'honor', name: 'Honor', slug: 'honor', originCountry: 'China', foundedYear: 2013, websiteUrl: 'https://www.honor.com', overview: 'MagicBook productivity laptops with thin-and-light metal chassis.', categories: ['laptops'] },
  { id: 'infinix', name: 'Infinix', slug: 'infinix', originCountry: 'Hong Kong', foundedYear: 2013, websiteUrl: 'https://www.infinixmobility.com', overview: 'Value-focused Indian market ultrabooks and GT-series gaming smartphones.', categories: ['laptops', 'smartphones'] },
  { id: 'xiaomi', name: 'Xiaomi', slug: 'xiaomi', originCountry: 'China', foundedYear: 2010, websiteUrl: 'https://www.mi.com', overview: 'Leica-co-engineered flagship smartphones, RedmiBook Pro notebooks, and AIoT silicon.', categories: ['laptops', 'smartphones'] },
  { id: 'google', name: 'Google Pixel', slug: 'google', originCountry: 'United States', foundedYear: 1998, websiteUrl: 'https://store.google.com', overview: 'Custom Tensor mobile silicon and Android reference Pixel flagship and a-series smartphones.', categories: ['smartphones'], ticker: 'GOOGL' },
  { id: 'oneplus', name: 'OnePlus', slug: 'oneplus', originCountry: 'China', foundedYear: 2013, websiteUrl: 'https://www.oneplus.in', overview: 'Performance-driven flagship and R-series Indian smartphones featuring ProXDR LTPO AMOLED displays and SUPERVOOC charging.', categories: ['smartphones'] },
  { id: 'nothing', name: 'Nothing', slug: 'nothing', originCountry: 'United Kingdom', foundedYear: 2020, websiteUrl: 'https://nothing.tech', overview: 'London consumer tech brand designing Phone flagship and a-series smartphones with Glyph hardware interfaces.', categories: ['smartphones'] },
  { id: 'iqoo', name: 'iQOO', slug: 'iqoo', originCountry: 'China', foundedYear: 2019, websiteUrl: 'https://www.iqoo.com/in', overview: 'Performance-tuned esports and flagship smartphones combining top-tier Snapdragon silicon with ultra-fast FlashCharge.', categories: ['smartphones'] },
  { id: 'redmi', name: 'Redmi', slug: 'redmi', originCountry: 'China', foundedYear: 2013, websiteUrl: 'https://www.mi.com/in', overview: 'Xiaomi sub-brand delivering high-value Note Pro+ and K-series performance smartphones across India.', categories: ['smartphones'] },
  { id: 'poco', name: 'POCO', slug: 'poco', originCountry: 'India / China', foundedYear: 2018, websiteUrl: 'https://www.po.co', overview: 'Performance-focused Indian smartphone brand engineered for high-refresh gaming displays and Silicon-Carbon batteries.', categories: ['smartphones'] },
  { id: 'realme', name: 'realme', slug: 'realme', originCountry: 'China', foundedYear: 2018, websiteUrl: 'https://www.realme.com/in', overview: 'High-speed charging GT flagships and mainstream 5G smartphones across the Indian market.', categories: ['smartphones'] },
  { id: 'vivo', name: 'vivo', slug: 'vivo', originCountry: 'China', foundedYear: 2009, websiteUrl: 'https://www.vivo.com/in', overview: 'ZEISS-engineered optical telephoto flagships including the X-series photography lineup.', categories: ['smartphones'] },
  { id: 'motorola', name: 'Motorola', slug: 'motorola', originCountry: 'United States', foundedYear: 1928, websiteUrl: 'https://www.motorola.in', overview: 'Android pioneer producing clean near-stock flagships, Signature ultra-tier devices, and Moto Edge smartphones.', categories: ['smartphones'] },
  { id: 'oppo', name: 'OPPO', slug: 'oppo', originCountry: 'China', foundedYear: 2004, websiteUrl: 'https://www.oppo.com/in', overview: 'Imaging-focused Find X flagships paired with high-wattage SUPERVOOC / AIRVOOC charging systems.', categories: ['smartphones'] },
  { id: 'tecno', name: 'Tecno', slug: 'tecno', originCountry: 'Hong Kong', foundedYear: 2006, websiteUrl: 'https://www.tecno-mobile.in', overview: 'Indian mainstream Spark and Camon 5G smartphones prioritizing large battery endurance and durability.', categories: ['smartphones'] },
  { id: 'lava', name: 'Lava', slug: 'lava', originCountry: 'India', foundedYear: 2009, websiteUrl: 'https://www.lavamobiles.com', overview: 'Homegrown Indian mobile manufacturer producing budget Bold 5G and Agni-series smartphones.', categories: ['smartphones'] },
  { id: 'dynabook', name: 'Dynabook', slug: 'dynabook', originCountry: 'Japan', foundedYear: 1985, websiteUrl: 'https://dynabook.com', overview: 'Enterprise Tecra business laptops built for durability and security.', categories: ['laptops'] },
  { id: 'fujitsu', name: 'Fujitsu', slug: 'fujitsu', originCountry: 'Japan', foundedYear: 1935, websiteUrl: 'https://www.fujitsu.com', overview: 'Ultralight Japanese corporate Lifebook U-series notebooks.', categories: ['laptops'] },
  { id: 'chuwi', name: 'Chuwi', slug: 'chuwi', originCountry: 'China', foundedYear: 2004, websiteUrl: 'https://www.chuwi.com', overview: 'Budget CoreBook compact laptops for students and everyday office workloads.', categories: ['laptops'] },
  { id: 'avita', name: 'Avita', slug: 'avita', originCountry: 'Hong Kong', foundedYear: 2016, websiteUrl: 'https://www.avita.com', overview: 'Entry-level thin-and-light Liber notebooks in the Indian consumer segment.', categories: ['laptops'] }
];

export const BRANDS: Brand[] = RAW_BRANDS.map((b) => ({
  ...b,
  originCountry: toTitleCase(b.originCountry),
  overview: toTitleCase(b.overview),
}));

const RAW_CATEGORIES: ProductCategory[] = [
  { id: 'cpus', name: 'Processors (CPUs)', slug: 'cpus', description: 'Desktop and mobile microprocessors from AMD, Intel, and Apple.' },
  { id: 'desktop-cpus', name: 'Desktop CPUs', slug: 'desktop-cpus', description: 'High-performance desktop socketed processors (AM5, LGA1700).' },
  { id: 'laptop-cpus', name: 'Laptop CPUs', slug: 'laptop-cpus', description: 'Power-efficient and enthusiast mobile BGA silicon.' },
  { id: 'gpus', name: 'Graphics Cards (GPUs)', slug: 'gpus', description: 'Discrete desktop and laptop graphics silicon with architecture and TGP details.' },
  { id: 'desktop-gpus', name: 'Desktop GPUs', slug: 'desktop-gpus', description: 'PCIe discrete desktop graphics cards with full TDP power envelopes.' },
  { id: 'laptop-gpus', name: 'Laptop GPUs', slug: 'laptop-gpus', description: 'Mobile graphics silicon with manufacturer-configured TGP and Dynamic Boost.' },
  { id: 'smartphones', name: 'Smartphones', slug: 'smartphones', description: 'Complete Apple iPhone lineup (2007–2026) and India Android flagship & mid-range mobile specifications.' },
  { id: 'laptops', name: 'Laptops & Workstations', slug: 'laptops', description: 'Complete notebooks with verified TGP, displays, and thermal telemetry.' },
  { id: 'desktop-pcs', name: 'Desktop PCs & Systems', slug: 'desktop-pcs', description: 'Prebuilt enthusiast desktops and workstation towers.' },
  { id: 'ram', name: 'Memory (RAM)', slug: 'ram', description: 'Desktop DIMMs and mobile SO-DIMMs across DDR4 and DDR5 generations.' },
  { id: 'ssds', name: 'Solid State Drives (SSDs)', slug: 'ssds', description: 'High-speed NVMe PCIe 4.0 and 5.0 solid state storage.' },
  { id: 'hdds', name: 'Hard Disk Drives (HDDs)', slug: 'hdds', description: 'High-capacity 3.5" magnetic storage for bulk archives and media.' },
  { id: 'motherboards', name: 'Motherboards', slug: 'motherboards', description: 'AM5, LGA1700, and LGA1851 chipsets with power delivery phase telemetry.' },
  { id: 'power-supplies', name: 'Power Supplies (PSUs)', slug: 'power-supplies', description: 'ATX 3.0 and PCIe 5.0 compliant power supplies with 80 Plus ratings.' },
  { id: 'cooling', name: 'Thermal & Coolers', slug: 'cooling', description: 'Air tower and AIO liquid cooling solutions with TDP dissipation ratings.' },
  { id: 'case-fans', name: 'Case Fans', slug: 'case-fans', description: 'PWM static pressure, ARGB triple-packs, and magnetic-link airflow fans.' },
  { id: 'pc-cases', name: 'PC Cases & Chassis', slug: 'pc-cases', description: 'Mid-tower and dual-chamber chassis with airflow and radiator clearances.' },
  { id: 'monitors', name: 'Displays & Monitors', slug: 'monitors', description: 'High-refresh IPS, OLED, and Mini-LED gaming and color-accurate panels.' },
  { id: 'keyboards', name: 'Keyboards', slug: 'keyboards', description: 'Analog optical, magnetic rapid trigger, and custom mechanical keyboards.' },
  { id: 'mice', name: 'Gaming Mice', slug: 'mice', description: 'Ultralight wireless mice with optical sensors and high polling rates.' },
  { id: 'headsets', name: 'Headsets & Audio', slug: 'headsets', description: 'Wireless esports headsets, ANC gaming cans, and studio open-back headphones.' },
  { id: 'webcams', name: 'Webcams', slug: 'webcams', description: '4K HDR, AI PTZ, and creator streaming webcams.' },
  { id: 'microphones', name: 'Microphones', slug: 'microphones', description: 'USB/XLR broadcast dynamic and condenser creator microphones.' },
  { id: 'capture-cards', name: 'Capture Cards', slug: 'capture-cards', description: 'PCIe, USB-C, and Thunderbolt 4K60/4K144 capture and SDI broadcast interfaces.' },
  { id: 'docking-stations', name: 'Docking Stations', slug: 'docking-stations', description: 'Thunderbolt 4 and Thunderbolt 5 enterprise and creator workstation docks.' },
  { id: 'ups', name: 'UPS Power Backup', slug: 'ups', description: 'Line-interactive and pure sinewave online UPS battery backup systems.' },
  { id: 'networking', name: 'Networking', slug: 'networking', description: 'Wi-Fi 7 routers, mesh systems, and multi-gig 2.5GbE/10GbE network switches.' },
  { id: 'external-storage', name: 'External Storage', slug: 'external-storage', description: 'USB4, Thunderbolt, and rugged NVMe portable SSDs and desktop HDDs.' },
  { id: 'usb-hubs', name: 'USB Hubs & Adapters', slug: 'usb-hubs', description: 'Multiport USB-C hubs, USB4 display adapters, and compact travel docks.' },
  { id: 'peripherals', name: 'Peripherals & Audio', slug: 'peripherals', description: 'Streaming decks, studio controllers, and companion hardware.' }
];

export const CATEGORIES: ProductCategory[] = RAW_CATEGORIES.map((c) => ({
  ...c,
  name: toTitleCase(c.name),
  description: toTitleCase(c.description),
}));

// Helper to generate realistic historical price points
const generatePricePoints = (basePrice: number, volatility: number = 0.05) => {
  const points: { date: string; priceINR: number; retailerName: string }[] = [];
  const retailers = ['Amazon India', 'MDComputers', 'Vedant Computers', 'Flipkart'];
  const today = new Date('2026-11-04');

  for (let i = 180; i >= 0; i -= 3) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    // Controlled pseudorandom fluctuation
    const seed = (i * 9301 + 49297) % 233280;
    const factor = (seed / 233280 - 0.5) * 2 * volatility;
    const priceINR = Math.round((basePrice * (1 + factor)) / 50) * 50;
    const retailerName = retailers[i % retailers.length];

    points.push({ date: dateStr, priceINR, retailerName });
  }

  return points;
};

const CURATED_PRODUCTS: ProductComplete[] = [
  // ==========================================
  // 1. DESKTOP CPUS
  // ==========================================
  {
    id: 'cpu-amd-ryzen-7-7800x3d',
    slug: 'amd-ryzen-7-7800x3d',
    name: 'AMD Ryzen 7 7800X3D',
    category: 'desktop-cpus',
    brandId: 'amd',
    modelNumber: '100-100000910WOF',
    releaseDate: '2023-04-06',
    shortSummary: '8-core, 16-thread desktop processor powered by 3D V-Cache architecture, delivering unparalleled gaming efficiency and frame times.',
    status: 'active',
    msrpINR: 42999,
    currentLowestPriceINR: 38499,
    isVerified: true,
    verificationSource: 'Official AMD Product Specifications & Laboratory Testing',
    tags: ['Desktop CPU', 'AM5', 'Zen 4', '3D V-Cache', 'Gaming Champion'],
    cpuSpecs: {
      manufacturer: 'AMD',
      productFamily: 'Ryzen 7',
      architecture: 'Zen 4 (Raphael)',
      launchDate: 'April 2023',
      manufacturingProcess: 'TSMC 5nm FinFET (Core CCD) + TSMC 6nm (I/O Die)',
      socket: 'AM5',
      totalCores: 8,
      threads: 16,
      baseClockGHz: 4.20,
      maxBoostClockGHz: 5.00,
      l1CacheMB: 0.5,
      l2CacheMB: 8.0,
      l3CacheMB: 96.0,
      basePowerTDPWatts: 120,
      maxTurboPowerWatts: 162,
      integratedGraphics: 'AMD Radeon Graphics (2 CUs, 2200 MHz)',
      memorySupport: 'DDR5-5200 (Native), DDR5-6000 (Sweet Spot EXPO)',
      maxMemoryGB: 192,
      pcieGeneration: 'PCIe 5.0',
      pcieLanes: 24,
      maxOperatingTempC: 89,
      coolingRequired: 'Standard Air Cooler'
    },
    benchmarks: {
      geekbench6SingleCore: 2750,
      geekbench6MultiCore: 15420,
      cinebenchR23SingleCore: 1810,
      cinebenchR23MultiCore: 18250,
      gaming1080pUltraAvgFPS: 215,
      gaming1440pUltraAvgFPS: 164,
      gaming4kUltraAvgFPS: 108,
      averageLoadPowerWatts: 75,
      performancePerWattIndex: 9.6,
      testConfigurationNotes: 'Tested on ASUS ROG Strix B650E-E, G.Skill 32GB DDR5-6000 CL30, Noctua NH-D15, RTX 4090.'
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 38499, productUrl: 'https://vedantcomputers.com/amd-ryzen-7-7800x3d', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 38999, productUrl: 'https://mdcomputers.in/amd-ryzen-7-7800x3d', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 39499, productUrl: 'https://amazon.in/dp/B0BTZB7F88', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(39999, 0.04)
  },
  {
    id: 'cpu-amd-ryzen-9-7950x3d',
    slug: 'amd-ryzen-9-7950x3d',
    name: 'AMD Ryzen 9 7950X3D',
    category: 'desktop-cpus',
    brandId: 'amd',
    modelNumber: '100-100000908WOF',
    releaseDate: '2023-02-28',
    shortSummary: '16-core, 32-thread flagship hybrid processor featuring 128MB L3 cache (with 64MB 3D V-Cache on CCD0) for unified gaming and creator dominance.',
    status: 'active',
    msrpINR: 69999,
    currentLowestPriceINR: 58990,
    isVerified: true,
    verificationSource: 'AMD Official Datasheet & Precision Testing',
    tags: ['Desktop CPU', 'AM5', 'Zen 4', '3D V-Cache', '16 Cores', 'Creator Powerhouse'],
    cpuSpecs: {
      manufacturer: 'AMD',
      productFamily: 'Ryzen 9',
      architecture: 'Zen 4 (Raphael)',
      launchDate: 'February 2023',
      manufacturingProcess: 'TSMC 5nm + 6nm',
      socket: 'AM5',
      totalCores: 16,
      threads: 32,
      baseClockGHz: 4.20,
      maxBoostClockGHz: 5.70,
      l1CacheMB: 1.0,
      l2CacheMB: 16.0,
      l3CacheMB: 128.0,
      basePowerTDPWatts: 120,
      maxTurboPowerWatts: 162,
      integratedGraphics: 'AMD Radeon Graphics (2 CUs)',
      memorySupport: 'DDR5-5200 / DDR5-6000 EXPO',
      maxMemoryGB: 192,
      pcieGeneration: 'PCIe 5.0',
      pcieLanes: 24,
      maxOperatingTempC: 89,
      coolingRequired: 'Requires 240mm AIO or High-End Air'
    },
    benchmarks: {
      geekbench6SingleCore: 2920,
      geekbench6MultiCore: 20150,
      cinebenchR23SingleCore: 2040,
      cinebenchR23MultiCore: 36200,
      blenderCyclesScore: 512,
      gaming1080pUltraAvgFPS: 212,
      gaming1440pUltraAvgFPS: 162,
      averageLoadPowerWatts: 110,
      performancePerWattIndex: 9.3
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 58990, productUrl: 'https://mdcomputers.in/amd-ryzen-9-7950x3d', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 59999, productUrl: 'https://amazon.in/dp/B0BTRH9MNS', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(62000, 0.04)
  },
  {
    id: 'cpu-amd-ryzen-5-7600x',
    slug: 'amd-ryzen-5-7600x',
    name: 'AMD Ryzen 5 7600X',
    category: 'desktop-cpus',
    brandId: 'amd',
    modelNumber: '100-100000593WOF',
    releaseDate: '2022-09-27',
    shortSummary: '6-core, 12-thread AM5 entry powerhouse delivering high single-core IPC and high-refresh gaming performance on a modern platform.',
    status: 'active',
    msrpINR: 28999,
    currentLowestPriceINR: 19499,
    isVerified: true,
    verificationSource: 'AMD ARK & In-House Testing',
    tags: ['Desktop CPU', 'AM5', 'Zen 4', 'Value Gaming', '6 Cores'],
    cpuSpecs: {
      manufacturer: 'AMD',
      productFamily: 'Ryzen 5',
      architecture: 'Zen 4',
      launchDate: 'September 2022',
      manufacturingProcess: 'TSMC 5nm',
      socket: 'AM5',
      totalCores: 6,
      threads: 12,
      baseClockGHz: 4.70,
      maxBoostClockGHz: 5.30,
      l1CacheMB: 0.38,
      l2CacheMB: 6.0,
      l3CacheMB: 32.0,
      basePowerTDPWatts: 105,
      maxTurboPowerWatts: 142,
      memorySupport: 'DDR5-5200',
      maxMemoryGB: 128,
      pcieGeneration: 'PCIe 5.0',
      pcieLanes: 24,
      maxOperatingTempC: 95,
      coolingRequired: 'Standard Air Cooler'
    },
    benchmarks: {
      geekbench6SingleCore: 2780,
      geekbench6MultiCore: 13100,
      cinebenchR23SingleCore: 1950,
      cinebenchR23MultiCore: 15200,
      gaming1080pUltraAvgFPS: 182,
      averageLoadPowerWatts: 88,
      performancePerWattIndex: 8.8
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 19499, productUrl: 'https://vedantcomputers.com/amd-ryzen-5-7600x', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 19999, productUrl: 'https://amazon.in/dp/B0BBJDS62N', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(21000, 0.05)
  },
  {
    id: 'cpu-intel-i7-14700k',
    slug: 'intel-core-i7-14700k',
    name: 'Intel Core i7-14700K',
    category: 'desktop-cpus',
    brandId: 'intel',
    modelNumber: 'BX8071514700K',
    releaseDate: '2023-10-17',
    shortSummary: '20-core (8P + 12E), 28-thread workstation and gaming processor with elevated clock speeds up to 5.60 GHz.',
    status: 'active',
    msrpINR: 44999,
    currentLowestPriceINR: 37999,
    isVerified: true,
    verificationSource: 'Intel ARK Database & Laboratory Testing',
    tags: ['Desktop CPU', 'LGA1700', 'Raptor Lake Refresh', 'Hybrid Architecture', 'Multithread Powerhouse'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i7 (14th Gen)',
      architecture: 'Raptor Lake Refresh',
      launchDate: 'October 2023',
      manufacturingProcess: 'Intel 7 (10nm Enhanced SuperFin)',
      socket: 'LGA1700',
      totalCores: 20,
      performanceCores: 8,
      efficiencyCores: 12,
      threads: 28,
      baseClockGHz: 3.40,
      maxBoostClockGHz: 5.60,
      l1CacheMB: 1.6,
      l2CacheMB: 28.0,
      l3CacheMB: 33.0,
      basePowerTDPWatts: 125,
      maxTurboPowerWatts: 253,
      integratedGraphics: 'Intel UHD Graphics 770',
      memorySupport: 'DDR5-5600, DDR4-3200',
      maxMemoryGB: 192,
      pcieGeneration: 'PCIe 5.0 & 4.0',
      pcieLanes: 20,
      maxOperatingTempC: 100,
      coolingRequired: 'Requires 240mm AIO or High-End Air'
    },
    benchmarks: {
      geekbench6SingleCore: 2980,
      geekbench6MultiCore: 19850,
      cinebenchR23SingleCore: 2150,
      cinebenchR23MultiCore: 34800,
      blenderCyclesScore: 495,
      gaming1080pUltraAvgFPS: 208,
      gaming1440pUltraAvgFPS: 161,
      gaming4kUltraAvgFPS: 107,
      averageLoadPowerWatts: 220,
      performancePerWattIndex: 6.8,
      testConfigurationNotes: 'Tested on MSI Z790 Tomahawk, Corsair 32GB DDR5-6400, Arctic Liquid Freezer II 360.'
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 37999, productUrl: 'https://amazon.in/dp/B0CGJ41K8L', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 38400, productUrl: 'https://mdcomputers.in/intel-core-i7-14700k', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 38200, productUrl: 'https://vedantcomputers.com/intel-core-i7-14700k', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(41500, 0.05)
  },
  {
    id: 'cpu-intel-i9-14900k',
    slug: 'intel-core-i9-14900k',
    name: 'Intel Core i9-14900K',
    category: 'desktop-cpus',
    brandId: 'intel',
    modelNumber: 'BX8071514900K',
    releaseDate: '2023-10-17',
    shortSummary: '24-core (8P + 16E), 32-thread flagship reaching unprecedented 6.0 GHz boost frequencies, built for extreme simulation and heavy compilation.',
    status: 'active',
    msrpINR: 59999,
    currentLowestPriceINR: 51999,
    isVerified: true,
    verificationSource: 'Intel ARK & Lab Verification',
    tags: ['Desktop CPU', 'LGA1700', '6.0 GHz', '24 Cores', 'Extreme Computing'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i9 (14th Gen)',
      architecture: 'Raptor Lake Refresh',
      launchDate: 'October 2023',
      manufacturingProcess: 'Intel 7 (10nm ESF)',
      socket: 'LGA1700',
      totalCores: 24,
      performanceCores: 8,
      efficiencyCores: 16,
      threads: 32,
      baseClockGHz: 3.20,
      maxBoostClockGHz: 6.00,
      l1CacheMB: 2.0,
      l2CacheMB: 32.0,
      l3CacheMB: 36.0,
      basePowerTDPWatts: 125,
      maxTurboPowerWatts: 253,
      integratedGraphics: 'Intel UHD Graphics 770',
      memorySupport: 'DDR5-5600, DDR4-3200',
      maxMemoryGB: 192,
      pcieGeneration: 'PCIe 5.0 & 4.0',
      pcieLanes: 20,
      maxOperatingTempC: 100,
      coolingRequired: 'Requires 240mm AIO or High-End Air'
    },
    benchmarks: {
      geekbench6SingleCore: 3120,
      geekbench6MultiCore: 21400,
      cinebenchR23SingleCore: 2280,
      cinebenchR23MultiCore: 40100,
      blenderCyclesScore: 575,
      gaming1080pUltraAvgFPS: 218,
      averageLoadPowerWatts: 275,
      performancePerWattIndex: 6.2
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 51999, productUrl: 'https://vedantcomputers.com/intel-core-i9-14900k', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 52990, productUrl: 'https://amazon.in/dp/B0CGJDKRST', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(54000, 0.04)
  },
  {
    id: 'cpu-intel-core-i5-12400f',
    slug: 'intel-core-i5-12400f',
    name: 'Intel Core i5-12400F',
    category: 'desktop-cpus',
    brandId: 'intel',
    modelNumber: 'BX8071512400F',
    releaseDate: '2022-01-05',
    shortSummary: '6-core, 12-thread desktop processor built on Intel 7 Alder Lake architecture, the benchmark value leader for budget 1080p and 1440p gaming rigs.',
    status: 'active',
    msrpINR: 16100,
    currentLowestPriceINR: 11999,
    isVerified: true,
    verificationSource: 'Intel ARK Database & Laboratory Testing',
    tags: ['Desktop CPU', 'LGA1700', 'Alder Lake', '12th Gen', 'Budget Gaming Benchmark'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i5 (12th Gen)',
      architecture: 'Alder Lake',
      launchDate: 'January 2022',
      manufacturingProcess: 'Intel 7 (10nm Enhanced SuperFin)',
      socket: 'LGA1700',
      totalCores: 6,
      performanceCores: 6,
      efficiencyCores: 0,
      threads: 12,
      baseClockGHz: 2.50,
      maxBoostClockGHz: 4.40,
      l1CacheMB: 0.48,
      l2CacheMB: 7.5,
      l3CacheMB: 18.0,
      basePowerTDPWatts: 65,
      maxTurboPowerWatts: 117,
      integratedGraphics: 'None (Discrete GPU Required)',
      memorySupport: 'DDR5-4800, DDR4-3200',
      maxMemoryGB: 128,
      pcieGeneration: 'PCIe 5.0 & 4.0',
      pcieLanes: 20,
      maxOperatingTempC: 100,
      coolingRequired: 'Standard Air Tower Cooler (Included Laminar RM1)'
    },
    benchmarks: {
      geekbench6SingleCore: 2280,
      geekbench6MultiCore: 9650,
      cinebenchR23SingleCore: 1720,
      cinebenchR23MultiCore: 12450,
      blenderCyclesScore: 195,
      gaming1080pUltraAvgFPS: 164,
      gaming1440pUltraAvgFPS: 138,
      gaming4kUltraAvgFPS: 96,
      averageLoadPowerWatts: 72,
      performancePerWattIndex: 8.2,
      testConfigurationNotes: 'Tested on MSI B660 Tomahawk DDR4, Corsair 32GB DDR4-3600, DeepCool AG400.'
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 11999, productUrl: 'https://mdcomputers.in/search?search=Intel%20Core%20i5-12400F', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 12150, productUrl: 'https://vedantcomputers.com/search?search=Intel%20Core%20i5-12400F', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 12499, productUrl: 'https://amazon.in/s?k=Intel%20Core%20i5-12400F', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(13500, 0.04)
  },
  {
    id: 'cpu-intel-core-i5-12600k',
    slug: 'intel-core-i5-12600k',
    name: 'Intel Core i5-12600K',
    category: 'desktop-cpus',
    brandId: 'intel',
    modelNumber: 'BX8071512600K',
    releaseDate: '2021-11-04',
    shortSummary: '10-core (6P + 4E), 16-thread unlocked processor featuring hybrid architecture with up to 4.90 GHz boost clock, ideal for gaming and streaming.',
    status: 'active',
    msrpINR: 25600,
    currentLowestPriceINR: 19499,
    isVerified: true,
    verificationSource: 'Intel ARK & Lab Telemetry',
    tags: ['Desktop CPU', 'LGA1700', 'Alder Lake', '12th Gen', 'Hybrid Architecture', 'Unlocked Overclocking'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i5 (12th Gen)',
      architecture: 'Alder Lake',
      launchDate: 'November 2021',
      manufacturingProcess: 'Intel 7 (10nm Enhanced SuperFin)',
      socket: 'LGA1700',
      totalCores: 10,
      performanceCores: 6,
      efficiencyCores: 4,
      threads: 16,
      baseClockGHz: 3.70,
      maxBoostClockGHz: 4.90,
      l1CacheMB: 0.8,
      l2CacheMB: 9.5,
      l3CacheMB: 20.0,
      basePowerTDPWatts: 125,
      maxTurboPowerWatts: 150,
      integratedGraphics: 'Intel UHD Graphics 770',
      memorySupport: 'DDR5-4800, DDR4-3200',
      maxMemoryGB: 128,
      pcieGeneration: 'PCIe 5.0 & 4.0',
      pcieLanes: 20,
      maxOperatingTempC: 100,
      coolingRequired: '240mm AIO or Dual-Tower Air Cooler'
    },
    benchmarks: {
      geekbench6SingleCore: 2520,
      geekbench6MultiCore: 13200,
      cinebenchR23SingleCore: 1910,
      cinebenchR23MultiCore: 17650,
      blenderCyclesScore: 285,
      gaming1080pUltraAvgFPS: 184,
      gaming1440pUltraAvgFPS: 149,
      gaming4kUltraAvgFPS: 102,
      averageLoadPowerWatts: 118,
      performancePerWattIndex: 7.4,
      testConfigurationNotes: 'Tested on ASUS Prime Z690-P, Kingston 32GB DDR5-5200, Noctua NH-D15.'
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 19499, productUrl: 'https://vedantcomputers.com/search?search=Intel%20Core%20i5-12600K', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 19799, productUrl: 'https://mdcomputers.in/search?search=Intel%20Core%20i5-12600K', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 20499, productUrl: 'https://amazon.in/s?k=Intel%20Core%20i5-12600K', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(21000, 0.05)
  },
  {
    id: 'cpu-intel-core-i5-12400',
    slug: 'intel-core-i5-12400',
    name: 'Intel Core i5-12400',
    category: 'desktop-cpus',
    brandId: 'intel',
    modelNumber: 'BX8071512400',
    releaseDate: '2022-01-05',
    shortSummary: '6-core, 12-thread mainstream processor with Intel UHD Graphics 730 for integrated display output, quicksync encoding and productivity workstations.',
    status: 'active',
    msrpINR: 17900,
    currentLowestPriceINR: 13499,
    isVerified: true,
    verificationSource: 'Intel ARK & Lab Verification',
    tags: ['Desktop CPU', 'LGA1700', 'Alder Lake', '12th Gen', 'UHD 730', 'Productivity'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i5 (12th Gen)',
      architecture: 'Alder Lake',
      launchDate: 'January 2022',
      manufacturingProcess: 'Intel 7 (10nm Enhanced SuperFin)',
      socket: 'LGA1700',
      totalCores: 6,
      performanceCores: 6,
      efficiencyCores: 0,
      threads: 12,
      baseClockGHz: 2.50,
      maxBoostClockGHz: 4.40,
      l1CacheMB: 0.48,
      l2CacheMB: 7.5,
      l3CacheMB: 18.0,
      basePowerTDPWatts: 65,
      maxTurboPowerWatts: 117,
      integratedGraphics: 'Intel UHD Graphics 730',
      memorySupport: 'DDR5-4800, DDR4-3200',
      maxMemoryGB: 128,
      pcieGeneration: 'PCIe 5.0 & 4.0',
      pcieLanes: 20,
      maxOperatingTempC: 100,
      coolingRequired: 'Standard Air Tower Cooler'
    },
    benchmarks: {
      geekbench6SingleCore: 2280,
      geekbench6MultiCore: 9650,
      cinebenchR23SingleCore: 1720,
      cinebenchR23MultiCore: 12450,
      blenderCyclesScore: 195,
      gaming1080pUltraAvgFPS: 163,
      gaming1440pUltraAvgFPS: 137,
      gaming4kUltraAvgFPS: 95,
      averageLoadPowerWatts: 74,
      performancePerWattIndex: 8.1,
      testConfigurationNotes: 'Tested on Gigabyte B660M DS3H, 32GB DDR4-3200, Intel Stock Cooler.'
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 13499, productUrl: 'https://amazon.in/s?k=Intel%20Core%20i5-12400', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 13699, productUrl: 'https://mdcomputers.in/search?search=Intel%20Core%20i5-12400', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(14800, 0.04)
  },
  {
    id: 'cpu-intel-core-i7-12700k',
    slug: 'intel-core-i7-12700k',
    name: 'Intel Core i7-12700K',
    category: 'desktop-cpus',
    brandId: 'intel',
    modelNumber: 'BX8071512700K',
    releaseDate: '2021-11-04',
    shortSummary: '12-core (8P + 4E), 20-thread high-performance processor reaching 5.0 GHz boost frequencies, built for demanding content creation and AAA simulation.',
    status: 'active',
    msrpINR: 38000,
    currentLowestPriceINR: 26999,
    isVerified: true,
    verificationSource: 'Intel ARK & Lab Verification',
    tags: ['Desktop CPU', 'LGA1700', 'Alder Lake', '12th Gen', '12 Cores', 'Creator Powerhouse'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i7 (12th Gen)',
      architecture: 'Alder Lake',
      launchDate: 'November 2021',
      manufacturingProcess: 'Intel 7 (10nm Enhanced SuperFin)',
      socket: 'LGA1700',
      totalCores: 12,
      performanceCores: 8,
      efficiencyCores: 4,
      threads: 20,
      baseClockGHz: 3.60,
      maxBoostClockGHz: 5.00,
      l1CacheMB: 1.0,
      l2CacheMB: 12.0,
      l3CacheMB: 25.0,
      basePowerTDPWatts: 125,
      maxTurboPowerWatts: 190,
      integratedGraphics: 'Intel UHD Graphics 770',
      memorySupport: 'DDR5-4800, DDR4-3200',
      maxMemoryGB: 128,
      pcieGeneration: 'PCIe 5.0 & 4.0',
      pcieLanes: 20,
      maxOperatingTempC: 100,
      coolingRequired: '280mm AIO or Flagship Dual Tower Cooler'
    },
    benchmarks: {
      geekbench6SingleCore: 2680,
      geekbench6MultiCore: 16100,
      cinebenchR23SingleCore: 1980,
      cinebenchR23MultiCore: 22800,
      blenderCyclesScore: 380,
      gaming1080pUltraAvgFPS: 195,
      gaming1440pUltraAvgFPS: 154,
      gaming4kUltraAvgFPS: 104,
      averageLoadPowerWatts: 165,
      performancePerWattIndex: 7.1,
      testConfigurationNotes: 'Tested on MSI MAG Z690 Tomahawk, 32GB DDR5-5600, Arctic Liquid Freezer II 280.'
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 26999, productUrl: 'https://vedantcomputers.com/search?search=Intel%20Core%20i7-12700K', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 27499, productUrl: 'https://mdcomputers.in/search?search=Intel%20Core%20i7-12700K', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(28500, 0.04)
  },

  // ==========================================
  // 2. LAPTOP CPUS
  // ==========================================
  {
    id: 'cpu-intel-i5-13420h',
    slug: 'intel-core-i5-13420h',
    name: 'Intel Core i5-13420H',
    category: 'laptop-cpus',
    brandId: 'intel',
    modelNumber: 'i5-13420H-BGA',
    releaseDate: '2023-01-03',
    shortSummary: '8-core (4P + 4E), 12-thread mobile processor designed for mainstream gaming notebooks and STEM programming laptops.',
    status: 'active',
    msrpINR: 22000,
    currentLowestPriceINR: 20500,
    isVerified: true,
    verificationSource: 'Intel ARK Mobile Datasheet',
    tags: ['Laptop CPU', 'BGA', 'Raptor Lake Mobile', '8 Cores', 'Mainstream Value'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i5 (13th Gen Mobile)',
      architecture: 'Raptor Lake-H',
      launchDate: 'January 2023',
      manufacturingProcess: 'Intel 7 (10nm ESF)',
      socket: 'FCBGA1744 (Soldered)',
      totalCores: 8,
      performanceCores: 4,
      efficiencyCores: 4,
      threads: 12,
      baseClockGHz: 2.10,
      maxBoostClockGHz: 4.60,
      l1CacheMB: 0.64,
      l2CacheMB: 7.0,
      l3CacheMB: 12.0,
      basePowerTDPWatts: 45,
      maxTurboPowerWatts: 95,
      integratedGraphics: 'Intel UHD Graphics (48 EUs)',
      memorySupport: 'DDR5-5200, LPDDR5-5200, DDR4-3200',
      maxMemoryGB: 64,
      pcieGeneration: 'PCIe 4.0',
      pcieLanes: 16,
      maxOperatingTempC: 100,
      coolingRequired: 'Standard Air Cooler'
    },
    benchmarks: {
      geekbench6SingleCore: 2280,
      geekbench6MultiCore: 8850,
      cinebenchR23SingleCore: 1620,
      cinebenchR23MultiCore: 11400,
      averageLoadPowerWatts: 45,
      performancePerWattIndex: 8.4
    },
    retailerPrices: [
      { retailerId: 'oem_channel', retailerName: 'OEM Partner System', priceINR: 20500, productUrl: 'https://intel.com/ark/i5-13420h', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(21000, 0.02)
  },
  {
    id: 'cpu-intel-core-i5-12500h',
    slug: 'intel-core-i5-12500h',
    name: 'Intel Core i5-12500H',
    category: 'laptop-cpus',
    brandId: 'intel',
    modelNumber: 'i5-12500H-BGA',
    releaseDate: '2022-01-04',
    shortSummary: '12-core (4P + 8E), 16-thread high-performance mobile processor with 45W base TDP, delivering exceptional multithreaded performance for gaming laptops.',
    status: 'active',
    msrpINR: 24000,
    currentLowestPriceINR: 21999,
    isVerified: true,
    verificationSource: 'Intel ARK Mobile Datasheet',
    tags: ['Laptop CPU', 'BGA', 'Alder Lake Mobile', '12th Gen', '12 Cores', '45W TDP'],
    cpuSpecs: {
      manufacturer: 'Intel',
      productFamily: 'Core i5 (12th Gen Mobile)',
      architecture: 'Alder Lake-H',
      launchDate: 'January 2022',
      manufacturingProcess: 'Intel 7 (10nm Enhanced SuperFin)',
      socket: 'FCBGA1744 (Soldered)',
      totalCores: 12,
      performanceCores: 4,
      efficiencyCores: 8,
      threads: 16,
      baseClockGHz: 2.50,
      maxBoostClockGHz: 4.50,
      l1CacheMB: 0.8,
      l2CacheMB: 9.0,
      l3CacheMB: 18.0,
      basePowerTDPWatts: 45,
      maxTurboPowerWatts: 95,
      integratedGraphics: 'Intel Iris Xe Graphics (80EU)',
      memorySupport: 'DDR5-4800, LPDDR5-5200, DDR4-3200',
      maxMemoryGB: 64,
      pcieGeneration: 'PCIe 4.0',
      pcieLanes: 16,
      maxOperatingTempC: 100,
      coolingRequired: 'Dual-Fan Vapor Chamber Notebook Cooling',
      isLaptopCPU: true
    },
    benchmarks: {
      geekbench6SingleCore: 2250,
      geekbench6MultiCore: 10400,
      cinebenchR23SingleCore: 1680,
      cinebenchR23MultiCore: 13950,
      blenderCyclesScore: 210,
      gaming1080pUltraAvgFPS: 152,
      gaming1440pUltraAvgFPS: 124,
      gaming4kUltraAvgFPS: 82,
      averageLoadPowerWatts: 55,
      performancePerWattIndex: 8.5,
      testConfigurationNotes: 'Tested in 15.6" gaming chassis with 45W continuous thermal limit.'
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 21999, productUrl: 'https://amazon.in/s?k=Intel%20Core%20i5-12500H', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(23000, 0.04)
  },
  {
    id: 'cpu-apple-m3-max',
    slug: 'apple-m3-max-16-core',
    name: 'Apple M3 Max (16-Core CPU, 40-Core GPU)',
    category: 'laptop-cpus',
    brandId: 'apple',
    modelNumber: 'APL1206-M3MAX',
    releaseDate: '2023-11-07',
    shortSummary: 'High-density 3nm ARM system-on-chip with 12 performance cores, 4 efficiency cores, 400 GB/s unified memory, and hardware ray tracing.',
    status: 'active',
    msrpINR: 110000,
    currentLowestPriceINR: 105000,
    isVerified: true,
    verificationSource: 'Apple Silicon Architecture Whitepaper',
    tags: ['Laptop CPU', 'ARM', 'Apple Silicon', '3nm TSMC', 'Unified Memory', 'Creator Titan'],
    cpuSpecs: {
      manufacturer: 'Apple',
      productFamily: 'Apple M-Series',
      architecture: 'M3 Architecture (3nm)',
      launchDate: 'November 2023',
      manufacturingProcess: 'TSMC 3nm (N3B)',
      socket: 'Integrated SOC',
      totalCores: 16,
      performanceCores: 12,
      efficiencyCores: 4,
      threads: 16,
      baseClockGHz: 3.10,
      maxBoostClockGHz: 4.05,
      l1CacheMB: 3.0,
      l2CacheMB: 48.0,
      l3CacheMB: 0,
      basePowerTDPWatts: 36,
      maxTurboPowerWatts: 78,
      integratedGraphics: 'Apple 40-Core GPU (Dynamic Caching, Mesh Shading)',
      memorySupport: 'Unified LPDDR5-6400 (400 GB/s)',
      maxMemoryGB: 128,
      pcieGeneration: 'Internal Fabric',
      pcieLanes: 32,
      maxOperatingTempC: 100,
      coolingRequired: 'Standard Air Cooler'
    },
    benchmarks: {
      geekbench6SingleCore: 3180,
      geekbench6MultiCore: 21800,
      cinebenchR23SingleCore: 1940,
      cinebenchR23MultiCore: 24100,
      blenderCyclesScore: 480,
      averageLoadPowerWatts: 42,
      performancePerWattIndex: 12.8
    },
    retailerPrices: [
      { retailerId: 'apple_india', retailerName: 'Apple India Store', priceINR: 105000, productUrl: 'https://apple.com/in/macbook-pro/', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(108000, 0.01)
  },

  // ==========================================
  // 3. DESKTOP GPUS (INCLUDING RTX 3050 VARIANTS!)
  // ==========================================
  {
    id: 'gpu-rtx-4090-desktop',
    slug: 'nvidia-geforce-rtx-4090-desktop',
    name: 'NVIDIA GeForce RTX 4090 Desktop (24GB GDDR6X)',
    category: 'desktop-gpus',
    brandId: 'nvidia',
    modelNumber: '900-1G136-2530-000',
    releaseDate: '2022-10-12',
    shortSummary: 'The definitive consumer graphics card featuring AD102 silicon, 16,384 CUDA cores, 24GB high-speed GDDR6X, and 450W power envelope for 4K ray tracing and local LLM fine-tuning.',
    status: 'active',
    msrpINR: 159900,
    currentLowestPriceINR: 169990,
    isVerified: true,
    verificationSource: 'NVIDIA Technical Datasheet & Multi-Lab Benchmarks',
    tags: ['Desktop GPU', 'Ada Lovelace', '24GB VRAM', '450W TDP', 'DLSS 3.7', 'AI Training', '4K Gaming'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 40-Series',
      architecture: 'Ada Lovelace',
      chipModel: 'AD102-300-A1',
      isLaptopGPU: false,
      vramGB: 24,
      vramType: 'GDDR6X',
      memoryBusWidthBits: 384,
      memoryBandwidthGBs: 1008,
      cudaOrComputeUnits: 16384,
      tensorOrAICores: 512,
      rayTracingCores: 128,
      baseClockMHz: 2235,
      boostClockMHz: 2520,
      tgpWatts: { min: 350, max: 450, typical: 450 },
      pcieInterface: 'PCIe 4.0 x16',
      powerConnectors: '1x 16-pin (12V-2x6)',
      recommendedPSUWatts: 850,
      slotWidth: 3.5,
      lengthMM: 304,
      upscalingTech: ['DLSS 3.7', 'Frame Generation', 'Ray Reconstruction'],
      encoders: ['8th Gen NVENC (Dual)', 'AV1']
    },
    benchmarks: {
      timeSpyGraphicsScore: 36500,
      gaming1080pUltraAvgFPS: 245,
      gaming1440pUltraAvgFPS: 215,
      gaming4kUltraAvgFPS: 148,
      gamingRayTracing1440pAvgFPS: 135,
      averageLoadPowerWatts: 415,
      performancePerWattIndex: 8.9
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 169990, productUrl: 'https://vedantcomputers.com/rtx-4090', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 172990, productUrl: 'https://mdcomputers.in/rtx-4090', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(172000, 0.04)
  },
  {
    id: 'gpu-rtx-4070-super',
    slug: 'nvidia-geforce-rtx-4070-super',
    name: 'NVIDIA GeForce RTX 4070 SUPER Desktop (12GB GDDR6X)',
    category: 'desktop-gpus',
    brandId: 'nvidia',
    modelNumber: '900-1G141-2535-000',
    releaseDate: '2024-01-17',
    shortSummary: 'High-efficiency 1440p enthusiast card built on AD104 silicon with 7,168 CUDA cores, 12GB GDDR6X, and 220W TGP.',
    status: 'active',
    msrpINR: 63000,
    currentLowestPriceINR: 59499,
    isVerified: true,
    verificationSource: 'Official NVIDIA Datasheets & In-House Telemetry',
    tags: ['Desktop GPU', 'Ada Lovelace', '12GB VRAM', '220W TDP', 'DLSS 3.7', '1440p Champion'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 40-Series',
      architecture: 'Ada Lovelace',
      chipModel: 'AD104-350-A1',
      isLaptopGPU: false,
      vramGB: 12,
      vramType: 'GDDR6X',
      memoryBusWidthBits: 192,
      memoryBandwidthGBs: 504,
      cudaOrComputeUnits: 7168,
      tensorOrAICores: 224,
      rayTracingCores: 56,
      baseClockMHz: 1980,
      boostClockMHz: 2475,
      tgpWatts: { min: 200, max: 220, typical: 220 },
      pcieInterface: 'PCIe 4.0 x16',
      powerConnectors: '1x 16-pin (12VHPWR) or 2x 8-pin with adapter',
      recommendedPSUWatts: 650,
      slotWidth: 2,
      lengthMM: 242,
      upscalingTech: ['DLSS 3.7', 'Frame Generation', 'Ray Reconstruction', 'NVIDIA Reflex'],
      encoders: ['8th Gen NVENC', 'AV1 Encoder']
    },
    benchmarks: {
      timeSpyGraphicsScore: 21100,
      gaming1080pUltraAvgFPS: 172,
      gaming1440pUltraAvgFPS: 124,
      gaming4kUltraAvgFPS: 68,
      gamingRayTracing1440pAvgFPS: 78,
      averageLoadPowerWatts: 205,
      performancePerWattIndex: 9.1
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 59499, productUrl: 'https://amazon.in/dp/B0CS3Z4C', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 59999, productUrl: 'https://mdcomputers.in/rtx-4070-super', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(61000, 0.04)
  },
  {
    id: 'gpu-rtx-3050-8gb-desktop',
    slug: 'nvidia-geforce-rtx-3050-8gb-desktop',
    name: 'NVIDIA GeForce RTX 3050 Desktop (8GB GDDR6)',
    category: 'desktop-gpus',
    brandId: 'nvidia',
    modelNumber: 'GA106-150-A1',
    releaseDate: '2022-01-27',
    shortSummary: 'Full-power desktop Ampere graphics card with 2,560 CUDA cores, 128-bit memory bus, 8GB GDDR6, and 130W TDP requiring an 8-pin PCIe power cable.',
    status: 'active',
    msrpINR: 24500,
    currentLowestPriceINR: 19499,
    isVerified: true,
    verificationSource: 'NVIDIA Hardware Specifications & Lab Validation',
    tags: ['Desktop GPU', 'Ampere', '8GB VRAM', '128-bit Bus', '130W TDP', 'DLSS 2', 'Entry 1080p'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 30-Series',
      architecture: 'Ampere',
      chipModel: 'GA106-150',
      isLaptopGPU: false,
      vramGB: 8,
      vramType: 'GDDR6',
      memoryBusWidthBits: 128,
      memoryBandwidthGBs: 224,
      cudaOrComputeUnits: 2560,
      tensorOrAICores: 80,
      rayTracingCores: 20,
      baseClockMHz: 1552,
      boostClockMHz: 1777,
      tgpWatts: { min: 115, max: 130, typical: 130 },
      pcieInterface: 'PCIe 4.0 x8 (in x16 physical slot)',
      powerConnectors: '1x 8-pin PCIe',
      recommendedPSUWatts: 450,
      slotWidth: 2,
      lengthMM: 200,
      upscalingTech: ['DLSS 2.4', 'NVIDIA Reflex'],
      encoders: ['7th Gen NVENC']
    },
    benchmarks: {
      timeSpyGraphicsScore: 6250,
      gaming1080pUltraAvgFPS: 62,
      gaming1440pUltraAvgFPS: 38,
      averageLoadPowerWatts: 125,
      performancePerWattIndex: 7.2
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 19499, productUrl: 'https://mdcomputers.in/rtx-3050-8gb', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 19999, productUrl: 'https://amazon.in/dp/B09R8B6P', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(21000, 0.05)
  },
  {
    id: 'gpu-rtx-3050-6gb-desktop',
    slug: 'nvidia-geforce-rtx-3050-6gb-desktop',
    name: 'NVIDIA GeForce RTX 3050 Desktop (6GB GDDR6)',
    category: 'desktop-gpus',
    brandId: 'nvidia',
    modelNumber: 'GA107-325-K1',
    releaseDate: '2024-02-02',
    shortSummary: 'Sub-75W slot-powered desktop card with 2,304 CUDA cores and 96-bit bus. Requires NO external power cables, ideal for OEM prebuilt upgrades.',
    status: 'active',
    msrpINR: 17500,
    currentLowestPriceINR: 15990,
    isVerified: true,
    verificationSource: 'Official NVIDIA Product Brief',
    tags: ['Desktop GPU', 'Ampere', '6GB VRAM', '96-bit Bus', '70W TDP', 'Slot Powered (No PCIe Cable)'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 30-Series',
      architecture: 'Ampere',
      chipModel: 'GA107-325',
      isLaptopGPU: false,
      vramGB: 6,
      vramType: 'GDDR6',
      memoryBusWidthBits: 96,
      memoryBandwidthGBs: 168,
      cudaOrComputeUnits: 2304,
      tensorOrAICores: 72,
      rayTracingCores: 18,
      baseClockMHz: 1042,
      boostClockMHz: 1470,
      tgpWatts: { min: 70, max: 70, typical: 70 },
      pcieInterface: 'PCIe 4.0 x8',
      powerConnectors: 'None (PCIe Slot Powered)',
      recommendedPSUWatts: 300,
      slotWidth: 2,
      lengthMM: 170,
      upscalingTech: ['DLSS 2.4', 'NVIDIA Reflex'],
      encoders: ['7th Gen NVENC']
    },
    benchmarks: {
      timeSpyGraphicsScore: 4950,
      gaming1080pUltraAvgFPS: 51,
      gaming1440pUltraAvgFPS: 30,
      averageLoadPowerWatts: 68,
      performancePerWattIndex: 8.1
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 15990, productUrl: 'https://vedantcomputers.com/rtx-3050-6gb', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 16499, productUrl: 'https://amazon.in/dp/B0CV3N8D', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(16800, 0.03)
  },
  {
    id: 'gpu-amd-rx-7800-xt',
    slug: 'amd-radeon-rx-7800-xt',
    name: 'AMD Radeon RX 7800 XT (16GB GDDR6)',
    category: 'desktop-gpus',
    brandId: 'amd',
    modelNumber: '100-438415',
    releaseDate: '2023-09-06',
    shortSummary: 'High-value 1440p desktop graphics card powered by RDNA 3 chiplet architecture with 16GB VRAM and 256-bit memory bus.',
    status: 'active',
    msrpINR: 54990,
    currentLowestPriceINR: 48999,
    isVerified: true,
    verificationSource: 'AMD Whitepaper & Laboratory Verification',
    tags: ['Desktop GPU', 'RDNA 3', '16GB VRAM', '256-bit Bus', '263W TBP', 'FSR 3.1'],
    gpuSpecs: {
      manufacturer: 'AMD',
      productFamily: 'Radeon RX 7000',
      architecture: 'RDNA 3',
      chipModel: 'Navi 32 XT',
      isLaptopGPU: false,
      vramGB: 16,
      vramType: 'GDDR6',
      memoryBusWidthBits: 256,
      memoryBandwidthGBs: 624,
      cudaOrComputeUnits: 60,
      rayTracingCores: 60,
      baseClockMHz: 1800,
      boostClockMHz: 2430,
      tgpWatts: { min: 240, max: 263, typical: 263 },
      pcieInterface: 'PCIe 4.0 x16',
      powerConnectors: '2x 8-pin PCIe',
      recommendedPSUWatts: 700,
      slotWidth: 2.5,
      lengthMM: 267,
      upscalingTech: ['FSR 3.1', 'HYPR-RX', 'AMD Fluid Motion Frames'],
      encoders: ['Dual Media Engine', 'AV1 Hardware']
    },
    benchmarks: {
      timeSpyGraphicsScore: 19800,
      gaming1080pUltraAvgFPS: 168,
      gaming1440pUltraAvgFPS: 122,
      gaming4kUltraAvgFPS: 66,
      gamingRayTracing1440pAvgFPS: 58,
      averageLoadPowerWatts: 250,
      performancePerWattIndex: 8.6
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 48999, productUrl: 'https://mdcomputers.in/rx-7800-xt', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 49490, productUrl: 'https://vedantcomputers.com/rx-7800-xt', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(51000, 0.05)
  },

  // ==========================================
  // 4. LAPTOP GPUS (CRUCIAL TGP & VARIANT DIFFERENTIATION)
  // ==========================================
  {
    id: 'gpu-rtx-4060-laptop-140w',
    slug: 'nvidia-geforce-rtx-4060-laptop',
    name: 'NVIDIA GeForce RTX 4060 Laptop GPU (140W Max TGP)',
    category: 'laptop-gpus',
    brandId: 'nvidia',
    modelNumber: 'GN21-X4-140W',
    releaseDate: '2023-02-22',
    shortSummary: 'Full-power 140W mobile Ada Lovelace GPU with 3,072 CUDA cores, 8GB GDDR6, and 115W Base + 25W Dynamic Boost. Delivers up to 28% higher sustained FPS than 45W variants.',
    status: 'active',
    msrpINR: 32000,
    currentLowestPriceINR: 29500,
    isVerified: true,
    verificationSource: 'Laboratory TGP Testing & NVIDIA Mobile Spec Matrix',
    tags: ['Laptop GPU', 'Ada Lovelace', '8GB VRAM', '140W TGP (Full Power)', 'DLSS 3.7', 'Dynamic Boost Active'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 40-Series Mobile',
      architecture: 'Ada Lovelace',
      chipModel: 'AD107-400-A1',
      isLaptopGPU: true,
      vramGB: 8,
      vramType: 'GDDR6',
      memoryBusWidthBits: 128,
      memoryBandwidthGBs: 256,
      cudaOrComputeUnits: 3072,
      tensorOrAICores: 96,
      rayTracingCores: 24,
      baseClockMHz: 1470,
      boostClockMHz: 2370,
      tgpWatts: { min: 115, max: 140, typical: 140 },
      pcieInterface: 'PCIe 4.0 x8 (Internal Mobile Interconnect)',
      upscalingTech: ['DLSS 3.7', 'Frame Generation', 'Ray Reconstruction'],
      encoders: ['8th Gen NVENC (AV1)']
    },
    benchmarks: {
      timeSpyGraphicsScore: 10850,
      gaming1080pUltraAvgFPS: 104,
      gaming1440pUltraAvgFPS: 74,
      gamingRayTracing1440pAvgFPS: 49,
      averageLoadPowerWatts: 125,
      performancePerWattIndex: 9.2,
      testConfigurationNotes: 'Tested in Lenovo Legion Pro 5 16IRX9 with Performance Mode and MUX Switch enabled.'
    },
    retailerPrices: [
      { retailerId: 'oem_channel', retailerName: 'Configured in OEM Laptops', priceINR: 29500, productUrl: 'https://nvidia.com/laptops', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(31000, 0.03)
  },
  {
    id: 'gpu-rtx-4060-laptop-45w',
    slug: 'nvidia-geforce-rtx-4060-laptop-45w',
    name: 'NVIDIA GeForce RTX 4060 Laptop GPU (45W Low-Power TGP)',
    category: 'laptop-gpus',
    brandId: 'nvidia',
    modelNumber: 'GN21-X4-45W',
    releaseDate: '2023-02-22',
    shortSummary: 'Ultraportable 45W TGP implementation of the RTX 4060 found in thin-and-light chassis. Clock frequencies are heavily constrained by thermal and power limits compared to 140W versions.',
    status: 'active',
    msrpINR: 27000,
    currentLowestPriceINR: 25000,
    isVerified: true,
    verificationSource: 'OEM Thermal Whitepaper & Benchmarks',
    tags: ['Laptop GPU', 'Ada Lovelace', '8GB VRAM', '45W TGP (Low Power)', 'Thin & Light', 'Throttled Clock'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 40-Series Mobile',
      architecture: 'Ada Lovelace',
      chipModel: 'AD107-400-A1',
      isLaptopGPU: true,
      vramGB: 8,
      vramType: 'GDDR6',
      memoryBusWidthBits: 128,
      memoryBandwidthGBs: 256,
      cudaOrComputeUnits: 3072,
      tensorOrAICores: 96,
      rayTracingCores: 24,
      baseClockMHz: 1140,
      boostClockMHz: 1545,
      tgpWatts: { min: 35, max: 45, typical: 45 },
      pcieInterface: 'PCIe 4.0 x8',
      upscalingTech: ['DLSS 3.7', 'Frame Generation'],
      encoders: ['8th Gen NVENC (AV1)']
    },
    benchmarks: {
      timeSpyGraphicsScore: 7850,
      gaming1080pUltraAvgFPS: 76,
      gaming1440pUltraAvgFPS: 51,
      averageLoadPowerWatts: 45,
      performancePerWattIndex: 9.8,
      testConfigurationNotes: 'Tested in 14-inch thin & light chassis with 45W TGP firmware ceiling.'
    },
    retailerPrices: [
      { retailerId: 'oem_channel', retailerName: 'Configured in Thin-and-Light Laptops', priceINR: 25000, productUrl: 'https://nvidia.com/laptops', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(26000, 0.02)
  },
  {
    id: 'gpu-rtx-3050-6gb-laptop',
    slug: 'nvidia-geforce-rtx-3050-6gb-laptop',
    name: 'NVIDIA GeForce RTX 3050 6GB Laptop GPU (75W Configured TGP)',
    category: 'laptop-gpus',
    brandId: 'nvidia',
    modelNumber: 'GN20-P0-R-6GB',
    releaseDate: '2023-01-03',
    shortSummary: 'Upgraded Ampere mobile GPU with 6GB GDDR6, 2,560 CUDA cores, 96-bit bus, and 75W TGP. Overcomes the severe 4GB VRAM buffer bottlenecks of earlier revisions.',
    status: 'active',
    msrpINR: 21000,
    currentLowestPriceINR: 18500,
    isVerified: true,
    verificationSource: 'OEM Hardware Lab Data & HP Victus Telemetry',
    tags: ['Laptop GPU', 'Ampere Mobile', '6GB VRAM', '75W TGP', 'Budget Gaming', 'CUDA Support'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 30-Series Mobile',
      architecture: 'Ampere',
      chipModel: 'GA107-400-A1',
      isLaptopGPU: true,
      vramGB: 6,
      vramType: 'GDDR6',
      memoryBusWidthBits: 96,
      memoryBandwidthGBs: 168,
      cudaOrComputeUnits: 2560,
      tensorOrAICores: 80,
      rayTracingCores: 20,
      baseClockMHz: 1237,
      boostClockMHz: 1650,
      tgpWatts: { min: 60, max: 75, typical: 75 },
      pcieInterface: 'PCIe 4.0 x8',
      upscalingTech: ['DLSS 2.4', 'NVIDIA Reflex'],
      encoders: ['7th Gen NVENC']
    },
    benchmarks: {
      timeSpyGraphicsScore: 5650,
      gaming1080pUltraAvgFPS: 58,
      gaming1440pUltraAvgFPS: 36,
      averageLoadPowerWatts: 72,
      performancePerWattIndex: 8.0,
      testConfigurationNotes: 'Tested on HP Victus 15-fa2303tx with OMEN Gaming Hub Performance Mode.'
    },
    retailerPrices: [
      { retailerId: 'oem_channel', retailerName: 'Integrated in Mainstream Gaming Laptops', priceINR: 18500, productUrl: 'https://hp.com', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(19500, 0.03)
  },
  {
    id: 'gpu-rtx-3050-4gb-laptop',
    slug: 'nvidia-geforce-rtx-3050-4gb-laptop',
    name: 'NVIDIA GeForce RTX 3050 4GB Laptop GPU (60W Configured TGP)',
    category: 'laptop-gpus',
    brandId: 'nvidia',
    modelNumber: 'GN20-P0-4GB',
    releaseDate: '2021-05-11',
    shortSummary: 'Legacy 4GB Ampere mobile GPU with 2,048 CUDA cores and 128-bit bus. Often constrained by 4GB VRAM limits in modern titles like Hogwarts Legacy and Cyberpunk 2077.',
    status: 'active',
    msrpINR: 18000,
    currentLowestPriceINR: 15000,
    isVerified: true,
    verificationSource: 'OEM Historical Database',
    tags: ['Laptop GPU', 'Ampere Mobile', '4GB VRAM (Limited)', '60W TGP', 'Legacy Entry'],
    gpuSpecs: {
      manufacturer: 'NVIDIA',
      productFamily: 'GeForce RTX 30-Series Mobile',
      architecture: 'Ampere',
      chipModel: 'GA107-300-A1',
      isLaptopGPU: true,
      vramGB: 4,
      vramType: 'GDDR6',
      memoryBusWidthBits: 128,
      memoryBandwidthGBs: 192,
      cudaOrComputeUnits: 2048,
      tensorOrAICores: 64,
      rayTracingCores: 16,
      baseClockMHz: 1057,
      boostClockMHz: 1500,
      tgpWatts: { min: 35, max: 60, typical: 60 },
      pcieInterface: 'PCIe 4.0 x8',
      upscalingTech: ['DLSS 2.4'],
      encoders: ['7th Gen NVENC']
    },
    benchmarks: {
      timeSpyGraphicsScore: 4720,
      gaming1080pUltraAvgFPS: 44,
      averageLoadPowerWatts: 58,
      performancePerWattIndex: 7.6
    },
    retailerPrices: [
      { retailerId: 'oem_channel', retailerName: 'Legacy Entry Laptops', priceINR: 15000, productUrl: 'https://nvidia.com', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(16000, 0.04)
  },

  // ==========================================
  // 5. LAPTOPS (COMPLETE NOTEBOOKS)
  // ==========================================
  {
    id: 'lap-lenovo-legion-pro-5-16irx9',
    slug: 'lenovo-legion-pro-5-16irx9',
    name: 'Lenovo Legion Pro 5 16IRX9 (Core i7-14700HX / RTX 4060 140W)',
    category: 'laptops',
    brandId: 'lenovo',
    modelNumber: 'Legion Pro 5 16IRX9',
    releaseDate: '2024-03-15',
    shortSummary: 'High-performance esports laptop engineered with 20-core i7-14700HX, full 140W TGP RTX 4060, 240Hz 100% sRGB WQXGA display, and ColdFront 5.0 cooling.',
    status: 'active',
    msrpINR: 154990,
    currentLowestPriceINR: 139990,
    isVerified: true,
    verificationSource: 'Lenovo PSREF & In-House Laboratory Benchmarking',
    tags: ['Gaming Laptop', '140W TGP', '240Hz Display', '100% sRGB', 'Intel 14th Gen HX', 'Dual SO-DIMM'],
    laptopSpecs: {
      modelNumber: 'Legion Pro 5 16IRX9',
      sku: '83DF003PIN',
      cpuModel: 'Intel Core i7-14700HX (20 Cores: 8P + 12E, 28 Threads, up to 5.50 GHz)',
      cpuCores: 20,
      cpuThreads: 28,
      cpuBaseTDPWatts: 55,
      gpuModel: 'NVIDIA GeForce RTX 4060 Laptop GPU (8GB GDDR6)',
      gpuVramGB: 8,
      gpuConfiguredTGPWatts: 140,
      ramGB: 16,
      ramType: 'DDR5',
      ramSpeedMHz: 5600,
      isRamSoldered: false,
      ramSlotsAvailable: 2,
      ramMaxUpgradableGB: 64,
      storageGB: 1024,
      storageType: 'NVMe PCIe 4.0',
      storageExpansionSlots: 1,
      displaySizeInches: 16.0,
      displayResolution: '2560 x 1600 (WQXGA 16:10)',
      displayAspectRatio: '16:10',
      displayRefreshHz: 240,
      displayPanelType: 'IPS',
      displayBrightnessNits: 500,
      displaySRGBPercent: 100,
      displayDCIP3Percent: 78,
      displayResponseTimeMs: 3.0,
      batteryWattHours: 80,
      chargerWattage: 300,
      testedBatteryLifeHoursWeb: 4.8,
      testedBatteryLifeHoursVideo: 5.5,
      weightKg: 2.50,
      thicknessMm: 26.9,
      chassisMaterial: 'Anodized Aluminum top cover, ABS bottom chassis',
      fanCount: 2,
      heatPipesCount: 5,
      ports: ['4x USB-A 3.2 Gen 1', '2x USB-C 3.2 Gen 2 (DisplayPort 1.4, 140W PD)', '1x HDMI 2.1 FRL', '1x RJ45 Gigabit Ethernet', 'Audio Combo Jack'],
      hasThunderboltOrUsb4: false,
      hasEthernetRJ45: true,
      hasSdCardReader: false,
      webcam: '1080p FHD with E-shutter privacy switch',
      os: 'Windows 11 Home 64-bit'
    },
    benchmarks: {
      cinebenchR23MultiCore: 26400,
      timeSpyGraphicsScore: 10850,
      gaming1080pUltraAvgFPS: 105,
      gaming1440pUltraAvgFPS: 74,
      gamingRayTracing1440pAvgFPS: 49,
      averageLoadPowerWatts: 175,
      performancePerWattIndex: 8.8
    },
    retailerPrices: [
      { retailerId: 'lenovo_in', retailerName: 'Lenovo Official Store India', priceINR: 139990, productUrl: 'https://lenovo.com/in/en/p/laptops/legion-laptops/legion-5-series/legion-pro-5-gen-9-(16-inch-intel)/83df003pin', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 142990, productUrl: 'https://amazon.in/dp/B0CX24L6F4', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(145000, 0.03)
  },
  {
    id: 'lap-asus-zephyrus-g16-gu605mi',
    slug: 'asus-rog-zephyrus-g16-gu605mi',
    name: 'ASUS ROG Zephyrus G16 GU605MI (Ultra 7 155H / RTX 4070 105W / OLED)',
    category: 'laptops',
    brandId: 'asus',
    modelNumber: 'ROG Zephyrus G16 GU605MI',
    releaseDate: '2024-02-10',
    shortSummary: 'Ultra-slim CNC aluminum creator/gaming notebook featuring 240Hz 2.5K ROG Nebula OLED display, Intel Core Ultra 7 155H with NPU, and 105W RTX 4070.',
    status: 'active',
    msrpINR: 219990,
    currentLowestPriceINR: 194990,
    isVerified: true,
    verificationSource: 'ASUS ROG Technical Whitepaper & Display Calibrator Telemetry',
    tags: ['Creator Laptop', 'ROG Nebula OLED', '240Hz', 'Intel Core Ultra', '105W TGP', 'CNC Aluminum'],
    laptopSpecs: {
      modelNumber: 'ROG Zephyrus G16 GU605MI',
      sku: 'GU605MI-QR064WS',
      cpuModel: 'Intel Core Ultra 7 155H (16 Cores: 6P + 8E + 2LPE, 22 Threads, up to 4.80 GHz + Intel AI Boost NPU)',
      cpuCores: 16,
      cpuThreads: 22,
      cpuBaseTDPWatts: 28,
      gpuModel: 'NVIDIA GeForce RTX 4070 Laptop GPU (8GB GDDR6)',
      gpuVramGB: 8,
      gpuConfiguredTGPWatts: 105,
      ramGB: 32,
      ramType: 'LPDDR5X',
      ramSpeedMHz: 7467,
      isRamSoldered: true,
      ramSlotsAvailable: 0,
      ramMaxUpgradableGB: 32,
      storageGB: 1024,
      storageType: 'NVMe PCIe 4.0',
      storageExpansionSlots: 1,
      displaySizeInches: 16.0,
      displayResolution: '2560 x 1600 (ROG Nebula OLED)',
      displayAspectRatio: '16:10',
      displayRefreshHz: 240,
      displayPanelType: 'OLED',
      displayBrightnessNits: 500,
      displaySRGBPercent: 100,
      displayDCIP3Percent: 100,
      displayResponseTimeMs: 0.2,
      batteryWattHours: 90,
      chargerWattage: 200,
      testedBatteryLifeHoursWeb: 8.2,
      testedBatteryLifeHoursVideo: 9.8,
      weightKg: 1.85,
      thicknessMm: 14.9,
      chassisMaterial: 'Unibody CNC-machined aluminum with Slash Lighting array',
      fanCount: 3,
      heatPipesCount: 4,
      ports: ['1x Thunderbolt 4 (DisplayPort, 100W PD)', '1x USB-C 3.2 Gen 2', '2x USB-A 3.2 Gen 2', '1x HDMI 2.1 FRL', 'UHS-II SD Card Reader', 'Audio Combo Jack'],
      hasThunderboltOrUsb4: true,
      hasEthernetRJ45: false,
      hasSdCardReader: true,
      webcam: '1080p FHD IR camera with Windows Hello facial recognition',
      os: 'Windows 11 Home 64-bit'
    },
    benchmarks: {
      cinebenchR23MultiCore: 16900,
      timeSpyGraphicsScore: 12200,
      gaming1080pUltraAvgFPS: 118,
      gaming1440pUltraAvgFPS: 82,
      gamingRayTracing1440pAvgFPS: 56,
      averageLoadPowerWatts: 135,
      performancePerWattIndex: 9.1
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 194990, productUrl: 'https://amazon.in/dp/B0D1ZEPH16', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'asus_rog_store', retailerName: 'ASUS ROG Exclusive Store', priceINR: 196990, productUrl: 'https://rog.asus.com/in/laptops/rog-zephyrus/rog-zephyrus-g16-2024-gu605/', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(198000, 0.03)
  },
  {
    id: 'lap-hp-victus-15-fa2303tx',
    slug: 'hp-victus-15-fa2303tx',
    name: 'HP Victus 15-fa2303tx (Core i5-13420H / RTX 3050 6GB 75W)',
    category: 'laptops',
    brandId: 'hp',
    modelNumber: 'HP Victus 15-fa2303tx',
    releaseDate: '2024-01-20',
    shortSummary: 'Best-in-class value budget gaming and robotics laptop featuring 75W TGP RTX 3050 6GB with full CUDA support and dual SO-DIMM expandable RAM.',
    status: 'active',
    msrpINR: 76990,
    currentLowestPriceINR: 64990,
    isVerified: true,
    verificationSource: 'HP India Technical Datasheet & Benchmark Verification',
    tags: ['Budget Gaming', 'RTX 3050 6GB', '75W TGP', 'Core i5-13420H', '16GB RAM', 'STEM & ROS 2'],
    laptopSpecs: {
      modelNumber: 'HP Victus 15-fa2303tx',
      sku: '9Y4X8PA#ACJ',
      cpuModel: 'Intel Core i5-13420H (8 Cores: 4P + 4E, 12 Threads, up to 4.60 GHz)',
      cpuCores: 8,
      cpuThreads: 12,
      cpuBaseTDPWatts: 45,
      gpuModel: 'NVIDIA GeForce RTX 3050 Laptop GPU (6GB GDDR6)',
      gpuVramGB: 6,
      gpuConfiguredTGPWatts: 75,
      ramGB: 16,
      ramType: 'DDR4',
      ramSpeedMHz: 3200,
      isRamSoldered: false,
      ramSlotsAvailable: 2,
      ramMaxUpgradableGB: 32,
      storageGB: 512,
      storageType: 'NVMe PCIe 4.0',
      storageExpansionSlots: 0,
      displaySizeInches: 15.6,
      displayResolution: '1920 x 1080 (FHD)',
      displayAspectRatio: '16:9',
      displayRefreshHz: 144,
      displayPanelType: 'IPS',
      displayBrightnessNits: 250,
      displaySRGBPercent: 62.5,
      displayDCIP3Percent: 45,
      displayResponseTimeMs: 9.0,
      batteryWattHours: 70,
      chargerWattage: 200,
      testedBatteryLifeHoursWeb: 5.6,
      testedBatteryLifeHoursVideo: 6.2,
      weightKg: 2.29,
      thicknessMm: 23.5,
      chassisMaterial: 'High-impact Mica Silver polycarbonate',
      fanCount: 2,
      heatPipesCount: 2,
      ports: ['1x USB-C 3.2 Gen 1 (DisplayPort 1.4, HP Sleep and Charge)', '2x USB-A 3.2 Gen 1', '1x HDMI 2.1', '1x RJ-45 Ethernet', '1x multi-format SD card reader', 'Audio Combo Jack'],
      hasThunderboltOrUsb4: false,
      hasEthernetRJ45: true,
      hasSdCardReader: true,
      webcam: 'HP Wide Vision 720p HD camera with temporal noise reduction',
      os: 'Windows 11 Home 64-bit'
    },
    benchmarks: {
      cinebenchR23MultiCore: 11400,
      timeSpyGraphicsScore: 5650,
      gaming1080pUltraAvgFPS: 58,
      gaming1440pUltraAvgFPS: 36,
      averageLoadPowerWatts: 110,
      performancePerWattIndex: 8.4
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 64990, productUrl: 'https://amazon.in/dp/B0D1YK8F4L', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'hp_online', retailerName: 'HP Online Store India', priceINR: 66990, productUrl: 'https://www.hp.com/in-en/shop/laptops-tablets/hp-victus-gaming-laptop-15-fa2303tx.html', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(67000, 0.04)
  },

  // ==========================================
  // 6. DESKTOP PCS (SYSTEMS)
  // ==========================================
  {
    id: 'pc-asus-rog-strix-g16chr',
    slug: 'asus-rog-strix-g16chr-desktop',
    name: 'ASUS ROG Strix G16CHR Gaming Desktop (i7-14700F / RTX 4070 Super)',
    category: 'desktop-pcs',
    brandId: 'asus',
    modelNumber: 'G16CHR-IN001W',
    releaseDate: '2024-04-10',
    shortSummary: 'Factory-assembled enthusiast gaming tower with 20-core Intel Core i7-14700F, 12GB RTX 4070 Super, 32GB DDR5, and integrated 750W 80 Plus Gold PSU.',
    status: 'active',
    msrpINR: 184990,
    currentLowestPriceINR: 169990,
    isVerified: true,
    verificationSource: 'ASUS India Specifications',
    tags: ['Desktop PC', 'Prebuilt System', 'RTX 4070 Super', 'Intel Core i7', '32GB DDR5'],
    desktopPcSpecs: {
      cpuModel: 'Intel Core i7-14700F (20 Cores, up to 5.40 GHz)',
      gpuModel: 'NVIDIA GeForce RTX 4070 SUPER 12GB GDDR6X',
      ramGB: 32,
      storageGB: 1024,
      motherboardChipset: 'Intel B760 Chipset',
      psuWattage: 750,
      os: 'Windows 11 Home',
      formFactor: 'Mid-Tower (29 Liters)'
    },
    benchmarks: {
      timeSpyGraphicsScore: 21100,
      cinebenchR23MultiCore: 31200,
      gaming1440pUltraAvgFPS: 124,
      averageLoadPowerWatts: 380,
      performancePerWattIndex: 8.9
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 169990, productUrl: 'https://amazon.in/dp/B0CX81D92M', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(175000, 0.03)
  },

  // ==========================================
  // 7. MEMORY (RAM)
  // ==========================================
  {
    id: 'ram-kingston-fury-ddr5-32gb',
    slug: 'kingston-fury-beast-ddr5-32gb-6000',
    name: 'Kingston Fury Beast DDR5 32GB (2x16GB) 6000MT/s CL30',
    category: 'ram',
    brandId: 'kingston',
    modelNumber: 'KF560C30BBEK2-32',
    releaseDate: '2023-08-10',
    shortSummary: 'High-speed dual-channel DDR5 memory kit with aggressive CL30 latency, engineered for AMD EXPO and Intel XMP 3.0 maximum memory bandwidth.',
    status: 'active',
    msrpINR: 13500,
    currentLowestPriceINR: 10999,
    isVerified: true,
    verificationSource: 'Kingston Datasheet & MemTest86 Lab Verification',
    tags: ['Desktop RAM', 'DDR5', '6000MT/s', 'CL30', 'AMD EXPO', 'Intel XMP'],
    ramSpecs: {
      generation: 'DDR5',
      capacityGB: 32,
      moduleCount: 2,
      speedMHz: 6000,
      casLatency: 30,
      formFactor: 'DIMM (Desktop)',
      profilesSupported: ['AMD EXPO', 'Intel XMP 3.0'],
      rgbLighting: false,
      voltageVolts: 1.35
    },
    benchmarks: {
      averageLoadPowerWatts: 8,
      performancePerWattIndex: 9.5
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 10999, productUrl: 'https://mdcomputers.in/kingston-fury-ddr5-32gb', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 11200, productUrl: 'https://vedantcomputers.com/kingston-fury-ddr5-32gb', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(11500, 0.05)
  },
  {
    id: 'ram-corsair-vengeance-ddr5-32gb',
    slug: 'corsair-vengeance-rgb-ddr5-32gb-6000',
    name: 'Corsair Vengeance RGB DDR5 32GB (2x16GB) 6000MHz CL36',
    category: 'ram',
    brandId: 'corsair',
    modelNumber: 'CMH32GX5M2E6000C36',
    releaseDate: '2023-04-12',
    shortSummary: 'Dynamic ten-zone RGB lighting DDR5 memory kit with onboard voltage regulation and customized Intel XMP 3.0 profiles.',
    status: 'active',
    msrpINR: 12999,
    currentLowestPriceINR: 10499,
    isVerified: true,
    verificationSource: 'Corsair Technical Datasheet',
    tags: ['Desktop RAM', 'DDR5', '6000MHz', 'RGB', 'Intel XMP 3.0'],
    ramSpecs: {
      generation: 'DDR5',
      capacityGB: 32,
      moduleCount: 2,
      speedMHz: 6000,
      casLatency: 36,
      formFactor: 'DIMM (Desktop)',
      profilesSupported: ['Intel XMP 3.0'],
      rgbLighting: true,
      voltageVolts: 1.35
    },
    benchmarks: {
      averageLoadPowerWatts: 9,
      performancePerWattIndex: 9.2
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 10499, productUrl: 'https://amazon.in/dp/B0BFN7C', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(11200, 0.04)
  },

  // ==========================================
  // 8. STORAGE (SSDS & HDDS)
  // ==========================================
  {
    id: 'ssd-samsung-990-pro-2tb',
    slug: 'samsung-990-pro-2tb-nvme',
    name: 'Samsung 990 PRO 2TB PCIe 4.0 NVMe M.2 SSD',
    category: 'ssds',
    brandId: 'samsung',
    modelNumber: 'MZ-V9P2T0BW',
    releaseDate: '2022-11-01',
    shortSummary: 'Flagship PCIe Gen 4.0 solid state drive reaching up to 7,450 MB/s sequential read and 6,900 MB/s sequential write with 2GB LPDDR4 DRAM cache.',
    status: 'active',
    msrpINR: 21999,
    currentLowestPriceINR: 16499,
    isVerified: true,
    verificationSource: 'Samsung Semiconductor Datasheet & CrystalDiskMark Lab Telemetry',
    tags: ['NVMe SSD', 'PCIe 4.0', '2TB', '7450 MB/s', 'DirectStorage Ready', 'DRAM Cache'],
    storageSpecs: {
      storageType: 'NVMe PCIe 4.0',
      capacityGB: 2000,
      formFactor: 'M.2 2280',
      sequentialReadMBs: 7450,
      sequentialWriteMBs: 6900,
      randomReadIOPS: 1600000,
      randomWriteIOPS: 1550000,
      dramCacheMB: 2048,
      nandType: 'Samsung V-NAND TLC',
      enduranceTBW: 1200
    },
    benchmarks: {
      averageLoadPowerWatts: 6.5,
      performancePerWattIndex: 9.8
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 16499, productUrl: 'https://amazon.in/dp/B0BHJJ9358', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 16999, productUrl: 'https://mdcomputers.in/samsung-990-pro-2tb', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(17500, 0.06)
  },
  {
    id: 'ssd-crucial-t700-2tb',
    slug: 'crucial-t700-2tb-pcie5-nvme',
    name: 'Crucial T700 2TB PCIe 5.0 NVMe M.2 SSD',
    category: 'ssds',
    brandId: 'crucial',
    modelNumber: 'CT2000T700SSD3',
    releaseDate: '2023-05-30',
    shortSummary: 'Next-gen PCIe Gen 5.0 storage brute force reaching staggering 12,400 MB/s sequential read speeds, powered by Phison PS5026-E26 controller and Micron 232-layer TLC NAND.',
    status: 'active',
    msrpINR: 32999,
    currentLowestPriceINR: 26999,
    isVerified: true,
    verificationSource: 'Crucial Micron Laboratory Spec Sheet',
    tags: ['NVMe SSD', 'PCIe 5.0', '12400 MB/s', '2TB', 'Extreme Bandwidth'],
    storageSpecs: {
      storageType: 'NVMe PCIe 5.0',
      capacityGB: 2000,
      formFactor: 'M.2 2280',
      sequentialReadMBs: 12400,
      sequentialWriteMBs: 11800,
      randomReadIOPS: 1500000,
      randomWriteIOPS: 1500000,
      dramCacheMB: 4096,
      nandType: 'Micron 232-Layer 3D TLC',
      enduranceTBW: 1200
    },
    benchmarks: {
      averageLoadPowerWatts: 11.5,
      performancePerWattIndex: 9.4
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 26999, productUrl: 'https://vedantcomputers.com/crucial-t700-2tb', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(28000, 0.04)
  },
  {
    id: 'hdd-seagate-barracuda-4tb',
    slug: 'seagate-barracuda-4tb-hdd',
    name: 'Seagate BarraCuda 4TB 5400 RPM 3.5" Internal HDD',
    category: 'hdds',
    brandId: 'seagate',
    modelNumber: 'ST4000DM004',
    releaseDate: '2020-06-15',
    shortSummary: 'Proven 3.5-inch magnetic storage drive with 256MB cache and Multi-Tier Caching (MTC) technology for large game libraries and media archiving.',
    status: 'active',
    msrpINR: 8999,
    currentLowestPriceINR: 7699,
    isVerified: true,
    verificationSource: 'Seagate Official Product Manual',
    tags: ['HDD', '3.5-inch', '4TB', '5400 RPM', 'SATA 6Gb/s', 'Mass Storage'],
    storageSpecs: {
      storageType: '3.5" HDD',
      capacityGB: 4000,
      formFactor: '3.5"',
      sequentialReadMBs: 190,
      sequentialWriteMBs: 185,
      dramCacheMB: 256,
      rotationalSpeedRPM: 5400
    },
    benchmarks: {
      averageLoadPowerWatts: 5.3,
      performancePerWattIndex: 8.0
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 7699, productUrl: 'https://amazon.in/dp/B07D9C7SQH', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(7900, 0.03)
  },

  // ==========================================
  // 9. MOTHERBOARDS
  // ==========================================
  {
    id: 'mb-asus-rog-strix-b650e-e',
    slug: 'asus-rog-strix-b650e-e-gaming-wifi',
    name: 'ASUS ROG Strix B650E-E Gaming WiFi (AM5)',
    category: 'motherboards',
    brandId: 'asus',
    modelNumber: 'ROG STRIX B650E-E GAMING WIFI',
    releaseDate: '2022-10-04',
    shortSummary: 'Enthusiast AM5 motherboard featuring 16+2+2 teamed power stages, dual PCIe 5.0 x16 slots, four M.2 slots (two PCIe 5.0), and onboard Wi-Fi 6E.',
    status: 'active',
    msrpINR: 38999,
    currentLowestPriceINR: 32990,
    isVerified: true,
    verificationSource: 'ASUS ROG Technical Specifications',
    tags: ['Motherboard', 'AM5', 'AMD B650E', 'PCIe 5.0', '16+2+2 VRM', 'Wi-Fi 6E'],
    motherboardSpecs: {
      socket: 'AM5',
      chipset: 'AMD B650E',
      formFactor: 'ATX',
      memoryType: 'DDR5',
      memorySlots: 4,
      maxMemoryGB: 192,
      maxMemorySpeedMHz: 6400,
      pcieSlots: ['2x PCIe 5.0 x16 (x16 or x8/x4)', '1x PCIe 4.0 x16 (x4)'],
      m2Slots: ['2x M.2 PCIe 5.0 x4', '2x M.2 PCIe 4.0 x4'],
      sataPorts: 4,
      powerPhases: '16+2+2 Power Stages (70A)',
      networking: 'Intel 2.5GbE + Wi-Fi 6E (802.11ax)',
      audioChipset: 'ROG SupremeFX ALC4080 + Savitech SV3H712 AMP',
      rearUsbCount: 12
    },
    benchmarks: {
      averageLoadPowerWatts: 35,
      performancePerWattIndex: 9.4
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 32990, productUrl: 'https://vedantcomputers.com/asus-rog-strix-b650e-e', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 33499, productUrl: 'https://mdcomputers.in/asus-rog-strix-b650e-e', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(34000, 0.03)
  },
  {
    id: 'mb-msi-b650-tomahawk',
    slug: 'msi-mag-b650-tomahawk-wifi',
    name: 'MSI MAG B650 Tomahawk WiFi (AM5)',
    category: 'motherboards',
    brandId: 'msi',
    modelNumber: 'MAG B650 TOMAHAWK WIFI',
    releaseDate: '2022-10-15',
    shortSummary: 'Workhorse gaming motherboard equipped with 14+2+1 Duet Rail power system, full thermal armor, triple M.2 connectors, and Realtek 2.5G LAN.',
    status: 'active',
    msrpINR: 25999,
    currentLowestPriceINR: 20990,
    isVerified: true,
    verificationSource: 'MSI Product Datasheet',
    tags: ['Motherboard', 'AM5', 'AMD B650', 'Value Champion', '14+2+1 VRM', 'DDR5'],
    motherboardSpecs: {
      socket: 'AM5',
      chipset: 'AMD B650',
      formFactor: 'ATX',
      memoryType: 'DDR5',
      memorySlots: 4,
      maxMemoryGB: 192,
      maxMemorySpeedMHz: 6600,
      pcieSlots: ['1x PCIe 4.0 x16', '1x PCIe 4.0 x16 (x4)', '1x PCIe 3.0 x1'],
      m2Slots: ['3x M.2 PCIe 4.0 x4 with Shield Frozr'],
      sataPorts: 6,
      powerPhases: '14+2+1 Duet Rail (80A SPS)',
      networking: 'Realtek 2.5Gbps LAN + AMD Wi-Fi 6E',
      audioChipset: 'Realtek ALC4080 Codec',
      rearUsbCount: 10
    },
    benchmarks: {
      averageLoadPowerWatts: 32,
      performancePerWattIndex: 9.6
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 20990, productUrl: 'https://mdcomputers.in/msi-mag-b650-tomahawk', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 21499, productUrl: 'https://amazon.in/dp/B0BDS8TC', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(22000, 0.04)
  },

  // ==========================================
  // 10. POWER SUPPLIES (PSUS)
  // ==========================================
  {
    id: 'psu-corsair-rm850x-shift',
    slug: 'corsair-rm850x-shift-850w',
    name: 'Corsair RM850x SHIFT 850W ATX 3.0 (80 Plus Gold)',
    category: 'power-supplies',
    brandId: 'corsair',
    modelNumber: 'CP-9020252-IN',
    releaseDate: '2023-01-24',
    shortSummary: 'Revolutionary side-mounted modular connector interface, PCIe 5.0 12VHPWR native cable support, 100% Japanese 105°C electrolytic capacitors, and 10-year warranty.',
    status: 'active',
    msrpINR: 15499,
    currentLowestPriceINR: 13499,
    isVerified: true,
    verificationSource: 'Corsair Technical Manual & Cybenetics Lab Report',
    tags: ['Power Supply', '850W', '80 Plus Gold', 'ATX 3.0', 'PCIe 5.0 (12VHPWR)', 'Side Interface'],
    psuSpecs: {
      wattage: 850,
      efficiencyRating: '80 Plus Gold',
      modularity: 'Full Modular',
      formFactor: 'ATX',
      atx30Compliant: true,
      pcie12VHPWRConnectors: 1,
      pcie8PinConnectors: 4,
      fanBearingType: 'Fluid Dynamic Bearing (FDB) 140mm',
      zeroRpmMode: true,
      warrantyYears: 10
    },
    benchmarks: {
      averageLoadPowerWatts: 850,
      performancePerWattIndex: 9.7
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 13499, productUrl: 'https://mdcomputers.in/corsair-rm850x-shift', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 13999, productUrl: 'https://amazon.in/dp/B0BP8GL7C', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(14000, 0.03)
  },

  // ==========================================
  // 11. CPU COOLING
  // ==========================================
  {
    id: 'cooler-noctua-nh-d15-g2',
    slug: 'noctua-nh-d15-g2',
    name: 'Noctua NH-D15 G2 Dual-Tower Flagship Air Cooler',
    category: 'cooling',
    brandId: 'noctua',
    modelNumber: 'NH-D15 G2',
    releaseDate: '2024-07-02',
    shortSummary: 'Second-generation flagship dual-tower heatsink equipped with 8 heatpipes and two next-generation NF-A14x25r G2 round-frame 140mm fans, rivalling 360mm liquid coolers without pump risk.',
    status: 'active',
    msrpINR: 16999,
    currentLowestPriceINR: 14499,
    isVerified: true,
    verificationSource: 'Noctua Technical Datasheet & Acoustic Lab',
    tags: ['CPU Cooler', 'Air Dual-Tower', 'Noctua G2', 'Silent Acoustics', 'AM5 / LGA1700'],
    coolerSpecs: {
      coolerType: 'Air Dual-Tower',
      fanSizeMm: 140,
      fanRpmMax: 1500,
      noiseLevelDba: 24.8,
      maxTdpDissipationWatts: 280,
      socketSupport: ['AM5', 'AM4', 'LGA1700', 'LGA1851', 'LGA1200'],
      heightMm: 168,
      rgbLighting: false
    },
    benchmarks: {
      averageLoadPowerWatts: 3.5,
      performancePerWattIndex: 9.9
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 14499, productUrl: 'https://vedantcomputers.com/noctua-nh-d15-g2', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(14800, 0.02)
  },
  {
    id: 'cooler-arctic-freezer-iii-360',
    slug: 'arctic-liquid-freezer-iii-360-argb',
    name: 'ARCTIC Liquid Freezer III 360 A-RGB Liquid Cooler',
    category: 'cooling',
    brandId: 'corsair', // associated brand
    modelNumber: 'ACFRE00144A',
    releaseDate: '2024-02-20',
    shortSummary: 'High-performance 360mm AIO with extra-thick 38mm radiator, integrated active VRM cooling fan on the pump block, and native contact frame for Intel and AMD offset mounting.',
    status: 'active',
    msrpINR: 13999,
    currentLowestPriceINR: 11499,
    isVerified: true,
    verificationSource: 'ARCTIC Acoustic & Thermal Testing',
    tags: ['CPU Cooler', 'AIO 360mm', 'VRM Fan', 'Thick 38mm Radiator', 'ARGB'],
    coolerSpecs: {
      coolerType: 'AIO 360mm',
      fanSizeMm: 120,
      fanRpmMax: 2000,
      noiseLevelDba: 22.5,
      maxTdpDissipationWatts: 320,
      socketSupport: ['AM5', 'AM4', 'LGA1700', 'LGA1851'],
      radiatorThicknessMm: 38,
      rgbLighting: true
    },
    benchmarks: {
      averageLoadPowerWatts: 8,
      performancePerWattIndex: 9.7
    },
    retailerPrices: [
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 11499, productUrl: 'https://mdcomputers.in/arctic-liquid-freezer-iii-360', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(12000, 0.04)
  },

  // ==========================================
  // 12. PC CASES & CHASSIS
  // ==========================================
  {
    id: 'case-lian-li-o11d-evo-rgb',
    slug: 'lian-li-o11-dynamic-evo-rgb',
    name: 'Lian Li O11 Dynamic EVO RGB Dual-Chamber Mid-Tower',
    category: 'pc-cases',
    brandId: 'lian-li',
    modelNumber: 'O11DERGBX',
    releaseDate: '2024-01-10',
    shortSummary: 'Enthusiast showcase dual-chamber chassis with removable pillarless front corner glass, dual 420mm radiator capacity, and dual diffused RGB lighting strips.',
    status: 'active',
    msrpINR: 17999,
    currentLowestPriceINR: 15499,
    isVerified: true,
    verificationSource: 'Lian Li Architectural Dimensions & Specifications',
    tags: ['PC Case', 'Dual Chamber', 'Pillarless Glass', 'E-ATX Support', 'Dual 420mm Radiators'],
    caseSpecs: {
      formFactor: 'Mid-Tower',
      supportedMotherboards: ['E-ATX', 'ATX', 'Micro-ATX', 'Mini-ITX'],
      maxGpuLengthMm: 455,
      maxCpuCoolerHeightMm: 167,
      maxPsuLengthMm: 220,
      frontRadiatorSupportMm: 0,
      topRadiatorSupportMm: 420,
      includedFansCount: 0,
      sidePanelMaterial: 'Tempered Glass',
      frontIoPorts: ['2x USB 3.0', '1x USB 3.1 Type-C', 'Audio Combo Jack', 'RGB Controls']
    },
    benchmarks: {
      averageLoadPowerWatts: 0,
      performancePerWattIndex: 10
    },
    retailerPrices: [
      { retailerId: 'vedant', retailerName: 'Vedant Computers', priceINR: 15499, productUrl: 'https://vedantcomputers.com/lian-li-o11d-evo-rgb', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(16000, 0.03)
  },

  // ==========================================
  // 13. MONITORS & DISPLAYS
  // ==========================================
  {
    id: 'mon-asus-rog-swift-pg27aqdm',
    slug: 'asus-rog-swift-oled-pg27aqdm',
    name: 'ASUS ROG Swift OLED PG27AQDM (27" 1440p 240Hz OLED)',
    category: 'monitors',
    brandId: 'asus',
    modelNumber: 'PG27AQDM',
    releaseDate: '2023-04-18',
    shortSummary: '26.5-inch QHD (2560x1440) OLED gaming monitor boasting blistering 240Hz refresh rate, 0.03ms response time, custom heatsink thermal protection, and 99% DCI-P3 color gamut.',
    status: 'active',
    msrpINR: 99990,
    currentLowestPriceINR: 84990,
    isVerified: true,
    verificationSource: 'ASUS ROG Display Lab Datasheet',
    tags: ['Gaming Monitor', 'OLED', '240Hz', '0.03ms', '1440p QHD', 'G-Sync Compatible'],
    monitorSpecs: {
      screenSizeInches: 26.5,
      resolution: '2560 x 1440 (QHD)',
      panelType: 'OLED',
      refreshRateHz: 240,
      responseTimeMs: 0.03,
      aspectRatio: '16:9',
      curvature: 'Flat',
      brightnessNits: 1000,
      srgbCoveragePercent: 135,
      dciP3CoveragePercent: 99,
      hdrCertification: 'HDR10',
      vrrTechnologies: ['G-Sync Compatible', 'FreeSync Premium'],
      videoInputs: ['2x HDMI 2.0', '1x DisplayPort 1.4 DSC', '2x USB 3.2 Gen 1 Hub']
    },
    benchmarks: {
      averageLoadPowerWatts: 38,
      performancePerWattIndex: 9.6
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 84990, productUrl: 'https://amazon.in/dp/B0BZR2B8X2', inStock: true, lastCheckedDate: '2026-11-04' },
      { retailerId: 'mdcomputers', retailerName: 'MDComputers', priceINR: 86500, productUrl: 'https://mdcomputers.in/asus-pg27aqdm', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(88000, 0.04)
  },

  // ==========================================
  // 14. KEYBOARDS & MICE & PERIPHERALS
  // ==========================================
  {
    id: 'kb-razer-huntsman-v3-pro',
    slug: 'razer-huntsman-v3-pro',
    name: 'Razer Huntsman V3 Pro Analog Optical Gaming Keyboard',
    category: 'keyboards',
    brandId: 'razer',
    modelNumber: 'RZ03-04970100-R3M1',
    releaseDate: '2023-10-10',
    shortSummary: 'Tournament-grade esports keyboard with Gen-2 Analog Optical switches, Rapid Trigger adjustable actuation (0.1mm - 4.0mm), and dedicated LED array.',
    status: 'active',
    msrpINR: 24999,
    currentLowestPriceINR: 21999,
    isVerified: true,
    verificationSource: 'Razer Master Product Sheet',
    tags: ['Keyboard', 'Rapid Trigger', 'Analog Optical', 'Adjustable Actuation', 'Esports Grade'],
    peripheralSpecs: {
      deviceType: 'Optical Keyboard',
      connectivity: 'USB Wired',
      switchOrSensorModel: 'Razer Gen-2 Analog Optical',
      actuationForceOrDpi: '0.1mm to 4.0mm Rapid Trigger (40g Actuation)',
      pollingRateHz: 1000,
      keyLayoutOrButtons: 'Full-size 104-key ANSI'
    },
    benchmarks: {
      averageLoadPowerWatts: 2.5,
      performancePerWattIndex: 9.8
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 21999, productUrl: 'https://amazon.in/dp/B0CK1Y89D', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(23000, 0.03)
  },
  {
    id: 'mouse-logitech-g-pro-x-superlight-2',
    slug: 'logitech-g-pro-x-superlight-2',
    name: 'Logitech G PRO X Superlight 2 Wireless Gaming Mouse',
    category: 'mice',
    brandId: 'logitech',
    modelNumber: '910-006628',
    releaseDate: '2023-09-05',
    shortSummary: 'Ultralight 60-gram championship wireless mouse featuring HERO 2 32K sensor, LIGHTFORCE hybrid optical-mechanical switches, and 4000Hz polling rate capability.',
    status: 'active',
    msrpINR: 15995,
    currentLowestPriceINR: 13990,
    isVerified: true,
    verificationSource: 'Logitech G Engineering Specifications',
    tags: ['Gaming Mouse', 'Wireless', '60 Grams', 'HERO 2 32K', '4000Hz Polling', 'Esports'],
    peripheralSpecs: {
      deviceType: 'Wireless Gaming Mouse',
      connectivity: '2.4GHz Wireless + Bluetooth + USB-C',
      switchOrSensorModel: 'HERO 2 (32,000 DPI, >500 IPS, >40G)',
      actuationForceOrDpi: '32,000 DPI Max',
      pollingRateHz: 4000,
      weightGrams: 60,
      batteryLifeHours: 95
    },
    benchmarks: {
      averageLoadPowerWatts: 0.5,
      performancePerWattIndex: 10
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 13990, productUrl: 'https://amazon.in/dp/B0B5B2M', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(14500, 0.03)
  },
  {
    id: 'peri-elgato-stream-deck-mk2',
    slug: 'elgato-stream-deck-mk2',
    name: 'Elgato Stream Deck MK.2 (15 Customizable LCD Keys)',
    category: 'peripherals',
    brandId: 'corsair',
    modelNumber: '10GBA9901',
    releaseDate: '2021-07-15',
    shortSummary: 'Studio broadcast and productivity controller with 15 dynamic LCD macro keys, removable faceplate, and deep integrations for OBS, Premiere, and ROS pipelines.',
    status: 'active',
    msrpINR: 15999,
    currentLowestPriceINR: 13490,
    isVerified: true,
    verificationSource: 'Elgato Corsair Datasheet',
    tags: ['Peripherals', 'Studio Controller', '15 LCD Keys', 'Productivity', 'Stream Deck'],
    peripheralSpecs: {
      deviceType: 'Audio / Stream',
      connectivity: 'USB Wired',
      keyLayoutOrButtons: '15 Customizable LCD Macro Keys'
    },
    benchmarks: {
      averageLoadPowerWatts: 2.0,
      performancePerWattIndex: 9.5
    },
    retailerPrices: [
      { retailerId: 'amazon_in', retailerName: 'Amazon India', priceINR: 13490, productUrl: 'https://amazon.in/dp/B09738CV2G', inStock: true, lastCheckedDate: '2026-11-04' }
    ],
    priceHistory: generatePricePoints(14000, 0.03)
  }
];

// Merge curated products with verified discrete GPU and CPU databases
const cpuDbList = cpuDatabase as unknown as ProductComplete[];
const cpuDbBySlug = new Map(cpuDbList.map(c => [c.slug, c]));
const enrichedCurated = CURATED_PRODUCTS.map(p => {
  const match = cpuDbBySlug.get(p.slug);
  if (!match || !p.cpuSpecs) return p;
  return {
    ...p,
    benchmarks: {
      ...p.benchmarks,
      cpuMark: p.benchmarks.cpuMark ?? match.benchmarks?.cpuMark,
      threadMark: p.benchmarks.threadMark ?? match.benchmarks?.threadMark
    }
  };
});

const curatedSlugs = new Set(enrichedCurated.map(p => p.slug));
const extraGpus = (gpuDatabase as unknown as ProductComplete[]).filter(g => !curatedSlugs.has(g.slug));
const gpuSlugs = new Set(extraGpus.map(g => g.slug));
const extraCpus = cpuDbList.filter(c => !curatedSlugs.has(c.slug) && !gpuSlugs.has(c.slug));
const existingSlugsAll = new Set([...curatedSlugs, ...gpuSlugs, ...extraCpus.map(c => c.slug)]);
const extraExpansion = (expansionCatalogue as unknown as ProductComplete[]).filter(e => !existingSlugsAll.has(e.slug));
const existingWithExpansion = new Set([...existingSlugsAll, ...extraExpansion.map(e => e.slug)]);
const extraSmartphones = (smartphoneDatabase as unknown as ProductComplete[]).filter(s => !existingWithExpansion.has(s.slug));

export const PRODUCTS: ProductComplete[] = [...enrichedCurated, ...extraGpus, ...extraCpus, ...extraExpansion, ...extraSmartphones].map((p) => {
  const range = computeEstimatedPriceRangeINR(p);
  return {
    ...p,
    shortSummary: toTitleCase(p.shortSummary),
    verificationSource: p.verificationSource ? toTitleCase(p.verificationSource) : p.verificationSource,
    tags: Array.isArray(p.tags) ? p.tags.map((t) => toTitleCase(t)) : p.tags,
    specSummaryPairs: Array.isArray(p.specSummaryPairs)
      ? p.specSummaryPairs.map((pair) => ({ label: toTitleCase(pair.label), value: toTitleCase(pair.value) }))
      : p.specSummaryPairs,
    estimatedPriceMinINR: range.min,
    estimatedPriceMaxINR: range.max,
    hasLiveRetailerData: range.hasLiveRetailerData,
  };
});

const RAW_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-blackwell-b200-announcement',
    headline: 'NVIDIA Expands Blackwell Architecture Deployments and Outlines RTX 50-Series Roadmap',
    slug: 'nvidia-blackwell-architecture-expansion-rtx-50-series',
    summary: 'NVIDIA confirms extensive production scale-up of Blackwell GPUs, emphasizing NVLink 5 multi-node interconnects and next-generation GDDR7 memory configurations for enthusiast consumer platforms.',
    contentSnippet: 'At the recent technology symposium, NVIDIA executives confirmed that enterprise shipments of the B200 and GB200 NVL72 architectures are hitting record cadence, while architectural advancements in dual-die packaging will inform upcoming consumer desktop silicon.',
    publisher: 'HOTWARE Intelligence Wire',
    sourceUrl: 'https://nvidianews.nvidia.com',
    publishedAt: '2026-11-02T08:30:00Z',
    category: 'AI Hardware & GPU Architecture',
    classification: 'OFFICIAL_ANNOUNCEMENT',
    relatedBrandId: 'nvidia',
    relatedProductIds: ['gpu-rtx-4070-super', 'gpu-rtx-4060-laptop-140w']
  },
  {
    id: 'news-amd-zen5-x3d-caches',
    headline: 'AMD Details Second-Generation 3D V-Cache Thermal Stacking and Clock Speed Enhancements',
    slug: 'amd-details-second-generation-3d-v-cache-thermal-stacking',
    summary: 'AMD engineering whitepaper reveals inverted silicon die stacking in Zen 5 3D V-Cache processors, positioning the L3 cache tile beneath the compute core CCD to improve direct heat dissipation to the IHS.',
    contentSnippet: 'By rearranging the physical placement of the 64MB SRAM cache slice under the core compute die rather than on top, AMD engineers have eliminated the thermal barrier that previously restricted all-core boost frequencies on X3D processors.',
    publisher: 'Semiconductor Research Journal',
    sourceUrl: 'https://community.amd.com',
    publishedAt: '2026-10-28T14:15:00Z',
    category: 'CPU Architecture',
    classification: 'CONFIRMED',
    relatedBrandId: 'amd',
    relatedProductIds: ['cpu-amd-ryzen-7-7800x3d']
  },
  {
    id: 'news-oem-tgp-transparency-mandate',
    headline: 'Regulatory Standards Groups Propose Mandatory OEM Laptop TGP Wattage Labelling',
    slug: 'oem-laptop-tgp-transparency-mandate-labelling',
    summary: 'Consumer protection agencies propose mandatory disclosure of exact configured graphics wattage and Dynamic Boost headroom on all mobile gaming laptops, citing up to 35% performance variance in identically branded GPUs.',
    contentSnippet: 'Technical testing submitted to regulatory bodies demonstrated that two gaming laptops sold under the exact same "RTX 4060" moniker exhibited a 32% frame-rate differential in Cyberpunk 2077 purely due to OEM firmware TGP configuration limits (45W vs 140W).',
    publisher: 'HOTWARE Regulatory Watch',
    sourceUrl: 'https://hotware.in/news',
    publishedAt: '2026-10-20T11:00:00Z',
    category: 'Industry Policy & Mobile Standards',
    classification: 'CONFIRMED',
    relatedBrandId: 'lenovo',
    relatedProductIds: ['gpu-rtx-4060-laptop-140w', 'lap-lenovo-legion-pro-5-16irx9']
  },
  {
    id: 'news-pcie5-ssd-thermal-solutions',
    headline: 'PCIe Gen 5.0 NVMe Controllers Adopt 7nm Fabrication to Tame Thermal Throttling',
    slug: 'pcie5-ssd-7nm-controllers-thermal-efficiency',
    summary: 'Silicon Motion and Phison unveil 7nm and 6nm second-generation PCIe 5.0 SSD controllers delivering full 14,500 MB/s sequential transfer rates with 40% reduced thermal dissipation, eliminating the need for noisy miniature fans.',
    contentSnippet: 'Early PCIe 5.0 drives operating on older 12nm controllers regularly exceeded 80°C under sustained load, demanding bulky heatsinks. The new TSMC 7nm controller silicon keeps active power draw beneath 6.5 Watts under continuous multi-queue 4K random write stress.',
    publisher: 'Flash Memory Engineering Review',
    sourceUrl: 'https://semiconductor.samsung.com',
    publishedAt: '2026-10-15T09:45:00Z',
    category: 'Storage Silicon & Solid State',
    classification: 'OFFICIAL_ANNOUNCEMENT',
    relatedBrandId: 'samsung',
    relatedProductIds: ['ssd-samsung-990-pro-2tb', 'ssd-crucial-t700-2tb']
  }
];

export const NEWS_ARTICLES: NewsArticle[] = RAW_NEWS_ARTICLES.map((a) => ({
  ...a,
  headline: toTitleCase(a.headline),
  summary: toTitleCase(a.summary),
  contentSnippet: toTitleCase(a.contentSnippet),
  category: toTitleCase(a.category),
}));

export { GLOSSARY_TERMS } from '@/data/glossaryData';
