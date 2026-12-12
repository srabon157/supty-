import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, Star, X, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { api, resolveImageUrl } from '../api/client';
import { Album, Photo, SiteSettings } from '../types';

interface GallerySectionProps {
  settings: SiteSettings;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ settings }) => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [search, setSearch] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fetchGallery = useCallback(async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (selectedAlbum !== 'all') params.albumId = selectedAlbum;
      if (onlyFeatured) params.featured = 'true';
      if (search.trim()) params.search = search.trim();

      const res = await api.get('/public/gallery', { params });
      setPhotos(res.data.photos || []);
      setAlbums(res.data.albums || []);
    } catch (err) {
      console.error('Failed to load gallery:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedAlbum, onlyFeatured, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchGallery();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchGallery]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((prev) => (prev !== null ? (prev + 1) % photos.length : null));
      if (e.key === 'ArrowLeft')
        setLightboxIndex((prev) => (prev !== null ? (prev - 1 + photos.length) % photos.length : null));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, photos.length]);

  const layoutClass =
    settings.galleryLayout === 'grid'
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
      : settings.galleryLayout === 'polaroid'
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8'
      : 'columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6';

  return (
    <section id="gallery" className="relative py-24 px-4 sm:px-6 z-10">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-3"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full glass-pill text-xs font-semibold uppercase tracking-widest text-rose-600">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            Captured Memories
          </span>
          <h2 className="text-4xl sm:text-5xl font-serif-display font-bold bg-gradient-to-r from-rose-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            My Photo Gallery
          </h2>
        </motion.div>

        {/* Search & Filter Controls */}
        <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedAlbum('all')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                selectedAlbum === 'all'
                  ? 'bg-gradient-to-r from-pink-400 to-purple-400 text-white shadow-md'
                  : 'bg-white/60 text-slate-700 hover:bg-white'
              }`}
            >
              All Photos
            </button>
            {albums.map((album) => (
              <button
                key={album._id}
                onClick={() => setSelectedAlbum(album._id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  selectedAlbum === album._id
                    ? 'bg-gradient-to-r from-pink-400 to-purple-400 text-white shadow-md'
                    : 'bg-white/60 text-slate-700 hover:bg-white'
                }`}
              >
                {album.name}
              </button>
            ))}
            <button
              onClick={() => setOnlyFeatured(!onlyFeatured)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                onlyFeatured
                  ? 'bg-amber-400 text-white shadow-md'
                  : 'bg-white/60 text-slate-700 hover:bg-white'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              Featured
            </button>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-pink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white/75 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm text-slate-700"
            />
          </div>
        </div>

        {/* Gallery Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 rounded-3xl glass-card animate-pulse" />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center space-y-3 max-w-lg mx-auto">
            <ImageIcon className="w-12 h-12 text-pink-300 mx-auto" />
            <h3 className="text-xl font-serif-display font-bold text-rose-900">No Photographs Yet</h3>
            <p className="text-sm text-slate-600">
              Photographs uploaded from the Admin Dashboard will automatically appear here.
            </p>
          </div>
        ) : (
          <div className={layoutClass}>
            {photos.map((photo, index) => (
              <motion.div
                key={photo._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45, delay: (index % 6) * 0.05 }}
                whileHover={{ y: -6, scale: 1.015 }}
                onClick={() => setLightboxIndex(index)}
                className={`group relative overflow-hidden cursor-pointer break-inside-avoid glass-card ${
                  settings.galleryLayout === 'polaroid'
                    ? 'p-3 pb-6 rounded-2xl bg-white/85'
                    : 'rounded-3xl p-2'
                }`}
              >
                <div className="relative overflow-hidden rounded-2xl">
                  <img
                    src={resolveImageUrl(photo.imageUrl)}
                    alt={photo.caption || photo.title || 'Supty memory'}
                    loading="lazy"
                    className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      settings.galleryLayout === 'grid' ? 'h-72' : 'h-auto'
                    }`}
                  />
                  {photo.featured && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-amber-400/90 text-white text-[11px] font-semibold flex items-center gap-1 shadow">
                      <Star className="w-3 h-3 fill-white" />
                      Featured
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-rose-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <div className="text-white">
                      {photo.caption && <p className="text-sm font-medium line-clamp-2">{photo.caption}</p>}
                      {photo.category && (
                        <span className="text-[11px] text-pink-200 uppercase tracking-wider">
                          {photo.category}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {settings.galleryLayout === 'polaroid' && photo.caption && (
                  <p className="mt-3 text-center font-serif-display italic text-rose-900 text-base">
                    {photo.caption}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-rose-950/85 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              onClick={() => setLightboxIndex(null)}
              aria-label="Close"
              className="absolute top-5 right-5 p-3 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length);
                  }}
                  aria-label="Previous"
                  className="absolute left-3 sm:left-6 p-3 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % photos.length);
                  }}
                  aria-label="Next"
                  className="absolute right-3 sm:right-6 p-3 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={photos[lightboxIndex]._id}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full max-h-[88vh] flex flex-col items-center gap-4"
            >
              <img
                src={resolveImageUrl(photos[lightboxIndex].imageUrl)}
                alt={photos[lightboxIndex].caption || 'Supty photo'}
                className="max-h-[75vh] w-auto rounded-2xl shadow-2xl object-contain"
              />
              {(photos[lightboxIndex].caption || photos[lightboxIndex].category) && (
                <div className="text-center text-white space-y-1 px-4">
                  {photos[lightboxIndex].caption && (
                    <p className="text-base sm:text-lg font-medium">{photos[lightboxIndex].caption}</p>
                  )}
                  <p className="text-xs text-pink-200 uppercase tracking-widest">
                    {photos[lightboxIndex].category}
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
