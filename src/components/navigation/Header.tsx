'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  Search,
  Cpu,
  CircuitBoard,
  Laptop,
  Compass,
  TrendingUp,
  Newspaper,
  Building2,
  BookOpen,
  Sparkles,
  Zap,
  Wrench,
  Bookmark,
  ChevronDown,
  Layers
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { ThemeToggle } from '@/components/glass/ThemeToggle';

const SearchModal = dynamic(
  () => import('./SearchModal').then((mod) => mod.SearchModal),
  { ssr: false }
);

// ─── Navigation progress bar ──────────────────────────────────────
function NavigationProgress() {
  const pathname = usePathname();
  const [loading, setLoading] = React.useState(false);
  const [width, setWidth] = React.useState(0);
  const prevPath = React.useRef(pathname);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    if (pathname !== prevPath.current) {
      prevPath.current = pathname;
      setLoading(true);
      setWidth(0);
      setWidth(70);
      timerRef.current = setTimeout(() => {
        setWidth(100);
        setTimeout(() => { setLoading(false); setWidth(0); }, 300);
      }, 200);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [pathname]);

  if (!loading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-[2px] bg-transparent pointer-events-none">
      <div
        className="h-full bg-signal-green shadow-[0_0_8px_rgba(0,255,136,0.6)] transition-all duration-300 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

// ─── EXACT FIVE PRIMARY NAVIGATION CONFIGURATION ───────────────────
// 1. Explore
// 2. Compare
// 3. Prices
// 4. News
// 5. Modules (Dropdown)
export const PRIMARY_NAV_LINKS = [
  { href: '/explorer', label: 'Explore', icon: Compass },
  { href: '/compare', label: 'Compare', icon: Layers },
  { href: '/prices', label: 'Prices', icon: TrendingUp },
  { href: '/news', label: 'News', icon: Newspaper },
];

export const MODULE_GROUPS = [
  {
    group: 'Hardware',
    description: 'Silicon matrices & chassis benchmarks',
    items: [
      {
        href: '/compare/cpu',
        label: 'CPUs',
        sublabel: 'Instruction IPC, cores, cache & socket telemetry',
        icon: Cpu,
        accent: 'text-signal-cyan',
      },
      {
        href: '/compare/gpu',
        label: 'GPUs',
        sublabel: 'Discrete rasterization, VRAM buffer & TGP limits',
        icon: CircuitBoard,
        accent: 'text-signal-green',
      },
      {
        href: '/compare/laptop',
        label: 'Laptops',
        sublabel: 'Notebook chassis power envelopes & display metrics',
        icon: Laptop,
        accent: 'text-amber-500',
      },
    ],
  },
  {
    group: 'Tools',
    description: 'Deterministic engineering utilities',
    items: [
      {
        href: '/builder',
        label: 'PC Builder',
        sublabel: 'Component compatibility matrix & power headroom',
        icon: Wrench,
        accent: 'text-signal-cyan',
      },
      {
        href: '/watchlist',
        label: 'Watchlist',
        sublabel: 'Saved hardware telemetry & price drop alerts',
        icon: Bookmark,
        accent: 'text-signal-green',
      },
      {
        href: '/advisor',
        label: 'AI Advisor',
        sublabel: 'HW-AI intelligent hardware consultation',
        icon: Sparkles,
        accent: 'text-[#00ff88]',
      },
    ],
  },
  {
    group: 'Discover',
    description: 'Industry dossiers & verified glossary',
    items: [
      {
        href: '/brands',
        label: 'Brands',
        sublabel: 'Semiconductor manufacturer dossiers & roadmaps',
        icon: Building2,
        accent: 'text-purple-400',
      },
      {
        href: '/glossary',
        label: 'Glossary',
        sublabel: 'Hardware engineering terminology dictionary',
        icon: BookOpen,
        accent: 'text-signal-cyan',
      },
    ],
  },
];

export function Header() {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isModulesOpen, setIsModulesOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLogoVisible, setIsLogoVisible] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [hoveredModule, setHoveredModule] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const modulesRef = useRef<HTMLDivElement>(null);
  const modulesPanelRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const savedMotion = localStorage.getItem('hw_reduced_motion');
    if (savedMotion === 'true') {
      setReducedMotion(true);
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    }

    const handleScroll = () => {
      const next = window.scrollY > 15;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Global keyboard shortcut: Ctrl+K / Cmd+K triggers SearchModal
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('hotware:close-search-dropdowns'));
        setIsSearchOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsModulesOpen(false);
        setIsMobileMenuOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Check if intro animation should be bypassed or was already completed
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const userReducedMotion = localStorage.getItem('hw_reduced_motion') === 'true';
    const testBypass = sessionStorage.getItem('hotware_test_bypass') === 'true';
    const alreadyPlayed = sessionStorage.getItem('hw_intro_played') === 'true';

    if (prefersReducedMotion || userReducedMotion || testBypass || alreadyPlayed) {
      setIsLogoVisible(true);
    }

    // Safety fallback: ensure logo appears if intro animation stalls or event is missed
    const fallbackTimer = setTimeout(() => {
      setIsLogoVisible(true);
    }, 3500);

    // Global listener to open search modal from anywhere
    const handleOpenSearchModal = () => {
      window.dispatchEvent(new CustomEvent('hotware:close-search-dropdowns'));
      setIsSearchOpen(true);
    };
    window.addEventListener('hotware:open-search-modal', handleOpenSearchModal);

    // Listen for intro completion to reveal navbar logo seamlessly right as the animation reaches here
    const handleIntroComplete = () => {
      setIsLogoVisible(true);
    };
    window.addEventListener('hotware:intro-complete', handleIntroComplete);

    // When intro is manually replayed, hide navbar logo until the animation reaches the destination
    const handleReplayIntro = () => {
      setIsLogoVisible(false);
    };
    window.addEventListener('hotware:replay-intro', handleReplayIntro);

    return () => {
      clearTimeout(fallbackTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hotware:open-search-modal', handleOpenSearchModal);
      window.removeEventListener('hotware:intro-complete', handleIntroComplete);
      window.removeEventListener('hotware:replay-intro', handleReplayIntro);
    };
  }, []);

  // When search modal opens, ensure all in-page dropdowns close immediately
  useEffect(() => {
    if (isSearchOpen) {
      window.dispatchEvent(new CustomEvent('hotware:close-search-dropdowns'));
    }
  }, [isSearchOpen]);

  // Click outside listener for Modules dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modulesRef.current && !modulesRef.current.contains(e.target as Node)) {
        setIsModulesOpen(false);
      }
    };
    if (isModulesOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isModulesOpen]);

  // Close modules dropdown on route change
  useEffect(() => {
    setIsModulesOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    navRef.current.style.setProperty('--nav-glare-x', `${x}%`);
    navRef.current.style.setProperty('--nav-glare-y', `${y}%`);
    navRef.current.style.setProperty('--nav-glare-opacity', '1');
  };

  const handleMouseLeave = () => {
    if (navRef.current) {
      navRef.current.style.setProperty('--nav-glare-opacity', '0');
    }
  };

  const handleModulesMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!modulesPanelRef.current) return;
    const rect = modulesPanelRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    modulesPanelRef.current.style.setProperty('--modules-glare-x', `${x.toFixed(2)}%`);
    modulesPanelRef.current.style.setProperty('--modules-glare-y', `${y.toFixed(2)}%`);
    modulesPanelRef.current.style.setProperty('--modules-glare-opacity', '1');
  };

  const handleModulesPanelMouseLeave = () => {
    if (modulesPanelRef.current) {
      modulesPanelRef.current.style.setProperty('--modules-glare-opacity', '0');
    }
  };

  const toggleReducedMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    localStorage.setItem('hw_reduced_motion', String(next));
    if (next) {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    } else {
      document.documentElement.removeAttribute('data-reduced-motion');
    }
  };

  // Determine active state for primary items
  const isPrimaryActive = (href: string) => {
    if (href === '/compare') {
      // Compare is active only when exactly on /compare (sub-compare like /compare/cpu is in Modules)
      return pathname === '/compare';
    }
    return pathname === href || (href !== '/' && pathname.startsWith(href));
  };

  // Check if any route inside Modules is currently active
  const isModulesActive = MODULE_GROUPS.some(group =>
    group.items.some(item => pathname === item.href || pathname.startsWith(item.href))
  );

  const handleModulesMouseEnter = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setIsModulesOpen(true);
  };

  const handleModulesMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsModulesOpen(false);
    }, 200);
  };

  return (
    <>
      {/* Route Change Progress Indicator */}
      <NavigationProgress />

      <header className="fixed top-0 left-0 right-0 z-40 w-full pt-2.5 sm:pt-3 px-3 sm:px-6 transition-all duration-300 pointer-events-none flex flex-col items-center">
        {/* Apple iOS Floating Liquid Glass Capsule Bar - Cleanly Sized for All Pages */}
        <div
          ref={navRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`w-full max-w-[680px] lg:w-fit lg:min-w-[756px] lg:max-w-4xl mx-auto rounded-full transition-all duration-300 relative overflow-visible pointer-events-auto ${isScrolled
            ? 'liquid-glass-elevated py-1.5 px-4 sm:px-5 shadow-glass-lg border-border-glass-bright'
            : 'liquid-glass py-1.5 px-4 sm:px-5 border-border-glass shadow-glass-sm'
            }`}
        >
          {/* Cursor-Responsive Green Liquid Glass Ambient Glow */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-0 hidden lg:block opacity-[var(--nav-glare-opacity,0)] rounded-full overflow-hidden"
            style={{
              background: 'radial-gradient(circle 240px at var(--nav-glare-x,50%) var(--nav-glare-y,50%), rgba(255, 255, 255, 0.12) 0%, var(--signal-green-glow) 40%, transparent 75%)',
              filter: 'blur(6px)',
            }}
          />

          {/* Specular Edge Top Highlight */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10 rounded-full" />

          <div className="flex items-center justify-between gap-4 relative z-10">
            {/* 1. Hotware Brand Identity -> Navigates to Home (/) */}
            <Link
              href="/"
              id="hotware-navbar-logo"
              className={`flex items-center gap-2.5 group shrink-0 select-none cursor-pointer ${
                isLogoVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
              title="Hotware - Hardware Intelligence Home"
            >
              <div className="w-8 h-8 rounded-full border border-transparent group-hover:border-[#00ff88]/50 group-hover:bg-[#00ff88]/10 group-hover:shadow-[0_0_14px_rgba(0,255,136,0.22)] flex items-center justify-center transition-all">
                <Zap className="w-4 h-4 text-[#00ff88]" />
              </div>
              <div className="flex items-center">
                <span className="font-display font-bold tracking-tight text-base sm:text-lg text-ink-primary group-hover:text-[#00ff88] transition-colors">
                  HOT<span className="text-[#00ff88] font-mono">WARE</span>
                </span>
              </div>
            </Link>

            {/* Desktop Navigation: EXACTLY FIVE PRIMARY OPTIONS + THEME SWITCH */}
            <div className="hidden lg:flex items-center gap-2">
              <nav
                className="flex items-center gap-1 text-xs font-sans font-medium relative"
                onMouseLeave={() => setHoveredNav(null)}
              >
                {/* Option 1: Explore */}
                {/* Option 2: Compare */}
                {/* Option 3: Prices */}
                {/* Option 4: News */}
                {PRIMARY_NAV_LINKS.map(link => {
                  const isActive = isPrimaryActive(link.href);
                  const isHovered = hoveredNav === link.href;
                  const Icon = link.icon;

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onMouseEnter={() => setHoveredNav(link.href)}
                      className={`group relative px-3 py-1.5 rounded-full transition-colors duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap select-none border border-transparent ${isActive
                        ? 'text-[#00ff88] font-semibold'
                        : isHovered
                          ? 'text-[#00ff88]'
                          : 'text-ink-secondary'
                        }`}
                    >
                      {isHovered && (
                        <motion.div
                          layoutId="hover-nav-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          className="absolute inset-0 rounded-full border border-[#00ff88]/50 bg-[#00ff88]/12 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.32),0_0_14px_rgba(0,255,136,0.24)] -z-10"
                        />
                      )}
                      <Icon className={`w-3.5 h-3.5 transition-colors ${isActive || isHovered ? 'text-[#00ff88]' : 'text-ink-muted'}`} />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}

                {/* Option 5: Modules Dropdown */}
                <div
                  ref={modulesRef}
                  className="relative"
                  onMouseEnter={() => {
                    setHoveredNav('modules');
                    handleModulesMouseEnter();
                  }}
                  onMouseLeave={() => {
                    setHoveredNav(null);
                    handleModulesMouseLeave();
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setIsModulesOpen(true)}
                    className={`relative px-3 py-1.5 rounded-full transition-colors duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap select-none border border-transparent ${isModulesActive
                      ? 'text-[#00ff88] font-semibold'
                      : isModulesOpen || hoveredNav === 'modules'
                        ? 'text-[#00ff88]'
                        : 'text-ink-secondary'
                      }`}
                    aria-expanded={isModulesOpen}
                    aria-haspopup="true"
                  >
                    {(hoveredNav === 'modules' || isModulesOpen) && (
                      <motion.div
                        layoutId="hover-nav-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full border border-[#00ff88]/50 bg-[#00ff88]/12 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.32),0_0_14px_rgba(0,255,136,0.24)] -z-10"
                      />
                    )}
                    <span>Modules</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${isModulesOpen ? 'rotate-180 text-[#00ff88]' : 'text-ink-muted'
                        }`}
                    />
                    {isModulesActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                    )}
                  </button>

                  {/* Compact Floating Modules Dropdown Panel */}
                  <AnimatePresence>
                    {isModulesOpen && (
                      <motion.div
                        ref={modulesPanelRef}
                        onMouseMove={handleModulesMouseMove}
                        onMouseLeave={() => {
                          setHoveredModule(null);
                          handleModulesPanelMouseLeave();
                        }}
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="!absolute right-0 top-full mt-2 w-44 rounded-xl liquid-glass-elevated border border-border-glass-bright p-1.5 shadow-glass-lg z-50 overflow-hidden pointer-events-auto"
                        style={{
                          position: 'absolute',
                          ['--modules-glare-x' as string]: '50%',
                          ['--modules-glare-y' as string]: '50%',
                          ['--modules-glare-opacity' as string]: '0',
                        }}
                      >
                        {/* Interactive Desktop Fresnel Glare */}
                        <div
                          className="absolute inset-0 pointer-events-none transition-opacity duration-250 z-0 opacity-[var(--modules-glare-opacity,0)] rounded-xl overflow-hidden hidden md:block"
                          style={{
                            background: 'radial-gradient(circle 160px at var(--modules-glare-x,50%) var(--modules-glare-y,50%), rgba(255, 255, 255, 0.08) 0%, rgba(0, 255, 136, 0.05) 45%, transparent 75%)',
                          }}
                        />

                        {/* Top Specular Rim */}
                        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />

                        {/* Module Groups (Compact, uniform rows) */}
                        <div className="relative z-10 space-y-1">
                          {MODULE_GROUPS.map((group, groupIdx) => (
                            <div key={group.group} className={groupIdx > 0 ? 'pt-1 border-t border-border-subtle/50' : ''}>
                              {/* Group Header */}
                              <div className="px-2 py-0.5 text-[10px] font-mono font-semibold text-ink-muted uppercase tracking-wider">
                                {group.group}
                              </div>

                              {/* Group Items */}
                              <div className="space-y-0.5">
                                {group.items.map((item) => {
                                  const Icon = item.icon;
                                  const isItemActive = pathname === item.href || pathname.startsWith(item.href);
                                  const isModuleHovered = hoveredModule === item.href;

                                  return (
                                    <Link
                                      key={item.href}
                                      href={item.href}
                                      onMouseEnter={() => setHoveredModule(item.href)}
                                      onClick={() => setIsModulesOpen(false)}
                                      className={`relative w-full h-7 px-2 rounded-lg text-xs font-sans font-medium flex items-center gap-2 transition-colors duration-150 cursor-pointer border border-transparent ${isItemActive
                                        ? 'text-[#00ff88] font-semibold'
                                        : isModuleHovered
                                          ? 'text-[#00ff88]'
                                          : 'text-ink-secondary'
                                        }`}
                                    >
                                      {isModuleHovered && (
                                        <motion.div
                                          layoutId="hover-module-pill"
                                          transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                                          className="absolute inset-0 rounded-lg border border-[#00ff88]/50 bg-[#00ff88]/12 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_0_12px_rgba(0,255,136,0.2)] -z-10"
                                        />
                                      )}
                                      <Icon className={`w-3.5 h-3.5 shrink-0 ${item.accent}`} />
                                      <span className="truncate">{item.label}</span>
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </nav>

              <div className="w-[1px] h-4 bg-border-glass mx-1 shrink-0" />

              {/* Theme Toggle Button (Moon & Sun) */}
              <ThemeToggle className="shrink-0" />
            </div>

            {/* Mobile & Tablet Navigation Controls: Quick Search + Theme Toggle + Menu Button */}
            <div className="lg:hidden flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('hotware:close-search-dropdowns'));
                  setIsSearchOpen(true);
                }}
                className="w-10 h-10 rounded-full border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.2)] flex items-center justify-center text-ink-secondary hover:text-[#00ff88] cursor-pointer transition-all"
                aria-label="Open quick hardware search"
                title="Search hardware (Ctrl+K)"
              >
                <Search className="w-4 h-4" />
              </button>
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="w-10 h-10 rounded-full border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.2)] flex items-center justify-center text-ink-secondary hover:text-[#00ff88] cursor-pointer transition-all"
                aria-label="Toggle navigation menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer with Pure Liquid Glass Styling */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="lg:hidden w-full max-w-[680px] mx-auto mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-3xl liquid-glass-elevated border-border-glass-bright p-4 shadow-glass-lg space-y-4 relative pointer-events-auto"
            >
              {/* Specular Edge Top Highlight */}
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />

              {/* 5 Primary Navigation Items */}
              <div>
                <div className="text-[10px] font-mono text-ink-muted uppercase px-2 mb-1.5">
                  Primary Destinations
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PRIMARY_NAV_LINKS.map(link => {
                    const Icon = link.icon;
                    const isActive = isPrimaryActive(link.href);

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-sans font-medium transition-all cursor-pointer border border-transparent hover:border-[#00ff88]/50 hover:bg-[#00ff88]/12 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_0_12px_rgba(0,255,136,0.2)] ${isActive
                          ? 'text-[#00ff88] font-semibold'
                          : 'text-ink-secondary hover:text-[#00ff88]'
                          }`}
                      >
                        <Icon className="w-4 h-4 text-ink-muted shrink-0" />
                        <span className="truncate">{link.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Modules Grouped Sections */}
              <div className="pt-2 border-t border-border-subtle space-y-3">
                <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted uppercase px-2">
                  <span>Modules Directory</span>
                  <span className="text-[#00ff88]">8 SECTIONS</span>
                </div>

                {MODULE_GROUPS.map(group => (
                  <div key={group.group} className="space-y-1.5">
                    <div className="text-[10px] font-mono font-bold text-ink-primary px-2 uppercase tracking-wider">
                      {group.group}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {group.items.map(item => {
                        const Icon = item.icon;
                        const isItemActive = pathname === item.href || pathname.startsWith(item.href);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center justify-between px-3 py-2.5 min-h-[42px] rounded-xl text-xs font-sans font-medium transition-all cursor-pointer border border-transparent hover:border-[#00ff88]/50 hover:bg-[#00ff88]/12 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_0_12px_rgba(0,255,136,0.2)] ${isItemActive
                              ? 'text-[#00ff88] font-semibold'
                              : 'text-ink-secondary hover:text-[#00ff88]'
                              }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <Icon className={`w-3.5 h-3.5 shrink-0 ${item.accent}`} />
                              <span className="truncate">{item.label}</span>
                            </div>
                            <span className="text-[9px] text-ink-muted uppercase">{group.group}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile Footer Controls */}
              <div className="pt-3 border-t border-border-subtle flex items-center justify-between px-2 text-xs font-mono text-ink-muted">
                <span>CURRENCY: INR (₹)</span>
                <button
                  type="button"
                  onClick={toggleReducedMotion}
                  className="text-ink-secondary hover:text-[#00ff88] cursor-pointer"
                >
                  MOTION: {reducedMotion ? 'PAUSED' : 'ACTIVE'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Universal Search Modal (Lazy-loaded only when opened via Search / Cmd+K) */}
      {isSearchOpen && <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />}
    </>
  );
}
