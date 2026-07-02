import React, { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { useCases } from '../hooks/useCases';
import { differenceInDays, parseISO } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Search() {
  const { cases } = useCases();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const results = query ? cases.filter(c => 
    c.customer_name.toLowerCase().includes(query.toLowerCase()) ||
    c.serial_number.toLowerCase().includes(query.toLowerCase()) ||
    c.case_number.toLowerCase().includes(query.toLowerCase()) ||
    (c.product || '').toLowerCase().includes(query.toLowerCase())
  ) : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-light text-white flex items-center gap-2">
            <SearchIcon className="w-6 h-6" /> Search
          </h1>
          <p className="text-sm text-slate-400 mt-1">Look up by name, serial number, case number, or product</p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-2 flex items-center shadow-lg shadow-black/20">
        <SearchIcon className="w-6 h-6 text-slate-500 ml-4" />
        <input 
          type="text" 
          value={query}
          onChange={handleSearch}
          placeholder="Type name, serial, case number, or product..." 
          className="w-full px-4 py-3 bg-transparent outline-none text-lg text-white placeholder-slate-500"
        />
      </div>

      {query && (
        <div className="space-y-4">
          <div className="text-sm text-slate-400">Found {results.length} record(s)</div>
          
          {results.map(r => {
            let days = null;
            if (r.received_date && r.resolved_date) {
              days = differenceInDays(parseISO(r.resolved_date), parseISO(r.received_date));
              if (days < 0) days = 0;
            }

            return (
              <div key={r.id} className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-light text-cyan-400">#{r.id}</span>
                    <span className="font-medium text-white">{r.customer_name}</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    {r.resolved_date 
                      ? <span className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">Resolved</span>
                      : <span className="bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">Open</span>
                    }
                    {days !== null && <span className="bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">{days}d closure</span>}
                    {(user?.role === 'admin' || user?.role === 'agent') && (
                      <button onClick={() => navigate('/modify')} className="ml-2 px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-xl text-xs font-semibold transition-colors">
                        Modify
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm mb-4 bg-black/20 p-4 rounded-2xl border border-white/10">
                  <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Serial</span> <span className="font-medium text-slate-200">{r.serial_number}</span></div>
                  <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Case</span> <span className="font-medium text-slate-200">{r.case_number}</span></div>
                  <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Product</span> <span className="font-medium text-slate-200">{r.product || '—'}</span></div>
                  <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Received</span> <span className="font-medium text-slate-200">{r.received_date || '—'}</span></div>
                  <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Resolved</span> <span className="font-medium text-slate-200">{r.resolved_date || '—'}</span></div>
                  <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Added</span> <span className="font-medium text-slate-200">{new Date(r.added_on!).toLocaleDateString()}</span></div>
                </div>

                {r.issue_description && (
                  <div className="text-sm mb-2"><span className="font-medium text-slate-300">Issue:</span> <span className="text-slate-400">{r.issue_description}</span></div>
                )}
                {r.resolution && (
                  <div className="text-sm mb-2"><span className="font-medium text-slate-300">Resolution:</span> <span className="text-slate-400">{r.resolution}</span></div>
                )}
                {r.remarks && (
                  <div className="text-sm"><span className="font-medium text-slate-300">Remarks:</span> <span className="text-slate-400">{r.remarks}</span></div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
