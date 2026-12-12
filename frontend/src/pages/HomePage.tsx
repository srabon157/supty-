import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { SiteSettings } from '../types';
import { Dreamy3DScene } from '../components/Dreamy3DScene';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { GallerySection } from '../components/GallerySection';
import { ContactSection } from '../components/ContactSection';

const defaultSettings: SiteSettings = {
  fullName: 'Zaysha Jahan Supty',
  nickname: 'Supty',
  university: 'Stamford University Bangladesh',
  department: 'Business Administration',
  degree: 'Bachelor of Business Administration (BBA)',
  birthday: '',
  location: 'Dhaka, Bangladesh',
  aboutMe:
    'Welcome to my little corner of the internet. I am a dreamer who loves capturing soft moments, sunlit afternoons, and the quiet magic of everyday life.',
  hobbies: ['Photography', 'Journaling', 'Music', 'Aesthetic Cafes'],
  favoriteThings: ['Pastel Sunsets', 'Butterflies', 'Fresh Flowers', 'Warm Coffee'],
  personalQuote: 'Every picture tells a story, and every moment becomes a beautiful memory.',
  heroWelcome: 'Welcome to My Little World',
  heroSubtitle: 'Every picture tells a story, and every moment becomes a beautiful memory.',
  profileImageUrl: '/uploads/profile-default.jpg',
  themePreset: 'dreamy-pink',
  primaryColor: '#f472b6',
  secondaryColor: '#c084fc',
  accentColor: '#7dd3fc',
  backgroundGradient: 'linear-gradient(135deg, #fff1f5 0%, #f5f3ff 45%, #e0f2fe 100%)',
  fontFamily: 'Cormorant Garamond',
  enableButterflies: true,
  enableFlowers: true,
  enableHearts: true,
  enableSparkles: true,
  enableAnimations: true,
  animationIntensity: 'dreamy',
  buttonStyle: 'pill',
  galleryLayout: 'masonry',
  navbarStyle: 'floating',
  showSections: { hero: true, about: true, gallery: true, contact: true },
  email: 'hello@supty.world',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  otherLinks: [],
  enableContactForm: true,
  enableAnalytics: true,
  visitorCount: 0,
};

export const HomePage: React.FC = () => {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);

  useEffect(() => {
    api
      .get('/public/site?visit=true')
      .then((res) => {
        if (res.data?.settings) {
          setSettings({ ...defaultSettings, ...res.data.settings });
        }
      })
      .catch(() => {
        // Fallback to defaultSettings if backend is offline
      });
  }, []);

  return (
    <div
      style={{
        background: settings.backgroundGradient,
        fontFamily: `'${settings.fontFamily || 'Quicksand'}', sans-serif`,
      }}
      className="min-h-screen relative overflow-x-hidden"
    >
      <Dreamy3DScene
        enableButterflies={settings.enableButterflies}
        enableFlowers={settings.enableFlowers}
        enableHearts={settings.enableHearts}
        enableSparkles={settings.enableSparkles}
        enableAnimations={settings.enableAnimations}
        intensity={settings.animationIntensity}
        primaryColor={settings.primaryColor}
        secondaryColor={settings.secondaryColor}
        accentColor={settings.accentColor}
      />

      <Navbar
        brandName={settings.nickname?.toUpperCase() || 'SUPTY'}
        navbarStyle={settings.navbarStyle}
        showSections={settings.showSections}
      />

      <main className="relative z-10">
        {settings.showSections.hero && <HeroSection settings={settings} />}
        {settings.showSections.about && <AboutSection settings={settings} />}
        {settings.showSections.gallery && <GallerySection settings={settings} />}
        {settings.showSections.contact && <ContactSection settings={settings} />}
      </main>
    </div>
  );
};
