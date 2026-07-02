import React, { useState, useRef } from 'react';
import { UploadCloud, UserPlus, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';
import { useAuth } from '../AuthContext';

export default function Admin() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [csvStatus, setCsvStatus] = useState<{ type: 'idle' | 'success' | 'error' | 'loading', message: string }>({ type: 'idle', message: '' });
  
  const [userName, setUserName] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userRole, setUserRole] = useState('agent');
  const [userStatus, setUserStatus] = useState<{ type: 'idle' | 'success' | 'error' | 'loading', message: string }>({ type: 'idle', message: '' });

  if (user?.role !== 'admin') {
    return <div className="text-rose-400 p-6 bg-rose-500/10 rounded-xl border border-rose-500/20">Access Denied. Admins only.</div>;
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvStatus({ type: 'loading', message: 'Parsing CSV...' });

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const data = results.data;
          if (!data || data.length === 0) {
            setCsvStatus({ type: 'error', message: 'CSV is empty or invalid.' });
            return;
          }

          setCsvStatus({ type: 'loading', message: `Uploading ${data.length} cases...` });

          const res = await fetch('/api/cases/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });

          const json = await res.json();
          if (res.ok) {
            setCsvStatus({ type: 'success', message: `Successfully inserted ${json.count} cases.` });
          } else {
            setCsvStatus({ type: 'error', message: json.error || 'Failed to upload.' });
          }
        } catch (err) {
          setCsvStatus({ type: 'error', message: 'Error processing data.' });
        }
      },
      error: (error) => {
        setCsvStatus({ type: 'error', message: `CSV Parse error: ${error.message}` });
      }
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userPassword.trim()) {
      setUserStatus({ type: 'error', message: 'Please provide both Name and Password/IT Code.' });
      return;
    }

    setUserStatus({ type: 'loading', message: 'Adding user...' });

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userName,
          it_code: userPassword,
          role: userRole
        })
      });

      const json = await res.json();
      if (res.ok) {
        setUserStatus({ type: 'success', message: `User "${json.name}" added successfully.` });
        setUserName('');
        setUserPassword('');
        setUserRole('agent');
      } else {
        setUserStatus({ type: 'error', message: json.error || 'Failed to add user.' });
      }
    } catch (err) {
      setUserStatus({ type: 'error', message: 'Server error' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-light text-white flex items-center gap-2">
          Admin Settings
        </h1>
        <p className="text-sm text-slate-400 mt-1">Manage system configurations and users</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CSV Upload Panel */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6">
          <div className="flex items-center gap-2 font-light text-white mb-6 text-xl border-b border-white/10 pb-4">
            <UploadCloud className="w-5 h-5 text-cyan-400" /> Bulk Import Cases
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-slate-400 mb-4">
              Upload a .csv file containing cases. The file should have headers matching the exact database column names (e.g., customer_name, serial_number, case_number, etc).
            </p>

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/20 hover:border-cyan-500/50 hover:bg-cyan-500/5 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
            >
              <FileSpreadsheet className="w-8 h-8 text-cyan-400 mb-3" />
              <div className="text-sm font-medium text-slate-200">Click to upload CSV</div>
              <div className="text-xs text-slate-500 mt-1">.csv files only</div>
            </div>
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
            />

            {csvStatus.type !== 'idle' && (
              <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
                csvStatus.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                csvStatus.type === 'error' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                'bg-blue-500/10 text-blue-400 border border-blue-500/20'
              }`}>
                {csvStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : 
                 csvStatus.type === 'error' ? <AlertCircle className="w-4 h-4" /> : null}
                {csvStatus.message}
              </div>
            )}
          </div>
        </div>

        {/* Add User Panel */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6">
          <div className="flex items-center gap-2 font-light text-white mb-6 text-xl border-b border-white/10 pb-4">
            <UserPlus className="w-5 h-5 text-indigo-400" /> Add New User
          </div>

          <form onSubmit={handleAddUser} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">User Name</label>
              <input 
                type="text" 
                value={userName}
                onChange={e => setUserName(e.target.value)}
                className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500/50 text-white placeholder-slate-500 transition-colors"
                placeholder="e.g., John Doe"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password / IT Code</label>
              <input 
                type="text" 
                value={userPassword}
                onChange={e => setUserPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500/50 text-white placeholder-slate-500 transition-colors"
                placeholder="Enter password or code"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Role</label>
              <select
                value={userRole}
                onChange={e => setUserRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500/50 text-white transition-colors appearance-none"
              >
                <option value="admin">Admin</option>
                <option value="agent">Agent</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={userStatus.type === 'loading'}
              className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-semibold py-3 rounded-xl transition-colors mt-2"
            >
              Create User
            </button>

            {userStatus.type !== 'idle' && (
              <div className={`p-3 rounded-lg flex items-center gap-2 text-sm mt-4 ${
                userStatus.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                userStatus.type === 'error' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                'bg-blue-500/10 text-blue-400 border border-blue-500/20'
              }`}>
                {userStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : 
                 userStatus.type === 'error' ? <AlertCircle className="w-4 h-4" /> : null}
                {userStatus.message}
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}
