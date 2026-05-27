/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { 
  Users, 
  Cpu, 
  DollarSign, 
  CheckSquare, 
  Layers, 
  Activity, 
  PlusCircle, 
  Trash2, 
  ShieldAlert, 
  Server,
  RefreshCw,
  Tractor
} from 'lucide-react';
import { UserSession, ServiceApprovalRequest, ActivityLog, PeptideMolecule } from '../types';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<any[]>([]);
  const [users, setUsers] = useState<UserSession[]>([]);
  const [services, setServices] = useState<ServiceApprovalRequest[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'requests' | 'cms' | 'logs'>('analytics');
  const [loading, setLoading] = useState(false);

  // New molecule state for CMS form
  const [newMold, setNewMold] = useState<Partial<PeptideMolecule>>({
    name: 'Exendin-Forge-3',
    category: 'GLP-1 / GC-C multi agonist',
    sequence: 'H-His-Gly-Glu-Gly-Thr-Phe-Thr-Ser-Asp-Leu-Ser-Lys-OH',
    formula: 'C115H178N28O39',
    molecularWeight: '2545.8 g/moL',
    therapeuticArea: 'Metabolic Syndrome Obesity targets',
    manufacturingCapability: 'High-Volume Solid Phase Synthesis (Fmoc-SPPS)',
    developmentStage: 'Phase I Clinical Evaluation',
    cdmoDetails: 'Synthesized via state-of-the-art solid-phase chemistry. Purity ≥ 98.0%. acetate salt.',
    casNumber: '921142-65-3',
    purityGrade: 'USP Medical grade API',
    dosageForm: 'Subcutaneous injection vial 5mg',
    description: 'An engineered multi-receptor peptide designed to yield rapid insulin modulation combined with water retention relief.'
  });

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [mRes, uRes, sRes, lRes] = await Promise.all([
        fetch('/api/admin/metrics'),
        fetch('/api/admin/users'),
        fetch('/api/admin/services'),
        fetch('/api/admin/logs')
      ]);

      if (mRes.ok) setMetrics(await mRes.json());
      if (uRes.ok) setUsers(await uRes.json());
      if (sRes.ok) setServices(await sRes.json());
      if (lRes.ok) setLogs(await lRes.json());
    } catch (err) {
      console.error('Error fetching admin payload:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateUserRole = async (userId: string, newRole: string, newPlan: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole, subscriptionPlan: newPlan })
      });
      if (res.ok) {
        fetchAdminData();
        alert('User parameters successfully updated!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleServiceDecision = async (reqId: string, status: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch(`/api/admin/services/${reqId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchAdminData();
        alert(`Manufacturing service request successfully marked as ${status}.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNewMolecule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMold.name || !newMold.sequence || !newMold.therapeuticArea) {
      alert('Please complete the core name, sequence, and target indications.');
      return;
    }

    try {
      const res = await fetch('/api/admin/peptides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMold)
      });
      if (res.ok) {
        alert('New clinical peptide API successfully deployed into PeptiForge catalogs!');
        // Reset form partially
        setNewMold({
          name: '',
          category: 'GLP-1 Analog',
          sequence: '',
          formula: '',
          molecularWeight: '',
          therapeuticArea: '',
          manufacturingCapability: '',
          developmentStage: '',
          cdmoDetails: '',
          casNumber: '',
          purityGrade: '',
          dosageForm: '',
          description: ''
        });
        fetchAdminData();
      } else {
        const errObj = await res.json();
        alert(errObj.error || 'Server rejected CMS submission');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="admin-panel-viewport" className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden">
      
      {/* Top Controls Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Server className="w-5 h-5 text-indigo-600" />
            <span className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900">PeptiForge Master Command</span>
            <span className="text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-100">ADMIN ONLY</span>
          </div>
          <p className="text-xs text-slate-500 font-medium select-none">
            Monitor API metrics, reconcile CDMO synthesis requests, authorize plans, and deploy clinical APIs.
          </p>
        </div>
        <button
          id="btn-admin-refresh"
          onClick={fetchAdminData}
          disabled={loading}
          className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-3xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Metrics
        </button>
      </div>

      {/* Primary Navigation System */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-100 pb-3" id="admin-tabs">
        {[
          { id: 'analytics', label: 'Analytics Insights', icon: Activity },
          { id: 'users', label: 'User directory', icon: Users },
          { id: 'requests', label: 'Synthesis queue', icon: CheckSquare },
          { id: 'cms', label: 'Clinical CMS Editor', icon: PlusCircle },
          { id: 'logs', label: 'In-Memory logs', icon: Layers }
        ].map(t => {
          const TabIcon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              id={`admin-tab-btn-${t.id}`}
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                isActive 
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                  : 'bg-slate-50 text-slate-505 border-slate-200 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <TabIcon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Tab Interchanging Contexts */}
      {activeTab === 'analytics' && (
        <div id="admin-analytics-view" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-3xs">
              <div className="bg-indigo-50 p-3 rounded-lg text-indigo-650">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase block mb-0.5 font-bold">Fold Calculations Run</span>
                <span className="text-xl font-mono font-black text-slate-900">1,489</span>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-3xs">
              <div className="bg-emerald-50 p-3 rounded-lg text-emerald-650">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase block mb-0.5 font-bold">Recurring CDMO Revenue</span>
                <span className="text-xl font-mono font-black text-slate-900">$46,400 <span className="text-xs font-normal text-slate-500">USD</span></span>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-3xs">
              <div className="bg-blue-50 p-3 rounded-lg text-blue-650">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase block mb-0.5 font-bold">Registered Bio-Entities</span>
                <span className="text-xl font-mono font-black text-slate-900">314</span>
              </div>
            </div>
          </div>          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[300px]">
            {/* Recharts chart 1: Dynamic revenue area chart */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
              <h4 className="text-xs font-bold font-mono uppercase text-slate-500 mb-4 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" /> Platform Revenue Flow Trends (Last 7 Days)
              </h4>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: 9, fontFamily: 'monospace' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: 9, fontFamily: 'monospace' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#4f46e5" fillOpacity={1} fill="url(#colorRevenue)" name="Revenue (USD)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recharts chart 2: API usage bar chart */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
              <h4 className="text-xs font-bold font-mono uppercase text-slate-500 mb-4 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-600" /> AI API sequence folds vs alignment hits
              </h4>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: 9, fontFamily: 'monospace' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: 9, fontFamily: 'monospace' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a' }} />
                    <Legend style={{ fontSize: 10 }} />
                    <Bar dataKey="apiCalls" fill="#4f46e5" name="API Calls" />
                    <Bar dataKey="peptideGenerations" fill="#14b8a6" name="Peptides Saved" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div id="admin-users-view" className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-sans font-bold">
                  <th className="p-4 uppercase shrink-0">User email</th>
                  <th className="p-4 uppercase">Clinical name</th>
                  <th className="p-4 uppercase">Authorized Role</th>
                  <th className="p-4 uppercase">Subscript. Tier</th>
                  <th className="p-4 uppercase">Remaining API Folds</th>
                  <th className="p-4 uppercase text-center">Modify State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-semibold text-slate-900 select-all">{u.email}</td>
                    <td className="p-4 font-sans">{u.name}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === 'Admin' ? 'bg-rose-50 text-rose-700 border border-rose-100' : u.role === 'Subscriber' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-600 border border-slate-200/60'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 font-sans font-medium">{u.subscriptionPlan}</td>
                    <td className="p-4">{u.apiCallsLimit - u.apiCallsUsed} Left</td>
                    <td className="p-4 text-center">
                      <select
                        id={`select-role-${u.id}`}
                        defaultValue={`${u.role}:${u.subscriptionPlan}`}
                        onChange={(e) => {
                          const [role, plan] = e.target.value.split(':');
                          handleUpdateUserRole(u.id, role as any, plan);
                        }}
                        className="bg-slate-50 border border-slate-200 hover:border-indigo-500 text-slate-705 text-[10px] p-1.5 rounded focus:outline-none cursor-pointer font-sans"
                      >
                        <option value="Admin:PlatPro">Admin (PlatPro Plan)</option>
                        <option value="Subscriber:Silver">Subscriber (Silver Plan)</option>
                        <option value="Subscriber:PlatPro">Subscriber (PlatPro Plan)</option>
                        <option value="Subscriber:Free">Subscriber (Free Plan)</option>
                        <option value="Guest:Free">Guest Scholars</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div id="admin-requests-view" className="space-y-4">
          {services.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500">
              <p className="text-xs font-mono uppercase tracking-wider font-semibold">Queue empty. No active CDMO synthesis demands.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {services.map(s => (
                <div 
                  key={s.id} 
                  id={`request-ticket-${s.id}`}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-3xs"
                >
                  <div className="space-y-1.5 font-sans text-xs text-slate-605">
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-[10px] uppercase font-bold text-indigo-700 px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100/80">
                        {s.requestType}
                      </span>
                      <span className="text-slate-400 text-[10px] font-medium">{s.timestamp.split('T')[0]}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{s.moleculeName}</div>
                    <div>
                      Volume requested: <span className="text-slate-800 font-bold">{s.quantity}</span> | Target Purity: <span className="text-slate-800 font-bold">{s.purity}</span>
                    </div>
                    <div className="text-slate-500 text-[10px] font-mono">
                      Client Partner: <span className="text-slate-600 select-all font-semibold">{s.requestedBy}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {s.status === 'Pending' ? (
                      <>
                        <button
                          id={`btn-approve-req-${s.id}`}
                          onClick={() => handleServiceDecision(s.id, 'Approved')}
                          className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[11px] font-sans cursor-pointer transition-colors shadow-2xs"
                        >
                          Approve CDMO Line
                        </button>
                        <button
                          id={`btn-reject-req-${s.id}`}
                          onClick={() => handleServiceDecision(s.id, 'Rejected')}
                          className="py-1.5 px-3 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold rounded text-[11px] font-sans cursor-pointer transition-colors"
                        >
                          Flag/Reject
                        </button>
                      </>
                    ) : (
                      <span className={`px-3 py-1.5 rounded text-[10px] font-bold font-mono uppercase ${
                        s.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        {s.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}      {activeTab === 'cms' && (
        <form onSubmit={handleAddNewMolecule} id="crm-molecule-creator" className="bg-white border border-slate-205 rounded-xl p-5 space-y-4 shadow-3xs text-slate-800">
          <h3 className="text-xs font-bold font-mono text-slate-500 uppercase mb-2">Publish New Peptide API Molecule</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">Molecule Name</label>
              <input
                id="cms-name"
                type="text"
                value={newMold.name}
                onChange={(e) => setNewMold({ ...newMold, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">Category classification</label>
              <input
                id="cms-category"
                type="text"
                value={newMold.category}
                onChange={(e) => setNewMold({ ...newMold, category: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">Therapeutic Target Area</label>
              <input
                id="cms-indications"
                type="text"
                value={newMold.therapeuticArea}
                onChange={(e) => setNewMold({ ...newMold, therapeuticArea: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">Chemical Formula</label>
              <input
                id="cms-formula"
                type="text"
                value={newMold.formula}
                onChange={(e) => setNewMold({ ...newMold, formula: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">Molecular Weight</label>
              <input
                id="cms-mw"
                type="text"
                value={newMold.molecularWeight}
                onChange={(e) => setNewMold({ ...newMold, molecularWeight: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">CAS Registry Number</label>
              <input
                id="cms-cas"
                type="text"
                value={newMold.casNumber}
                onChange={(e) => setNewMold({ ...newMold, casNumber: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-slate-400 uppercase mb-1.5 font-bold">Structure Amino Acid sequence</label>
            <textarea
              id="cms-sequence"
              value={newMold.sequence}
              onChange={(e) => setNewMold({ ...newMold, sequence: e.target.value })}
              className="w-full h-16 bg-slate-50 border border-slate-200 rounded-lg p-2.5 font-mono text-xs text-emerald-700 focus:outline-none focus:border-indigo-505 resize-none shadow-2xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">Manufacturing protocols</label>
              <input
                id="cms-mfg"
                type="text"
                value={newMold.manufacturingCapability}
                onChange={(e) => setNewMold({ ...newMold, manufacturingCapability: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-slate-400 uppercase mb-1.5 font-bold">Regulatory development state</label>
              <input
                id="cms-stage"
                type="text"
                value={newMold.developmentStage}
                onChange={(e) => setNewMold({ ...newMold, developmentStage: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-505 text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-slate-400 uppercase mb-1.5 font-bold">Scientific mechanisms & CDMO descriptions</label>
            <textarea
              id="cms-description"
              value={newMold.description}
              onChange={(e) => setNewMold({ ...newMold, description: e.target.value })}
              className="w-full h-20 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-550 resize-none font-sans"
            />
          </div>

          <button
            id="btn-cms-submit"
            type="submit"
            className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs tracking-wider uppercase rounded-lg transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            Deploy Molecule to Catalog
          </button>
        </form>
      )}

      {activeTab === 'logs' && (
        <div id="admin-logs-view" className="bg-white border border-slate-200 rounded-xl p-4 font-mono text-xs space-y-3.5 max-h-[380px] overflow-y-auto leading-relaxed text-slate-705 shadow-2xs">
          {logs.map(lg => (
            <div key={lg.id} className="border-b border-slate-100 pb-2.5 flex items-start gap-3">
              <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                lg.status === 'success' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : lg.status === 'warn' ? 'bg-rose-500' : 'bg-slate-450'
              }`} />
              <div className="flex-1">
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="text-slate-900 font-bold">{lg.action}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{lg.timestamp.split('T')[1].substring(0, 8)}</span>
                </div>
                <p className="text-slate-600 text-[11px] mb-0.5">{lg.details}</p>
                <div className="text-[10px] text-slate-400 font-medium">
                  By: <span className="text-slate-500 select-all font-semibold font-mono">{lg.userEmail}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
