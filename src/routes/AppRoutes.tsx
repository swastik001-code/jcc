import { Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import PageTransition from '../components/PageTransition/PageTransition';

const Home = lazy(() => import('../pages/Home'));
const About = lazy(() => import('../pages/About'));
const Team = lazy(() => import('../pages/Team'));
const Events = lazy(() => import('../pages/Events'));
const EventRegistration = lazy(() => import('../pages/EventRegistration'));
const Gallery = lazy(() => import('../pages/Gallery'));
const Contact = lazy(() => import('../pages/Contact'));

export default function AppRoutes() {
  const location = useLocation();
  return (
    <Suspense fallback={<div className="page" />}>
      <AnimatePresence mode="wait" initial={false}>
        <PageTransition key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/team" element={<Team />} />
            <Route path="/events" element={<Events />} />
            <Route path="/event-registration" element={<EventRegistration />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </PageTransition>
      </AnimatePresence>
    </Suspense>
  );
}
