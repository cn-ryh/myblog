import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import PostCard from "@/components/public/PostCard";

export default {
  id: "default",
  name: "Default",
  description: "Clean, minimal blog theme with classic layout",
  version: "1.0.0",
  author: "Blog Platform",
  components: {
    "header": Header,
    "footer": Footer,
    "post-card": PostCard,
  },
};
