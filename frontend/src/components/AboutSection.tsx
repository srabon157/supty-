import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Heart, Sparkles, Quote, MapPin, Calendar, Star } from 'lucide-react';
import { SiteSettings } from '../types';

interface AboutSectionProps {
  settings: SiteSettings;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ settings }) => {
  return (
    <section id="about" className="relative py-24 px-4 sm:px-6 z-10">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-3"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full glass-pill text-xs font-semibold uppercase tracking-widest text-purple-600">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            Get To Know Me
          </span>
          <h2 className="text-4xl sm:text-5xl font-serif-display font-bold bg-gradient-to-r from-rose-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            About Me
          </h2>
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Personal Identity Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center text-white shadow-md">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-serif-display font-bold text-rose-900">
                  {settings.fullName}
                </h3>
                {settings.nickname && (
                  <p className="text-xs text-pink-500 font-medium">Nickname: {settings.nickname}</p>
                )}
              </div>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <div className="p-3.5 rounded-2xl bg-white/55 border border-white/80">
                <span className="text-xs uppercase tracking-wider text-pink-500 font-semibold block">
                  University
                </span>
                <span className="font-medium text-slate-800">{settings.university}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/55 border border-white/80">
                  <span className="text-xs uppercase tracking-wider text-purple-500 font-semibold block">
                    Department
                  </span>
                  <span className="font-medium text-slate-800">{settings.department}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/55 border border-white/80">
                  <span className="text-xs uppercase tracking-wider text-sky-500 font-semibold block">
                    Degree
                  </span>
                  <span className="font-medium text-slate-800">{settings.degree}</span>
                </div>
              </div>

              {(settings.location || settings.birthday) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {settings.location && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 text-xs text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-rose-400" />
                      {settings.location}
                    </span>
                  )}
                  {settings.birthday && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 text-xs text-slate-700">
                      <Calendar className="w-3.5 h-3.5 text-purple-400" />
                      {settings.birthday}
                    </span>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          {/* Bio, Hobbies & Favorites */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-7 space-y-6"
          >
            {/* About Me Bio */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-3">
              <h3 className="text-xl font-serif-display font-bold text-rose-900 flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-500 fill-pink-400/40" />
                My Story
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                {settings.aboutMe}
              </p>
            </div>

            {/* Hobbies & Favorite Things */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="glass-card rounded-3xl p-6 space-y-3">
                <h4 className="text-lg font-serif-display font-bold text-purple-900 flex items-center gap-2">
                  <Star className="w-4 h-4 text-purple-500 fill-purple-300" />
                  My Hobbies
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(settings.hobbies || []).map((hobby, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-pink-100/80 to-purple-100/80 text-rose-800 text-xs font-medium border border-white"
                    >
                      {hobby}
                    </span>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-3xl p-6 space-y-3">
                <h4 className="text-lg font-serif-display font-bold text-rose-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pink-500" />
                  My Favorite Things
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(settings.favoriteThings || []).map((fav, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-sky-100/80 to-pink-100/80 text-purple-900 text-xs font-medium border border-white"
                    >
                      {fav}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Personal Quote */}
        {settings.personalQuote && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-3xl p-8 text-center max-w-3xl mx-auto relative"
          >
            <Quote className="w-8 h-8 text-pink-300 mx-auto mb-3" />
            <p className="text-xl sm:text-2xl font-serif-display italic text-rose-900/90 leading-relaxed">
              "{settings.personalQuote}"
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};
