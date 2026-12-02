import { Layers } from 'lucide-react';
import InventoryWorkspace from '../components/InventoryWorkspace';

export default function EmployeePortal() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 border-b border-slate-200 pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <Layers className="h-3.5 w-3.5" />
          Direct Access &middot; No Login Required
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Employee Operations Portal
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Check individual roll lengths, receive bulk vendor shipments, and record precision tape
          cuts.
        </p>
      </div>

      <InventoryWorkspace defaultOperator="Shop Floor Operator" />
    </div>
  );
}
