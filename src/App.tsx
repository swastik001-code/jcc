import { lazy, Suspense, useEffect } from 'react';
import AppRoutes from './routes/AppRoutes';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Loader from './components/Loader/Loader';
import { useLoader } from './hooks/useLoader';
import { ScrollTimelineProvider } from './animations/ScrollTimeline';
import Cursor from './components/Cursor/Cursor';

const Scene = lazy(() => import('./three/Scene'));

export default function App() {
  const isLoading = useLoader();

  useEffect(() => {
    // Disable right-click context menu in production
    if (import.meta.env.PROD) {
      const handler = (e: MouseEvent) => e.preventDefault();
      document.addEventListener('contextmenu', handler);
      return () => document.removeEventListener('contextmenu', handler);
    }
  }, []);

  return (
    <ScrollTimelineProvider>
      {isLoading && <Loader />}
      <Suspense fallback={null}><Scene /></Suspense>
      <Cursor />
      <Navbar />
      <main><AppRoutes /></main>
      <Footer />
    </ScrollTimelineProvider>
  );
}
