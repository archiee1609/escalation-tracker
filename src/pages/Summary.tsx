import { BarChart, Clock, Package, Search as SearchIcon } from 'lucide-react';
import { useCases } from '../hooks/useCases';
import { differenceInDays, parseISO } from 'date-fns';

export default function Summary() {
  const { cases, isLoading } = useCases();

  if (isLoading) return <div className="text-slate-500">Loading summary...</div>;

  const total = cases.length;
  if (total === 0) return <div className="text-slate-500">No data yet to analyse.</div>;

  const open = cases.filter(c => !c.resolved_date).length;
  const resolved = cases.filter(c => c.resolved_date).length;

  const casesWithDates = cases.filter(c => c.received_date && c.resolved_date);
  const closureDays = casesWithDates.map(c => {
    const diff = differenceInDays(parseISO(c.resolved_date!), parseISO(c.received_date!));
    return { case: c, days: diff >= 0 ? diff : 0 };
  });

  const avgClosure = closureDays.length 
    ? (closureDays.reduce((a, b) => a + b.days, 0) / closureDays.length).toFixed(1) 
    : null;
    
  let fastest = closureDays.length ? closureDays[0] : null;
  let slowest = closureDays.length ? closureDays[0] : null;
  
  closureDays.forEach(c => {
    if (c.days < fastest!.days) fastest = c;
    if (c.days > slowest!.days) slowest = c;
  });

  const prods = cases.reduce((acc, c) => {
    const p = c.product_description || 'Unknown';
    acc[p] = (acc[p] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const maxP = Math.max(...(Object.values(prods) as number[]), 1);
  const sortedProds = Object.entries(prods).sort((a, b) => (b[1] as number) - (a[1] as number));

  const avgNum = avgClosure ? parseFloat(avgClosure) : 0;
  const avgColor = avgNum <= 3 ? 'text-emerald-400' : avgNum <= 7 ? 'text-cyan-400' : avgNum <= 14 ? 'text-amber-400' : 'text-rose-400';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-light text-white flex items-center gap-2">
          <BarChart className="w-6 h-6" /> Pattern summary
        </h1>
        <p className="text-sm text-slate-400 mt-1">Escalation trend analysis and knowledge base matching</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 shadow-sm">
          <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">Total</div>
          <div className="text-4xl font-light text-white">{total}</div>
        </div>
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 shadow-sm">
          <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">Open</div>
          <div className="text-4xl font-light text-amber-400">{open}</div>
        </div>
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 shadow-sm">
          <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">Resolved</div>
          <div className="text-4xl font-light text-emerald-400">{resolved}</div>
        </div>
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 shadow-sm">
          <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">With closure data</div>
          <div className="text-4xl font-light text-cyan-400">{casesWithDates.length}</div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-light text-white flex items-center gap-2 mb-6">
          <Clock className="w-5 h-5 text-cyan-400" /> Closure time analysis
        </h2>
        {avgClosure ? (
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="border border-white/10 border-l-4 border-l-cyan-400 rounded-3xl backdrop-blur-md bg-white/5 p-6 shadow-sm">
              <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">Average</div>
              <div className={`text-4xl font-light ${avgColor}`}>{avgClosure}d</div>
              <div className="text-xs text-slate-500 mt-2">across {casesWithDates.length} cases</div>
            </div>
            <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-sm">
              <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">Fastest</div>
              <div className="text-4xl font-light text-emerald-400">{fastest?.days}d</div>
              <div className="text-xs text-slate-300 mt-2">#{fastest?.case.id} {fastest?.case.customer_name}</div>
            </div>
            <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-sm">
              <div className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wider">Slowest</div>
              <div className="text-4xl font-light text-rose-400">{slowest?.days}d</div>
              <div className="text-xs text-slate-300 mt-2">#{slowest?.case.id} {slowest?.case.customer_name}</div>
            </div>
          </div>
        ) : (
          <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 p-4 rounded-xl text-sm">
            Add received & resolved dates to see closure time stats.
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-light text-white flex items-center gap-2 mb-6">
          <Package className="w-5 h-5 text-cyan-400" /> Cases by product
        </h2>
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-sm space-y-4">
          {sortedProds.map(([k, v]) => (
            <div key={k} className="flex items-center gap-4 text-sm">
              <span className="w-48 truncate text-slate-300 font-medium">{k}</span>
              <div className="flex-1 h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${((v as number) / maxP) * 100}%` }} />
              </div>
              <span className="w-8 text-right font-bold text-white">{v as number}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
