import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';

const EmployeePortal = lazy(() => import('./pages/EmployeePortal'));
const AdminPortal = lazy(() => import('./pages/AdminPortal'));

const ROUTE_TITLES = {
  '/': 'Motobond Industries | Automotive Adhesive Tape Solutions & Inventory System',
  '/employee': 'Employee Operations Portal | Motobond Industries',
  '/admin': 'Admin Control Tower | Motobond Industries',
};

function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || ROUTE_TITLES['/'];
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteMeta />
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <main className="flex-1">
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
                Loading portal...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/employee" element={<EmployeePortal />} />
              <Route path="/admin" element={<AdminPortal />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
