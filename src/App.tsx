import { useState, useEffect, useCallback } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import GaussGun from "./pages/GaussGun";
import Coilgun from "./pages/Coilgun";
import Railgun from "./pages/Railgun";

const pages: Record<string, React.ComponentType> = {
  home: Home,
  gauss: GaussGun,
  coilgun: Coilgun,
  railgun: Railgun,
};

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [bgOffset, setBgOffset] = useState(0);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.slice(1) || "home";
      setCurrentPage(hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handleHash);
    handleHash();
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const handleScroll = useCallback(() => {
    setBgOffset(window.scrollY * 0.3);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const PageComponent = pages[currentPage] || Home;

  return (
    <div className="min-h-screen relative">
      {/* Parallax Background */}
      <div
        className="parallax-bg"
        style={{ transform: `translateY(${bgOffset}px)` }}
      />

      {/* Content */}
      <div className="relative z-10">
        <Header currentPage={currentPage} />
        <main className="min-h-screen">
          <PageComponent />
        </main>
        <Footer />
      </div>
    </div>
  );
}
