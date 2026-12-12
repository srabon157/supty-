export interface SocialLink {
  _id?: string;
  platform: string;
  url: string;
  enabled: boolean;
}

export interface SiteSettings {
  _id?: string;
  fullName: string;
  nickname: string;
  university: string;
  department: string;
  degree: string;
  birthday: string;
  location: string;
  aboutMe: string;
  hobbies: string[];
  favoriteThings: string[];
  personalQuote: string;
  heroWelcome: string;
  heroSubtitle: string;
  profileImageUrl: string;
  themePreset: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundGradient: string;
  fontFamily: string;
  enableButterflies: boolean;
  enableFlowers: boolean;
  enableHearts: boolean;
  enableSparkles: boolean;
  enableAnimations: boolean;
  animationIntensity: 'subtle' | 'normal' | 'dreamy';
  buttonStyle: 'pill' | 'glass' | 'soft';
  galleryLayout: 'masonry' | 'grid' | 'polaroid';
  navbarStyle: 'floating' | 'solid';
  showSections: {
    hero: boolean;
    about: boolean;
    gallery: boolean;
    contact: boolean;
  };
  email: string;
  facebook: string;
  instagram: string;
  otherLinks: SocialLink[];
  enableContactForm: boolean;
  enableAnalytics: boolean;
  visitorCount: number;
}

export interface Album {
  _id: string;
  name: string;
  description: string;
  coverImage?: string;
  order: number;
  createdAt: string;
}

export interface Photo {
  _id: string;
  title: string;
  caption: string;
  imageUrl: string;
  publicId?: string;
  albumId?: { _id: string; name: string } | string | null;
  category: string;
  featured: boolean;
  order: number;
  createdAt: string;
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
}
