import { useState } from 'react';
import { List, Download } from 'lucide-react';
import { useCases } from '../hooks/useCases';
import { differenceInDays, parseISO } from 'date-fns';

export default function ViewCases() {
  const { cases, isLoading } = useCases();
  const [filterCustomer, setFilterCustomer] = useState('');
  const [filterSerial, setFilterSerial] = useState('');

  if (isLoading) return <div className="text-slate-500">Loading cases...</div>;

  const filtered = cases.filter(c => {
    if (filterCustomer && !c.customer_name.toLowerCase().includes(filterCustomer.toLowerCase())) return false;
    if (filterSerial && !c.serial_number.toLowerCase().includes(filterSerial.toLowerCase())) return false;
    return true;
  });

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "ID,Customer,Serial,Status,Product\n" +
      filtered.map(c => `${c.id},${c.customer_name},${c.serial_number},${c.resolved_date ? 'Resolved' : 'Open'},${c.product || ''}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "cases.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-light text-white flex items-center gap-2">
            <List className="w-6 h-6" /> View all cases
          </h1>
          <p className="text-sm text-slate-400 mt-1">{filtered.length} records found</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/10 text-white rounded-xl hover:bg-white/20 font-semibold transition-colors text-sm">
          <Download className="w-4 h-4" /> Download Excel
        </button>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl shadow-sm overflow-hidden p-2">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-black/20 text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-4 py-3 font-medium rounded-tl-xl">#</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Serial No.</th>
                <th className="px-4 py-3 font-medium">Case No.</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-center rounded-tr-xl">Closure days</th>
              </tr>
              <tr className="bg-black/20 border-b border-white/10">
                <th className="px-2 py-2"></th>
                <th className="px-2 py-2"><input type="text" placeholder="Filter..." value={filterCustomer} onChange={e=>setFilterCustomer(e.target.value)} className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors text-xs" /></th>
                <th className="px-2 py-2"><input type="text" placeholder="Filter..." value={filterSerial} onChange={e=>setFilterSerial(e.target.value)} className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors text-xs" /></th>
                <th className="px-2 py-2"></th>
                <th className="px-2 py-2"></th>
                <th className="px-2 py-2"></th>
                <th className="px-2 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(c => {
                let days = null;
                if (c.received_date && c.resolved_date) {
                  days = differenceInDays(parseISO(c.resolved_date), parseISO(c.received_date));
                  if (days < 0) days = 0;
                }
                return (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-medium text-white">#{c.id}</td>
                    <td className="px-4 py-3 text-slate-200">{c.customer_name}</td>
                    <td className="px-4 py-3 text-slate-400">{c.serial_number}</td>
                    <td className="px-4 py-3 text-slate-400">{c.case_number}</td>
                    <td className="px-4 py-3 text-slate-200">{c.product || '—'}</td>
                    <td className="px-4 py-3">
                      {c.resolved_date 
                        ? <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">Resolved</span>
                        : <span className="bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">Open</span>
                      }
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-300">
                      {days !== null ? `${days}d` : (c.received_date && !c.resolved_date ? <span className="text-slate-500 text-xs">pending</span> : '—')}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">No records match your filters</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
