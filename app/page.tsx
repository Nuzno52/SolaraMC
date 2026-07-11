'use client';

import React, {useState, useEffect, useRef, useCallback} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {
  Copy,
  Check,
  Compass,
  Shield,
  Zap,
  Users,
  Server,
  ArrowDown,
  Sparkles,
  Globe,
  ChevronRight,
  Terminal,
  Volume2,
  VolumeX,
  RefreshCw,
  Orbit
} from 'lucide-react';

// Interfaces
interface Planet {
  id: string;
  name: string;
  type: string;
  hazard: 'Safe' | 'Medium' | 'High' | 'Extreme';
  hazardColor: string;
  description: string;
  resources: string[];
  players: number;
  cx: number;
  cy: number;
  r: number;
  color: string;
}

export default function Page() {
  // States
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'gravity' | 'fleet' | 'resources' | 'singularity'>('gravity');
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>('station');
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [isMuted, setIsMuted] = useState(true);

  // Simulated Loader States
  const [loaderProgress, setLoaderProgress] = useState(0);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const currentTimeRef = useRef(0);

  // Planets data
  const planets: Planet[] = [
    {
      id: 'station',
      name: 'Solara Prime',
      type: 'Торговая Станция (Хаб)',
      hazard: 'Safe',
      hazardColor: 'text-[#cfe0f5]',
      description: 'Безопасная зона в тени гравитационного щита. Место торговли, кастомизации звездолётов, встречи альянсов и безопасного обмена ресурсами.',
      resources: ['Люминитовая биржа', 'Верфь звездолётов', 'Задания фракций'],
      cx: 240,
      cy: 135,
      r: 16,
      color: '#cfe0f5',
      players: 142
    },
    {
      id: 'astraea',
      name: 'Астрея (Astraea)',
      type: 'Ледяной гигант',
      cx: 120,
      cy: 80,
      r: 12,
      color: '#84b0df',
      hazard: 'Medium',
      hazardColor: 'text-blue-300',
      description: 'Замёрзший колосс с залежами криогенной руды. Низкая температура снижает энергоэффективность скафандров, но здешние астральные льды бесценны для варп-ядер.',
      resources: ['Крио-кристаллы', 'Жидкий азот', 'Древний лёд'],
      players: 45
    },
    {
      id: 'helios',
      name: 'Гелиос-9 (Helios-9)',
      type: 'Вулканический ад',
      cx: 360,
      cy: 190,
      r: 14,
      color: '#e8a36e',
      hazard: 'High',
      hazardColor: 'text-amber-500',
      description: 'Планета под постоянной бомбардировкой солнечных вспышек. Мощная гравитация усложняет взлёт, но реки лавы скрывают редчайший пиро-пыль и обсидиановое стекло.',
      resources: ['Термо-осколки', 'Обсидиановый композит', 'Пиро-конденсат'],
      players: 31
    },
    {
      id: 'vortex',
      name: 'Вортекс Prime (Vortex)',
      type: 'Разрушенный мир',
      cx: 140,
      cy: 200,
      r: 10,
      color: '#8a5fd1',
      hazard: 'Extreme',
      hazardColor: 'text-purple-400',
      description: 'Осколки планеты, затянутые на самую орбиту сингулярности. Гравитация меняется каждые несколько минут. Зона свободного PvP и охоты за древними артефактами.',
      resources: ['Квантовые ядра', 'Тёмная материя', 'Схемы предков'],
      players: 58
    }
  ];

  // Check prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // IP Copy Function
  const handleCopyIP = () => {
    navigator.clipboard.writeText('play.solaramc.ru');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulated Loader Logic (for smooth cinematic entrance and optimization)
  useEffect(() => {
    if (videoLoaded) return;

    const interval = setInterval(() => {
      setLoaderProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95; // Wait for video block
        }
        return prev + Math.floor(Math.random() * 8) + 4;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [videoLoaded]);

  // Derived loader text and progress based on actual states
  const displayProgress = videoLoaded ? 100 : loaderProgress;
  let loaderText = 'ПОДКЛЮЧЕНИЕ К КВАНТОВОМУ ЯДРУ...';
  if (videoLoaded) {
    loaderText = 'КВАНТОВЫЙ ПОРТАЛ СТАБИЛИЗИРОВАН';
  } else if (loaderProgress < 25) {
    loaderText = 'ПОДКЛЮЧЕНИЕ К КВАНТОВОМУ ЯДРУ...';
  } else if (loaderProgress < 50) {
    loaderText = 'РАСЧЕТ ТРАЕКТОРИИ СКВОЗЬ СИНГУЛЯРНОСТЬ...';
  } else if (loaderProgress < 75) {
    loaderText = 'СТАБИЛИЗАЦИЯ ГОРИЗОНТА СОБЫТИЙ...';
  } else {
    loaderText = 'СИНХРОНИЗАЦИЯ СЕКТОРА SOLARA...';
  }

  // Video scroll scrubbing loop
  const updateVideoProgress = useCallback(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || video.readyState < 1) return;

    const duration = video.duration || 8;
    // Clamp slightly below duration to prevent getting stuck in "ended" state at the bottom of the page
    const targetTime = Math.min(duration - 0.05, scrollProgress * duration);
    const current = video.currentTime;
    const diff = targetTime - current;

    try {
      if (diff > 0.05) {
        // Scroll down: Play forward natively
        // If the gap is massive, snap closer to prevent loading delay
        if (diff > 1.5) {
          video.currentTime = targetTime - 0.3;
        }

        // Set playbackRate dynamically based on how far we are from the target time
        // Higher distance = faster playback. Closer distance = normal speed.
        const speed = Math.min(3.0, Math.max(1.0, diff * 1.5));
        video.playbackRate = speed;

        if (video.paused) {
          video.play().catch(() => {});
        }
      } else if (diff < -0.05) {
        // Scroll up: Play in reverse
        if (!video.paused) {
          video.pause();
        }

        // If the gap is massive, snap closer
        if (diff < -1.5) {
          video.currentTime = targetTime + 0.3;
        }

        // Proportional step backward (ease-out deceleration)
        const step = Math.min(0.12, Math.abs(diff) * 0.18);
        video.currentTime = Math.max(targetTime, current - step);
      } else {
        // Within 0.05s threshold: pause and hold
        if (!video.paused) {
          video.pause();
        }
      }
      
      // Update our ref to keep synced
      currentTimeRef.current = video.currentTime;
    } catch (err) {
      // Catch transient seeking/playing issues
    }
  }, [scrollProgress, prefersReducedMotion]);

  // Handle page scrolling
  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollHeight = rect.height;
      const windowHeight = window.innerHeight;
      
      // Scroll offset relative to first viewport scroll
      const containerTop = -rect.top;
      const maxScroll = scrollHeight - windowHeight;
      
      let progress = containerTop / maxScroll;
      progress = Math.max(0, Math.min(1, progress));
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, {passive: true});
    // Trigger once initially
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Sync video time updates on requestAnimationFrame
  useEffect(() => {
    let active = true;
    const loop = () => {
      if (!active) return;
      updateVideoProgress();
      requestAnimationFrame(loop);
    };
    
    if (!prefersReducedMotion) {
      requestAnimationFrame(loop);
    }
    
    return () => {
      active = false;
    };
  }, [updateVideoProgress, prefersReducedMotion]);

  // Video Autoplay when prefers reduced motion is enabled
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (prefersReducedMotion) {
      video.autoplay = true;
      video.loop = true;
      video.currentTime = 0;
      video.play().catch(() => {
        // catch autoplay restrictions
      });
    } else {
      video.autoplay = false;
      video.loop = false;
      video.pause();
    }
  }, [prefersReducedMotion, videoLoaded]);

  // Video loading callbacks
  const handleVideoCanPlay = () => {
    setVideoLoaded(true);
    setVideoError(false);
  };

  const handleVideoError = () => {
    setVideoError(true);
    // If video fails, we fall back cleanly to canvas particles
  };

  // UI calculations based on scroll progress
  // Fades out titles quickly (0% to 15%)
  const titleOpacity = Math.max(0, 1 - scrollProgress / 0.15);
  const titleTranslateY = scrollProgress * -150; // scrolls up slightly in parallax

  // White flash / horizon-crossing vignette peaks between 85% and 98%, fading out into section 2
  const flashOpacity = scrollProgress >= 0.85
    ? Math.min(1, (scrollProgress - 0.85) / 0.12)
    : 0;

  return (
    <div className="relative min-h-screen">
      {/* 1. BEAUTIFUL BLACK HOLE LOADER OVERLAY */}
      <AnimatePresence>
        {!videoLoaded && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 bg-[#050308] z-50 flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Massive Gravitationally Lensed Spinning Black Hole */}
            <div className="relative w-80 h-80 flex items-center justify-center">
              {/* Accretion disk skewed in 3D */}
              <div 
                className="absolute w-72 h-72 rounded-full bg-gradient-to-tr from-[#8a5fd1] via-[#e8d9b0] to-transparent opacity-65 blur-md animate-[spin_3.5s_linear_infinite]"
                style={{ transform: "rotateX(65deg) rotateY(15deg)" }}
              />
              <div 
                className="absolute w-80 h-80 rounded-full bg-gradient-to-br from-purple-600 via-transparent to-[#e8d9b0] opacity-45 blur-lg animate-[spin_6s_linear_infinite_reverse]"
                style={{ transform: "rotateX(70deg) rotateY(-10deg)" }}
              />

              {/* Photon Sphere Ring */}
              <div className="absolute w-44 h-44 rounded-full border-2 border-dashed border-[#e8d9b0]/30 animate-[spin_10s_linear_infinite]" />
              <div className="absolute w-48 h-48 rounded-full bg-[#8a5fd1]/15 blur-2xl animate-pulse" />

              {/* Central Singularity Sphere */}
              <div className="absolute w-36 h-36 bg-[#050308] rounded-full border border-[#8a5fd1]/40 shadow-[0_0_55px_rgba(138,95,209,0.75)] z-10 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full border border-dashed border-purple-500/10 animate-[spin_12s_linear_infinite]" />
              </div>
            </div>

            {/* Simulated progress indicators */}
            <div className="mt-10 text-center space-y-3 z-10 max-w-sm px-6">
              <div className="font-serif text-2xl lg:text-3xl tracking-[0.25em] text-[#e8d9b0] font-bold">
                SOLARA
              </div>
              
              <div className="font-mono text-[10px] text-purple-400/85 tracking-widest uppercase animate-pulse min-h-[1.5rem]">
                {loaderText}
              </div>

              {/* Interactive progress track */}
              <div className="w-48 h-1 bg-purple-950/40 rounded-full overflow-hidden mx-auto border border-purple-900/10 relative">
                <div 
                  className="h-full bg-gradient-to-r from-[#8a5fd1] to-[#e8d9b0] transition-all duration-300 ease-out"
                  style={{ width: `${displayProgress}%` }}
                />
              </div>
              <div className="font-mono text-[10px] text-[#cfe0f5]/40 mt-1">
                СИНХРОНИЗАЦИЯ: {displayProgress}%
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 1: SCROLL VIDEO CONTAINER (400vh) */}
      <div 
        ref={containerRef} 
        id="scroll-section"
        className="relative w-full h-[400vh] bg-[#050308]"
      >
        {/* Sticky viewport */}
        <div className="sticky top-0 left-0 w-full h-screen overflow-hidden flex flex-col justify-between z-10">
          
          {/* Core Video Element */}
          <video
            ref={videoRef}
            src="/Camera_flies_through_space.mp4"
            preload="auto"
            muted
            playsInline
            onCanPlay={handleVideoCanPlay}
            onError={handleVideoError}
            className={`absolute inset-0 w-full h-full object-cover z-0 transition-opacity duration-700 pointer-events-none ${
              videoLoaded && !videoError ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Interactive Mute button for video */}
          {videoLoaded && !videoError && prefersReducedMotion && (
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.muted = !videoRef.current.muted;
                  setIsMuted(videoRef.current.muted);
                }
              }}
              className="absolute top-6 right-6 z-30 p-3 rounded-full bg-black/40 border border-[#8a5fd1]/30 text-[#cfe0f5] hover:bg-[#8a5fd1]/20 hover:border-[#8a5fd1]/60 transition-all duration-300 backdrop-blur-sm"
              title={isMuted ? "Включить звук" : "Выключить звук"}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          )}

          {/* Aesthetic grid overlay */}
          <div className="absolute inset-0 bg-radial-[circle_at_center,rgba(5,3,8,0.1)_0%,rgba(5,3,8,0.85)_100%] pointer-events-none z-10" />

          {/* NAVIGATION BAR overlay */}
          <header className="relative w-full px-6 py-6 lg:px-12 flex justify-between items-center z-20 pointer-events-auto">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#8a5fd1] animate-ping" />
              <div className="font-serif text-xl tracking-[0.2em] font-bold text-[#e8d9b0] drop-shadow-md">
                SOLARA
              </div>
            </div>
            
            {/* Minimalist widgets in nav */}
            <div className="flex items-center gap-4">
              <button 
                onClick={handleCopyIP}
                className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#e8d9b0]/20 bg-black/40 backdrop-blur-md text-[#cfe0f5] font-mono text-xs hover:border-[#e8d9b0]/60 transition-all duration-300"
              >
                <Server className="w-3.5 h-3.5 text-[#e8d9b0]" />
                <span>play.solaramc.ru</span>
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-[#e8d9b0]/50" />}
              </button>
              <a 
                href="#welcome-section"
                className="px-5 py-1.5 rounded-full bg-[#8a5fd1] text-xs font-medium uppercase tracking-wider text-[#cfe0f5] hover:bg-[#8a5fd1]/85 hover:shadow-[0_0_15px_rgba(138,95,209,0.4)] transition-all duration-300"
              >
                Войти в портал
              </a>
            </div>
          </header>

          {/* INTRO HERO LAYER (Fades 0% to 15%) */}
          <div 
            className="relative flex-1 flex flex-col justify-center items-center text-center px-4 z-20 pointer-events-none select-none"
            style={{ 
              opacity: titleOpacity, 
              transform: `translateY(${titleTranslateY}px)`,
              transition: 'transform 0.1s ease-out'
            }}
          >
            <div className="max-w-4xl">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="text-xs lg:text-sm font-mono tracking-[0.4em] uppercase text-[#8a5fd1] mb-4 bg-purple-950/20 border border-purple-500/10 px-4 py-1 rounded-full inline-block backdrop-blur-xs"
              >
                КОСМИЧЕСКАЯ ODYSSEY В MINECRAFT
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                className="font-serif text-6xl md:text-8xl lg:text-9xl font-bold tracking-[0.15em] text-[#e8d9b0] mb-6 drop-shadow-[0_4px_12px_rgba(5,3,8,0.9)]"
              >
                SOLARA
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.5 }}
                className="text-[#cfe0f5]/85 text-sm md:text-lg lg:text-xl font-light tracking-[0.1em] max-w-2xl mx-auto leading-relaxed drop-shadow-md font-sans"
              >
                Сервер, стирающий границы пространства. Измените гравитацию. Постройте космофлот. Пересеките горизонт событий.
              </motion.p>
            </div>
          </div>

          {/* SCROLL DOWN HINT (Fades 0% to 10%) */}
          <div 
            className="relative w-full py-8 flex flex-col items-center justify-center z-20 pointer-events-none transition-opacity duration-300 select-none"
            style={{ opacity: Math.max(0, 1 - scrollProgress * 8) }}
          >
            <span className="text-xs font-mono tracking-[0.3em] uppercase text-[#cfe0f5]/55 mb-2">
              Скролльте вниз для пролёта
            </span>
            <div className="flex items-center justify-center w-8 h-12 rounded-full border border-[#cfe0f5]/25 bg-black/20 backdrop-blur-xs">
              <motion.div 
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              >
                <ArrowDown className="w-4 h-4 text-[#e8d9b0]" />
              </motion.div>
            </div>
          </div>

          {/* BEAUTIFUL INFORMATION CARD ON THE LEFT (Fades in at the end of the video, scrollProgress >= 0.88) */}
          <AnimatePresence>
            {scrollProgress >= 0.88 && (
              <motion.div
                initial={{ opacity: 0, x: -60, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: -40, filter: 'blur(10px)' }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="absolute left-6 lg:left-16 top-[22%] md:top-[28%] z-30 max-w-md w-[calc(100%-3rem)] md:w-96 p-6 rounded-2xl bg-[#0a0710]/85 backdrop-blur-md border border-[#8a5fd1]/40 shadow-[0_0_40px_rgba(138,95,209,0.35)] text-left pointer-events-auto"
              >
                <div className="flex items-center gap-2 mb-3.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[9px] font-mono tracking-[0.2em] text-[#e8d9b0] uppercase">
                    СВЯЗЬ С ХАБОМ УСТАНОВЛЕНА
                  </span>
                </div>
                
                <h3 className="font-serif text-2xl lg:text-3xl font-extrabold text-[#cfe0f5] mb-1 tracking-wide">
                  Обитель Solara
                </h3>
                <p className="text-xs text-[#cfe0f5]/70 font-light leading-relaxed mb-4">
                  Гиперпространственный туннель стабилен. Системы полностью синхронизированы с центральным сервером.
                </p>

                {/* Structured stats table */}
                <div className="space-y-2.5 mb-5 font-mono text-[11px] border-t border-b border-[#8a5fd1]/20 py-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[#cfe0f5]/50">Адрес подключения:</span>
                    <span className="text-[#e8d9b0] font-bold">play.solaramc.ru</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#cfe0f5]/50">Версия игры:</span>
                    <span className="text-[#cfe0f5]">PC Java 1.20+ (Без модов)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#cfe0f5]/50">Активно пилотов:</span>
                    <span className="text-emerald-400 font-bold">276 / 1000 онлайн</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#cfe0f5]/50">Грави-стабилизация:</span>
                    <span className="text-[#8a5fd1] font-bold">100% ОНЛАЙН</span>
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleCopyIP}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8a5fd1] to-[#603e9c] text-white text-xs font-serif uppercase tracking-wider font-semibold hover:shadow-[0_0_20px_rgba(138,95,209,0.5)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Server className="w-3.5 h-3.5 text-[#e8d9b0]" />
                    {copied ? 'IP адрес скопирован!' : 'Запустить двигатели (IP)'}
                  </button>
                  <button
                    onClick={() => {
                      document.getElementById('welcome-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 rounded-xl bg-black/40 border border-[#cfe0f5]/15 text-[#cfe0f5] hover:border-[#cfe0f5]/35 transition-all duration-300 text-[11px] font-mono cursor-pointer"
                  >
                    Исследовать аномалии ↓
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CINEMATIC EVENT HORIZON DARK GRADIENT STABILIZER */}
          {/* Replaced harsh white flash with a gorgeous atmospheric vignette */}
          <div 
            className="absolute inset-0 bg-gradient-to-r from-[#050308]/95 via-transparent to-[#050308]/95 pointer-events-none z-20 transition-opacity duration-300"
            style={{ opacity: scrollProgress >= 0.85 ? Math.min(0.9, (scrollProgress - 0.85) * 6) : 0 }}
          />

          {/* BOTTOM GRADIENT VIGNETTE to blend smoothly with section 2 */}
          <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#050308] to-transparent pointer-events-none z-20" />
        </div>
      </div>

      {/* SECTION 2: WELCOME SECTION & SERVER OVERVIEW */}
      <section 
        id="welcome-section"
        className="relative w-full py-24 md:py-36 bg-[#050308] overflow-hidden z-20"
      >
        {/* Decorative subtle stardust backdrop */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,rgba(138,95,209,0.08)_0%,rgba(5,3,8,0)_60%)] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom,rgba(232,217,176,0.04)_0%,rgba(5,3,8,0)_70%)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative">
          
          {/* INTRODUCTORY EPIC LOGUE */}
          <div className="text-center max-w-3xl mx-auto mb-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#8a5fd1]/30 bg-[#8a5fd1]/5 text-xs text-[#e8d9b0] mb-6 font-mono tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#e8d9b0]" />
              Хроники Аномалии
            </div>
            <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-wide text-[#cfe0f5] mb-8 leading-tight">
              Добро пожаловать в <span className="text-[#e8d9b0] block mt-1">Обитель Solara</span>
            </h2>
            <div className="h-0.5 w-24 bg-gradient-to-r from-transparent via-[#e8d9b0] to-transparent mx-auto mb-8" />
            <p className="text-lg md:text-xl text-[#cfe0f5]/85 leading-relaxed font-light mb-6">
              Сингулярность поглотила вас... Но вместо небытия перед вашими глазами предстали бескрайние просторы искривлённой реальности.
            </p>
            <p className="text-sm md:text-base text-[#cfe0f5]/65 leading-relaxed font-light max-w-2xl mx-auto">
              На границе сжатого пространства законы классического выживания Minecraft разрушены. Корабли парят в вакууме на квантовой тяге, осколки древних планет вращаются вокруг золотой короны сингулярности, а игроки возводят гравитационные цитадели. Это не просто выживание — это освоение новой квантовой эры.
            </p>
          </div>

          {/* DYNAMIC DASHBOARD: PLAYERS ONLINE & COPY IP */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-28">
            
            {/* IP CARD */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-[#120d1c] to-[#0a0710] border border-[#8a5fd1]/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#8a5fd1]/5 rounded-full blur-2xl pointer-events-none group-hover:bg-[#8a5fd1]/10 transition-colors duration-500" />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono tracking-widest text-[#cfe0f5]/50 uppercase">АДРЕС СЕРВЕРА (PC Java 1.20+)</span>
                  <Server className="w-5 h-5 text-[#8a5fd1]" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#e8d9b0] mb-2 tracking-wide">Запустить двигатели</h3>
                <p className="text-xs text-[#cfe0f5]/60 leading-relaxed mb-6">
                  Скопируйте IP и вставьте в клиент Minecraft для мгновенного гиперпрыжка в наш хаб.
                </p>
              </div>
              <button 
                onClick={handleCopyIP}
                className="w-full flex items-center justify-between px-5 py-4 rounded-xl bg-black/40 border border-[#e8d9b0]/15 hover:border-[#e8d9b0]/60 hover:bg-[#8a5fd1]/5 font-mono text-sm tracking-wider text-[#cfe0f5] transition-all duration-300 relative z-10"
              >
                <span className="flex items-center gap-2 text-left">
                  <Terminal className="w-4 h-4 text-[#8a5fd1]" />
                  play.solaramc.ru
                </span>
                <span className="flex items-center gap-1 text-xs text-[#e8d9b0] font-sans">
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-400 mr-1" />
                      Скопировано!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#e8d9b0]/50 mr-1" />
                      Копировать
                    </>
                  )}
                </span>
              </button>
            </div>

            {/* STATUS / PLAYER COUNT CARD */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-[#120d1c] to-[#0a0710] border border-[#8a5fd1]/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)] flex flex-col justify-between group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#e8d9b0]/5 rounded-full blur-2xl pointer-events-none group-hover:bg-[#e8d9b0]/10 transition-colors duration-500" />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono tracking-widest text-[#cfe0f5]/50 uppercase">СТАТУС И СЕТЬ СИСТЕМ</span>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online
                  </div>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#e8d9b0] mb-2 tracking-wide">Пассажиры Крейсера</h3>
                <p className="text-xs text-[#cfe0f5]/60 leading-relaxed mb-6">
                  Зарегистрированные пилоты, исследующие кольца чёрной дыры прямо сейчас. Присоединяйтесь!
                </p>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-4xl font-serif font-bold text-[#cfe0f5] flex items-baseline gap-1">
                    276
                    <span className="text-xs font-mono text-[#cfe0f5]/40 font-light">/ 1000 пилотов</span>
                  </div>
                  <span className="text-[11px] text-purple-400 font-light flex items-center gap-1 mt-1.5">
                    <Users className="w-3 h-3" />
                    +14 новых выживших сегодня
                  </span>
                </div>
                <div className="flex -space-x-2.5">
                  {[...Array(4)].map((_, i) => (
                    <img
                      key={i}
                      src={`https://picsum.photos/seed/steve${i}/80/80`}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full border border-[#050308] ring-1 ring-[#8a5fd1]/30 object-cover"
                    />
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* DYNAMIC LORE SECTION (TAB SWITCHER) */}
          <div className="mb-32">
            <div className="text-center mb-12">
              <span className="text-xs font-mono tracking-[0.2em] text-[#8a5fd1] uppercase block mb-2">ИНСТРУКЦИЯ ПО ВЫЖИВАНИЮ</span>
              <h3 className="font-serif text-3xl md:text-4xl font-bold text-[#e8d9b0] tracking-wide">Аномальные Механики Игрового Процесса</h3>
            </div>

            {/* Tab Buttons */}
            <div className="flex flex-wrap justify-center gap-2 md:gap-4 max-w-3xl mx-auto mb-10">
              {[
                { id: 'gravity', label: 'Искривление Гравитации', icon: Orbit },
                { id: 'fleet', label: 'Звёздный Флот', icon: Compass },
                { id: 'resources', label: 'Астральные Материалы', icon: Zap },
                { id: 'singularity', label: 'Квантовая Сингулярность', icon: Shield }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2.5 px-6 py-3.5 rounded-xl border font-serif tracking-wide text-xs md:text-sm uppercase transition-all duration-300 cursor-pointer ${
                      isActive 
                        ? 'bg-[#8a5fd1] border-[#8a5fd1] text-[#cfe0f5] shadow-[0_4px_20px_rgba(138,95,209,0.3)]'
                        : 'bg-black/40 border-[#8a5fd1]/20 text-[#cfe0f5]/70 hover:border-[#8a5fd1]/60 hover:text-[#cfe0f5]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#e8d9b0]' : 'text-[#8a5fd1]'}`} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="max-w-4xl mx-auto p-8 rounded-2xl border border-[#8a5fd1]/20 bg-[#120d1c]/40 backdrop-blur-md shadow-[inset_0_2px_15px_rgba(138,95,209,0.05)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
                >
                  <div className="md:col-span-7">
                    {activeTab === 'gravity' && (
                      <div>
                        <h4 className="font-serif text-2xl font-bold text-[#e8d9b0] mb-4">Нарушение Классической Физики</h4>
                        <p className="text-sm text-[#cfe0f5]/80 leading-relaxed mb-6">
                          Выживание в Solara завязано на гравитационных механиках. Пространство искривлено вокруг чёрной дыры: каждый небесный объект обладает силой притяжения. 
                        </p>
                        <ul className="space-y-3 font-sans text-xs text-[#cfe0f5]/70">
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Локальные поля притяжения:</strong> Вы можете ходить по стенам или строить здания вниз головой, используя силовые блоки.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Реактивный Полет:</strong> Кастомизируйте ранцы-джетпаки для перемещения в глубоком вакууме между астероидами.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Гравитационные Крюки:</strong> Стреляйте крюком-кошкой для мгновенного разгона по сложной траектории во время орбитальных сражений.</span>
                          </li>
                        </ul>
                      </div>
                    )}
                    {activeTab === 'fleet' && (
                      <div>
                        <h4 className="font-serif text-2xl font-bold text-[#e8d9b0] mb-4">Спроектируйте Свой Дредноут</h4>
                        <p className="text-sm text-[#cfe0f5]/80 leading-relaxed mb-6">
                          Стройте полноценные звездолёты из блоков на нашей модульной верфи! Это не просто статичные декорации — корабли полностью подвижны в трёхмерном пространстве.
                        </p>
                        <ul className="space-y-3 font-sans text-xs text-[#cfe0f5]/70">
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Блочная Кастомизация:</strong> Двигатели обеспечивают тягу, реакторы питают силовые щиты, пушки наносят урон вражеской обшивке.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Командное управление:</strong> Пилот берёт руль, штурман настраивает координаты варпа, а канониры ведут огонь с турелей во время масштабных битв.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Абордаж баз:</strong> Захватывайте парящие астероидные заводы других фракций силой звездной артиллерии.</span>
                          </li>
                        </ul>
                      </div>
                    )}
                    {activeTab === 'resources' && (
                      <div>
                        <h4 className="font-serif text-2xl font-bold text-[#e8d9b0] mb-4">Астральные руды и Кристаллы</h4>
                        <p className="text-sm text-[#cfe0f5]/80 leading-relaxed mb-6">
                          Сингулярность выплеснула редкие изотопы тёмной материи в пространство. Обычная железная кирка здесь бесполезна — осваивайте термо-лазерное бурение!
                        </p>
                        <ul className="space-y-3 font-sans text-xs text-[#cfe0f5]/70">
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Люминитовая Энергия:</strong> Редкие кристаллы золотистого оттенка питают аванпосты и генераторы силовых куполов.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Тёмная материя:</strong> Извлекайте её из аномального газа у самого горизонта событий, чтобы синтезировать боевое снаряжение сингулярности.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Космическая Химия:</strong> Очищайте сырые концентраты с помощью центрифуг и обогатителей на базе фракционных заводов.</span>
                          </li>
                        </ul>
                      </div>
                    )}
                    {activeTab === 'singularity' && (
                      <div>
                        <h4 className="font-serif text-2xl font-bold text-[#e8d9b0] mb-4">Тайны По ту Сторону Света</h4>
                        <p className="text-sm text-[#cfe0f5]/80 leading-relaxed mb-6">
                          Чёрная Дыра Solara в центре системы не дремлет. Её сияние испускает квантовые импульсы, которые открывают нестабильные разломы в параллельные реальности.
                        </p>
                        <ul className="space-y-3 font-sans text-xs text-[#cfe0f5]/70">
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Временные Разломы:</strong> Процедурно генерируемые подземелья, которые закрываются навсегда через 1 час. Берите лучшее снаряжение.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Гравитационный налог:</strong> Чем ближе вы подлетаете к ядру Solara, тем выше износ механизмов, но тем мощнее плотность ресурсов.</span>
                          </li>
                          <li className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e8d9b0] mt-1.5 shrink-0" />
                            <span><strong>Боссы Бездны:</strong> Древние квантовые стражи охраняют артефакты, дарующие персональные гравитационные щиты.</span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-5 flex justify-center">
                    <div className="relative w-full aspect-square max-w-[280px] rounded-2xl overflow-hidden border border-[#8a5fd1]/30 bg-black/60 shadow-[0_0_20px_rgba(138,95,209,0.15)] flex items-center justify-center">
                      <div className="absolute inset-0 bg-radial-[circle_at_center,transparent_40%,rgba(138,95,209,0.2)_100%] pointer-events-none" />
                      
                      {/* Interactive decorative rotation */}
                      {activeTab === 'gravity' && (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <div className="absolute w-44 h-44 rounded-full border-2 border-dashed border-[#8a5fd1]/30 animate-[spin_12s_linear_infinite]" />
                          <div className="absolute w-28 h-28 rounded-full border border-dashed border-[#e8d9b0]/20 animate-[spin_8s_linear_infinite_reverse]" />
                          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#8a5fd1] to-[#e8d9b0] shadow-[0_0_25px_#8a5fd1] flex items-center justify-center">
                            <Orbit className="w-6 h-6 text-[#050308]" />
                          </div>
                          {/* Floating miniature cubes around center */}
                          <div className="absolute top-1/4 left-1/4 w-3.5 h-3.5 bg-[#e8d9b0] border border-black animate-bounce" />
                          <div className="absolute bottom-1/4 right-1/4 w-4 h-4 bg-[#8a5fd1] border border-black animate-pulse" />
                        </div>
                      )}

                      {activeTab === 'fleet' && (
                        <div className="relative w-full h-full flex items-center justify-center flex-col p-4 text-center">
                          {/* Animated modular ship illustration */}
                          <div className="w-32 h-16 bg-gradient-to-r from-purple-950 to-indigo-900 border border-[#8a5fd1] rounded-lg relative flex items-center justify-center shadow-[0_0_20px_rgba(138,95,209,0.3)] animate-pulse">
                            <div className="absolute -left-2 w-2.5 h-6 bg-[#e8a36e] rounded-l" />
                            <div className="absolute -right-3 w-3 h-3 bg-[#e8d9b0] rounded-r rotate-45" />
                            <span className="font-mono text-[10px] text-[#cfe0f5] uppercase tracking-widest">КОРАБЛЬ-X</span>
                          </div>
                          <span className="text-[10px] font-mono text-[#cfe0f5]/50 mt-4 uppercase">КОНСТРУКТОР КОСМОФЛОТА</span>
                        </div>
                      )}

                      {activeTab === 'resources' && (
                        <div className="relative w-full h-full flex items-center justify-center flex-col">
                          <div className="w-16 h-16 bg-[#e8d9b0]/10 border border-[#e8d9b0] rounded-xl rotate-45 flex items-center justify-center animate-bounce shadow-[0_0_30px_rgba(232,217,176,0.2)]">
                            <Zap className="w-8 h-8 text-[#e8d9b0] -rotate-45" />
                          </div>
                          <span className="text-[10px] font-mono text-[#cfe0f5]/50 mt-6 uppercase">СЫРЬЕ И СИНТЕЗ</span>
                        </div>
                      )}

                      {activeTab === 'singularity' && (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full bg-black border-4 border-[#8a5fd1] shadow-[0_0_40px_#8a5fd1] relative flex items-center justify-center">
                            <span className="absolute w-20 h-20 rounded-full border border-purple-500/20 animate-ping" />
                          </div>
                          <span className="absolute bottom-4 text-[10px] font-mono text-[#cfe0f5]/50 uppercase">ГОРИЗОНТ СОБЫТИЙ</span>
                        </div>
                      )}

                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* INTERACTIVE CELESTIAL ORBITAL MAP */}
          <div className="mb-32">
            <div className="text-center mb-10">
              <span className="text-xs font-mono tracking-[0.2em] text-[#8a5fd1] uppercase block mb-2">ИНТЕРАКТИВНЫЙ НАВИГАТОР</span>
              <h3 className="font-serif text-3xl md:text-4xl font-bold text-[#e8d9b0] tracking-wide">Карта Сектора Solara</h3>
              <p className="text-xs md:text-sm text-[#cfe0f5]/60 max-w-xl mx-auto mt-2 leading-relaxed">
                Нажмите на планетарные узлы на тактическом терминале, чтобы изучить опасность сектора, добываемые астральные ресурсы и координаты входа.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-5xl mx-auto">
              
              {/* Terminal SVG Map (Col 7) */}
              <div className="lg:col-span-7 bg-[#120d1c]/35 rounded-2xl border border-[#8a5fd1]/20 p-4 shadow-[0_4px_30px_rgba(0,0,0,0.4)] relative">
                {/* Tactical radar grid visual decor */}
                <div className="absolute inset-0 bg-[radial-gradient(rgba(138,95,209,0.06)_1px,transparent_1px)] bg-[size:16px_16px] rounded-2xl pointer-events-none" />
                
                <div className="relative aspect-[480/270] w-full border border-[#8a5fd1]/10 bg-black/45 rounded-xl overflow-hidden">
                  
                  {/* Central Black Hole glow effect */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-[#8a5fd1]/20 blur-xl animate-pulse" />
                    <div className="w-5 h-5 rounded-full bg-black border border-[#e8d9b0]/50 shadow-[0_0_15px_#8a5fd1]" />
                  </div>

                  {/* SVG orbits and nodes */}
                  <svg 
                    viewBox="0 0 480 270" 
                    className="absolute inset-0 w-full h-full select-none"
                  >
                    {/* Concentric orbital rings */}
                    <circle cx="240" cy="135" r="55" fill="none" stroke="rgba(138, 95, 209, 0.15)" strokeWidth="1" strokeDasharray="3,3" />
                    <circle cx="240" cy="135" r="95" fill="none" stroke="rgba(138, 95, 209, 0.15)" strokeWidth="1" strokeDasharray="5,5" />
                    <circle cx="240" cy="135" r="140" fill="none" stroke="rgba(138, 95, 209, 0.12)" strokeWidth="1.5" />

                    {/* Orbit lines connecting to planets */}
                    {planets.map(planet => {
                      const isSelected = selectedPlanet === planet.id;
                      return (
                        <g key={`orbit-${planet.id}`}>
                          {/* Simple line from center to planet node */}
                          <line 
                            x1="240" 
                            y1="135" 
                            x2={planet.cx} 
                            y2={planet.cy} 
                            stroke={isSelected ? "rgba(232, 217, 176, 0.2)" : "rgba(138, 95, 209, 0.08)"} 
                            strokeWidth="1" 
                          />
                        </g>
                      );
                    })}

                    {/* Planet Nodes */}
                    {planets.map(planet => {
                      const isSelected = selectedPlanet === planet.id;
                      return (
                        <g 
                          key={planet.id} 
                          className="cursor-pointer group"
                          onClick={() => setSelectedPlanet(planet.id)}
                        >
                          {/* Glowing outer interaction rings */}
                          <circle 
                            cx={planet.cx} 
                            cy={planet.cy} 
                            r={planet.r + (isSelected ? 8 : 4)} 
                            fill="none" 
                            stroke={isSelected ? "#e8d9b0" : planet.color} 
                            strokeWidth={isSelected ? 1.5 : 0.8}
                            className={`transition-all duration-300 ${isSelected ? '' : 'opacity-40 group-hover:opacity-100'}`}
                          />
                          
                          {/* Inner solid body */}
                          <circle 
                            cx={planet.cx} 
                            cy={planet.cy} 
                            r={planet.r} 
                            fill={planet.color} 
                            className="transition-transform duration-300"
                            style={{ 
                              transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                              transformOrigin: `${planet.cx}px ${planet.cy}px`
                            }}
                          />

                          {/* Minimal pixel-art crosshairs inside selected */}
                          {isSelected && (
                            <path 
                              d={`M ${planet.cx - 2} ${planet.cy} L ${planet.cx + 2} ${planet.cy} M ${planet.cx} ${planet.cy - 2} L ${planet.cx} ${planet.cy + 2}`} 
                              stroke="#050308" 
                              strokeWidth="1" 
                            />
                          )}

                          {/* Mini radar scanline for high/extreme hazard */}
                          {(planet.hazard === 'High' || planet.hazard === 'Extreme') && (
                            <circle 
                              cx={planet.cx} 
                              cy={planet.cy} 
                              r={planet.r + 14} 
                              fill="none" 
                              stroke="rgba(239, 68, 68, 0.2)" 
                              strokeWidth="1" 
                              className="animate-ping"
                              style={{ animationDuration: planet.hazard === 'Extreme' ? '1.5s' : '2.5s' }}
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  {/* UI Coordinates HUD */}
                  <div className="absolute bottom-3 left-4 pointer-events-none font-mono text-[9px] text-[#cfe0f5]/40 uppercase space-y-0.5">
                    <div>СЕКТОР: OMEGA-4</div>
                    <div>ДИСТОРСИЯ: +18.42%</div>
                  </div>
                  <div className="absolute top-3 right-4 pointer-events-none font-mono text-[9px] text-[#e8d9b0]/70 uppercase">
                    РАДАР СУПЕРКОМПЬЮТЕРА: ОНЛАЙН
                  </div>
                </div>
              </div>

              {/* Terminal Readout Detail (Col 5) */}
              <div className="lg:col-span-5">
                <AnimatePresence mode="wait">
                  {selectedPlanet ? (
                    (() => {
                      const planet = planets.find(p => p.id === selectedPlanet)!;
                      return (
                        <motion.div
                          key={planet.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.25 }}
                          className="p-6 rounded-2xl border border-[#8a5fd1]/20 bg-[#120d1c]/55 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-mono tracking-wider text-[#e8d9b0] uppercase">Данные Телеметрии</span>
                            <span className={`text-xs font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-black/40 border border-current ${planet.hazardColor}`}>
                              Уровень: {planet.hazard}
                            </span>
                          </div>

                          <h4 className="font-serif text-3xl font-bold text-[#cfe0f5] mb-1">{planet.name}</h4>
                          <span className="text-xs text-[#8a5fd1] font-mono block mb-4">{planet.type}</span>
                          
                          <p className="text-xs md:text-sm text-[#cfe0f5]/85 leading-relaxed mb-6 font-light">
                            {planet.description}
                          </p>

                          <div className="mb-6">
                            <span className="text-[10px] font-mono tracking-widest text-[#cfe0f5]/40 uppercase block mb-2.5">РЕДКИЕ ИСКОПАЕМЫЕ:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {planet.resources.map((res, idx) => (
                                <span 
                                  key={idx} 
                                  className="text-[11px] px-3 py-1 rounded bg-black/50 border border-[#8a5fd1]/10 text-[#e8d9b0]/85 font-mono"
                                >
                                  {res}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="h-px bg-gradient-to-r from-[#8a5fd1]/10 to-transparent mb-4" />

                          <div className="flex items-center justify-between font-mono text-xs text-[#cfe0f5]/55">
                            <span className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#8a5fd1]" />
                              Активных пилотов:
                            </span>
                            <span className="text-[#cfe0f5] font-bold">{planet.players} в игре</span>
                          </div>
                        </motion.div>
                      );
                    })()
                  ) : (
                    <div className="p-8 rounded-2xl border border-dashed border-[#8a5fd1]/20 text-center text-xs text-[#cfe0f5]/40 leading-relaxed font-mono">
                      ВЫБЕРИТЕ ПЛАНЕТАРНЫЙ УЗЕЛ НА РАДАРЕ СЛЕВА ДЛЯ ДЕШИФРОВКИ ДАННЫХ
                    </div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </div>

          {/* BENTO FEATURE GRID */}
          <div className="mb-28">
            <div className="text-center mb-14">
              <span className="text-xs font-mono tracking-[0.2em] text-[#8a5fd1] uppercase block mb-2">ПОЧЕМУ SOLARA PRIME?</span>
              <h3 className="font-serif text-3xl md:text-4xl font-bold text-[#e8d9b0] tracking-wide">Несравненная Архитектура Игрового Мира</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Feature 1 (Col 8) */}
              <div className="md:col-span-8 p-8 rounded-2xl bg-gradient-to-br from-[#120d1c] to-[#0a0710] border border-[#8a5fd1]/20 relative overflow-hidden group hover:border-[#8a5fd1]/55 transition-all duration-300">
                <div className="absolute -bottom-8 -right-8 w-44 h-44 bg-[#8a5fd1]/5 rounded-full blur-2xl group-hover:bg-[#8a5fd1]/10 transition-colors duration-500" />
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 rounded-lg bg-[#8a5fd1]/10 border border-[#8a5fd1]/20 text-[#8a5fd1]">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-purple-400 uppercase">УНИКАЛЬНЫЕ ГЕОМЕТРИИ</span>
                    <h4 className="font-serif text-2xl font-bold text-[#e8d9b0] mt-1 tracking-wide">Сферические миры и Грави-Линзы</h4>
                  </div>
                </div>
                <p className="text-xs md:text-sm text-[#cfe0f5]/75 leading-relaxed max-w-2xl font-light">
                  Мы разработали уникальный плагин на уровне ядра сервера, который генерирует трёхмерные астероиды с собственными центрами масс. Находясь на астероиде, вы ходите по его внешней округлой плоскости, а «низ» всегда находится в геометрическом центре объекта. Это создаёт захватывающие возможности для ведения боя и постройки шахтёрских баз.
                </p>
              </div>

              {/* Feature 2 (Col 4) */}
              <div className="md:col-span-4 p-8 rounded-2xl bg-gradient-to-br from-[#120d1c] to-[#0a0710] border border-[#8a5fd1]/20 relative overflow-hidden group hover:border-[#8a5fd1]/55 transition-all duration-300">
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-[#e8d9b0]/5 rounded-full blur-xl group-hover:bg-[#e8d9b0]/10 transition-colors duration-500" />
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="p-3 rounded-lg bg-[#e8d9b0]/10 border border-[#e8d9b0]/20 text-[#e8d9b0] w-fit mb-4">
                      <Terminal className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono tracking-widest text-[#e8d9b0]/60 uppercase">БЕЗ МОДОВ</span>
                    <h4 className="font-serif text-xl font-bold text-[#cfe0f5] mt-1 mb-3 tracking-wide">Абсолютно Чистый Клиент</h4>
                  </div>
                  <p className="text-xs text-[#cfe0f5]/70 leading-relaxed font-light">
                    Вам не нужно устанавливать тяжелые сборки модов. Всё, что вы видите — звездолёты, приборы кабины пилотов, механика гравитации — работает на стандартном клиенте Java Edition с помощью текстур-пака, автоматически загружаемого при первом подключении.
                  </p>
                </div>
              </div>

              {/* Feature 3 (Col 4) */}
              <div className="md:col-span-4 p-8 rounded-2xl bg-gradient-to-br from-[#120d1c] to-[#0a0710] border border-[#8a5fd1]/20 relative overflow-hidden group hover:border-[#8a5fd1]/55 transition-all duration-300">
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-[#cfe0f5]/5 rounded-full blur-xl group-hover:bg-[#cfe0f5]/10 transition-colors duration-500" />
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="p-3 rounded-lg bg-[#cfe0f5]/10 border border-[#cfe0f5]/20 text-[#cfe0f5] w-fit mb-4">
                      <Shield className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono tracking-widest text-[#cfe0f5]/60 uppercase">ФРАКЦИОННЫЕ БАТАЛИИ</span>
                    <h4 className="font-serif text-xl font-bold text-[#cfe0f5] mt-1 mb-3 tracking-wide">Космический Мир и Завоевания</h4>
                  </div>
                  <p className="text-xs text-[#cfe0f5]/70 leading-relaxed font-light">
                    Создайте свою космическую корпорацию или синдикат наёмников. Объединяйте усилия для постройки оборонных орбитальных баз, оснащённых зенитными плазменными турелями для защиты от рейдеров.
                  </p>
                </div>
              </div>

              {/* Feature 4 (Col 8) */}
              <div className="md:col-span-8 p-8 rounded-2xl bg-gradient-to-br from-[#120d1c] to-[#0a0710] border border-[#8a5fd1]/20 relative overflow-hidden group hover:border-[#8a5fd1]/55 transition-all duration-300">
                <div className="absolute -bottom-8 -right-8 w-44 h-44 bg-[#8a5fd1]/5 rounded-full blur-2xl group-hover:bg-[#8a5fd1]/10 transition-colors duration-500" />
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 rounded-lg bg-[#8a5fd1]/10 border border-[#8a5fd1]/20 text-[#8a5fd1]">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-purple-400 uppercase">ОРБИТАЛЬНЫЙ СИНТЕЗ</span>
                    <h4 className="font-serif text-2xl font-bold text-[#e8d9b0] mt-1 tracking-wide">Сверхзвуковые Генераторы и Варп</h4>
                  </div>
                </div>
                <p className="text-xs md:text-sm text-[#cfe0f5]/75 leading-relaxed max-w-2xl font-light">
                  Разрабатывайте передовые квантовые схемы для улучшения ваших варп-ядер. Каждое варп-ядро позволяет преодолевать миллионы блоков за секунду, делая далекие процедурно генерируемые рубежи доступными для исследования. Стройте центрифуги для выплавки прочного обсидианового композита, используемого для обшивки тяжелых боевых дредноутов.
                </p>
              </div>

            </div>
          </div>

          {/* FINAL CALL TO ACTION */}
          <div className="relative rounded-3xl bg-gradient-to-r from-[#170e28] via-[#0a0710] to-[#120a22] border border-[#e8d9b0]/25 p-10 md:p-16 text-center max-w-4xl mx-auto overflow-hidden shadow-[0_0_50px_rgba(138,95,209,0.15)] group">
            
            {/* Animated background shapes */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#8a5fd1]/5 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-700" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[#e8d9b0]/5 rounded-full blur-2xl pointer-events-none" />

            <span className="text-xs font-mono tracking-[0.3em] text-[#e8d9b0] uppercase block mb-4">НАЧАЛО КВАНТОВОГО ПУТИ</span>
            <h3 className="font-serif text-4xl md:text-6xl font-extrabold text-[#cfe0f5] mb-6 tracking-wide leading-tight">
              Готовы пересечь <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e8d9b0] via-[#cfe0f5] to-[#8a5fd1]">Горизонт Событий?</span>
            </h3>
            <p className="text-xs md:text-sm text-[#cfe0f5]/65 max-w-lg mx-auto leading-relaxed mb-10 font-light">
              Портал Solara Prime уже открыт. Копируйте адрес подключения, заводите реакторы варп-двигателей и вступайте в ряды первых колонистов аномального космоса.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-md mx-auto">
              <button 
                onClick={handleCopyIP}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#8a5fd1] to-[#603e9c] text-white font-serif uppercase tracking-wider text-sm font-semibold hover:shadow-[0_0_30px_rgba(138,95,209,0.5)] transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Server className="w-4 h-4 text-[#e8d9b0]" />
                {copied ? 'IP адрес скопирован!' : 'Войти в игру'}
              </button>
              
              <a 
                href="#scroll-section" 
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className="w-full sm:w-auto px-6 py-4 rounded-xl bg-black/45 border border-[#e8d9b0]/20 text-[#cfe0f5] font-mono text-xs hover:border-[#e8d9b0]/60 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#e8d9b0]" />
                Повторить пролёт
              </a>
            </div>

            {/* Glowing active label under buttons */}
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#cfe0f5]/40 mt-8">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Версия: Java 1.20+ (Поддерживается лаунчерами с лицензией и без)
            </span>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full py-12 bg-[#050308] border-t border-[#8a5fd1]/10 text-center font-mono text-[11px] text-[#cfe0f5]/40 relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            &copy; {new Date().getFullYear()} SolaraMC. Все права защищены. Minecraft является торговой маркой Mojang AB. Мы не связаны с Mojang.
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#e8d9b0] cursor-pointer transition-colors">Политика конфиденциальности</span>
            <span className="hover:text-[#e8d9b0] cursor-pointer transition-colors">Соглашение пилотов</span>
            <span className="hover:text-[#e8d9b0] cursor-pointer transition-colors">Поддержка</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
