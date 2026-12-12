import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NavbarProps {
  brandName?: string;
  navbarStyle?: 'floating' | 'solid';
  showSections?: {
    hero: boolean;
    about: boolean;
    gallery: boolean;
    contact: boolean;
  };
}

export const Navbar: React.FC<NavbarProps> = ({
  brandName = 'SUPTY',
  navbarStyle = 'floating',
  showSections = { hero: true, about: true, gallery: true, contact: true },
}) => {
  const [activeSection, setActiveSection] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = useMemo(
    () =>
      [
        { id: 'home', label: 'Home', visible: showSections.hero },
        { id: 'about', label: 'About', visible: showSections.about },
        { id: 'gallery', label: 'Gallery', visible: showSections.gallery },
        { id: 'contact', label: 'Contact', visible: showSections.contact },
      ].filter((item) => item.visible),
    [showSections.hero, showSections.about, showSections.gallery, showSections.contact]
  );

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(item.id);
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navItems]);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        navbarStyle === 'floating' ? 'px-4 pt-4 sm:px-6' : 'bg-white/80 backdrop-blur-md shadow-sm'
      }`}
    >
      <nav
        className={`mx-auto max-w-5xl flex items-center justify-between px-5 py-3 ${
          navbarStyle === 'floating' ? 'glass-pill rounded-full' : ''
        }`}
      >
        <button
          onClick={() => scrollTo('home')}
          className="flex items-center gap-2 text-2xl font-serif-display font-bold tracking-widest bg-gradient-to-r from-pink-500 via-purple-500 to-rose-400 bg-clip-text text-transparent cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-pink-400" />
          {brandName}
        </button>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`relative px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-rose-700' : 'text-slate-600 hover:text-pink-600'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-200/70 to-purple-200/70 -z-10"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                {item.label}
              </button>
            );
          })}
          <Link
            to="/admin"
            title="Admin Dashboard"
            className="ml-2 p-2 rounded-full text-pink-400 hover:text-pink-600 hover:bg-pink-50 transition-colors"
          >
            <Lock className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/admin"
            title="Admin Dashboard"
            className="p-2 rounded-full text-pink-400 hover:bg-pink-50"
          >
            <Lock className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="p-2 rounded-full text-rose-700 hover:bg-pink-100/60 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="md:hidden mt-2 mx-auto max-w-5xl glass-card rounded-3xl p-4 flex flex-col gap-2"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`w-full text-left px-4 py-3 rounded-2xl text-base font-medium transition-colors ${
                  activeSection === item.id
                    ? 'bg-gradient-to-r from-pink-100 to-purple-100 text-rose-700'
                    : 'text-slate-700 hover:bg-pink-50/70'
                }`}
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
