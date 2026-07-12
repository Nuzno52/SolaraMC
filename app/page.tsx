'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Server, Check, Copy, ChevronDown, Sparkles, Compass, Zap, Shield, Orbit, Users, ArrowDown, Globe, Terminal, RefreshCw } from 'lucide-react';

type Phase = 'idle' | 'playing' | 'info' | 'landing';

const StarsBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const stars: { x: number; y: number; radius: number; opacity: number }[] = [];
    const initStars = () => {
      stars.length = 0;
      for (let i = 0; i < 250; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.5,
          opacity: Math.random() * 0.8 + 0.2,
        });
      }
    };

    const setCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initStars();
    };

    window.addEventListener('resize', setCanvasSize);
    setCanvasSize();

    const drawStars = () => {
      ctx.clearRect(0, 0, width, height);
      stars.forEach((star) => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(207, 224, 245, ${star.opacity})`;
        ctx.fill();
      });
    };

    const comets: { x: number; y: number; length: number; speed: number; opacity: number; angle: number; thickness: number }[] = [];
    let cometTimeout: NodeJS.Timeout;
    
    const spawnComet = () => {
      comets.push({
        x: Math.random() * width * 1.2,
        y: -100,
        length: Math.random() * 80 + 40,
        speed: Math.random() * 2 + 2,
        opacity: 1,
        angle: Math.PI / 4 + (Math.random() * 0.1 - 0.05),
        thickness: Math.random() * 1.5 + 0.5
      });
      
      const nextSpawnTime = Math.random() * 4000 + 1000;
      cometTimeout = setTimeout(spawnComet, nextSpawnTime);
    };

    cometTimeout = setTimeout(spawnComet, 1000);

    const animate = () => {
      drawStars();

      for (let i = comets.length - 1; i >= 0; i--) {
        const comet = comets[i];
        
        ctx.beginPath();
        const tailX = comet.x - Math.cos(comet.angle) * comet.length;
        const tailY = comet.y - Math.sin(comet.angle) * comet.length;
        
        ctx.moveTo(comet.x, comet.y);
        ctx.lineTo(tailX, tailY);
        
        const gradient = ctx.createLinearGradient(comet.x, comet.y, tailX, tailY);
        gradient.addColorStop(0, `rgba(232, 217, 176, ${comet.opacity})`);
        gradient.addColorStop(1, `rgba(232, 217, 176, 0)`);
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = comet.thickness;
        ctx.lineCap = 'round';
        ctx.stroke();

        comet.x += Math.cos(comet.angle) * comet.speed * 4;
        comet.y += Math.sin(comet.angle) * comet.speed * 4;
        comet.opacity -= 0.003;

        if (comet.opacity <= 0 || comet.x < -200 || comet.y > height + 200) {
          comets.splice(i, 1);
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', setCanvasSize);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(cometTimeout);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[1]" />;
};

export default function Page() {
  const [phase, setPhase] = useState<Phase>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'gravity' | 'fleet' | 'resources' | 'singularity'>('gravity');
  
  const targetSpeedRef = useRef(2.0);
  const currentSpeedRef = useRef(2.0);

  const handleCopyIP = () => {
    navigator.clipboard.writeText('play.solaramc.ru');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    let lastTime = performance.now();
    let frameId: number;

    const loop = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      if (phase === 'playing' && videoRef.current) {
        const video = videoRef.current;
        
        targetSpeedRef.current += (2.0 - targetSpeedRef.current) * 2.0 * delta;
        currentSpeedRef.current += (targetSpeedRef.current - currentSpeedRef.current) * 5.0 * delta;

        const speed = currentSpeedRef.current;

        if (speed >= 0.1) {
          if (video.paused) video.play().catch(() => {});
          video.playbackRate = Math.min(16.0, speed);
        } else {
          if (!video.paused) video.pause();
          video.currentTime = Math.max(0, video.currentTime + speed * delta);
          
          if (video.currentTime <= 0) {
            setPhase('idle');
            targetSpeedRef.current = 2.0;
            currentSpeedRef.current = 2.0;
          }
        }
      }
      
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [phase]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 0) {
        if (phase === 'idle') {
          setPhase('playing');
          targetSpeedRef.current = 2.0;
          currentSpeedRef.current = 2.0;
        } else if (phase === 'playing') {
          targetSpeedRef.current = Math.min(16.0, targetSpeedRef.current + e.deltaY * 0.05);
        } else if (phase === 'info') {
          setPhase('landing');
        }
      } else if (e.deltaY < 0) {
        if (phase === 'playing') {
          targetSpeedRef.current = Math.max(-10.0, targetSpeedRef.current + e.deltaY * 0.05);
        } else if (phase === 'info') {
          setPhase('playing');
          targetSpeedRef.current = -5.0;
          currentSpeedRef.current = -5.0;
        } else if (phase === 'landing') {
          if (window.scrollY <= 0) {
            setPhase('info');
          }
        }
      }
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      const deltaY = touchStartY - e.touches[0].clientY;
      touchStartY = e.touches[0].clientY; // update continuous delta

      if (deltaY > 0) {
        if (phase === 'idle') {
          setPhase('playing');
          targetSpeedRef.current = 2.0;
          currentSpeedRef.current = 2.0;
        } else if (phase === 'playing') {
          targetSpeedRef.current = Math.min(16.0, targetSpeedRef.current + deltaY * 0.2);
        } else if (phase === 'info') {
          setPhase('landing');
        }
      } else if (deltaY < 0) {
        if (phase === 'playing') {
          targetSpeedRef.current = Math.max(-10.0, targetSpeedRef.current + deltaY * 0.2);
        } else if (phase === 'info') {
          setPhase('playing');
          targetSpeedRef.current = -5.0;
          currentSpeedRef.current = -5.0;
        } else if (phase === 'landing') {
          if (window.scrollY <= 0) {
            setPhase('info');
          }
        }
      }
    };

    if (phase !== 'landing') {
      window.addEventListener('wheel', handleWheel, { passive: true });
      window.addEventListener('touchstart', handleTouchStart, { passive: true });
      window.addEventListener('touchmove', handleTouchMove, { passive: true });
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      document.body.style.overflow = 'auto';
    };
  }, [phase]);

  const onVideoEnded = () => {
    setPhase('info');
  };

  return (
    <div className="relative min-h-screen bg-[#050308] text-[#cfe0f5] font-sans selection:bg-[#8a5fd1] selection:text-white">
      <StarsBackground />
      
      {/* HERO SECTION */}
      <section className="relative w-full h-screen overflow-hidden">
        {/* Background Video */}
        <video
          ref={videoRef}
          src="/Camera_flies_through_space.mp4"
          muted
          playsInline
          onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 2.0; }}
          onEnded={onVideoEnded}
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-100"
        />
        
        {/* Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050308_100%)] pointer-events-none z-0" />
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#050308] to-transparent z-10" />

        <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
          {/* Animated Title */}
          <motion.div
            layout
            initial={false}
            animate={{
              top: phase === 'idle' || phase === 'playing' ? '50%' : '3rem',
              left: phase === 'idle' || phase === 'playing' ? '50%' : '3rem',
              x: phase === 'idle' || phase === 'playing' ? '-50%' : '0%',
              y: phase === 'idle' || phase === 'playing' ? '-50%' : '0%',
              scale: phase === 'idle' || phase === 'playing' ? 1 : 0.6,
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            className="absolute flex flex-col items-center sm:items-start origin-top-left"
          >
            <AnimatePresence>
              {(phase === 'idle' || phase === 'playing') && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="font-mono text-xs tracking-[0.4em] text-[#8a5fd1] uppercase mb-4 text-center sm:text-left"
                >
                  Космическая Одиссея
                </motion.div>
              )}
            </AnimatePresence>
            
            <motion.h1 
              layout 
              className="font-space font-bold text-[#e8d9b0] drop-shadow-[0_0_15px_rgba(232,217,176,0.3)] text-6xl md:text-8xl lg:text-9xl tracking-[0.1em] text-center sm:text-left whitespace-nowrap"
            >
              SOLARA
            </motion.h1>
          </motion.div>

          {/* Prompt to start video */}
          <AnimatePresence>
            {phase === 'idle' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-16 inset-x-0 flex flex-col items-center justify-center text-center space-y-4"
              >
                <span className="font-mono text-xs tracking-widest uppercase text-[#cfe0f5]/60">
                  Крутаните вниз для запуска
                </span>
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="w-8 h-12 rounded-full border border-[#cfe0f5]/30 flex items-center justify-center bg-black/20 backdrop-blur-sm"
                >
                  <ChevronDown className="w-4 h-4 text-[#e8d9b0]" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Left Side Info Panel */}
          <AnimatePresence>
            {(phase === 'info' || phase === 'landing') && (
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                className="absolute top-[35%] left-8 md:left-12 max-w-sm p-6 md:p-8 rounded-2xl bg-[#120d1c]/80 backdrop-blur-md border border-[#8a5fd1]/30 shadow-[0_0_40px_rgba(138,95,209,0.2)] pointer-events-auto"
              >
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#e8d9b0] uppercase">
                    Системы активированы
                  </span>
                </div>
                
                <h3 className="font-space text-2xl font-bold text-white mb-2">Добро пожаловать</h3>
                <p className="font-sans text-sm text-[#cfe0f5]/70 leading-relaxed mb-6 font-light">
                  Квантовый туннель стабилен. Ваш корабль готов к исследованию новых миров с изменённой гравитацией.
                </p>

                <div className="space-y-3 font-mono text-xs mb-6 border-y border-[#8a5fd1]/20 py-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[#cfe0f5]/50">IP Адрес:</span>
                    <span className="text-[#e8d9b0]">play.solaramc.ru</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#cfe0f5]/50">Версия:</span>
                    <span className="text-white">1.20+ (PC)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#cfe0f5]/50">Онлайн:</span>
                    <span className="text-emerald-400">276 Пилотов</span>
                  </div>
                </div>

                <button
                  onClick={handleCopyIP}
                  className="w-full py-3 rounded-xl bg-[#8a5fd1] hover:bg-[#6e46b3] text-white font-space uppercase text-sm tracking-wider font-semibold transition-colors flex justify-center items-center gap-2"
                >
                  <Server className="w-4 h-4" />
                  {copied ? 'СКОПИРОВАНО!' : 'СКОПИРОВАТЬ IP'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Prompt to scroll to landing */}
          <AnimatePresence>
            {phase === 'info' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 1 }}
                className="absolute bottom-12 inset-x-0 flex flex-col items-center text-center space-y-3"
              >
                <span className="font-mono text-xs tracking-widest text-[#cfe0f5]/50 uppercase">
                  Продолжайте скроллить
                </span>
                <motion.div
                  animate={{ y: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <ArrowDown className="w-4 h-4 text-[#8a5fd1]" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* LANDING CONTENT */}
      {phase === 'landing' && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-30"
        >
          <section className="max-w-6xl mx-auto px-6 py-24 md:py-32">
            <div className="text-center mb-20">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#8a5fd1]/10 border border-[#8a5fd1]/30 font-mono text-xs text-[#e8d9b0] uppercase tracking-widest mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Хроники Аномалии
              </div>
              <h2 className="font-space text-4xl md:text-5xl font-bold mb-6 text-white">
                За гранью привычного
              </h2>
              <p className="font-sans text-lg text-[#cfe0f5]/70 max-w-2xl mx-auto leading-relaxed font-light">
                В Solara классическое выживание Minecraft разрушено. Парите на квантовых джетпаках, стройте базы вниз головой благодаря искривлению гравитации и собирайте флот.
              </p>
            </div>

            {/* Feature Tabs */}
            <div className="mb-12">
              <div className="flex flex-wrap justify-center gap-4 mb-12">
                {[
                  { id: 'gravity', label: 'Гравитация', icon: Orbit },
                  { id: 'fleet', label: 'Звёздный Флот', icon: Compass },
                  { id: 'resources', label: 'Ресурсы', icon: Zap },
                  { id: 'singularity', label: 'Сингулярность', icon: Shield }
                ].map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-2 px-6 py-3 rounded-full font-space text-sm tracking-wide transition-all ${
                        isActive 
                          ? 'bg-[#8a5fd1] text-white shadow-[0_0_20px_rgba(138,95,209,0.4)]'
                          : 'bg-[#120d1c] border border-[#8a5fd1]/20 text-[#cfe0f5]/60 hover:text-white hover:border-[#8a5fd1]/50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="p-8 md:p-12 rounded-3xl bg-[#120d1c]/50 border border-[#8a5fd1]/20 backdrop-blur-sm min-h-[300px] flex items-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center w-full"
                  >
                    <div>
                      {activeTab === 'gravity' && (
                        <>
                          <h3 className="font-space text-3xl font-bold text-white mb-4">Нарушение Физики</h3>
                          <p className="font-sans text-[#cfe0f5]/70 leading-relaxed font-light mb-6">
                            Используйте генераторы полей, чтобы изменить вектор притяжения. Ходите по стенам, стройте орбитальные станции без опор и летайте между осколками планет.
                          </p>
                        </>
                      )}
                      {activeTab === 'fleet' && (
                        <>
                          <h3 className="font-space text-3xl font-bold text-white mb-4">Проектирование Кораблей</h3>
                          <p className="font-sans text-[#cfe0f5]/70 leading-relaxed font-light mb-6">
                            Создавайте полноценные подвижные крейсеры из блоков. Установите варп-двигатели, турели и щиты для участия в масштабных космических битвах фракций.
                          </p>
                        </>
                      )}
                      {activeTab === 'resources' && (
                        <>
                          <h3 className="font-space text-3xl font-bold text-white mb-4">Астральная Химия</h3>
                          <p className="font-sans text-[#cfe0f5]/70 leading-relaxed font-light mb-6">
                            Добывайте тёмную материю и люминит в условиях жесткого вакуума. Стройте перерабатывающие комплексы для создания продвинутого снаряжения.
                          </p>
                        </>
                      )}
                      {activeTab === 'singularity' && (
                        <>
                          <h3 className="font-space text-3xl font-bold text-white mb-4">Горизонт Событий</h3>
                          <p className="font-sans text-[#cfe0f5]/70 leading-relaxed font-light mb-6">
                            Погружайтесь в процедурно-генерируемые разломы вблизи чёрной дыры. Временные подземелья полны древних артефактов и стражей бездны.
                          </p>
                        </>
                      )}
                    </div>
                    <div className="flex justify-center">
                      <div className="w-full max-w-sm aspect-square rounded-full border border-[#8a5fd1]/20 bg-[radial-gradient(circle_at_center,rgba(138,95,209,0.1)_0%,transparent_70%)] flex items-center justify-center relative">
                        <div className="w-32 h-32 rounded-full border border-dashed border-[#e8d9b0]/40 animate-[spin_10s_linear_infinite]" />
                        <div className="absolute w-16 h-16 bg-[#8a5fd1] rounded-full blur-xl opacity-50 animate-pulse" />
                        <Orbit className="absolute w-8 h-8 text-[#e8d9b0]/80" />
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* BENTO FEATURE GRID */}
            <div className="mb-28">
              <div className="text-center mb-14">
                <span className="text-xs font-mono tracking-[0.2em] text-[#8a5fd1] uppercase block mb-2">ПОЧЕМУ SOLARA PRIME?</span>
                <h3 className="font-space text-3xl md:text-4xl font-bold text-[#e8d9b0] tracking-wide">Несравненная Архитектура Мира</h3>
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
                      <h4 className="font-space text-2xl font-bold text-[#e8d9b0] mt-1 tracking-wide">Сферические миры и Грави-Линзы</h4>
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
                      <h4 className="font-space text-xl font-bold text-[#cfe0f5] mt-1 mb-3 tracking-wide">Абсолютно Чистый Клиент</h4>
                    </div>
                    <p className="text-xs text-[#cfe0f5]/70 leading-relaxed font-light">
                      Вам не нужно устанавливать тяжелые сборки модов. Всё работает на стандартном клиенте Java Edition с помощью ресурспака.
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
                      <h4 className="font-space text-xl font-bold text-[#cfe0f5] mt-1 mb-3 tracking-wide">Космический Мир</h4>
                    </div>
                    <p className="text-xs text-[#cfe0f5]/70 leading-relaxed font-light">
                      Создайте свою космическую корпорацию или синдикат наёмников. Объединяйте усилия для постройки оборонных орбитальных баз.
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
                      <h4 className="font-space text-2xl font-bold text-[#e8d9b0] mt-1 tracking-wide">Сверхзвуковые Генераторы и Варп</h4>
                    </div>
                  </div>
                  <p className="text-xs md:text-sm text-[#cfe0f5]/75 leading-relaxed max-w-2xl font-light">
                    Разрабатывайте передовые квантовые схемы для улучшения ваших варп-ядер. Каждое варп-ядро позволяет преодолевать миллионы блоков за секунду, делая далекие рубежи доступными для исследования. Стройте центрифуги для выплавки прочного обсидианового композита.
                  </p>
                </div>
              </div>
            </div>

            {/* FINAL CALL TO ACTION */}
            <div className="relative rounded-3xl bg-gradient-to-r from-[#170e28] via-[#0a0710] to-[#120a22] border border-[#e8d9b0]/25 p-10 md:p-16 text-center max-w-4xl mx-auto overflow-hidden shadow-[0_0_50px_rgba(138,95,209,0.15)] group">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#8a5fd1]/5 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[#e8d9b0]/5 rounded-full blur-2xl pointer-events-none" />

              <span className="text-xs font-mono tracking-[0.3em] text-[#e8d9b0] uppercase block mb-4">НАЧАЛО КВАНТОВОГО ПУТИ</span>
              <h3 className="font-space text-4xl md:text-6xl font-bold text-[#cfe0f5] mb-6 tracking-wide leading-tight">
                Готовы пересечь <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e8d9b0] via-[#cfe0f5] to-[#8a5fd1]">Горизонт Событий?</span>
              </h3>
              <p className="text-xs md:text-sm text-[#cfe0f5]/65 max-w-lg mx-auto leading-relaxed mb-10 font-light">
                Портал Solara Prime уже открыт. Копируйте адрес подключения, заводите реакторы варп-двигателей и вступайте в ряды первых колонистов аномального космоса.
              </p>

              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-md mx-auto">
                <button 
                  onClick={handleCopyIP}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#8a5fd1] to-[#603e9c] text-white font-space uppercase tracking-wider text-sm font-bold hover:shadow-[0_0_30px_rgba(138,95,209,0.5)] transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Server className="w-4 h-4 text-[#e8d9b0]" />
                  {copied ? 'IP скопирован!' : 'Войти в игру'}
                </button>
                
                <button 
                  onClick={() => {
                    setPhase('idle');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="w-full sm:w-auto px-6 py-4 rounded-xl bg-black/45 border border-[#e8d9b0]/20 text-[#cfe0f5] font-mono text-xs hover:border-[#e8d9b0]/60 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#e8d9b0]" />
                  Повторить пролёт
                </button>
              </div>

              <span className="inline-flex items-center justify-center gap-1.5 font-mono text-[10px] text-[#cfe0f5]/40 mt-8 relative z-10 w-full text-center">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                <span>Версия: Java 1.20+ (Поддерживается лаунчерами с лицензией и без)</span>
              </span>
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
        </motion.div>
      )}
    </div>
  );
}
