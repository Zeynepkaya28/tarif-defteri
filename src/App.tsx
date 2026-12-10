import { useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation, useNavigate, type Location } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import Layout from './components/Layout';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import RecipeDetail from './pages/RecipeDetail';
import MyNotebook from './pages/MyNotebook';
import Profile from './pages/Profile';
import AddRecipe from './pages/AddRecipe';
import Polls from './pages/Polls';
import EmptyState from './components/EmptyState';

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  // Karttan açılan tarif, arkadaki sayfanın üstünde pencere olarak görünür
  const background = (location.state as { background?: Location } | null)?.background;

  // Android geri tuşu: geçmişte geri git, ana sayfadaysa uygulamadan çık
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const h = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack && window.location.pathname !== '/') navigate(-1);
      else CapApp.exitApp();
    });
    return () => {
      h.then((x) => x.remove());
    };
  }, [navigate]);

  useEffect(() => {
    if (!background) window.scrollTo({ top: 0 });
  }, [location.pathname, background]);

  return (
    <MotionConfig reducedMotion="user">
      <Layout>
        <Routes location={background ?? location}>
          <Route path="/" element={<Home />} />
          <Route path="/tarif/:id" element={<RecipeDetail />} />
          <Route path="/defter" element={<MyNotebook />} />
          <Route path="/ekle" element={<AddRecipe />} />
          <Route path="/anketler" element={<Polls />} />
          <Route path="/u/:username" element={<Profile />} />
          <Route
            path="*"
            element={
              <div className="px-4 py-16">
                <EmptyState emoji="🧭" title="Bu sayfa menüde yok">
                  Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.
                </EmptyState>
              </div>
            }
          />
        </Routes>
      </Layout>
      <AnimatePresence>
        {background && (
          <Routes key={location.pathname}>
            <Route path="/tarif/:id" element={<RecipeDetail modal />} />
          </Routes>
        )}
      </AnimatePresence>
      <AuthModal />
    </MotionConfig>
  );
}
