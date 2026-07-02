import React, { useState } from 'react';
import { Pencil, Search as SearchIcon, Save, X, RotateCcw } from 'lucide-react';
import { useCases } from '../hooks/useCases';
import { CaseRecord } from '../types';

export default function ModifyCase() {
  const { cases, refetch } = useCases();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CaseRecord[]>([]);
  const [selectedCase, setSelectedCase] = useState<CaseRecord | null>(null);
  const [formData, setFormData] = useState<Partial<CaseRecord>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleSearch = () => {
    if (!query) return setSearchResults([]);
    const lowerQ = query.toLowerCase();
    const results = cases.filter(c => 
      c.serial_number.toLowerCase().includes(lowerQ) ||
      c.customer_name.toLowerCase().includes(lowerQ)
    );
    setSearchResults(results);
    setSelectedCase(null);
  };

  const selectCase = (c: CaseRecord) => {
    setSelectedCase(c);
    setFormData(c);
    setSuccess('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!selectedCase) return;
    setLoading(true);
    setSuccess('');
    
    // In a real app we'd only send changed fields
    try {
      const res = await fetch(`/api/cases/${selectedCase.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setSuccess(`Record #${selectedCase.id} saved successfully.`);
        refetch();
      }
    } catch (err) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-light text-white flex items-center gap-2">
            <Pencil className="w-6 h-6" /> Modify record
          </h1>
          <p className="text-sm text-slate-400 mt-1">Search by serial number or customer name, then edit any field</p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8">
        <div className="flex items-center gap-2 font-light text-white mb-6 text-lg">
          <SearchIcon className="w-5 h-5 text-cyan-400" /> Find record
        </div>
        <div className="flex gap-3">
          <input 
            type="text" 
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Type serial no. or customer name..." 
            className="flex-1 px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors"
          />
          <button onClick={handleSearch} className="flex items-center gap-2 px-6 py-3 bg-cyan-500 text-slate-900 rounded-xl hover:bg-cyan-400 font-semibold transition-colors shadow-lg shadow-cyan-500/20">
            <SearchIcon className="w-4 h-4" /> Search
          </button>
        </div>

        {searchResults.length > 0 && !selectedCase && (
          <div className="mt-4 space-y-2">
            {searchResults.map(r => (
              <div 
                key={r.id} 
                onClick={() => selectCase(r)}
                className="p-4 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:border-cyan-500/50 hover:bg-white/10 transition-colors flex justify-between items-center"
              >
                <div>
                  <div className="font-semibold text-white">#{r.id} — {r.customer_name}</div>
                  <div className="text-xs text-slate-400 mt-1">Serial: {r.serial_number} | Case: {r.case_number}</div>
                </div>
                {r.resolved_date 
                  ? <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">Resolved</span>
                  : <span className="bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">Open</span>
                }
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedCase && (
        <div className="space-y-6">
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm">
              {success}
            </div>
          )}

          <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6">
            <div className="flex justify-between items-center mb-4">
              <div className="text-xl font-light text-cyan-400">#{selectedCase.id}</div>
              {selectedCase.resolved_date 
                ? <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">Resolved</span>
                : <span className="bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">Open</span>
              }
            </div>
            <div className="grid grid-cols-3 gap-6 text-sm">
              <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Customer</span> <div className="font-medium text-white">{selectedCase.customer_name}</div></div>
              <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Serial No.</span> <div className="font-medium text-white">{selectedCase.serial_number}</div></div>
              <div><span className="text-slate-500 uppercase tracking-wider text-xs block mb-1">Case No.</span> <div className="font-medium text-white">{selectedCase.case_number}</div></div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8">
            <div className="text-lg font-light text-white mb-6">Edit fields</div>
            <div className="grid grid-cols-2 gap-6 text-sm">
              {Object.keys(formData).map(key => {
                if (['id', 'added_on', 'last_modified', 'version', 'parent_case_id'].includes(key)) return null;
                const val = formData[key as keyof CaseRecord] || '';
                const isTA = ['issue_description', 'escalation_reason', 'resolution', 'action_plan', 'remarks'].includes(key);
                const isDate = ['received_date', 'resolved_date', 'fixed_date'].includes(key);
                
                return (
                  <div key={key} className={`flex flex-col gap-1.5 ${isTA ? 'col-span-2' : ''}`}>
                    <label className="font-medium text-slate-300 capitalize">{key.replace(/_/g, ' ')}</label>
                    {isTA ? (
                      <textarea name={key} value={val as string} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors h-24 resize-y" />
                    ) : isDate ? (
                      <input type="date" name={key} value={val as string} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
                    ) : (
                      <input type="text" name={key} value={val as string} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-4 mt-8">
              <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 px-6 py-3 bg-cyan-500 text-slate-900 rounded-xl hover:bg-cyan-400 font-semibold transition-colors disabled:opacity-50 shadow-lg shadow-cyan-500/20">
                <Save className="w-5 h-5" /> Save changes
              </button>
              <button onClick={() => setFormData(selectedCase)} className="flex items-center gap-2 px-6 py-3 bg-white/10 border border-white/10 text-white rounded-xl hover:bg-white/20 font-semibold transition-colors">
                <RotateCcw className="w-5 h-5" /> Reset
              </button>
              <button onClick={() => setSelectedCase(null)} className="flex items-center gap-2 px-6 py-3 bg-white/10 border border-white/10 text-white rounded-xl hover:bg-white/20 font-semibold transition-colors ml-auto">
                <X className="w-5 h-5" /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
