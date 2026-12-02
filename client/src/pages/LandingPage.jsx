import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Car,
  CheckCircle2,
  Cpu,
  Factory,
  Gauge,
  Layers,
  Mail,
  MapPin,
  Phone,
  Ruler,
  Shield,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { enquiryApi, TAPE_CATEGORIES } from '../services/api';

const CATEGORY_CARDS = [
  {
    title: 'Acrylic Foam Tapes',
    code: 'MB-AFT',
    spec: '0.8mm – 2.0mm | High Shear',
    desc: 'Viscoelastic structural bonding for exterior emblems, body side moldings, and spoilers.',
  },
  {
    title: 'High-Temp Masking Tapes',
    code: 'MB-HTM',
    spec: 'Up to 150°C | Clean Removal',
    desc: 'Precision crepe & fine-line masking for OEM paint booths, e-coat, and powder curing.',
  },
  {
    title: 'Harness & Bundling Cloth Tapes',
    code: 'MB-HBC',
    spec: 'PET Fleece & Abrasion Cloth',
    desc: 'Anti-rattle, flame-retardant cable bundling for cabin and engine-bay wire looms.',
  },
  {
    title: 'Double-Sided PET & Transfer Tapes',
    code: 'MB-DPT',
    spec: 'Low-VOC | LSE Plastic Bond',
    desc: 'Thin-profile lamination for headliners, instrument clusters, and heated mirror plates.',
  },
  {
    title: 'NVH & Acoustic Foam Tapes',
    code: 'MB-NVH',
    spec: 'EPDM & PU | BSR Damping',
    desc: 'Buzz, squeak, and rattle suppression across cockpit dashboards, B-pillars, and HVAC ducts.',
  },
  {
    title: 'Die-Cut & Trim Mounting Tapes',
    code: 'MB-DTM',
    spec: 'Custom Widths | Pre-Laminate',
    desc: 'Precision-converted tapes for wheel arch flares, ADAS brackets, and pillar garnishes.',
  },
  {
    title: 'EMI & Thermal Shielding Tapes',
    code: 'MB-ETS',
    spec: 'Copper Foil & Polyimide',
    desc: 'Conductive grounding and thermal barriers for EV battery packs and power electronics.',
  },
  {
    title: 'Surface Protection Films',
    code: 'MB-SPF',
    spec: 'UV-Stable | Transit Grade',
    desc: 'Temporary scratch and stone-chip protection for painted panels, chrome grilles, and lenses.',
  },
];

const INDUSTRIES = [
  {
    icon: Car,
    title: 'Tier 1 Exterior & Trim OEMs',
    desc: 'Structural emblem, cladding, and aerodynamic trim attachment tested for 10+ year outdoor weathering.',
  },
  {
    icon: Zap,
    title: 'EV Battery & Powertrain',
    desc: 'Dielectric insulation, thermal runaway barriers, and EMI shielding tapes for high-voltage modules.',
  },
  {
    icon: Cpu,
    title: 'Wire Harness & Cockpit Electronics',
    desc: 'Abrasion-resistant PET fleece and low-outgassing transfer tapes for infotainment and ADAS sensors.',
  },
  {
    icon: Factory,
    title: 'Paint Shop & Body-in-White',
    desc: 'Residue-free high-temperature masking and transit surface protection films for automated assembly lines.',
  },
];

const CAPABILITIES = [
  {
    icon: Ruler,
    title: 'Roll-Level Metre Traceability',
    desc: 'Every bulk and partial roll carries a unique Roll ID so exact remaining lengths are preserved after every cut.',
  },
  {
    icon: Layers,
    title: '200+ Active Industrial SKUs',
    desc: 'Multi-vendor qualified inventory across 8 specialized adhesive chemistries, widths (10mm–200mm), and thicknesses.',
  },
  {
    icon: Gauge,
    title: 'Just-in-Time Tier 1/2 Fulfillment',
    desc: 'Automated low-stock thresholds and multi-vendor sourcing prevent assembly line stoppages.',
  },
  {
    icon: Award,
    title: 'Peel & Shear QA Compliance',
    desc: 'Batch-verified adhesion performance, clean exclusion of damaged stock, and full transaction audit trails.',
  },
];

export default function LandingPage() {
  const [form, setForm] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    tapeCategory: TAPE_CATEGORIES[0],
    estimatedMonthlyVolume: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.phone && !/^\d{10}$/.test(form.phone)) {
      setSubmitStatus({
        type: 'error',
        text: 'Mobile number must be exactly 10 digits.',
      });
      return;
    }
    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const res = await enquiryApi.create(form);
      setSubmitStatus({ type: 'success', text: res.message });
      setForm({
        companyName: '',
        contactName: '',
        email: '',
        phone: '',
        tapeCategory: TAPE_CATEGORIES[0],
        estimatedMonthlyVolume: '',
        message: '',
      });
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        text: err.response?.data?.message || 'Unable to submit enquiry. Please check your details.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #2563eb 0%, transparent 45%), radial-gradient(circle at 80% 70%, #f59e0b 0%, transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300">
                <Sparkles className="h-3.5 w-3.5" />
                Tier 1 &amp; Tier 2 Automotive Tape Supply Partner
              </div>
              <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                Engineered Adhesive Tapes for{' '}
                <span className="text-blue-400">Automotive Precision.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-slate-300 leading-relaxed">
                Motobond Industries supplies 200+ specialized adhesive tape SKUs for automotive
                branding, stickering, wire harnessing, and NVH assembly—backed by real-time
                roll-level length tracking.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/employee"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition-all"
                >
                  <Wrench className="h-4 w-4" />
                  Open Employee Portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 transition-all"
                >
                  <Shield className="h-4 w-4 text-amber-400" />
                  Open Admin Portal
                </Link>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Request Bulk Quote
                </a>
              </div>
            </div>

            {/* Executive Metrics Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Operational Snapshot
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Live Roll Tracking
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-slate-800/70 p-4">
                    <p className="text-xs text-slate-400">Active Tape SKUs</p>
                    <p className="mt-1 font-display text-3xl font-bold text-white tabular-nums">205+</p>
                    <p className="mt-1 text-[11px] text-blue-400">8 Automotive Categories</p>
                  </div>
                  <div className="rounded-xl bg-slate-800/70 p-4">
                    <p className="text-xs text-slate-400">Qualified Vendors</p>
                    <p className="mt-1 font-display text-3xl font-bold text-white tabular-nums">10+</p>
                    <p className="mt-1 text-[11px] text-amber-400">Multi-Source Supply</p>
                  </div>
                  <div className="rounded-xl bg-slate-800/70 p-4">
                    <p className="text-xs text-slate-400">Roll Traceability</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">100%</p>
                    <p className="mt-1 text-[11px] text-slate-400">Unique Roll ID per Unit</p>
                  </div>
                  <div className="rounded-xl bg-slate-800/70 p-4">
                    <p className="text-xs text-slate-400">Cutting Precision</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">0.1m</p>
                    <p className="mt-1 text-[11px] text-slate-400">Partial Roll Retention</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Product Portfolio
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              8 Specialized Automotive Tape Categories
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Bulk-sourced from global polymer manufacturers and precision-slit for automotive
              branding, stickering, structural bonding, and thermal protection.
            </p>
          </div>
          <Link
            to="/employee"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Browse Live 200+ SKU Inventory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((cat) => (
            <div
              key={cat.code}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700">
                  {cat.code}
                </span>
                <span className="text-[11px] font-medium text-slate-400">{cat.spec}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">{cat.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{cat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Industries Served */}
      <section id="industries" className="bg-slate-50 py-20 border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Industries Served
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built for Tier 1 &amp; Tier 2 Automotive Supply Chains
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Operational Capabilities
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Zero-Waste Roll Cutting &amp; Multi-Vendor Control
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              Unlike generic warehouse tools that only count whole boxes, Motobond Industries tracks
              every individual roll down to the remaining metre—retaining partial rolls on the shelf
              and preventing over-cutting.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/employee"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Try Tape Cutting Workflow
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
                >
                  <Icon className="h-6 w-6 text-blue-600" />
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                    {cap.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact & Enquiry Section */}
      <section id="contact" className="bg-slate-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                Contact &amp; Bulk Enquiries
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Source Automotive Tapes at Scale
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                Need PPAP samples, custom slitting widths, or recurring bulk supply for your plant?
                Submit an enquiry and our technical sales team will respond within 24 hours.
              </p>

              <div className="mt-8 space-y-4 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
                  <div>
                    <p className="font-semibold text-white">Motobond Industries HQ &amp; Slitting Center</p>
                    <p className="text-slate-400">Plot 14, Sipcot Industrial Park, Oragadam, Chennai 602105</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-blue-400" />
                  <span>+91 44 4812 9400</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-blue-400" />
                  <span>sales@motobond-industries.com</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 sm:p-8 shadow-xl"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      placeholder="e.g. Apex Auto Trim Pvt Ltd"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.contactName}
                      onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@company.com"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Mobile Number (10 digits)
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="\d{10}"
                      title="Enter a 10-digit mobile number"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                      }
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Tape Category
                    </label>
                    <select
                      value={form.tapeCategory}
                      onChange={(e) => setForm({ ...form, tapeCategory: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      {TAPE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Estimated Monthly Volume
                    </label>
                    <input
                      type="text"
                      value={form.estimatedMonthlyVolume}
                      onChange={(e) =>
                        setForm({ ...form, estimatedMonthlyVolume: e.target.value })
                      }
                      placeholder="e.g. 10,000 metres / month"
                      className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Application &amp; Specifications *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Specify substrate, temperature range, width (mm), or roll length requirements..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {submitStatus && (
                  <div
                    className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
                      submitStatus.type === 'success'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {submitStatus.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Submit Technical Enquiry'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
