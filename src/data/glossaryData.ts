import { GlossaryTerm } from '@/types/hardware';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'TGP (Total Graphics Power)',
    slug: 'tgp-total-graphics-power',
    shortDef: 'The total electrical power allocated by OEM firmware to a graphics processor and its onboard VRAM in watts.',
    category: 'Power & Thermals',
    whyItMatters: 'Two laptops featuring an RTX 4060 can perform vastly differently if one is configured at 45W and the other at 140W. Higher TGP allows the GPU to sustain higher boost clocks without thermal or electrical throttling.',
    realWorldExample: 'A Lenovo Legion Pro 5 running a 140W RTX 4060 achieves ~105 FPS in 1080p Ultra games, whereas an ultraportable with a 45W RTX 4060 achieves only ~76 FPS—a 28% real-world delta.',
    relatedTerms: ['TDP', 'Dynamic Boost', 'Thermal Throttling']
  },
  {
    term: '3D V-Cache',
    slug: '3d-v-cache',
    shortDef: 'AMD vertical silicon stacking technology that bonds an additional 64MB of SRAM cache directly over or under the CPU compute die using Through-Silicon Vias (TSVs).',
    category: 'Processor',
    whyItMatters: 'Video games frequently stall waiting for CPU cache misses. Tripling the L3 cache to 96MB or 128MB allows game loops and physics engines to execute almost entirely inside cache memory, dramatically smoothing 1% low frame times.',
    realWorldExample: 'The AMD Ryzen 7 7800X3D outperforms CPUs consuming three times its power in high-refresh gaming due to its massive 96MB L3 cache slice.',
    relatedTerms: ['L3 Cache', 'IPC', 'AM5']
  },
  {
    term: 'IPC (Instructions Per Clock)',
    slug: 'ipc-instructions-per-clock',
    shortDef: 'The number of instructions a processor core can execute within a single clock cycle.',
    category: 'Processor',
    whyItMatters: 'Clock speed (GHz) alone does not measure CPU speed. A modern processor running at 4.5 GHz with high IPC will easily outperform an older processor running at 5.0 GHz with lower IPC.',
    realWorldExample: 'An Intel 14th Gen core at 5.0 GHz achieves substantially higher benchmark scores than a 10th Gen core at 5.0 GHz because each clock cycle executes more work.',
    relatedTerms: ['Clock Speed', 'Architecture', 'Single-Core Performance']
  },
  {
    term: 'Memory Bandwidth (GB/s)',
    slug: 'memory-bandwidth',
    shortDef: 'The maximum theoretical rate at which data can be transferred between the graphics processor or CPU and its dedicated RAM buffer.',
    category: 'Memory & Storage',
    whyItMatters: 'High-resolution gaming (4K) and machine learning matrix multiplications require massive amounts of textures and tensor weights streaming simultaneously. Wide memory buses (256-bit, 384-bit) prevent bandwidth saturation.',
    realWorldExample: 'The RTX 4090 delivers over 1,000 GB/s of bandwidth across a 384-bit bus, preventing stalls during 4K ray tracing and 70B parameter LLM inference.',
    relatedTerms: ['VRAM', 'Bus Width', 'GDDR6X']
  },
  {
    term: 'MUX Switch / Advanced Optimus',
    slug: 'mux-switch-advanced-optimus',
    shortDef: 'A physical micro-switch on a laptop motherboard that routes the display signal directly from the discrete GPU rather than passing through integrated processor graphics.',
    category: 'Graphics',
    whyItMatters: 'Passing discrete GPU output through the integrated GPU creates an internal PCIe bottleneck that reduces gaming performance by 5% to 15% and increases frame time jitter.',
    realWorldExample: 'Switching to dedicated GPU mode in laptops unlocks up to 20 additional frames per second in esports titles like CS2 and Valorant.',
    relatedTerms: ['TGP', 'Discrete GPU', 'Integrated Graphics']
  },
  {
    term: 'sRGB vs DCI-P3 Color Gamut',
    slug: 'srgb-dci-p3-color-gamut',
    shortDef: 'Standard color space profiles measuring the range of colors a laptop or desktop monitor panel can physically reproduce.',
    category: 'Display',
    whyItMatters: 'Cheaper gaming laptops often ship with 45% NTSC (~62.5% sRGB) panels that look washed out and color-inaccurate. Creators and enthusiasts should demand at least 100% sRGB or 99% DCI-P3.',
    realWorldExample: 'The ROG Zephyrus G16 features a 100% DCI-P3 calibrated OLED panel suitable for professional DaVinci Resolve color grading, whereas budget notebooks often look desaturated.',
    relatedTerms: ['OLED', 'Color Accuracy', 'Refresh Rate']
  },
  {
    term: 'PCIe 5.0 NVMe',
    slug: 'pcie-5-0-nvme',
    shortDef: 'The fifth generation Peripheral Component Interconnect Express interface for solid-state storage, doubling PCIe 4.0 lane bandwidth to 4 GB/s per lane.',
    category: 'Memory & Storage',
    whyItMatters: 'Enables sequential read speeds exceeding 12,000 MB/s to 14,000 MB/s, slashing game level load times with DirectStorage and accelerating multi-stream 8K RAW video scrubbing.',
    realWorldExample: 'The Crucial T700 reads data at 12,400 MB/s—almost double the speed of top-tier PCIe 4.0 drives like the Samsung 990 PRO.',
    relatedTerms: ['NVMe', 'DirectStorage', 'DRAM Cache']
  },
  {
    term: 'AMD EXPO & Intel XMP 3.0',
    slug: 'amd-expo-intel-xmp',
    shortDef: 'Pre-programmed memory profile standards that allow users to overclock DDR5 memory to rated speeds and tight sub-timings with one click in the BIOS.',
    category: 'Memory & Storage',
    whyItMatters: 'Without enabling EXPO or XMP, DDR5 RAM runs at JEDEC fallback speeds (typically 4800MHz or 5200MHz with loose CL40 timings), leaving 10% to 18% CPU gaming performance on the table.',
    realWorldExample: 'Enabling AMD EXPO on a Kingston Fury Beast DDR5 kit bumps memory clock from 4800 MT/s to 6000 MT/s CL30 with 1:1 memory controller ratio.',
    relatedTerms: ['DDR5', 'CAS Latency', 'Memory Bandwidth']
  }
];
