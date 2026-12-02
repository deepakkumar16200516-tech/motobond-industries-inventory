import { Link } from 'react-router-dom';
import { Layers, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <Layers className="h-4 w-4" />
              </div>
              <span className="font-display text-lg font-bold">Motobond Industries</span>
            </div>
            <p className="mt-3 max-w-md text-sm text-slate-400 leading-relaxed">
              Precision automotive adhesive tape supplier serving Tier 1 and Tier 2 OEMs with
              200+ engineered tape SKUs, roll-level traceability, and just-in-time slitting.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-400" />
                Sipcot Industrial Park, Oragadam, Chennai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-blue-400" />
                +91 44 4812 9400
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-blue-400" />
                sales@motobond-industries.com
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Portals</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Company Overview
                </Link>
              </li>
              <li>
                <Link to="/employee" className="hover:text-white transition-colors">
                  Employee Inventory Portal
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Admin Control Tower
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Core Tape Lines
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>Acrylic Foam &amp; VHB Tapes</li>
              <li>High-Temp Paint Masking</li>
              <li>EV &amp; Wire Harness Cloth</li>
              <li>NVH Acoustic &amp; EMI Shielding</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Motobond Industries. All rights reserved.</p>
          <p>IATF 16949 Aligned Quality &amp; Roll-Level Traceability</p>
        </div>
      </div>
    </footer>
  );
}
