import { useEffect, useState, useCallback, useRef } from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  History,
  PackagePlus,
  Scissors,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { inventoryApi, productApi, vendorApi, TAPE_CATEGORIES } from '../services/api';

const TABS = [
  { id: 'inventory', label: 'Inventory View', icon: Boxes },
  { id: 'add-stock', label: 'Add New Stock', icon: PackagePlus },
  { id: 'cut-tape', label: 'Tape Cutting', icon: Scissors },
  { id: 'history', label: 'Stock History', icon: History },
];

export default function InventoryWorkspace({
  onInventoryMutated,
  defaultOperator = 'Shop Floor Operator',
}) {
  const [activeTab, setActiveTab] = useState('inventory');
  const [toast, setToast] = useState(null);

  // Shared catalogs for dropdowns
  const [allProducts, setAllProducts] = useState([]);
  const [vendors, setVendors] = useState([]);

  // Inventory tab state
  const [invItems, setInvItems] = useState([]);
  const [invPagination, setInvPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState('All');
  const [invLoading, setInvLoading] = useState(false);

  // Roll Inspector modal & inline adjustment
  const [selectedProductRolls, setSelectedProductRolls] = useState(null);
  const [rollsLoading, setRollsLoading] = useState(false);
  const [adjustingRollId, setAdjustingRollId] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ newRemainingLengthM: '', notes: '' });

  // Add Stock state
  const [stockForm, setStockForm] = useState({
    productId: '',
    vendorId: '',
    rollsCount: 5,
    lengthPerRollM: 50,
    unitPurchaseCost: '',
    purchaseBatch: '',
    operatorName: defaultOperator,
    notes: '',
  });
  const [stockSubmitting, setStockSubmitting] = useState(false);

  // Cut Tape state
  const [cutForm, setCutForm] = useState({
    productId: '',
    rollId: '',
    cutLengthM: '',
    referenceNo: '',
    operatorName: defaultOperator,
    notes: '',
  });
  const [cutAvailableRolls, setCutAvailableRolls] = useState([]);
  const [cutSubmitting, setCutSubmitting] = useState(false);
  const pendingCutRollRef = useRef('');

  // History state
  const [historyItems, setHistoryItems] = useState([]);
  const [historyPagination, setHistoryPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [historyType, setHistoryType] = useState('all');
  const [historySearch, setHistorySearch] = useState('');
  const [historyLoading, setHistoryLoading] = useState(false);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadCatalogs = useCallback(async () => {
    try {
      const [prodRes, vendRes] = await Promise.all([
        productApi.list({ status: 'active', limit: 250 }),
        vendorApi.list(),
      ]);
      const prodItems = prodRes.items || [];
      const vendItems = vendRes.items || [];
      setAllProducts(prodItems);
      setVendors(vendItems);

      if (prodItems.length) {
        setStockForm((prev) =>
          prev.productId
            ? prev
            : {
                ...prev,
                productId: prodItems[0]._id,
                lengthPerRollM: prodItems[0].standardRollLengthM,
                unitPurchaseCost: prodItems[0].purchasePrice,
              }
        );
        setCutForm((prev) => (prev.productId ? prev : { ...prev, productId: prodItems[0]._id }));
      }
      if (vendItems.length) {
        setStockForm((prev) => (prev.vendorId ? prev : { ...prev, vendorId: vendItems[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load catalogs', err);
    }
  }, []);

  const loadInventory = useCallback(
    async (page = 1) => {
      setInvLoading(true);
      try {
        const res = await inventoryApi.getInventory({
          search: invSearch,
          category: invCategory,
          page,
          limit: 20,
        });
        setInvItems(res.items || []);
        setInvPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        showToast('error', err.response?.data?.message || 'Failed to load inventory.');
      } finally {
        setInvLoading(false);
      }
    },
    [invSearch, invCategory]
  );

  const loadHistory = useCallback(
    async (page = 1) => {
      setHistoryLoading(true);
      try {
        const res = await inventoryApi.getHistory({
          type: historyType,
          search: historySearch,
          page,
          limit: 25,
        });
        setHistoryItems(res.items || []);
        setHistoryPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        showToast('error', err.response?.data?.message || 'Failed to load stock history.');
      } finally {
        setHistoryLoading(false);
      }
    },
    [historyType, historySearch]
  );

  const refreshCutRolls = useCallback(async (productId, preferredRollId = '') => {
    if (!productId) return;
    try {
      const res = await inventoryApi.getProductRolls(productId, { status: 'available' });
      const rolls = (res.rolls || []).filter((r) => r.remainingLengthM > 0);
      setCutAvailableRolls(rolls);
      setCutForm((prev) => {
        const chosen =
          (preferredRollId && rolls.find((r) => r._id === preferredRollId)?._id) ||
          (prev.rollId && rolls.find((r) => r._id === prev.rollId)?._id) ||
          rolls[0]?._id ||
          '';
        return { ...prev, rollId: chosen };
      });
    } catch {
      setCutAvailableRolls([]);
    }
  }, []);

  useEffect(() => {
    loadCatalogs();
  }, [loadCatalogs]);

  useEffect(() => {
    if (activeTab !== 'inventory') return undefined;
    const timer = setTimeout(() => loadInventory(1), 250);
    return () => clearTimeout(timer);
  }, [activeTab, loadInventory]);

  useEffect(() => {
    if (activeTab !== 'history') return undefined;
    const timer = setTimeout(() => loadHistory(1), 250);
    return () => clearTimeout(timer);
  }, [activeTab, loadHistory]);

  useEffect(() => {
    if (!cutForm.productId) return;
    const preferred = pendingCutRollRef.current;
    pendingCutRollRef.current = '';
    refreshCutRolls(cutForm.productId, preferred);
  }, [cutForm.productId, refreshCutRolls]);

  const openRollInspector = async (productId) => {
    setRollsLoading(true);
    setAdjustingRollId(null);
    try {
      const res = await inventoryApi.getProductRolls(productId);
      setSelectedProductRolls(res);
    } catch {
      showToast('error', 'Could not load roll details.');
    } finally {
      setRollsLoading(false);
    }
  };

  const handleMarkDamaged = async (rollId) => {
    try {
      const res = await inventoryApi.markRollDamaged(rollId, {
        damageReason: 'Marked damaged on shop floor',
        operatorName: defaultOperator,
      });
      showToast('success', res.message);
      if (selectedProductRolls?.product?._id) {
        openRollInspector(selectedProductRolls.product._id);
      }
      loadInventory(invPagination.page);
      if (cutForm.productId) refreshCutRolls(cutForm.productId);
      onInventoryMutated?.();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to update roll status.');
    }
  };

  const handleAdjustRoll = async (e, rollId) => {
    e.preventDefault();
    try {
      const res = await inventoryApi.adjustRoll(rollId, {
        newRemainingLengthM: adjustForm.newRemainingLengthM,
        notes: adjustForm.notes || 'Manual stock reconciliation adjustment',
        operatorName: defaultOperator,
      });
      showToast('success', res.message);
      setAdjustingRollId(null);
      setAdjustForm({ newRemainingLengthM: '', notes: '' });
      if (selectedProductRolls?.product?._id) {
        openRollInspector(selectedProductRolls.product._id);
      }
      loadInventory(invPagination.page);
      if (cutForm.productId) refreshCutRolls(cutForm.productId);
      onInventoryMutated?.();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to adjust roll length.');
    }
  };

  const handleAddStockSubmit = async (e) => {
    e.preventDefault();
    setStockSubmitting(true);
    try {
      const res = await inventoryApi.addStock(stockForm);
      showToast('success', res.message);
      setStockForm((prev) => ({ ...prev, purchaseBatch: '', notes: '' }));
      loadInventory(1);
      if (cutForm.productId === stockForm.productId) {
        refreshCutRolls(cutForm.productId);
      }
      onInventoryMutated?.();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to add stock.');
    } finally {
      setStockSubmitting(false);
    }
  };

  const selectedRollObj = cutAvailableRolls.find((r) => r._id === cutForm.rollId);
  const cutLenNum = parseFloat(cutForm.cutLengthM) || 0;
  const projectedRemaining = selectedRollObj
    ? Number((selectedRollObj.remainingLengthM - cutLenNum).toFixed(2))
    : 0;
  const isOverCut = selectedRollObj && cutLenNum > selectedRollObj.remainingLengthM;

  const handleCutSubmit = async (e) => {
    e.preventDefault();
    if (isOverCut) {
      showToast('error', 'Cutting length exceeds the selected roll’s remaining length.');
      return;
    }
    setCutSubmitting(true);
    try {
      const res = await inventoryApi.cutTape(cutForm);
      showToast('success', res.message);
      setCutForm((prev) => ({ ...prev, cutLengthM: '', referenceNo: '', notes: '' }));
      await refreshCutRolls(cutForm.productId);
      loadInventory(invPagination.page);
      onInventoryMutated?.();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Tape cutting failed.');
    } finally {
      setCutSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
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
            </button>
          );
        })}
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            {toast.text}
          </span>
          <button type="button" onClick={() => setToast(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TAB 1: INVENTORY VIEW */}
      {activeTab === 'inventory' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                placeholder="Search by tape name, SKU, or brand..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <select
                value={invCategory}
                onChange={(e) => setInvCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All 8 Categories</option>
                {TAPE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {invPagination.total} products
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">SKU &amp; Product</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Specs (W &times; T)</th>
                    <th className="px-4 py-3.5 text-right">Available Rolls</th>
                    <th className="px-4 py-3.5 text-right">Total Length (m)</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Individual Rolls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invLoading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                        Loading inventory...
                      </td>
                    </tr>
                  ) : invItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                        No matching tape products found.
                      </td>
                    </tr>
                  ) : (
                    invItems.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <div className="font-mono text-xs font-semibold text-blue-600">
                            {item.sku}
                          </div>
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-xs text-slate-500">{item.brand}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{item.category}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                          {item.widthMm}mm &times; {item.thicknessMm}mm
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                          {item.availableRolls}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                          {item.totalAvailableLengthM.toLocaleString()} m
                        </td>
                        <td className="px-4 py-3.5">
                          {item.isLowStock ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                              Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => openRollInspector(item._id)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600"
                          >
                            View Rolls
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Page {invPagination.page} of {invPagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={invPagination.page <= 1}
                  onClick={() => loadInventory(invPagination.page - 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={invPagination.page >= invPagination.totalPages}
                  onClick={() => loadInventory(invPagination.page + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADD NEW STOCK */}
      {activeTab === 'add-stock' && (
        <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Receive Bulk Tape Rolls
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Each received roll is assigned a unique Roll ID and added to available shelf inventory.
          </p>

          <form onSubmit={handleAddStockSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tape Product *
                </label>
                <select
                  required
                  value={stockForm.productId}
                  onChange={(e) => {
                    const prod = allProducts.find((p) => p._id === e.target.value);
                    setStockForm({
                      ...stockForm,
                      productId: e.target.value,
                      lengthPerRollM: prod ? prod.standardRollLengthM : stockForm.lengthPerRollM,
                      unitPurchaseCost: prod ? prod.purchasePrice : stockForm.unitPurchaseCost,
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                >
                  {allProducts.map((p) => (
                    <option key={p._id} value={p._id}>
                      [{p.sku}] {p.name} ({p.standardRollLengthM}m std)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Vendor / Supplier *
                </label>
                <select
                  required
                  value={stockForm.vendorId}
                  onChange={(e) => setStockForm({ ...stockForm, vendorId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                >
                  {vendors.map((v) => (
                    <option key={v._id} value={v._id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Purchase Order / Batch No.
                </label>
                <input
                  type="text"
                  value={stockForm.purchaseBatch}
                  onChange={(e) => setStockForm({ ...stockForm, purchaseBatch: e.target.value })}
                  placeholder="e.g. PO-2026-8841"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Number of Rolls Received *
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  required
                  value={stockForm.rollsCount}
                  onChange={(e) => setStockForm({ ...stockForm, rollsCount: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Length per Roll (metres) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  required
                  value={stockForm.lengthPerRollM}
                  onChange={(e) => setStockForm({ ...stockForm, lengthPerRollM: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Purchase Cost per Roll (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={stockForm.unitPurchaseCost}
                  onChange={(e) => setStockForm({ ...stockForm, unitPurchaseCost: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Received By
                </label>
                <input
                  type="text"
                  value={stockForm.operatorName}
                  onChange={(e) => setStockForm({ ...stockForm, operatorName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Purchase / Inspection Notes
                </label>
                <input
                  type="text"
                  value={stockForm.notes}
                  onChange={(e) => setStockForm({ ...stockForm, notes: e.target.value })}
                  placeholder="Optional invoice reference or QC remarks"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900 flex items-center justify-between">
              <span>Total Stock to Add:</span>
              <span className="font-display font-bold tabular-nums">
                {((Number(stockForm.rollsCount) || 0) * (Number(stockForm.lengthPerRollM) || 0)).toFixed(1)}{' '}
                metres ({stockForm.rollsCount || 0} rolls)
              </span>
            </div>

            <button
              type="submit"
              disabled={stockSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              <PackagePlus className="h-4 w-4" />
              {stockSubmitting ? 'Recording Stock...' : 'Add Stock to Inventory'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: TAPE CUTTING / STOCK REDUCTION */}
      {activeTab === 'cut-tape' && (
        <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Precision Tape Cutting &amp; Roll Deduction
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select an individual roll, enter the required cut length, and return the remaining roll
            length to shelf inventory automatically.
          </p>

          <form onSubmit={handleCutSubmit} className="mt-6 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                1. Select Tape Product *
              </label>
              <select
                required
                value={cutForm.productId}
                onChange={(e) => setCutForm({ ...cutForm, productId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              >
                {allProducts.map((p) => (
                  <option key={p._id} value={p._id}>
                    [{p.sku}] {p.name} ({p.widthMm}mm)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                2. Select Available Roll *
              </label>
              {cutAvailableRolls.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  No available rolls in stock for this product. Please add stock first.
                </div>
              ) : (
                <select
                  required
                  value={cutForm.rollId}
                  onChange={(e) => setCutForm({ ...cutForm, rollId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-mono focus:border-blue-500 focus:outline-none"
                >
                  {cutAvailableRolls.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.rollId} — Remaining: {r.remainingLengthM}m (of {r.originalLengthM}m)
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  3. Required Cutting Length (metres) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={cutForm.cutLengthM}
                  onChange={(e) => setCutForm({ ...cutForm, cutLengthM: e.target.value })}
                  placeholder="e.g. 35"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Work Order / Job Reference
                </label>
                <input
                  type="text"
                  value={cutForm.referenceNo}
                  onChange={(e) => setCutForm({ ...cutForm, referenceNo: e.target.value })}
                  placeholder="e.g. WO-AUTO-412"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Operator Name
                </label>
                <input
                  type="text"
                  value={cutForm.operatorName}
                  onChange={(e) => setCutForm({ ...cutForm, operatorName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Notes
                </label>
                <input
                  type="text"
                  value={cutForm.notes}
                  onChange={(e) => setCutForm({ ...cutForm, notes: e.target.value })}
                  placeholder="Optional line / workstation notes"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {selectedRollObj && (
              <div
                className={`rounded-xl border p-4 text-sm ${
                  isOverCut
                    ? 'border-rose-300 bg-rose-50 text-rose-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-slate-500">Current Roll Length</p>
                    <p className="mt-1 font-display text-lg font-bold tabular-nums">
                      {selectedRollObj.remainingLengthM} m
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Cutting Length</p>
                    <p className="mt-1 font-display text-lg font-bold text-blue-600 tabular-nums">
                      -{cutLenNum} m
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Remaining After Cut</p>
                    <p
                      className={`mt-1 font-display text-lg font-bold tabular-nums ${
                        isOverCut ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {projectedRemaining} m
                    </p>
                  </div>
                </div>
                {isOverCut && (
                  <p className="mt-3 text-center text-xs font-semibold text-rose-700">
                    Error: Cannot cut beyond available roll length ({selectedRollObj.remainingLengthM}m).
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={cutSubmitting || !selectedRollObj || isOverCut || cutLenNum <= 0}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Scissors className="h-4 w-4" />
              {cutSubmitting ? 'Updating Roll...' : 'Confirm Cut & Update Roll'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: STOCK HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search by Roll ID, SKU, product, or work order..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <select
              value={historyType}
              onChange={(e) => setHistoryType(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700"
            >
              <option value="all">All Transactions</option>
              <option value="receipt">Stock Received</option>
              <option value="cut">Tape Cuts</option>
              <option value="adjustment">Length Adjustments</option>
              <option value="damage">Damaged / Excluded</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Date &amp; Time</th>
                    <th className="px-4 py-3.5">Type</th>
                    <th className="px-4 py-3.5">Product &amp; SKU</th>
                    <th className="px-4 py-3.5">Roll ID</th>
                    <th className="px-4 py-3.5 text-right">Change</th>
                    <th className="px-4 py-3.5 text-right">Before &rarr; After</th>
                    <th className="px-4 py-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historyLoading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                        Loading stock history...
                      </td>
                    </tr>
                  ) : historyItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                        No transactions found.
                      </td>
                    </tr>
                  ) : (
                    historyItems.map((tx) => (
                      <tr key={tx._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              tx.type === 'receipt'
                                ? 'bg-emerald-100 text-emerald-800'
                                : tx.type === 'cut'
                                  ? 'bg-blue-100 text-blue-800'
                                  : tx.type === 'adjustment'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{tx.product?.name}</div>
                          <div className="font-mono text-xs text-slate-500">{tx.product?.sku}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                          {tx.rollCode}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-semibold tabular-nums ${
                            tx.lengthChangeM > 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {tx.lengthChangeM > 0 ? `+${tx.lengthChangeM}` : tx.lengthChangeM} m
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {tx.previousLengthM}m &rarr; {tx.newLengthM}m
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <div>{tx.notes}</div>
                          <div className="text-slate-400">
                            {tx.operatorName} {tx.referenceNo ? `• ${tx.referenceNo}` : ''}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Page {historyPagination.page} of {historyPagination.totalPages} ({historyPagination.total}{' '}
                entries)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={historyPagination.page <= 1}
                  onClick={() => loadHistory(historyPagination.page - 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={historyPagination.page >= historyPagination.totalPages}
                  onClick={() => loadHistory(historyPagination.page + 1)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Individual Roll Inspector Modal */}
      {selectedProductRolls && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <span className="font-mono text-xs font-semibold text-blue-600">
                  {selectedProductRolls.product.sku}
                </span>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {selectedProductRolls.product.name} — Individual Rolls
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProductRolls(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-3">
              {rollsLoading ? (
                <p className="text-sm text-slate-500">Loading rolls...</p>
              ) : selectedProductRolls.rolls.length === 0 ? (
                <p className="text-sm text-slate-500">No rolls recorded for this product.</p>
              ) : (
                selectedProductRolls.rolls.map((roll) => {
                  const pct = Math.round((roll.remainingLengthM / roll.originalLengthM) * 100);
                  const isEditingThis = adjustingRollId === roll._id;
                  return (
                    <div
                      key={roll._id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-sm font-bold text-slate-900">
                              {roll.rollId}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                                roll.status === 'available'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : roll.status === 'depleted'
                                    ? 'bg-slate-100 text-slate-600'
                                    : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {roll.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Vendor: {roll.vendor?.name || 'N/A'} &middot; Batch: {roll.purchaseBatch}
                          </p>
                          <div className="mt-2 max-w-xs">
                            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                              <span>Remaining: {roll.remainingLengthM}m</span>
                              <span className="text-slate-400">Orig: {roll.originalLengthM}m</span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  roll.status === 'damaged' ? 'bg-rose-400' : 'bg-blue-600'
                                }`}
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {roll.status === 'available' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  pendingCutRollRef.current = roll._id;
                                  setCutForm((prev) => ({
                                    ...prev,
                                    productId: selectedProductRolls.product._id,
                                    rollId: roll._id,
                                  }));
                                  setSelectedProductRolls(null);
                                  setActiveTab('cut-tape');
                                }}
                                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                              >
                                Cut Roll
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMarkDamaged(roll._id)}
                                className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                              >
                                Mark Damaged
                              </button>
                            </>
                          )}
                          {roll.status !== 'damaged' && (
                            <button
                              type="button"
                              onClick={() => {
                                setAdjustingRollId(isEditingThis ? null : roll._id);
                                setAdjustForm({
                                  newRemainingLengthM: String(roll.remainingLengthM),
                                  notes: '',
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                              Adjust
                            </button>
                          )}
                        </div>
                      </div>

                      {isEditingThis && (
                        <form
                          onSubmit={(e) => handleAdjustRoll(e, roll._id)}
                          className="grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-12 items-end"
                        >
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              New Remaining (m)
                            </label>
                            <input
                              type="number"
                              step="0.1"
                              min={0}
                              max={roll.originalLengthM}
                              required
                              value={adjustForm.newRemainingLengthM}
                              onChange={(e) =>
                                setAdjustForm({ ...adjustForm, newRemainingLengthM: e.target.value })
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div className="sm:col-span-6">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Adjustment Reason
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Physical shelf recount"
                              value={adjustForm.notes}
                              onChange={(e) =>
                                setAdjustForm({ ...adjustForm, notes: e.target.value })
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div className="sm:col-span-3 flex gap-1.5">
                            <button
                              type="submit"
                              className="flex-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setAdjustingRollId(null)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
