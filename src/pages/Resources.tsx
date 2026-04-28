import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Filter, Search, Truck, ArrowRight, X,
  Droplets, UtensilsCrossed, HeartPulse, Home, BookOpen, Box,
} from 'lucide-react';
import { useResources, type Resource, wards } from '../lib/dataService';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Food', 'Water', 'Medical', 'Shelter', 'Education', 'Other'] as const;

const categoryIcons: Record<string, React.ReactNode> = {
  Food: <UtensilsCrossed className="w-4 h-4" />,
  Water: <Droplets className="w-4 h-4" />,
  Medical: <HeartPulse className="w-4 h-4" />,
  Shelter: <Home className="w-4 h-4" />,
  Education: <BookOpen className="w-4 h-4" />,
  Other: <Box className="w-4 h-4" />,
};

const statusColors: Record<string, { text: string; bg: string; border: string }> = {
  Available: { text: '#4AAF85', bg: '#101F18', border: '#4AAF8540' },
  Reserved: { text: '#C9A84C', bg: '#1A1A10', border: '#C9A84C40' },
  Dispatched: { text: '#6C63FF', bg: '#1A1A2E', border: '#6C63FF40' },
  Depleted: { text: '#E05555', bg: '#1F1010', border: '#E0555540' },
};

export default function Resources() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [dispatchQuantity, setDispatchQuantity] = useState(1);

  const { data: resources, loading } = useResources({
    category: categoryFilter !== 'All' ? categoryFilter : undefined,
  });

  const filtered = resources.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.ngoName.toLowerCase().includes(search.toLowerCase()),
  );

  const totalAvailable = resources.filter((r) => r.status === 'Available').length;
  const totalDispatched = resources.filter((r) => r.status === 'Dispatched').length;
  const totalReserved = resources.filter((r) => r.status === 'Reserved').length;

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[20px] font-semibold text-[#F0F0F5]">Resource Inventory</h1>
          <p className="text-[12px] text-[#55556A]">Track and dispatch crisis response resources across wards</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#6C63FF] text-white text-[14px] font-medium hover:bg-[#5a52d9] transition-colors">
          <Package className="w-4 h-4" /> Add Resource
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Items', value: resources.length, color: '#F0F0F5' },
          { label: 'Available', value: totalAvailable, color: '#4AAF85' },
          { label: 'Dispatched', value: totalDispatched, color: '#6C63FF' },
          { label: 'Reserved', value: totalReserved, color: '#C9A84C' },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-[#111118] border border-[#1E1E2E] rounded-[8px] p-[16px_20px]"
          >
            <div className="text-[11px] text-[#55556A] uppercase tracking-[0.06em] mb-2">{kpi.label}</div>
            <div className="text-[24px] font-semibold" style={{ color: kpi.color }}>{kpi.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#55556A]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resources or NGOs..."
            className="w-full pl-9 pr-3 py-2 rounded-[6px] border border-[#1E1E2E] bg-[#111118] text-[13px] text-[#F0F0F5] placeholder-[#55556A] focus:border-[#6C63FF] transition-colors outline-none"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-[4px] text-[12px] font-medium transition-colors border flex items-center gap-1.5 ${
                categoryFilter === cat
                  ? 'bg-[#1E1E2E] text-[#F0F0F5] border-[#6C63FF]'
                  : 'bg-[#111118] border-[#1E1E2E] text-[#8A8A9A] hover:bg-[#1E1E2E]'
              }`}
            >
              {cat !== 'All' && categoryIcons[cat]}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((resource, i) => {
          const sc = statusColors[resource.status] || statusColors.Available;
          return (
            <motion.div
              key={resource.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-[#111118] border border-[#1E1E2E] rounded-[8px] p-5 hover:border-[#2A2A40] transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-[6px] bg-[#1E1E2E] flex items-center justify-center text-[#8A8A9A]">
                    {categoryIcons[resource.category] || <Box className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#F0F0F5] line-clamp-1">{resource.name}</h3>
                    <p className="text-[11px] text-[#55556A]">{resource.ngoName}</p>
                  </div>
                </div>
                <span
                  className="px-2 py-0.5 rounded-[4px] text-[10px] font-medium border"
                  style={{ backgroundColor: sc.bg, color: sc.text, borderColor: sc.border }}
                >
                  {resource.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-[#0A0A0F] border border-[#1E1E2E] rounded-[4px] p-2.5 text-center">
                  <div className="text-[18px] font-semibold text-[#F0F0F5]">{resource.quantity}</div>
                  <div className="text-[10px] text-[#55556A] uppercase tracking-wider">{resource.unit}</div>
                </div>
                <div className="bg-[#0A0A0F] border border-[#1E1E2E] rounded-[4px] p-2.5 text-center">
                  <div className="text-[13px] font-medium text-[#8A8A9A]">{resource.wardName.split(' - ')[0]}</div>
                  <div className="text-[10px] text-[#55556A] uppercase tracking-wider">Location</div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedResource(resource)}
                  disabled={resource.status !== 'Available'}
                  className={`flex-1 py-1.5 rounded-[4px] text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    resource.status === 'Available'
                      ? 'bg-[#6C63FF] text-white hover:bg-[#5a52d9]'
                      : 'bg-[#1E1E2E] text-[#55556A] cursor-not-allowed'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" /> Dispatch
                </button>
                <button className="flex-1 py-1.5 rounded-[4px] border border-[#2A2A40] text-[#8A8A9A] text-[12px] font-medium hover:bg-[#1E1E2E] hover:text-[#F0F0F5] transition-colors">
                  Details
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Package className="w-12 h-12 text-[#2A2A40] mb-4" />
          <p className="text-[15px] text-[#8A8A9A] mb-1">No resources found</p>
          <p className="text-[12px] text-[#55556A]">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Dispatch Drawer */}
      <AnimatePresence>
        {selectedResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedResource(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111118] border border-[#1E1E2E] rounded-[12px] p-6 w-full max-w-[420px] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[16px] font-semibold text-[#F0F0F5]">Dispatch Resource</h3>
                <button
                  onClick={() => setSelectedResource(null)}
                  className="p-1 rounded hover:bg-[#1E1E2E] text-[#8A8A9A]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#0A0A0F] border border-[#1E1E2E] rounded-[8px] p-4 mb-5">
                <div className="text-[14px] font-medium text-[#F0F0F5] mb-1">{selectedResource.name}</div>
                <div className="text-[12px] text-[#8A8A9A]">{selectedResource.ngoName} • {selectedResource.wardName}</div>
                <div className="text-[12px] text-[#55556A] mt-2">
                  Available: <span className="text-[#4AAF85] font-medium">{selectedResource.quantity} {selectedResource.unit}</span>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-[12px] text-[#8A8A9A] mb-1.5">Quantity to dispatch</label>
                  <input
                    type="number"
                    min={1}
                    max={selectedResource.quantity}
                    value={dispatchQuantity}
                    onChange={(e) => setDispatchQuantity(Math.min(selectedResource.quantity, parseInt(e.target.value) || 1))}
                    className="w-full bg-[#0A0A0F] text-[#F0F0F5] text-[14px] px-3 py-2 rounded-[6px] border border-[#1E1E2E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#8A8A9A] mb-1.5">Destination Ward</label>
                  <select className="w-full bg-[#0A0A0F] text-[#F0F0F5] text-[13px] px-3 py-2 rounded-[6px] border border-[#1E1E2E]">
                    {wards.map((w) => (
                      <option key={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] text-[#8A8A9A] mb-1.5">Linked Need (optional)</label>
                  <select className="w-full bg-[#0A0A0F] text-[#F0F0F5] text-[13px] px-3 py-2 rounded-[6px] border border-[#1E1E2E]">
                    <option>None — general dispatch</option>
                    <option>Food Insecurity — Ward 12 (Severity 91)</option>
                    <option>Water Scarcity — Ward 9 (Severity 76)</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => {
                  toast.success(`Dispatched ${dispatchQuantity} ${selectedResource.unit} of ${selectedResource.name}`, {
                    style: { background: '#111118', color: '#4AAF85', border: '1px solid #1E1E2E' },
                  });
                  setSelectedResource(null);
                }}
                className="w-full py-[10px] rounded-[6px] bg-[#6C63FF] text-white text-[14px] font-medium hover:bg-[#5a52d9] transition-colors flex items-center justify-center gap-2"
              >
                <Truck className="w-4 h-4" /> Confirm Dispatch
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
