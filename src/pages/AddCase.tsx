import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Save, X, RotateCcw } from 'lucide-react';
import { useCases } from '../hooks/useCases';

export default function AddCase() {
  const navigate = useNavigate();
  const { refetch } = useCases();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    customer_name: '', serial_number: '', case_number: '', received_from: '',
    received_date: '', resolved_date: '', product: '', product_description: '',
    issue_description: '', escalation_reason: '', resolution: '', work_order: '',
    part_dispatched: '', fixed_date: '', action_plan: '', remarks: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleClear = () => {
    setFormData({
      customer_name: '', serial_number: '', case_number: '', received_from: '',
      received_date: '', resolved_date: '', product: '', product_description: '',
      issue_description: '', escalation_reason: '', resolution: '', work_order: '',
      part_dispatched: '', fixed_date: '', action_plan: '', remarks: ''
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async () => {
    if (!formData.customer_name || !formData.serial_number || !formData.case_number) {
      setError('Required fields missing: Customer Name, Serial Number, Case Number');
      setSuccess('');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(`Case #${data.id} saved for ${data.customer_name}.`);
        handleClear();
        refetch();
      } else {
        setError(data.error || 'Failed to save case');
      }
    } catch (err) {
      setError('Server error while saving');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-light text-white flex items-center gap-2">
            <PlusCircle className="w-6 h-6" /> Add New Case
          </h1>
          <p className="text-sm text-slate-400 mt-1">Fill in the details — S.No is auto-assigned</p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm">
          {success}
        </div>
      )}

      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8">
        <div className="flex items-center justify-between mb-6 text-xs text-slate-400">
          <span>Fields marked <span className="text-rose-400">*</span> are required</span>
        </div>

        <div className="grid grid-cols-2 gap-6 text-sm">
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Customer Name <span className="text-rose-400">*</span></label>
            <input type="text" name="customer_name" value={formData.customer_name} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" placeholder="e.g. Acme Corp" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Serial Number <span className="text-rose-400">*</span></label>
            <input type="text" name="serial_number" value={formData.serial_number} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" placeholder="e.g. SN-1234" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Case Number <span className="text-rose-400">*</span></label>
            <input type="text" name="case_number" value={formData.case_number} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" placeholder="e.g. CS-001" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Source of Escalation</label>
            <input type="text" name="received_from" value={formData.received_from} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" placeholder="e.g. E-Mail, Social Media" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Received Date</label>
            <input type="date" name="received_date" value={formData.received_date} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Resolved Date</label>
            <input type="date" name="resolved_date" value={formData.resolved_date} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Product / Model</label>
            <input type="text" name="product" value={formData.product} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" placeholder="e.g. Model X Pro" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Product Description</label>
            <input type="text" name="product_description" value={formData.product_description} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
          </div>
          
          <div className="flex flex-col gap-1.5 col-span-2">
            <label className="font-medium text-slate-300">Issue Description</label>
            <textarea name="issue_description" value={formData.issue_description} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors h-24 resize-y" />
          </div>
          <div className="flex flex-col gap-1.5 col-span-2">
            <label className="font-medium text-slate-300">Reason for Escalation</label>
            <textarea name="escalation_reason" value={formData.escalation_reason} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors h-24 resize-y" />
          </div>
          <div className="flex flex-col gap-1.5 col-span-2">
            <label className="font-medium text-slate-300">Resolution Provided</label>
            <textarea name="resolution" value={formData.resolution} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors h-24 resize-y" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Work Order</label>
            <input type="text" name="work_order" value={formData.work_order} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Part Dispatched</label>
            <input type="text" name="part_dispatched" value={formData.part_dispatched} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-medium text-slate-300">Fixed Date</label>
            <input type="date" name="fixed_date" value={formData.fixed_date} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors" />
          </div>

          <div className="flex flex-col gap-1.5 col-span-2">
            <label className="font-medium text-slate-300">Action Plan</label>
            <textarea name="action_plan" value={formData.action_plan} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors h-24 resize-y" />
          </div>
          <div className="flex flex-col gap-1.5 col-span-2">
            <label className="font-medium text-slate-300">Remarks</label>
            <textarea name="remarks" value={formData.remarks} onChange={handleChange} className="px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-cyan-500/50 text-white placeholder-slate-500 transition-colors h-24 resize-y" />
          </div>
        </div>

        <div className="flex items-center gap-4 mt-8">
          <button onClick={handleSubmit} disabled={loading} className="flex items-center gap-2 px-6 py-3 bg-cyan-500 text-slate-900 rounded-xl hover:bg-cyan-400 font-semibold transition-colors disabled:opacity-50 shadow-lg shadow-cyan-500/20">
            <Save className="w-5 h-5" /> Save case
          </button>
          <button onClick={handleClear} className="flex items-center gap-2 px-6 py-3 bg-white/10 border border-white/10 text-white rounded-xl hover:bg-white/20 font-semibold transition-colors">
            <RotateCcw className="w-5 h-5" /> Clear
          </button>
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 px-6 py-3 bg-white/10 border border-white/10 text-white rounded-xl hover:bg-white/20 font-semibold transition-colors ml-auto">
            <X className="w-5 h-5" /> Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
