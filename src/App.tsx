import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import ContactPage from './pages/ContactPage';
import ProjectDetails from './pages/ProjectDetails';
import AdminLogin from './admin/AdminLogin';
import AdminLayout from './admin/AdminLayout';
import AnalyticsDashboard from './admin/pages/AnalyticsDashboard';
import ProjectsAdmin from './admin/pages/ProjectsAdmin';
import WorkHistoryAdmin from './admin/pages/WorkHistoryAdmin';
import HeroAboutAdmin from './admin/pages/HeroAboutAdmin';
import SiteSettingsAdmin from './admin/pages/SiteSettingsAdmin';
import SectionsAdmin from './admin/pages/SectionsAdmin';
import { LandingPage } from './components/landing/LandingPage';
import { trackEvent } from './lib/analytics';

function App() {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    trackEvent('pageview', { path: location.pathname });
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <Routes>
        {/* Contact Page Route */}
        <Route path="/contact" element={<ContactPage />} />

        {/* Project Details Route */}
        <Route path="/project/:id" element={<ProjectDetails />} />

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AnalyticsDashboard />} />
          <Route path="projects" element={<ProjectsAdmin />} />
          <Route path="work-history" element={<WorkHistoryAdmin />} />
          <Route path="hero-about" element={<HeroAboutAdmin />} />
          <Route path="site-settings" element={<SiteSettingsAdmin />} />
          <Route path="sections" element={<SectionsAdmin />} />
        </Route>

        {/* Main Revamped Landing Page Route */}
        <Route path="/" element={<LandingPage />} />
      </Routes>
    </div>
  );
}

export default App;
