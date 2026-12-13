import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { TraceChainProvider } from './context/TraceChainContext';
import ParticleBackground from './components/three/ParticleBackground';
import MouseSpotlight from './components/common/MouseSpotlight';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ToastContainer from './components/common/ToastContainer';

import HomePage from './pages/HomePage';
import ExploreDashboardPage from './pages/ExploreDashboardPage';
import TrackShipmentPage from './pages/TrackShipmentPage';
import VerifyProductPage from './pages/VerifyProductPage';
import RegisterProductPage from './pages/RegisterProductPage';
import ExplorerPage from './pages/ExplorerPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.22 }}
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExploreDashboardPage />} />
          <Route path="/track" element={<TrackShipmentPage />} />
          <Route path="/verify" element={<VerifyProductPage />} />
          <Route path="/verify/:productId" element={<VerifyProductPage />} />
          <Route path="/register" element={<RegisterProductPage />} />
          <Route path="/explorer" element={<ExplorerPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <TraceChainProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="tc-grid-bg" aria-hidden="true" />
        <ParticleBackground />
        <MouseSpotlight />
        <Navbar />
        <AnimatedRoutes />
        <Footer />
        <ToastContainer />
      </BrowserRouter>
    </TraceChainProvider>
  );
}
