import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Images,
  Palette,
  User,
  Share2,
  Settings,
  LogOut,
  Upload,
  Trash2,
  Star,
  Plus,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { api, resolveImageUrl } from '../api/client';
import { Album, ContactMessage, Photo, SiteSettings } from '../types';

type Tab = 'overview' | 'gallery' | 'appearance' | 'personal' | 'social' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Data states
  const [stats, setStats] = useState({
    totalPhotos: 0,
    totalAlbums: 0,
    visitorCount: 0,
    unreadMessages: 0,
    recentUploads: [] as Photo[],
  });
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Upload states
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadAlbum, setUploadAlbum] = useState('none');
  const [uploadCategory, setUploadCategory] = useState('Memories');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  // New album & social link
  const [newAlbumName, setNewAlbumName] = useState('');
  const [newLink, setNewLink] = useState({ platform: '', url: '' });

  // Credentials
  const [credForm, setCredForm] = useState({ currentPassword: '', newUsername: '', newPassword: '' });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = async () => {
    try {
      setLoading(true);
      const [meRes, statsRes, siteRes, galleryRes, msgRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/admin/stats'),
        api.get('/public/site'),
        api.get('/public/gallery'),
        api.get('/admin/messages'),
      ]);
      if (!meRes.data.admin) throw new Error('Unauthorized');
      setStats(statsRes.data);
      setSettings(siteRes.data.settings);
      setPhotos(galleryRes.data.photos || []);
      setAlbums(galleryRes.data.albums || []);
      setMessages(msgRes.data.messages || []);
    } catch {
      localStorage.removeItem('supty_admin_token');
      navigate('/admin/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('supty_admin_token');
    navigate('/admin/login');
  };

  const handleFileSelect = (files: FileList | File[] | null) => {
    if (!files) return;
    const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (arr.length === 0) return;
    setSelectedFiles((prev) => [...prev, ...arr]);
    setPreviewUrls((prev) => [...prev, ...arr.map((f) => URL.createObjectURL(f))]);
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleUploadPhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach((f) => formData.append('photos', f));
      formData.append('albumId', uploadAlbum);
      formData.append('category', uploadCategory);
      formData.append('caption', uploadCaption);
      formData.append('featured', String(uploadFeatured));
      await api.post('/admin/photos', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSelectedFiles([]);
      setPreviewUrls([]);
      setUploadCaption('');
      setUploadFeatured(false);
      showToast('Photos uploaded & published to gallery!');
      loadAll();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbumName.trim()) return;
    try {
      await api.post('/admin/albums', { name: newAlbumName.trim() });
      setNewAlbumName('');
      showToast('Album created!');
      loadAll();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create album');
    }
  };

  const handleDeleteAlbum = async (id: string) => {
    try {
      await api.delete(`/admin/albums/${id}`);
      showToast('Album deleted');
      loadAll();
    } catch {
      showToast('Failed to delete album');
    }
  };

  const handleToggleFeatured = async (photo: Photo) => {
    try {
      await api.put(`/admin/photos/${photo._id}`, { featured: !photo.featured });
      showToast(photo.featured ? 'Removed from featured' : 'Marked as featured!');
      loadAll();
    } catch {
      showToast('Failed to update featured status');
    }
  };

  const handleUpdatePhotoField = async (photo: Photo, field: Partial<Photo>) => {
    try {
      await api.put(`/admin/photos/${photo._id}`, field);
      showToast('Photo updated');
      loadAll();
    } catch {
      showToast('Failed to update photo');
    }
  };

  const handleDeletePhoto = async (id: string) => {
    try {
      await api.delete(`/admin/photos/${id}`);
      showToast('Photo deleted');
      loadAll();
    } catch {
      showToast('Failed to delete photo');
    }
  };

  const handleMovePhoto = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setPhotos(copy);
    try {
      await api.put('/admin/photos/reorder', { orderedIds: copy.map((p) => p._id) });
      showToast('Order saved');
    } catch {
      showToast('Failed to save order');
    }
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!settings) return;
    try {
      const res = await api.put('/admin/settings', settings);
      setSettings(res.data.settings);
      showToast('Website settings saved!');
    } catch {
      showToast('Failed to save settings');
    }
  };

  const handleProfilePhotoUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    try {
      const formData = new FormData();
      formData.append('photo', files[0]);
      const res = await api.post('/admin/profile-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSettings(res.data.settings);
      showToast('Profile photo updated!');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update profile photo');
    }
  };

  const handleAddSocialLink = () => {
    if (!settings || !newLink.platform.trim() || !newLink.url.trim()) return;
    const updated = {
      ...settings,
      otherLinks: [...(settings.otherLinks || []), { platform: newLink.platform.trim(), url: newLink.url.trim(), enabled: true }],
    };
    setSettings(updated);
    setNewLink({ platform: '', url: '' });
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/credentials', credForm);
      localStorage.setItem('supty_admin_token', res.data.token);
      setCredForm({ currentPassword: '', newUsername: '', newPassword: '' });
      showToast('Admin credentials updated!');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update credentials');
    }
  };

  if (loading || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pink-50 text-rose-800">
        Loading Admin Dashboard...
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery', icon: <Images className="w-4 h-4" /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette className="w-4 h-4" /> },
    { id: 'personal', label: 'Personal Info', icon: <User className="w-4 h-4" /> },
    { id: 'social', label: 'Social & Notes', icon: <Share2 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-sky-50 flex flex-col md:flex-row overflow-x-hidden">
      {toast && (
        <div className="fixed top-5 right-5 z-50 px-5 py-3 rounded-full bg-rose-600 text-white text-sm font-medium shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-card md:min-h-screen p-4 flex flex-col justify-between border-b md:border-r border-white/80">
        <div className="space-y-5">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2 font-serif-display text-2xl font-bold text-rose-900">
              <Sparkles className="w-5 h-5 text-pink-500" />
              SUPTY Admin
            </div>
            <div className="flex items-center gap-1">
              <Link to="/" title="View Public Site" className="p-2 rounded-full hover:bg-pink-100 text-pink-500">
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                onClick={handleLogout}
                title="Logout"
                className="md:hidden p-2 rounded-full hover:bg-rose-100 text-rose-600 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  tab === item.id
                    ? 'bg-gradient-to-r from-pink-400 to-purple-400 text-white shadow-md'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <h1 className="text-3xl font-serif-display font-bold text-rose-900">Dashboard Overview</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card rounded-3xl p-5">
                <span className="text-xs text-slate-500">Total Photos</span>
                <p className="text-3xl font-bold text-rose-600 mt-1">{stats.totalPhotos}</p>
              </div>
              <div className="glass-card rounded-3xl p-5">
                <span className="text-xs text-slate-500">Total Albums</span>
                <p className="text-3xl font-bold text-purple-600 mt-1">{stats.totalAlbums}</p>
              </div>
              <div className="glass-card rounded-3xl p-5">
                <span className="text-xs text-slate-500">Total Visitors</span>
                <p className="text-3xl font-bold text-sky-600 mt-1">{stats.visitorCount}</p>
              </div>
              <div className="glass-card rounded-3xl p-5">
                <span className="text-xs text-slate-500">Messages</span>
                <p className="text-3xl font-bold text-pink-600 mt-1">{messages.length}</p>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="text-xl font-serif-display font-bold text-rose-900">Quick Actions</h2>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setTab('gallery')}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white text-sm font-medium shadow cursor-pointer"
                >
                  Upload New Photos
                </button>
                <button
                  onClick={() => setTab('appearance')}
                  className="px-5 py-2.5 rounded-full bg-white text-rose-700 text-sm font-medium shadow-sm cursor-pointer"
                >
                  Customize Theme &amp; 3D
                </button>
                <button
                  onClick={() => setTab('personal')}
                  className="px-5 py-2.5 rounded-full bg-white text-purple-700 text-sm font-medium shadow-sm cursor-pointer"
                >
                  Edit About Me
                </button>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="text-xl font-serif-display font-bold text-rose-900">Recent Uploads</h2>
              {stats.recentUploads.length === 0 ? (
                <p className="text-sm text-slate-500">No photos uploaded yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {stats.recentUploads.map((p) => (
                    <div key={p._id} className="space-y-1.5">
                      <img
                        src={resolveImageUrl(p.imageUrl)}
                        alt={p.caption || p.title}
                        className="w-full h-28 object-cover rounded-2xl shadow-sm"
                      />
                      <p className="text-xs text-slate-700 truncate">{p.caption || p.title || 'Untitled'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* GALLERY MANAGER */}
        {tab === 'gallery' && (
          <div className="space-y-8">
            <h1 className="text-3xl font-serif-display font-bold text-rose-900">Gallery Manager</h1>

            {/* Upload Form */}
            <form onSubmit={handleUploadPhotos} className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="text-lg font-semibold text-rose-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-pink-500" />
                Upload Photographs (Mobile &amp; Desktop)
              </h2>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`block border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
                  isDragging ? 'border-pink-500 bg-pink-100/60' : 'border-pink-300 hover:bg-pink-50/50'
                }`}
              >
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFileSelect(e.target.files)}
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-pink-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-700">
                  Tap or drag &amp; drop multiple photos here
                </p>
                <p className="text-xs text-slate-500 mt-1">JPEG, PNG, WebP, GIF up to 15MB each</p>
              </label>

              {previewUrls.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {previewUrls.map((url, i) => (
                    <div key={i} className="relative group">
                      <img src={url} alt="Preview" className="h-24 w-full object-cover rounded-xl" />
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(i)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white shadow cursor-pointer"
                        title="Remove"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <select
                  value={uploadAlbum}
                  onChange={(e) => setUploadAlbum(e.target.value)}
                  className="px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                >
                  <option value="none">No Album</option>
                  {albums.map((a) => (
                    <option key={a._id} value={a._id}>{a.name}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  placeholder="Category (e.g., Campus, Travel)"
                  className="px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
                <input
                  type="text"
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  placeholder="Caption (optional)"
                  className="px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadFeatured}
                    onChange={(e) => setUploadFeatured(e.target.checked)}
                  />
                  Mark as Featured
                </label>

                <button
                  type="submit"
                  disabled={uploading || selectedFiles.length === 0}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white text-sm font-medium shadow disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? 'Uploading...' : `Publish ${selectedFiles.length || ''} Photo(s)`}
                </button>
              </div>
            </form>

            {/* Albums */}
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="text-lg font-semibold text-rose-900">Albums</h2>
              <form onSubmit={handleCreateAlbum} className="flex gap-2">
                <input
                  type="text"
                  value={newAlbumName}
                  onChange={(e) => setNewAlbumName(e.target.value)}
                  placeholder="New album name..."
                  className="flex-1 px-4 py-2 rounded-full bg-white/80 border border-pink-100 text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-pink-400 text-white text-sm font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Create
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {albums.map((a) => (
                  <span
                    key={a._id}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 text-sm text-slate-700 border border-pink-100"
                  >
                    {a.name}
                    <button onClick={() => handleDeleteAlbum(a._id)} className="text-rose-400 hover:text-rose-600 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Existing Photos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {photos.map((photo, idx) => (
                <div key={photo._id} className="glass-card rounded-3xl p-3 space-y-2.5">
                  <img
                    src={resolveImageUrl(photo.imageUrl)}
                    alt={photo.caption}
                    className="w-full h-52 object-cover rounded-2xl"
                  />
                  <input
                    type="text"
                    defaultValue={photo.caption}
                    onBlur={(e) => {
                      if (e.target.value !== photo.caption) handleUpdatePhotoField(photo, { caption: e.target.value });
                    }}
                    placeholder="Caption..."
                    className="w-full px-3 py-1.5 rounded-xl bg-white/75 text-xs border border-pink-100"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      defaultValue={photo.category}
                      onBlur={(e) => {
                        if (e.target.value !== photo.category) handleUpdatePhotoField(photo, { category: e.target.value });
                      }}
                      placeholder="Category..."
                      className="px-3 py-1.5 rounded-xl bg-white/75 text-xs border border-pink-100"
                    />
                    <select
                      value={typeof photo.albumId === 'object' && photo.albumId ? photo.albumId._id : photo.albumId || 'none'}
                      onChange={(e) => handleUpdatePhotoField(photo, { albumId: e.target.value })}
                      className="px-2 py-1.5 rounded-xl bg-white/75 text-xs border border-pink-100"
                    >
                      <option value="none">No Album</option>
                      {albums.map((a) => (
                        <option key={a._id} value={a._id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMovePhoto(idx, -1)}
                        className="p-1.5 rounded-lg bg-white/70 hover:bg-white text-slate-600 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMovePhoto(idx, 1)}
                        className="p-1.5 rounded-lg bg-white/70 hover:bg-white text-slate-600 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleFeatured(photo)}
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          photo.featured ? 'bg-amber-400 text-white' : 'bg-white/70 text-slate-500'
                        }`}
                        title="Toggle Featured"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePhoto(photo._id)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 cursor-pointer"
                        title="Delete Photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APPEARANCE MANAGER */}
        {tab === 'appearance' && (
          <form onSubmit={handleSaveSettings} className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
            <h1 className="text-3xl font-serif-display font-bold text-rose-900">Website Appearance</h1>

            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-white/60">
              <img
                src={resolveImageUrl(settings.profileImageUrl)}
                alt="Profile"
                className="w-20 h-20 rounded-2xl object-cover shadow"
              />
              <div>
                <p className="text-sm font-semibold text-rose-900 mb-1">Hero Profile Photograph</p>
                <label className="inline-block px-4 py-2 rounded-full bg-pink-400 text-white text-xs font-medium cursor-pointer">
                  Change Profile Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProfilePhotoUpload(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Color</label>
                <input
                  type="color"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="w-full h-10 rounded-xl bg-white/80 border border-pink-100 cursor-pointer p-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Secondary Color</label>
                <input
                  type="color"
                  value={settings.secondaryColor}
                  onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                  className="w-full h-10 rounded-xl bg-white/80 border border-pink-100 cursor-pointer p-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Accent Color</label>
                <input
                  type="color"
                  value={settings.accentColor}
                  onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                  className="w-full h-10 rounded-xl bg-white/80 border border-pink-100 cursor-pointer p-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Background Gradient</label>
                <select
                  value={settings.backgroundGradient}
                  onChange={(e) => setSettings({ ...settings, backgroundGradient: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                >
                  <option value="linear-gradient(135deg, #fff1f5 0%, #f5f3ff 45%, #e0f2fe 100%)">
                    Baby Pink &amp; Lavender Mist
                  </option>
                  <option value="linear-gradient(135deg, #fdf2f8 0%, #fae8ff 50%, #fce7f3 100%)">
                    Rose Petal &amp; Pastel Purple
                  </option>
                  <option value="linear-gradient(135deg, #fffbeb 0%, #fff1f2 50%, #f3e8ff 100%)">
                    Cream White &amp; Soft Blossom
                  </option>
                  <option value="linear-gradient(135deg, #e0f2fe 0%, #f5f3ff 50%, #ffe4e6 100%)">
                    Soft Sky Blue &amp; Blush
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Gallery Layout</label>
                <select
                  value={settings.galleryLayout}
                  onChange={(e) => setSettings({ ...settings, galleryLayout: e.target.value as any })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                >
                  <option value="masonry">Masonry</option>
                  <option value="grid">Uniform Grid</option>
                  <option value="polaroid">Polaroid Diary</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Font Family</label>
                <select
                  value={settings.fontFamily}
                  onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                >
                  <option value="Cormorant Garamond">Cormorant Garamond (Editorial)</option>
                  <option value="Playfair Display">Playfair Display (Classic)</option>
                  <option value="Quicksand">Quicksand (Soft &amp; Cute)</option>
                  <option value="Poppins">Poppins (Modern)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">3D Animation Intensity</label>
                <select
                  value={settings.animationIntensity}
                  onChange={(e) => setSettings({ ...settings, animationIntensity: e.target.value as any })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                >
                  <option value="subtle">Subtle</option>
                  <option value="normal">Normal</option>
                  <option value="dreamy">Dreamy</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Button Style</label>
                <select
                  value={settings.buttonStyle}
                  onChange={(e) => setSettings({ ...settings, buttonStyle: e.target.value as any })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                >
                  <option value="pill">Pill (Rounded)</option>
                  <option value="glass">Glass</option>
                  <option value="soft">Soft Card</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Navbar Style</label>
                <select
                  value={settings.navbarStyle}
                  onChange={(e) => setSettings({ ...settings, navbarStyle: e.target.value as any })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                >
                  <option value="floating">Floating Pill</option>
                  <option value="solid">Full Width Glass</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">3D Decorations &amp; Animations</p>
              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableButterflies}
                    onChange={(e) => setSettings({ ...settings, enableButterflies: e.target.checked })}
                  />
                  3D Butterflies
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableFlowers !== false}
                    onChange={(e) => setSettings({ ...settings, enableFlowers: e.target.checked })}
                  />
                  3D Flowers
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableHearts !== false}
                    onChange={(e) => setSettings({ ...settings, enableHearts: e.target.checked })}
                  />
                  3D Hearts
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableSparkles !== false}
                    onChange={(e) => setSettings({ ...settings, enableSparkles: e.target.checked })}
                  />
                  Sparkles
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableAnimations}
                    onChange={(e) => setSettings({ ...settings, enableAnimations: e.target.checked })}
                  />
                  Enable Animations
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">Visible Website Sections</p>
              <div className="flex flex-wrap gap-5">
                {(['hero', 'about', 'gallery', 'contact'] as const).map((sec) => (
                  <label key={sec} className="flex items-center gap-2 text-sm text-slate-700 capitalize cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showSections[sec]}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          showSections: { ...settings.showSections, [sec]: e.target.checked },
                        })
                      }
                    />
                    {sec}
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white text-sm font-medium shadow cursor-pointer"
            >
              Save Appearance
            </button>
          </form>
        )}

        {/* PERSONAL INFO */}
        {tab === 'personal' && (
          <form onSubmit={handleSaveSettings} className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
            <h1 className="text-3xl font-serif-display font-bold text-rose-900">Personal Information &amp; Hero</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Welcome Badge</label>
                <input
                  type="text"
                  value={settings.heroWelcome}
                  onChange={(e) => setSettings({ ...settings, heroWelcome: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Hero Subtitle</label>
                <input
                  type="text"
                  value={settings.heroSubtitle}
                  onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  value={settings.fullName}
                  onChange={(e) => setSettings({ ...settings, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nickname</label>
                <input
                  type="text"
                  value={settings.nickname}
                  onChange={(e) => setSettings({ ...settings, nickname: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">University</label>
                <input
                  type="text"
                  value={settings.university}
                  onChange={(e) => setSettings({ ...settings, university: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
                <input
                  type="text"
                  value={settings.department}
                  onChange={(e) => setSettings({ ...settings, department: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Degree</label>
                <input
                  type="text"
                  value={settings.degree}
                  onChange={(e) => setSettings({ ...settings, degree: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
                <input
                  type="text"
                  value={settings.location}
                  onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Birthday (optional)</label>
                <input
                  type="text"
                  value={settings.birthday}
                  onChange={(e) => setSettings({ ...settings, birthday: e.target.value })}
                  placeholder="e.g., May 14"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">About Me</label>
              <textarea
                rows={4}
                value={settings.aboutMe}
                onChange={(e) => setSettings({ ...settings, aboutMe: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Hobbies (comma separated)
                </label>
                <input
                  type="text"
                  value={(settings.hobbies || []).join(', ')}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hobbies: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Favorite Things (comma separated)
                </label>
                <input
                  type="text"
                  value={(settings.favoriteThings || []).join(', ')}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      favoriteThings: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Personal Quote</label>
              <input
                type="text"
                value={settings.personalQuote}
                onChange={(e) => setSettings({ ...settings, personalQuote: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white text-sm font-medium shadow cursor-pointer"
            >
              Save Personal Info
            </button>
          </form>
        )}

        {/* SOCIAL & MESSAGES */}
        {tab === 'social' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveSettings} className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
              <h1 className="text-3xl font-serif-display font-bold text-rose-900">Contact &amp; Social Links</h1>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Facebook URL</label>
                  <input
                    type="text"
                    value={settings.facebook}
                    onChange={(e) => setSettings({ ...settings, facebook: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Instagram URL</label>
                  <input
                    type="text"
                    value={settings.instagram}
                    onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs font-semibold text-slate-600">Other Social Media Links</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newLink.platform}
                    onChange={(e) => setNewLink({ ...newLink, platform: e.target.value })}
                    placeholder="Platform (e.g. TikTok, YouTube)"
                    className="px-4 py-2 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                  />
                  <input
                    type="url"
                    value={newLink.url}
                    onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 px-4 py-2 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddSocialLink}
                    className="px-4 py-2 rounded-full bg-pink-400 text-white text-sm font-medium cursor-pointer"
                  >
                    Add Link
                  </button>
                </div>

                {(settings.otherLinks || []).map((link, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-white/70 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={link.enabled}
                        onChange={(e) => {
                          const next = [...settings.otherLinks];
                          next[idx] = { ...next[idx], enabled: e.target.checked };
                          setSettings({ ...settings, otherLinks: next });
                        }}
                      />
                      <span className="font-medium text-rose-900">{link.platform}</span>
                      <span className="text-slate-500 truncate text-xs">{link.url}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          otherLinks: settings.otherLinks.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-rose-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableContactForm !== false}
                  onChange={(e) => setSettings({ ...settings, enableContactForm: e.target.checked })}
                />
                Show Contact Form on Public Website
              </label>

              <button
                type="submit"
                className="px-7 py-3 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white text-sm font-medium shadow cursor-pointer"
              >
                Save Contact Links
              </button>
            </form>

            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="text-xl font-serif-display font-bold text-rose-900">Visitor Messages</h2>
              {messages.length === 0 ? (
                <p className="text-sm text-slate-500">No messages yet.</p>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div key={m._id} className="p-4 rounded-2xl bg-white/70 flex justify-between gap-4">
                      <div>
                        <p className="font-semibold text-sm text-rose-900">
                          {m.name} <span className="text-xs font-normal text-slate-500">({m.email})</span>
                        </p>
                        <p className="text-sm text-slate-700 mt-1">{m.message}</p>
                      </div>
                      <button
                        onClick={async () => {
                          await api.delete(`/admin/messages/${m._id}`);
                          loadAll();
                        }}
                        className="text-rose-400 hover:text-rose-600 self-start cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {tab === 'settings' && (
          <div className="space-y-6 max-w-lg">
            <form onSubmit={handleChangeCredentials} className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h1 className="text-3xl font-serif-display font-bold text-rose-900">Account Settings</h1>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={credForm.currentPassword}
                  onChange={(e) => setCredForm({ ...credForm, currentPassword: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">New Username (optional)</label>
                <input
                  type="text"
                  value={credForm.newUsername}
                  onChange={(e) => setCredForm({ ...credForm, newUsername: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">New Password (optional)</label>
                <input
                  type="password"
                  value={credForm.newPassword}
                  onChange={(e) => setCredForm({ ...credForm, newPassword: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-pink-100 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-7 py-3 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white text-sm font-medium shadow cursor-pointer"
              >
                Update Credentials
              </button>
            </form>

            <form onSubmit={handleSaveSettings} className="glass-card rounded-3xl p-6 space-y-4">
              <h2 className="text-xl font-serif-display font-bold text-rose-900">Website Preferences</h2>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableAnalytics !== false}
                  onChange={(e) => setSettings({ ...settings, enableAnalytics: e.target.checked })}
                />
                Track Visitor Count
              </label>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-pink-400 text-white text-sm font-medium shadow cursor-pointer"
              >
                Save Preferences
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
