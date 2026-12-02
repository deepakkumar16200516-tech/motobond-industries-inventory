import { useEffect, useState, useCallback } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  Building2,
  CheckCircle2,
  Mail,
  Package,
  Plus,
  Power,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from 'recharts';
import { adminApi, enquiryApi, productApi, vendorApi, TAPE_CATEGORIES } from '../services/api';
import InventoryWorkspace from '../components/InventoryWorkspace';

const ADMIN_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'inventory', label: 'Inventory Operations', icon: Boxes },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'vendors', label: 'Vendor Management', icon: Building2 },
  { id: 'alerts', label: 'Low-Stock Alerts', icon: AlertTriangle },
  { id: 'enquiries', label: 'Enquiries', icon: Mail },
];

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);

  // Dashboard state
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(false);

  // Products state
  const [products, setProducts] = useState([]);
  const [prodPagination, setProdPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategory, setProdCategory] = useState('All');
  const [prodStatus, setProdStatus] = useState('all');
  const [showProdModal, setShowProdModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    sku: '',
    category: TAPE_CATEGORIES[0],
    widthMm: 19,
    thicknessMm: 1.1,
    brand: 'Motobond Pro',
    standardRollLengthM: 50,
    purchasePrice: 1200,
    sellingPrice: 1550,
    minStockLevelM: 150,
  });

  // Vendors state
  const [vendors, setVendors] = useState([]);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [vendorForm, setVendorForm] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    gstNumber: '',
    leadTimeDays: 5,
  });
  const [vendorDetail, setVendorDetail] = useState(null);

  // Enquiries state
  const [enquiries, setEnquiries] = useState([]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadDashboard = useCallback(async () => {
    setDashLoading(true);
    try {
      const data = await adminApi.getDashboard();
      setDashboard(data);
    } catch (err) {
      showToast('error', 'Failed to load admin dashboard metrics.');
    } finally {
      setDashLoading(false);
    }
  }, []);

  const loadProducts = useCallback(
    async (page = 1) => {
      try {
        const res = await productApi.list({
          search: prodSearch,
          category: prodCategory,
          status: prodStatus,
          page,
          limit: 20,
        });
        setProducts(res.items || []);
        setProdPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        showToast('error', 'Failed to load products.');
      }
    },
    [prodSearch, prodCategory, prodStatus]
  );

  const loadVendors = useCallback(async () => {
    try {
      const res = await vendorApi.list();
      setVendors(res.items || []);
    } catch (err) {
      showToast('error', 'Failed to load vendors.');
    }
  }, []);

  const loadEnquiries = useCallback(async () => {
    try {
      const res = await enquiryApi.list();
      setEnquiries(res.items || []);
    } catch (err) {
      showToast('error', 'Failed to load customer enquiries.');
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'dashboard' || activeTab === 'alerts') loadDashboard();
    if (activeTab === 'vendors') loadVendors();
    if (activeTab === 'enquiries') loadEnquiries();
  }, [activeTab, loadDashboard, loadVendors, loadEnquiries]);

  useEffect(() => {
    if (activeTab !== 'products') return undefined;
    const timer = setTimeout(() => loadProducts(1), 250);
    return () => clearTimeout(timer);
  }, [activeTab, loadProducts]);

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdForm({
      name: '',
      sku: '',
      category: TAPE_CATEGORIES[0],
      widthMm: 19,
      thicknessMm: 1.1,
      brand: 'Motobond Pro',
      standardRollLengthM: 50,
      purchasePrice: 1200,
      sellingPrice: 1550,
      minStockLevelM: 150,
    });
    setShowProdModal(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setProdForm({
      name: prod.name,
      sku: prod.sku,
      category: prod.category,
      widthMm: prod.widthMm,
      thicknessMm: prod.thicknessMm,
      brand: prod.brand,
      standardRollLengthM: prod.standardRollLengthM,
      purchasePrice: prod.purchasePrice,
      sellingPrice: prod.sellingPrice,
      minStockLevelM: prod.minStockLevelM,
    });
    setShowProdModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productApi.update(editingProduct._id, prodForm);
        showToast('success', 'Product updated successfully.');
      } else {
        await productApi.create(prodForm);
        showToast('success', 'New tape product added.');
      }
      setShowProdModal(false);
      loadProducts(prodPagination.page);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save product.');
    }
  };

  const handleToggleProduct = async (id) => {
    try {
      const res = await productApi.toggle(id);
      showToast('success', res.message);
      loadProducts(prodPagination.page);
    } catch (err) {
      showToast('error', 'Could not update product status.');
    }
  };

  const openCreateVendor = () => {
    setEditingVendor(null);
    setVendorForm({
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      city: '',
      address: '',
      gstNumber: '',
      leadTimeDays: 5,
    });
    setShowVendorModal(true);
  };

  const openEditVendor = (v) => {
    setEditingVendor(v);
    setVendorForm({
      name: v.name || '',
      contactPerson: v.contactPerson || '',
      email: v.email || '',
      phone: v.phone || '',
      city: v.city || '',
      address: v.address || '',
      gstNumber: v.gstNumber || '',
      leadTimeDays: v.leadTimeDays || 5,
    });
    setShowVendorModal(true);
  };

  const handleSaveVendor = async (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(vendorForm.phone)) {
      showToast('error', 'Mobile number must be exactly 10 digits.');
      return;
    }
    try {
      if (editingVendor) {
        await vendorApi.update(editingVendor._id, vendorForm);
        showToast('success', 'Vendor updated successfully.');
      } else {
        await vendorApi.create(vendorForm);
        showToast('success', 'Vendor added successfully.');
      }
      setShowVendorModal(false);
      setEditingVendor(null);
      loadVendors();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save vendor.');
    }
  };

  const openVendorDetail = async (id) => {
    try {
      const data = await vendorApi.details(id);
      setVendorDetail(data);
    } catch (err) {
      showToast('error', 'Failed to load vendor purchase history.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Direct Access &middot; Executive Control Tower
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Admin Inventory &amp; Vendor Portal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time visibility across 200+ tape SKUs, valuation, vendor procurement, and
            low-stock alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {tab.id === 'alerts' && dashboard?.kpis?.lowStockCount > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {dashboard.kpis.lowStockCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div
          className={`mt-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            {toast.text}
          </span>
          <button type="button" onClick={() => setToast(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TAB 1: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="mt-6 space-y-6">
          {dashLoading || !dashboard ? (
            <div className="py-16 text-center text-slate-500">Loading executive analytics...</div>
          ) : (
            <>
              {/* KPI Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Active Products
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                    {dashboard.kpis.totalProducts}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Available Rolls
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                    {dashboard.kpis.totalAvailableRolls.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Length
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-blue-600 tabular-nums">
                    {dashboard.kpis.totalAvailableLengthM.toLocaleString()} m
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Inventory Value
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
                    ₹{dashboard.kpis.totalInventoryValue.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                    Low-Stock Alerts
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-amber-700 tabular-nums">
                    {dashboard.kpis.lowStockCount}
                  </p>
                </div>
              </div>

              {dashboard.lowStockProducts?.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-amber-900">
                        {dashboard.lowStockProducts.length} active tape SKU(s) are below minimum stock threshold
                      </p>
                      <p className="mt-0.5 text-xs text-amber-800">
                        Priority replenishment:{' '}
                        {dashboard.lowStockProducts
                          .slice(0, 3)
                          .map((p) => `${p.sku} (${p.totalAvailableLengthM}m / ${p.minStockLevelM}m)`)
                          .join(', ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('alerts')}
                      className="rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-600"
                    >
                      View All Alerts
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inventory')}
                      className="rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      Restock Rolls
                    </button>
                  </div>
                </div>
              )}

              {/* Charts Row */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Available Metres by Tape Category
                  </h3>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dashboard.categoryBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="shortName" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="lengthM" name="Available (m)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    7-Day Stock Receipts vs. Cuts (metres)
                  </h3>
                  <div className="mt-4 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dashboard.movementTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="receivedM"
                          name="Received (m)"
                          stroke="#10b981"
                          fill="#d1fae5"
                        />
                        <Area
                          type="monotone"
                          dataKey="consumedM"
                          name="Cut / Consumed (m)"
                          stroke="#2563eb"
                          fill="#dbeafe"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Movements */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Recent Stock Movements
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="text-left text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="py-2.5 pr-4">Time</th>
                        <th className="py-2.5 pr-4">Type</th>
                        <th className="py-2.5 pr-4">Product</th>
                        <th className="py-2.5 pr-4">Roll ID</th>
                        <th className="py-2.5 text-right">Change</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dashboard.recentMovements.map((m) => (
                        <tr key={m._id}>
                          <td className="py-2.5 pr-4 text-xs text-slate-500">
                            {new Date(m.createdAt).toLocaleString()}
                          </td>
                          <td className="py-2.5 pr-4">
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold capitalize text-slate-700">
                              {m.type}
                            </span>
                          </td>
                          <td className="py-2.5 pr-4 font-medium text-slate-900">
                            {m.product?.name}
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">
                            {m.rollCode}
                          </td>
                          <td
                            className={`py-2.5 text-right font-semibold tabular-nums ${
                              m.lengthChangeM > 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {m.lengthChangeM > 0 ? `+${m.lengthChangeM}` : m.lengthChangeM} m
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 1B: FULL INVENTORY OPERATIONS (SHARED WORKSPACE) */}
      {activeTab === 'inventory' && (
        <div className="mt-6">
          <InventoryWorkspace
            onInventoryMutated={loadDashboard}
            defaultOperator="Admin Supervisor"
          />
        </div>
      )}

      {/* TAB 2: PRODUCT MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap gap-3 max-w-2xl">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search 200+ products by name or SKU..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
              <select
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="All">All Categories</option>
                {TAPE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={prodStatus}
                onChange={(e) => setProdStatus(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              Add Tape Product
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">SKU &amp; Name</th>
                    <th className="px-4 py-3.5">Category &amp; Brand</th>
                    <th className="px-4 py-3.5">Dimensions</th>
                    <th className="px-4 py-3.5 text-right">Std Roll</th>
                    <th className="px-4 py-3.5 text-right">Buy / Sell (₹)</th>
                    <th className="px-4 py-3.5 text-right">Min Stock</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p._id} className={!p.isActive ? 'bg-slate-50 opacity-60' : ''}>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs font-semibold text-blue-600">{p.sku}</div>
                        <div className="font-semibold text-slate-900">{p.name}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-700">{p.category}</div>
                        <div className="text-xs text-slate-500">{p.brand}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {p.widthMm}mm &times; {p.thicknessMm}mm
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {p.standardRollLengthM}m
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        ₹{p.purchasePrice} / ₹{p.sellingPrice}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{p.minStockLevelM}m</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            p.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleProduct(p._id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {p.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Page {prodPagination.page} of {prodPagination.totalPages} ({prodPagination.total}{' '}
                products)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={prodPagination.page <= 1}
                  onClick={() => loadProducts(prodPagination.page - 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={prodPagination.page >= prodPagination.totalPages}
                  onClick={() => loadProducts(prodPagination.page + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VENDOR MANAGEMENT */}
      {activeTab === 'vendors' && (
        <div className="mt-6 space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Qualified Tape Vendors ({vendors.length})
            </h2>
            <button
              type="button"
              onClick={openCreateVendor}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              Add Vendor
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {vendors.map((v) => (
              <div
                key={v._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">{v.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {v.contactPerson} &middot; {v.city}
                  </p>
                  <p className="mt-2 text-xs text-slate-600">{v.email}</p>
                  <p className="text-xs text-slate-600">{v.phone}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                    <div>
                      <p className="text-[11px] text-slate-500">Rolls</p>
                      <p className="font-bold text-slate-900 tabular-nums">
                        {v.totalRollsSupplied}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Metres</p>
                      <p className="font-bold text-slate-900 tabular-nums">
                        {v.totalMetresSupplied?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">SKUs</p>
                      <p className="font-bold text-slate-900 tabular-nums">
                        {v.distinctProductCount}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openVendorDetail(v._id)}
                    className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600"
                  >
                    Purchase History &amp; Products
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditVendor(v)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: LOW-STOCK ALERTS */}
      {activeTab === 'alerts' && (
        <div className="mt-6">
          <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
            <div className="border-b border-amber-200 bg-amber-50 px-6 py-4">
              <h2 className="font-display text-base font-bold text-amber-900">
                Products Below Minimum Stock Threshold ({dashboard?.lowStockProducts?.length || 0})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">SKU &amp; Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Available Rolls</th>
                    <th className="px-4 py-3 text-right">Available Metres</th>
                    <th className="px-4 py-3 text-right">Min Threshold</th>
                    <th className="px-4 py-3 text-right">Shortfall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(dashboard?.lowStockProducts || []).map((item) => (
                    <tr key={item._id}>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs font-semibold text-blue-600">
                          {item.sku}
                        </div>
                        <div className="font-semibold text-slate-900">{item.name}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item.category}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{item.availableRolls}</td>
                      <td className="px-4 py-3 text-right font-semibold text-amber-700 tabular-nums">
                        {item.totalAvailableLengthM} m
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{item.minStockLevelM} m</td>
                      <td className="px-4 py-3 text-right font-bold text-rose-600 tabular-nums">
                        -{item.shortfallM} m
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CUSTOMER ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="mt-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                Technical &amp; Bulk Enquiries ({enquiries.length})
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {enquiries.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No enquiries recorded yet.</div>
              ) : (
                enquiries.map((enq) => (
                  <div key={enq._id} className="p-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">{enq.companyName}</span>
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                          {enq.tapeCategory}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {enq.contactName} &middot; {enq.email}
                        {enq.phone ? ` · ${enq.phone}` : ''}
                        {enq.estimatedMonthlyVolume ? ` · Est. ${enq.estimatedMonthlyVolume}` : ''}
                      </p>
                      <p className="mt-2 text-sm text-slate-700">{enq.message}</p>
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap">
                      {new Date(enq.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingProduct ? 'Edit Tape Product' : 'Add New Tape Product'}
              </h3>
              <button type="button" onClick={() => setShowProdModal(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">Product Name *</label>
                <input
                  required
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">SKU *</label>
                <input
                  required
                  value={prodForm.sku}
                  onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Category *</label>
                <select
                  value={prodForm.category}
                  onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {TAPE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Brand / Manufacturer *</label>
                <input
                  required
                  value={prodForm.brand}
                  onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Width (mm) *</label>
                <input
                  type="number"
                  required
                  value={prodForm.widthMm}
                  onChange={(e) => setProdForm({ ...prodForm, widthMm: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Thickness (mm) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={prodForm.thicknessMm}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, thicknessMm: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Std Roll Length (m) *</label>
                <input
                  type="number"
                  required
                  value={prodForm.standardRollLengthM}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, standardRollLengthM: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Min Stock Level (m) *</label>
                <input
                  type="number"
                  required
                  value={prodForm.minStockLevelM}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, minStockLevelM: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Purchase Price (₹) *</label>
                <input
                  type="number"
                  required
                  value={prodForm.purchasePrice}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, purchasePrice: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Selling Price (₹) *</label>
                <input
                  type="number"
                  required
                  value={prodForm.sellingPrice}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, sellingPrice: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowProdModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Vendor Modal */}
      {showVendorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSaveVendor}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingVendor ? 'Edit Vendor' : 'Add New Vendor'}
              </h3>
              <button type="button" onClick={() => setShowVendorModal(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Vendor Name *</label>
                <input
                  required
                  value={vendorForm.name}
                  onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Contact Person *</label>
                <input
                  required
                  value={vendorForm.contactPerson}
                  onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Email *</label>
                <input
                  type="email"
                  required
                  value={vendorForm.email}
                  onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Mobile Number (10 digits) *</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={10}
                  pattern="\d{10}"
                  title="Enter a 10-digit mobile number"
                  placeholder="10-digit mobile number"
                  value={vendorForm.phone}
                  onChange={(e) =>
                    setVendorForm({
                      ...vendorForm,
                      phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">City</label>
                <input
                  value={vendorForm.city}
                  onChange={(e) => setVendorForm({ ...vendorForm, city: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Address</label>
                <input
                  value={vendorForm.address}
                  onChange={(e) => setVendorForm({ ...vendorForm, address: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">GST Number</label>
                <input
                  value={vendorForm.gstNumber}
                  onChange={(e) => setVendorForm({ ...vendorForm, gstNumber: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Lead Time (Days)</label>
                <input
                  type="number"
                  min={1}
                  value={vendorForm.leadTimeDays}
                  onChange={(e) =>
                    setVendorForm({ ...vendorForm, leadTimeDays: Number(e.target.value) || 1 })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowVendorModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
              >
                {editingVendor ? 'Save Vendor' : 'Add Vendor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Vendor Detail & Purchase History Modal */}
      {vendorDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {vendorDetail.vendor.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {vendorDetail.vendor.contactPerson} &middot; {vendorDetail.vendor.phone}
                </p>
              </div>
              <button type="button" onClick={() => setVendorDetail(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Products Purchased from Vendor
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {vendorDetail.productsSupplied.map((p) => (
                    <div key={p._id} className="rounded-xl border border-slate-200 p-3 text-xs">
                      <div className="font-mono font-semibold text-blue-600">{p.product.sku}</div>
                      <div className="font-semibold text-slate-900">{p.product.name}</div>
                      <div className="mt-1 text-slate-500">
                        {p.rollsSupplied} rolls &middot; {p.totalMetres}m total
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Recent Purchase Receipts
                </h4>
                <div className="space-y-2">
                  {vendorDetail.purchaseHistory.slice(0, 15).map((tx) => (
                    <div
                      key={tx._id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-900">{tx.product?.name}</span>{' '}
                        <span className="font-mono text-slate-500">({tx.rollCode})</span>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-emerald-600">+{tx.lengthChangeM}m</span>
                        <span className="ml-3 text-slate-400">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
