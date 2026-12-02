import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Layers, Menu, X, Wrench, ShieldCheck, Globe } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm group-hover:bg-blue-600 transition-colors">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-base font-bold tracking-tight text-slate-900 leading-none">
              Motobond Industries
            </span>
            <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
              Automotive Adhesive Systems
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5" aria-label="Primary Navigation">
          {isLanding && (
            <div className="mr-3 flex items-center gap-4 border-r border-slate-200 pr-4 text-sm font-medium text-slate-600">
              <a href="#categories" className="hover:text-blue-600 transition-colors">
                Products
              </a>
              <a href="#industries" className="hover:text-blue-600 transition-colors">
                Industries
              </a>
              <a href="#capabilities" className="hover:text-blue-600 transition-colors">
                Capabilities
              </a>
              <a href="#contact" className="hover:text-blue-600 transition-colors">
                Enquiry
              </a>
            </div>
          )}
          <NavLink to="/" end className={navLinkClass}>
            <Globe className="h-4 w-4" />
            Company
          </NavLink>
          <NavLink to="/employee" className={navLinkClass}>
            <Wrench className="h-4 w-4" />
            Employee Portal
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            <ShieldCheck className="h-4 w-4" />
            Admin Portal
          </NavLink>
        </nav>

        <button
          type="button"
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Globe className="h-4 w-4" />
            Company Website
          </NavLink>
          <NavLink
            to="/employee"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Wrench className="h-4 w-4" />
            Employee Portal
          </NavLink>
          <NavLink
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Portal
          </NavLink>
        </div>
      )}
    </header>
  );
}
