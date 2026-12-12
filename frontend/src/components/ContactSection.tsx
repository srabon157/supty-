import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Send, Heart, Sparkles, ExternalLink, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { SiteSettings } from '../types';

interface ContactSectionProps {
  settings: SiteSettings;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await api.post('/public/contact', form);
      setSent(true);
      setForm({ name: '', email: '', message: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const showForm = settings.enableContactForm !== false;

  return (
    <section id="contact" className="relative py-24 px-4 sm:px-6 z-10">
      <div className="max-w-5xl mx-auto space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-3"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full glass-pill text-xs font-semibold uppercase tracking-widest text-purple-600">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            Stay In Touch
          </span>
          <h2 className="text-4xl sm:text-5xl font-serif-display font-bold bg-gradient-to-r from-rose-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Connect With Me
          </h2>
        </motion.div>

        <div className={`grid grid-cols-1 ${showForm ? 'lg:grid-cols-12' : 'max-w-xl mx-auto'} gap-8`}>
          {/* Socials & Email */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className={`${showForm ? 'lg:col-span-5' : ''} glass-card rounded-3xl p-6 sm:p-8 space-y-5 flex flex-col justify-between`}
          >
            <div className="space-y-4">
              <h3 className="text-2xl font-serif-display font-bold text-rose-900">Say Hello</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Feel free to reach out or follow my journey on social media.
              </p>

              <div className="space-y-3 pt-2">
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/65 hover:bg-white transition-all border border-white text-slate-700"
                  >
                    <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-500 flex items-center justify-center">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] uppercase tracking-wider text-pink-500 font-semibold block">
                        Email
                      </span>
                      <span className="text-sm font-medium truncate block">{settings.email}</span>
                    </div>
                  </a>
                )}

                {settings.facebook && (
                  <a
                    href={settings.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white/65 hover:bg-white transition-all border border-white text-slate-700"
                  >
                    <span className="font-medium text-sm">Facebook</span>
                    <ExternalLink className="w-4 h-4 text-purple-400" />
                  </a>
                )}

                {settings.instagram && (
                  <a
                    href={settings.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white/65 hover:bg-white transition-all border border-white text-slate-700"
                  >
                    <span className="font-medium text-sm">Instagram</span>
                    <ExternalLink className="w-4 h-4 text-pink-400" />
                  </a>
                )}

                {(settings.otherLinks || [])
                  .filter((l) => l.enabled && l.url)
                  .map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-white/65 hover:bg-white transition-all border border-white text-slate-700"
                    >
                      <span className="font-medium text-sm">{link.platform}</span>
                      <ExternalLink className="w-4 h-4 text-sky-400" />
                    </a>
                  ))}
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          {showForm && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8"
            >
              {sent ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-pink-500" />
                  <h4 className="text-2xl font-serif-display font-bold text-rose-900">
                    Message Sent!
                  </h4>
                  <p className="text-sm text-slate-600 max-w-sm">
                    Thank you for your sweet note. Your message has been saved.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className="mt-2 px-5 py-2 rounded-full bg-pink-100 text-rose-700 text-sm font-medium hover:bg-pink-200 transition-colors cursor-pointer"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="text-2xl font-serif-display font-bold text-rose-900">
                    Leave a Note
                  </h3>
                  {error && (
                    <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-xl">{error}</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your name"
                        className="w-full px-4 py-3 rounded-2xl bg-white/75 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Your Email
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-2xl bg-white/75 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Write something lovely..."
                      className="w-full px-4 py-3 rounded-2xl bg-white/75 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400 text-white font-medium shadow-lg shadow-pink-300/40 hover:shadow-xl hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </div>

        <footer className="pt-12 text-center text-xs sm:text-sm text-slate-500 flex items-center justify-center gap-1.5">
          <span>Crafted with</span>
          <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
          <span>for {settings.fullName || 'Zaysha Jahan Supty'}</span>
        </footer>
      </div>
    </section>
  );
};
