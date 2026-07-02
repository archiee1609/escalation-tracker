import { LayoutDashboard, Clock, List, FileSpreadsheet } from 'lucide-react';
import { useCases } from '../hooks/useCases';
import { differenceInDays, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { cases, isLoading } = useCases();

  if (isLoading) return <div className="text-slate-500">Loading dashboard...</div>;

  const total = cases.length;
  const open = cases.filter(c => !c.resolved_date).length;
  const resolved = cases.filter(c => c.resolved_date).length;

  const casesWithDates = cases.filter(c => c.received_date && c.resolved_date);
  const closureDays = casesWithDates.map(c => {
    const diff = differenceInDays(parseISO(c.resolved_date!), parseISO(c.received_date!));
    return diff >= 0 ? diff : 0;
  });

  const avgClosure = closureDays.length ? (closureDays.reduce((a,b)=>a+b,0) / closureDays.length).toFixed(1) : null;
  const avgClosureNum = avgClosure ? parseFloat(avgClosure) : 0;
  
  const closureColor = avgClosureNum <= 3 ? 'bg-emerald-500' : avgClosureNum <= 7 ? 'bg-teal-500' : avgClosureNum <= 14 ? 'bg-amber-500' : 'bg-red-500';
  const closureColorText = avgClosureNum <= 3 ? 'text-emerald-700' : avgClosureNum <= 7 ? 'text-teal-700' : avgClosureNum <= 14 ? 'text-amber-700' : 'text-red-700';

  const getDays = (c: any) => {
    if(c.received_date && c.resolved_date) {
      const d = differenceInDays(parseISO(c.resolved_date), parseISO(c.received_date));
      return d >= 0 ? d : null;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-light text-white flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6" /> Dashboard
        </h1>
        <p className="text-sm text-slate-400 mt-1">Live overview of all escalation cases</p>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-5 shadow-sm">
          <div className="text-[11px] text-slate-400 font-medium mb-1 uppercase tracking-wider">Total cases</div>
          <div className="text-3xl font-light text-white">{total}</div>
        </div>
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-5 shadow-sm">
          <div className="text-[11px] text-slate-400 font-medium mb-1 uppercase tracking-wider">Open</div>
          <div className="text-3xl font-light text-amber-400">{open}</div>
        </div>
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-5 shadow-sm">
          <div className="text-[11px] text-slate-400 font-medium mb-1 uppercase tracking-wider">Resolved</div>
          <div className="text-3xl font-light text-emerald-400">{resolved}</div>
        </div>
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-5 shadow-sm">
          <div className="text-[11px] text-slate-400 font-medium mb-1 uppercase tracking-wider">Duplicates caught</div>
          <div className="text-3xl font-light text-rose-400">0</div>
        </div>
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl border-l-4 border-l-cyan-400 p-5 shadow-sm">
          <div className="text-[11px] text-slate-400 font-medium mb-1 flex items-center gap-1 uppercase tracking-wider">
            <Clock className="w-3 h-3" /> Avg closure time
          </div>
          <div className={`text-3xl font-light ${closureColorText}`}>
            {avgClosure !== null ? avgClosure : '—'} <span className="text-sm font-normal">days</span>
          </div>
          {avgClosure !== null && (
            <div className="h-1.5 bg-slate-800 rounded-full mt-3 overflow-hidden">
              <div className={`h-full rounded-full ${closureColor}`} style={{ width: `${Math.min((avgClosureNum / 30) * 100, 100)}%` }} />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[2fr_1fr] gap-6">
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6">
          <div className="flex items-center gap-2 font-light text-white mb-6 text-xl">
            <List className="w-5 h-5 text-cyan-400" /> Recent cases
          </div>
          
          {cases.length === 0 ? (
            <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 p-4 rounded-xl text-sm">
              No cases yet. Click Add New Case to get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-black/20 text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium rounded-tl-lg">#</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Serial</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-center rounded-tr-lg">Days</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {cases.slice(0, 8).map(c => {
                    const days = getDays(c);
                    return (
                      <tr key={c.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 font-medium text-white">#{c.id}</td>
                        <td className="px-4 py-3 text-slate-200">{c.customer_name}</td>
                        <td className="px-4 py-3 text-slate-400">{c.serial_number}</td>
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
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        <div className="space-y-4">
          <Link to="/add" className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-900 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-cyan-500/20">
            Add New Case
          </Link>
          <button className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white py-3 rounded-xl font-semibold transition-colors">
            <FileSpreadsheet className="w-4 h-4" /> Download Excel
          </button>
        </div>
      </div>
    </div>
  );
}
