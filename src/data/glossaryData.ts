import { GlossaryTerm } from '@/types/hardware';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'TGP (Total Graphics Power)',
    slug: 'tgp-total-graphics-power',
    shortDef: 'The Total Electrical Power Allocated By OEM Firmware To A Graphics Processor And Its Onboard VRAM In Watts.',
    category: 'Power & Thermals',
    whyItMatters: 'Two Laptops Featuring An RTX 4060 Can Perform Vastly Differently If One Is Configured At 45W And The Other At 140W. Higher TGP Allows The GPU To Sustain Higher Boost Clocks Without Thermal Or Electrical Throttling.',
    realWorldExample: 'A Lenovo Legion Pro 5 Running A 140W RTX 4060 Achieves ~105 fps In 1080p Ultra Games, Whereas An Ultraportable With A 45W RTX 4060 Achieves Only ~76 FPS—a 28% Real-World Delta.',
    relatedTerms: ['TDP', 'Dynamic Boost', 'Thermal Throttling']
  },
  {
    term: '3D V-Cache',
    slug: '3d-v-cache',
    shortDef: 'AMD Vertical Silicon Stacking Technology That Bonds An Additional 64MB Of SRAM Cache Directly Over Or Under The CPU Compute Die Using Through-Silicon Vias (TSVs).',
    category: 'Processor',
    whyItMatters: 'Video Games Frequently Stall Waiting For CPU Cache Misses. Tripling The L3 Cache To 96MB Or 128MB Allows Game Loops And Physics Engines To Execute Almost Entirely Inside Cache Memory, Dramatically Smoothing 1% Low Frame Times.',
    realWorldExample: 'The AMD Ryzen 7 7800X3D Outperforms CPUs Consuming Three Times Its Power In High-Refresh Gaming Due To Its Massive 96MB L3 Cache Slice.',
    relatedTerms: ['L3 Cache', 'IPC', 'AM5']
  },
  {
    term: 'IPC (Instructions Per Clock)',
    slug: 'ipc-instructions-per-clock',
    shortDef: 'The Number Of Instructions A Processor Core Can Execute Within A Single Clock Cycle.',
    category: 'Processor',
    whyItMatters: 'Clock Speed (GHz) Alone Does Not Measure CPU Speed. A Modern Processor Running At 4.5 GHz With High IPC Will Easily Outperform An Older Processor Running At 5.0 GHz With Lower IPC.',
    realWorldExample: 'An Intel 14th Gen Core At 5.0 GHz Achieves Substantially Higher Benchmark Scores Than A 10th Gen Core At 5.0 GHz Because Each Clock Cycle Executes More Work.',
    relatedTerms: ['Clock Speed', 'Architecture', 'Single-Core Performance']
  },
  {
    term: 'Memory Bandwidth (GB/s)',
    slug: 'memory-bandwidth',
    shortDef: 'The Maximum Theoretical Rate At Which Data Can Be Transferred Between The Graphics Processor Or CPU And Its Dedicated RAM Buffer.',
    category: 'Memory & Storage',
    whyItMatters: 'High-Resolution Gaming (4K) And Machine Learning Matrix Multiplications Require Massive Amounts Of Textures And Tensor Weights Streaming Simultaneously. Wide Memory Buses (256-Bit, 384-Bit) Prevent Bandwidth Saturation.',
    realWorldExample: 'The RTX 4090 Delivers Over 1,000 GB/S Of Bandwidth Across A 384-Bit Bus, Preventing Stalls During 4K Ray Tracing And 70B Parameter LLM Inference.',
    relatedTerms: ['VRAM', 'Bus Width', 'GDDR6X']
  },
  {
    term: 'MUX Switch / Advanced Optimus',
    slug: 'mux-switch-advanced-optimus',
    shortDef: 'A Physical Micro-Switch On A Laptop Motherboard That Routes The Display Signal Directly From The Discrete GPU Rather Than Passing Through Integrated Processor Graphics.',
    category: 'Graphics',
    whyItMatters: 'Passing Discrete GPU Output Through The Integrated GPU Creates An Internal PCIe Bottleneck That Reduces Gaming Performance By 5% To 15% And Increases Frame Time Jitter.',
    realWorldExample: 'Switching To Dedicated GPU Mode In Laptops Unlocks Up To 20 Additional Frames Per Second In Esports Titles Like CS2 And Valorant.',
    relatedTerms: ['TGP', 'Discrete GPU', 'Integrated Graphics']
  },
  {
    term: 'sRGB vs DCI-P3 Color Gamut',
    slug: 'srgb-dci-p3-color-gamut',
    shortDef: 'Standard Color Space Profiles Measuring The Range Of Colors A Laptop Or Desktop Monitor Panel Can Physically Reproduce.',
    category: 'Display',
    whyItMatters: 'Cheaper Gaming Laptops Often Ship With 45% NTSC (~62.5% sRGB) Panels That Look Washed Out And Color-Inaccurate. Creators And Enthusiasts Should Demand At Least 100% sRGB Or 99% DCI-P3.',
    realWorldExample: 'The ROG Zephyrus G16 Features A 100% DCI-P3 Calibrated OLED Panel Suitable For Professional DaVinci Resolve Color Grading, Whereas Budget Notebooks Often Look Desaturated.',
    relatedTerms: ['OLED', 'Color Accuracy', 'Refresh Rate']
  },
  {
    term: 'PCIe 5.0 NVMe',
    slug: 'pcie-5-0-nvme',
    shortDef: 'The Fifth Generation Peripheral Component Interconnect Express Interface For Solid-State Storage, Doubling PCIe 4.0 Lane Bandwidth To 4 GB/S Per Lane.',
    category: 'Memory & Storage',
    whyItMatters: 'Enables Sequential Read Speeds Exceeding 12,000 MB/S To 14,000 MB/S, Slashing Game Level Load Times With DirectStorage And Accelerating Multi-Stream 8K RAW Video Scrubbing.',
    realWorldExample: 'The Crucial T700 Reads Data At 12,400 MB/s—almost Double The Speed Of Top-Tier PCIe 4.0 Drives Like The Samsung 990 PRO.',
    relatedTerms: ['NVMe', 'DirectStorage', 'DRAM Cache']
  },
  {
    term: 'AMD EXPO & Intel XMP 3.0',
    slug: 'amd-expo-intel-xmp',
    shortDef: 'Pre-Programmed Memory Profile Standards That Allow Users To Overclock DDR5 Memory To Rated Speeds And Tight Sub-Timings With One Click In The BIOS.',
    category: 'Memory & Storage',
    whyItMatters: 'Without Enabling EXPO Or XMP, DDR5 RAM Runs At JEDEC Fallback Speeds (Typically 4800MHz Or 5200MHz With Loose CL40 Timings), Leaving 10% To 18% CPU Gaming Performance On The Table.',
    realWorldExample: 'Enabling AMD EXPO On A Kingston Fury Beast DDR5 Kit Bumps Memory Clock From 4800 MT/S To 6000 MT/S CL30 With 1:1 Memory Controller Ratio.',
    relatedTerms: ['DDR5', 'CAS Latency', 'Memory Bandwidth']
  }
];
