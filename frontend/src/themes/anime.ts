import AnimeHeader from "@/components/anime/Header";
import AnimeFooter from "@/components/anime/Footer";
import AnimePostCard from "@/components/anime/PostCard";
import ProfileCard from "@/components/anime/ProfileCard";

export default {
  id: "anime",
  name: "二次元",
  description: "粉色系二次元风格主题，适合个人博客",
  version: "1.0.0",
  author: "Blog Platform",
  components: {
    "header": AnimeHeader,
    "footer": AnimeFooter,
    "post-card": AnimePostCard,
    "profile-card": ProfileCard,
  },
  cssVariables: {
    "--color-primary": "#f48fb1",
    "--color-primary-dark": "#d81b60",
    "--color-primary-light": "#fce4ec",
    "--color-success": "#80cbc4",
    "--color-warning": "#ffd54f",
    "--color-danger": "#ef9a9a",
    "--color-secondary": "#b39ddb",
    "--color-accent": "#80cbc4",
    "--color-bg": "#fdf2f8",
    "--color-bg-card": "#ffffff",
    "--color-bg-hover": "#f8edf2",
    "--color-bg-dark": "#1a1a2e",
    "--color-bg-card-dark": "#16213e",
    "--color-text": "#37474f",
    "--color-text-secondary": "#78909c",
    "--color-border": "#f1d5e0",
    "--color-sidebar": "#fce4ec",
    "--color-sidebar-text": "#37474f",
    "--color-sidebar-active": "#f48fb1",
    "--radius": "16px",
    "--gradient-primary": "linear-gradient(135deg, #f48fb1 0%, #ce93d8 100%)",
    "--gradient-header": "linear-gradient(90deg, #f48fb1, #b39ddb, #80cbc4)",
    "--animation-duration": "0.3s",
    "--transition-smooth": "cubic-bezier(0.4, 0, 0.2, 1)",
    "--transition-bounce": "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
  },
  darkMode: {
    cssVariables: {
      "--color-bg": "#1a1a2e",
      "--color-bg-card": "#16213e",
      "--color-bg-hover": "#1f2a4d",
      "--color-text": "#e8e8e8",
      "--color-text-secondary": "#a0a0b0",
      "--color-border": "#2a3a5d",
      "--color-sidebar": "#1f2a4d",
      "--color-sidebar-text": "#e8e8e8",
    },
  },
};