import MagazineHeader from "@/components/magazine/Header";
import MagazineFooter from "@/components/magazine/Footer";
import MagazinePostCard from "@/components/magazine/PostCard";

export default {
  id: "magazine",
  name: "Magazine",
  description: "Magazine-style layout with featured carousel, category navigation, and rich post cards",
  version: "1.0.0",
  author: "Blog Platform",
  components: {
    "header": MagazineHeader,
    "footer": MagazineFooter,
    "post-card": MagazinePostCard,
  },
  cssVariables: {
    "--color-primary": "#7c3aed",
    "--color-primary-dark": "#6d28d9",
    "--color-bg": "#f5f3ff",
    "--color-bg-card": "#ffffff",
    "--color-sidebar": "#2e1065",
    "--color-sidebar-active": "#8b5cf6",
  },
};
