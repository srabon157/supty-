import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Sparkles, Heart, ArrowDown } from 'lucide-react';
import { SiteSettings } from '../types';
import { resolveImageUrl } from '../api/client';

interface HeroSectionProps {
  settings: SiteSettings;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ settings }) => {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settings.enableAnimations || !badgeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(badgeRef.current, {
        y: -6,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });
    return () => ctx.revert();
  }, [settings.enableAnimations]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 14, rotateY: x * 14 });
  };

  const handleMouseLeave = () => setTilt({ rotateX: 0, rotateY: 0 });

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const btnRadius =
    settings.buttonStyle === 'pill'
      ? 'rounded-full'
      : settings.buttonStyle === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl backdrop-blur-md';

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-28 pb-16 px-4 sm:px-6 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center z-10">
        {/* Left Text Column */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="lg:col-span-7 text-center lg:text-left space-y-6 order-2 lg:order-1"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-xs sm:text-sm font-medium text-rose-600 tracking-wide">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span>{settings.heroWelcome || 'Welcome to My Little World'}</span>
          </div>

          <h1
            style={{
              backgroundImage: `linear-gradient(90deg, ${settings.primaryColor || '#f472b6'}, ${settings.secondaryColor || '#c084fc'}, ${settings.primaryColor || '#f472b6'})`,
            }}
            className="text-4xl sm:text-6xl lg:text-7xl font-serif-display font-bold leading-tight bg-clip-text text-transparent drop-shadow-sm"
          >
            {settings.fullName || 'Zaysha Jahan Supty'}
          </h1>

          <p className="text-base sm:text-xl text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-light italic">
            "{settings.heroSubtitle ||
              'Every picture tells a story, and every moment becomes a beautiful memory.'}"
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
            {settings.showSections.gallery && (
              <button
                onClick={() => scrollTo('gallery')}
                style={{
                  backgroundImage: `linear-gradient(90deg, ${settings.primaryColor || '#f472b6'}, ${settings.secondaryColor || '#c084fc'})`,
                }}
                className={`${btnRadius} px-7 py-3.5 text-white font-medium shadow-lg shadow-pink-300/40 hover:shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2`}
              >
                <Heart className="w-4 h-4 fill-white/80" />
                Explore My Gallery
              </button>
            )}
            {settings.showSections.about && (
              <button
                onClick={() => scrollTo('about')}
                className={`${btnRadius} px-7 py-3.5 glass-pill text-rose-700 font-medium hover:bg-white/85 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2`}
              >
                About Me
                <ArrowDown className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Right 3D Profile Photo Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15 }}
          className="lg:col-span-5 flex justify-center order-1 lg:order-2"
        >
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1000 }}
            className="relative w-72 h-88 sm:w-84 sm:h-[420px]"
          >
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-pink-300/50 via-purple-300/40 to-sky-200/50 blur-2xl animate-pulse" />

            <motion.div
              animate={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="relative w-full h-full rounded-[2.2rem] p-3 glass-card shadow-2xl"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="w-full h-full rounded-[1.7rem] overflow-hidden relative">
                <img
                  src={resolveImageUrl(settings.profileImageUrl)}
                  alt={settings.fullName}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-rose-900/20 via-transparent to-transparent" />
              </div>

              <div
                ref={badgeRef}
                style={{ transform: 'translateZ(30px)' }}
                className="absolute -bottom-3 -right-3 px-4 py-2 rounded-full glass-pill text-xs font-semibold text-rose-600 flex items-center gap-1.5 shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                {settings.nickname || 'Supty'}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
