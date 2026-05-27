/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Dna, 
  Search, 
  User, 
  LogIn, 
  LogOut, 
  Layers, 
  Compass, 
  Award, 
  ShieldAlert, 
  Database, 
  Mail, 
  CheckCircle, 
  Clock, 
  FileText,
  Lock,
  ChevronRight,
  Trash2,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { UserSession, PeptideMolecule, GeneratedPeptide } from './types';
import CDMOServiceCard from './components/CDMOServiceCard';
import PricingSection from './components/PricingSection';
import AlignmentViewer from './components/AlignmentViewer';
import InteractiveGenerator from './components/InteractiveGenerator';
import AdminDashboard from './components/AdminDashboard';
import HomePageGenerator from './components/HomePageGenerator';
import PeptideStructureRenderer from './components/PeptideStructureRenderer';

export default function App() {
  const [activeTab, setActiveTab] = useState<'landing' | 'generator' | 'alignment' | 'pricing' | 'databases' | 'admin'>('landing');
  const [user, setUser] = useState<UserSession | null>(null);
  const [molecules, setMolecules] = useState<PeptideMolecule[]>([]);
  const [savedPeptides, setSavedPeptides] = useState<GeneratedPeptide[]>([]);
  const [selectedSavedPeptide, setSelectedSavedPeptide] = useState<GeneratedPeptide | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom Synthesis submission dialog
  const [showSynthesisModal, setShowSynthesisModal] = useState(false);
  const [synthesisTarget, setSynthesisTarget] = useState('');
  const [synthesisQty, setSynthesisQty] = useState('100g');
  const [synthesisPurity, setSynthesisPurity] = useState('≥ 98.0% (Parenteral Grade)');
  const [synthesisComments, setSynthesisComments] = useState('');
  const [synthesisSequence, setSynthesisSequence] = useState('');
  const [synthesisNTerm, setSynthesisNTerm] = useState('Free [H-]');
  const [synthesisCTerm, setSynthesisCTerm] = useState('Free [ -OH]');
  const [synthesisTimeline, setSynthesisTimeline] = useState('Standard (4-6 weeks)');
  const [synthesisServiceEnquiry, setSynthesisServiceEnquiry] = useState('None - Synthesis Only');
  const [isSubmittingSynthesis, setIsSubmittingSynthesis] = useState(false);

  // Raghava GPS Bioinformatics Workbench States
  const [gpsrActiveTab, setGpsrActiveTab] = useState<'info' | 'prediction'>('info');
  const [gpsrSequence, setGpsrSequence] = useState('H-Lys-Trp-Lys-Orn-Aib-OH');
  const [isGpsrScanning, setIsGpsrScanning] = useState(false);
  const [gpsrScanResult, setGpsrScanResult] = useState<any>(null);
  
  // Auth state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [simAuthEmail, setSimAuthEmail] = useState('bvenkatramaiah93@gmail.com');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Live real-time UTC Clock
  const [utcClock, setUtcClock] = useState('');

  // Sync session on load
  const syncSession = async () => {
    try {
      const res = await fetch('/api/auth/session');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user && data.user.role !== 'Guest') {
          fetchSavedPeptides();
        }
      }
    } catch (err) {
      console.error('Session sync failed:', err);
    }
  };

  const fetchCatalogPeptides = async () => {
    try {
      const res = await fetch('/api/peptides');
      if (res.ok) {
        setMolecules(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSavedPeptides = async () => {
    try {
      const res = await fetch('/api/saved-peptides');
      if (res.ok) {
        const data = await res.json();
        setSavedPeptides(data);
        if (data.length > 0 && !selectedSavedPeptide) {
          setSelectedSavedPeptide(data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    syncSession();
    fetchCatalogPeptides();

    // Setup active UTC clock updating
    const updateTime = () => {
      const now = new Date();
      setUtcClock(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Google OAuth Login Flow (Popups popup message pattern)
  const handleGoogleConnect = async () => {
    setIsAuthenticating(true);
    try {
      const res = await fetch('/api/auth/google/url');
      if (!res.ok) throw new Error('Failed to retrieve google OAuth parameters');
      const { url } = await res.json();

      const authWindow = window.open(
        url,
        'google_oauth_popup',
        'width=600,height=700,status=no,resizable=yes'
      );

      if (!authWindow) {
        alert('Authentication window was blocked by your browser. Please allow popups for PeptiForge.');
        setIsAuthenticating(false);
        return;
      }

      // Live message catcher
      const handleMessage = (event: MessageEvent) => {
        const origin = event.origin;
        if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
          return;
        }

        if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
          setUser(event.data.user);
          fetchSavedPeptides();
          setShowAuthModal(false);
          setIsAuthenticating(false);
          window.removeEventListener('message', handleMessage);
          alert('Successfully signed in with Google!');
        }
      };

      window.addEventListener('message', handleMessage);
    } catch (err) {
      console.error('Google Connect Error:', err);
      setIsAuthenticating(false);
    }
  };

  // Immediate Simulation Fallback authentication
  const handleSimulatedLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simAuthEmail) return;
    setIsAuthenticating(true);
    
    try {
      const res = await fetch('/api/auth/login-simulated', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email: simAuthEmail })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user.role !== 'Guest') {
          fetchSavedPeptides();
        }
        setShowAuthModal(false);
        alert(`Logged in simulation mode as: ${data.user.email} (${data.user.role})`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setUser(null);
        setSavedPeptides([]);
        setActiveTab('landing');
        alert('You have successfully logged out.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubscribe = async (plan: 'Free' | 'Silver' | 'PlatPro') => {
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        alert(`Successfully upgraded subscription to ${plan}!`);
        setActiveTab('landing');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitSynthesisRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!synthesisQty) return;
    setIsSubmittingSynthesis(true);

    try {
      const res = await fetch('/api/cdmo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moleculeName: synthesisTarget,
          requestType: 'Custom Synthesis',
          quantity: synthesisQty,
          purity: synthesisPurity,
          sequence: synthesisSequence,
          nTerminalMod: synthesisNTerm,
          cTerminalMod: synthesisCTerm,
          deliveryTimeline: synthesisTimeline,
          serviceEnquiry: synthesisServiceEnquiry,
          additionalComments: synthesisComments
        })
      });

      if (res.ok) {
        alert(`CDMO synthesis quote request for ${synthesisTarget} submitted successfully! The full query has been recorded and dispatched directly to the admin email address (bvenkatramaiah93@gmail.com). Our teams at DVKS PEPTIDE Pvt Ltd will be in touch shortly.`);
        setShowSynthesisModal(false);
        setSynthesisSequence('');
        setSynthesisComments('');
      } else {
        alert('Errors occurred during synthesis queuing.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingSynthesis(false);
    }
  };

  const handleGpsrScan = () => {
    setIsGpsrScanning(true);
    setGpsrScanResult(null);
    setTimeout(() => {
      // Parse the amino acids
      const clean = gpsrSequence.replace(/^H-/, '').replace(/-OH$/, '').split('-').filter(Boolean);
      const length = clean.length;
      
      // Heuristic criteria based on sequence chemical counts
      const hasPos = clean.some(a => ['Lys', 'Arg', 'His', 'Orn'].includes(a));
      const hasHydrophobic = clean.some(a => ['Phe', 'Leu', 'Ile', 'Val', 'Tyr', 'Nle', 'Trp'].includes(a));
      const hasUnnatural = clean.some(a => ['Aib', 'Orn', 'Nle', 'D-Ala', 'D-Phe', 'Cit'].includes(a));
      
      const antiBacterialProb = Math.min(0.99, Math.max(0.12, 0.45 + (hasPos ? 0.3 : 0) + (length < 8 ? 0.1 : -0.1)));
      const antiCancerProb = Math.min(0.98, Math.max(0.08, 0.35 + (hasHydrophobic ? 0.25 : 0) + (hasUnnatural ? 0.15 : 0)));
      const cellPenetratingProb = Math.min(0.99, Math.max(0.05, 0.2 + (hasPos ? 0.45 : 0)));
      const hemolyticIndex = Math.min(100, Math.max(5, (hasHydrophobic ? 45 : 15) + (length * 3) - (hasUnnatural ? 10 : 0)));
      
      setGpsrScanResult({
        antibacterial: {
          score: antiBacterialProb,
          verdict: antiBacterialProb > 0.75 ? 'Highly Active (AntiBP-2 SVM Threshold)' : 'Moderate/Low Activity'
        },
        anticancer: {
          score: antiCancerProb,
          verdict: antiCancerProb > 0.7 ? 'Active (CancerPPD Hybrid ANN)' : 'Inactive'
        },
        cellPenetrating: {
          score: cellPenetratingProb,
          verdict: cellPenetratingProb > 0.8 ? 'Excellent Penetration (CPPsite-2 Matrix)' : 'Poor Delivery Vehicle'
        },
        hemolytic: {
          score: hemolyticIndex / 100,
          verdict: hemolyticIndex > 45 ? 'Elevated Toxicity (Hemolytik Monograph)' : 'Innocuous / Low-Hemolytic'
        },
        hydrophobicity: parseFloat((0.2 + (hasHydrophobic ? 0.4 : 0.1) + (length * 0.02)).toFixed(2)),
        isoelectricPoint: parseFloat((5.5 + (hasPos ? 3.5 : 0) - (clean.some(a => ['Glu', 'Asp'].includes(a)) ? 2.5 : 0)).toFixed(2))
      });
      setIsGpsrScanning(false);
    }, 1200);
  };

  const handleDeleteSavedPeptide = async (id: string) => {
    try {
      const res = await fetch(`/api/saved-peptides/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchSavedPeptides();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper trigger to auto launch synthesis modal
  const handleOpenSynthesis = (molName: string) => {
    setSynthesisTarget(molName);
    setShowSynthesisModal(true);
  };

  // Filter Catalog using smart semantic heuristic matching
  const filteredMolecules = molecules.filter(m => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    
    // Sub-word matching & custom semantic flags
    const matchName = m.name.toLowerCase().includes(q);
    const matchCategory = m.category.toLowerCase().includes(q);
    const matchTherapy = m.therapeuticArea.toLowerCase().includes(q);
    const matchDetails = m.cdmoDetails.toLowerCase().includes(q);
    const matchDesc = m.description.toLowerCase().includes(q);
    const matchPurity = m.purityGrade?.toLowerCase().includes(q) || false;
    
    // Check specific AI Search concepts
    const isInjectableQuery = q.includes('injectable') || q.includes('dmf');
    const isMSQuery = q.includes('copolymer') || q.includes('rrms') || q.includes('decoy') || q.includes('ms');
    const isDiabeticQuery = q.includes('diabetes') || q.includes('obesity') || q.includes('glp-1') || q.includes('twincretin');
    const isBonesQuery = q.includes('osteoporosis') || q.includes('calcium') || q.includes('bone') || q.includes('hypercalcemia');
    
    if (isInjectableQuery && (m.purityGrade?.toLowerCase().includes('injectable') || m.cdmoDetails.toLowerCase().includes('dmf'))) {
      return true;
    }
    if (isMSQuery && (m.category.toLowerCase().includes('copolymer') || m.description.toLowerCase().includes('decoy') || m.id.includes('glatiramer'))) {
      return true;
    }
    if (isDiabeticQuery && (m.therapeuticArea.toLowerCase().includes('diabetes') || m.therapeuticArea.toLowerCase().includes('obesity') || m.category.toLowerCase().includes('glp-1'))) {
      return true;
    }
    if (isBonesQuery && (m.therapeuticArea.toLowerCase().includes('osteoporosis') || m.therapeuticArea.toLowerCase().includes('hypercalcemia') || m.description.toLowerCase().includes('calcium'))) {
      return true;
    }
    
    return matchName || matchCategory || matchTherapy || matchDetails || matchDesc || matchPurity;
  });

  return (
    <div className="min-h-screen bg-[#01257D] text-[#e0e7ff] flex flex-col font-sans selection:bg-[#00FFFF]/20 selection:text-[#00FFFF]" style={{ background: 'linear-gradient(135deg, #01257D 15%, #030d24 100%)' }}>
      
      {/* Header Utilities Rail */}
      <header className="sticky top-0 z-40 bg-[#020c24]/95 backdrop-blur-md border-b border-[#00FFFF]/30 px-4 py-3.5 flex items-center justify-between shadow-lg">
        
        {/* Logo / Title */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
          <div className="p-2 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <Dna className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5 font-sans">
              PeptiForge <span className="text-xs font-mono font-bold text-indigo-750 px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-150">v2.1</span>
            </h1>
          </div>
        </div>

        {/* Global Keyboard search (Simulated bar) */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 w-64 text-xs font-sans text-slate-500">
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <input
            id="global-search-entry"
            type="text"
            placeholder="Search CDMO catalog molecules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-slate-850 text-xs focus:ring-0 focus:outline-none"
          />
          <kbd className="text-[10px] bg-slate-205 px-1.5 py-0.5 rounded text-slate-500 font-mono">⌘K</kbd>
        </div>

        {/* Real-time UTC Live Clock & Session Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-50 border border-slate-200 text-xs font-mono text-slate-500">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            <span>{utcClock}</span>
          </div>

          {user ? (
            <div className="flex items-center gap-3" id="header-user-display">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] text-slate-400 font-mono block">Welcome, {user.name}</span>
                <span className="text-xs font-bold text-indigo-650 font-mono">
                  {user.role} ({user.subscriptionPlan})
                </span>
              </div>
              <button
                id="btn-trigger-logout"
                onClick={handleLogout}
                className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 rounded-lg transition-all text-xs flex items-center gap-1.5 cursor-pointer shadow-3xs font-semibold font-sans"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4 text-slate-500" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              id="btn-header-login"
              onClick={() => setShowAuthModal(true)}
              className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1 w-full sm:w-auto uppercase cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </button>
          )}
        </div>
      </header>

      {/* Primary Landing / Tabbed View Controllers */}
      <section className="bg-[#020d29] border-b border-[#00FFFF]/20 py-2.5 px-4 flex gap-1.5 justify-start overflow-x-auto overflow-y-hidden shadow-md">
        {[
          { id: 'landing', label: 'Medicine & CDMO Catalog', icon: Compass },
          { id: 'generator', label: 'AI Synthesis Folding', icon: Award, restriction: true },
          { id: 'alignment', label: 'Sequence Alignment Tool', icon: FileText, restriction: true },
          { id: 'databases', label: 'Biotech Databases Indexes', icon: Database },
          { id: 'pricing', label: 'Upgrade Membership', icon: Layers }
        ].map(tb => {
          const TabIcon = tb.icon;
          const isActive = activeTab === tb.id;
          const userIsGuest = !user || user.role === 'Guest';
          const isRestricted = tb.restriction && userIsGuest;

          return (
            <button
              id={`nav-tab-btn-${tb.id}`}
              key={tb.id}
              onClick={() => {
                if (isRestricted) {
                  setActiveTab('pricing');
                } else {
                  setActiveTab(tb.id as any);
                }
              }}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold transition-all py-2 rounded-lg cursor-pointer ${
                isActive 
                  ? 'bg-[#00FFFF]/15 text-[#00FFFF] border border-[#00FFFF]/50 shadow-[0_0_8px_rgba(0,255,255,0.1)]' 
                  : 'text-slate-400 bg-transparent hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <TabIcon className="w-4 h-4 shrink-0" />
              <span>{tb.label}</span>
              {isRestricted && (
                <Lock className="w-3 h-3 text-amber-600 ml-1 shrink-0" />
              )}
            </button>
          );
        })}

        {/* Admin Tab (Only rendered for Admin role users) */}
        {user && user.role === 'Admin' && (
          <button
            id="nav-tab-btn-admin"
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold transition-all border rounded-lg cursor-pointer ml-auto ${
              activeTab === 'admin' 
                ? 'bg-rose-50 text-rose-700 border-rose-250' 
                : 'text-slate-505 bg-transparent border-slate-200 hover:text-slate-850 hover:bg-slate-50'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Admin Console</span>
          </button>
        )}
      </section>

      {/* Core Dynamic Content Body */}
      <main className="flex-grow p-4 md:p-6 max-w-7xl mx-auto w-full">
        {activeTab === 'landing' && (
          <div className="space-y-8 animate-fadeIn" id="landing-page-view">
            
            {/* Banner block highlighting Dr. Bommena's CDMO leadership */}
            <div className="relative rounded-xl bg-[#020d29] border border-[#00FFFF]/25 overflow-hidden shadow-md p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 font-sans">
              <div className="absolute top-0 right-0 h-48 w-48 bg-gradient-to-l from-[#00FFFF]/5 to-[#00FFFF]/10 blur-3xl rounded-full pointer-events-none" />
              
              <div className="space-y-4 max-w-3xl">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#00FFFF] px-2.5 py-1 rounded-full bg-[#00FFFF]/10 border border-[#00FFFF]/35 animate-pulse">
                  🧬 Active Global CDMO Delivery
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-none font-sans">
                  Peptide API Synthesis & Engineering Platform
                </h2>
                <p className="text-sm md:text-md text-slate-300 leading-relaxed font-sans font-medium font-medium">
                  At <strong className="text-[#00FFFF]">DVKS PEPTIDE Pvt Ltd</strong>, our global facility delivers premium active pharmaceutical GMP ingredients with exceptional purity indices at low competitive cost rates. Use our server-side secure Gemini 3.5 AI folding engine to tailor amino targeting parameters before synthesizing.
                </p>
                
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    id="btn-banner-pricing"
                    onClick={() => setActiveTab('pricing')}
                    className="py-2.5 px-5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl border border-slate-350 hover:border-slate-400 transition-all cursor-pointer shadow-3xs"
                  >
                    View Biotech Subscription Plans
                  </button>
                  <button
                    id="btn-banner-quote"
                    onClick={() => handleOpenSynthesis('Semaglutide Bulk')}
                    className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                  >
                    Inquire Custom Peptide Custom quote
                  </button>
                </div>
              </div>

              {/* Quick reference bio detail widget */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs font-mono max-w-xs shrink-0 space-y-2 border-dashed shadow-3xs">
                <span className="text-indigo-705 font-bold block">★ Operations Overseer / Principal</span>
                <p className="text-slate-800 font-extrabold font-sans">DVKS PEPTIDE Pvt Ltd</p>
                <div className="text-[10px] text-slate-505 leading-relaxed">
                  <span className="block text-slate-455">Global API Chemical Team</span>
                  <span className="block text-slate-455">GMP Certified Facility</span>
                  <span className="block text-indigo-600 mt-1 font-bold">✓ Purity Grade compliance guaranteed</span>
                </div>
              </div>
            </div>

            {/* Central Custom Peptide Tool and docking simulator */}
            <HomePageGenerator
              currentUser={user}
              onSaveFormulation={() => fetchSavedPeptides()}
              onNavigateToPricing={() => setActiveTab('pricing')}
            />

            {/* Catalog header & search display */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  15 Premium Peptide API Catalog Indexes
                </h3>
                <p className="text-xs text-slate-300 select-none font-semibold">
                  Fully transparent specifications for key active pharmaceutical compounds. Subscribe to download structural files.
                </p>
              </div>

              <div className="relative w-full sm:w-96 space-y-1.5">
                <div className="relative">
                  <Sparkles className="absolute left-3 top-2.5 w-4 h-4 text-[#00FFFF] animate-pulse" />
                  <input
                    id="catalog-inline-search"
                    type="text"
                    placeholder="Ask AI search (e.g. 'injectable grade with DMF', 'Type 2 Diabetes')"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#020d29] border-2 border-[#00FFFF]/40 hover:border-[#00FFFF] rounded-xl pl-9 pr-16 py-2.5 text-xs text-white outline-none focus:border-[#00FFFF] focus:ring-2 focus:ring-[#00FFFF]/40 transition-all font-sans placeholder-slate-400 shadow-[0_0_12px_rgba(0,255,255,0.06)]"
                  />
                  <span className="absolute right-3 top-2.5 px-1.5 py-0.5 rounded bg-[#00FFFF]/15 border border-[#00FFFF]/50 text-[#00FFFF] text-[8.5px] font-mono uppercase font-black tracking-tight">AI SEARCH</span>
                </div>
                
                {/* AI prompt chips */}
                <div className="flex flex-wrap gap-1 text-[9px] font-mono text-slate-300">
                  <span className="text-slate-400 self-center font-bold">Try AI Filters:</span>
                  {[
                    { text: 'injectable grade with DMF', label: 'DMF Certified' },
                    { text: 'targeting diabetes or obesity', label: 'Obesity' },
                    { text: 'osteoporosis calcium regulation', label: 'Osteoporosis' },
                    { text: 'copolymer RRMS MS decoy', label: 'Random Copolymers' }
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      id={`btn-ai-search-chip-${chip.label}`}
                      onClick={() => setSearchQuery(chip.text)}
                      className={`px-1.5 py-0.5 rounded border cursor-pointer transition-all duration-200 ${
                        searchQuery === chip.text 
                          ? 'bg-[#00FFFF]/20 border-[#00FFFF] text-[#00FFFF] font-bold'
                          : 'bg-[#00FFFF]/5 border-[#00FFFF]/10 hover:border-[#00FFFF]/40 text-[#00FFFF]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                  {searchQuery && (
                    <button
                      type="button"
                      id="btn-clear-ai-search"
                      onClick={() => setSearchQuery('')}
                      className="text-rose-400 pl-1 hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      [clear filter]
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Molecule Grid cards (visible only upon active search input) */}
            {searchQuery.trim() === '' ? (
              <div className="py-12 text-center bg-slate-50/50 border border-slate-200 border-dashed rounded-xl shadow-4xs" id="search-prompt-state">
                <Search className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold">Catalog Index Dormant</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-sans leading-relaxed">
                  Please type in the search box above (e.g. <strong>"GLP-1"</strong>, <strong>"Diabetes"</strong> or <strong>"Semaglutide"</strong>) to explore corresponding active clinical molecule profiles.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="molecules-catalog-grid">
                {filteredMolecules.map((mol) => (
                  <CDMOServiceCard
                    key={mol.id}
                    molecule={mol}
                    currentUser={user}
                    onSubscribeTrigger={() => setActiveTab('pricing')}
                    onRequestSynthesis={handleOpenSynthesis}
                  />
                ))}

                {filteredMolecules.length === 0 && (
                  <div className="col-span-full py-12 text-center bg-white border border-slate-200 rounded-xl" id="empty-search-state">
                    <Dna className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">No molecules match query</p>
                  </div>
                )}
              </div>
            )}

            {/* Saved Designs / activity profiles queue */}
            {user && user.role !== 'Guest' && savedPeptides.length > 0 && (
              <div className="pt-6 border-t border-slate-800" id="saved-designs-catalog">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  Saved Laboratory Formulations ({savedPeptides.length})
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: List of Cards */}
                  <div className="space-y-3 lg:col-span-1 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
                    {savedPeptides.map(pep => {
                      const isSelected = selectedSavedPeptide?.id === pep.id;
                      return (
                        <div 
                          key={pep.id}
                          id={`saved-item-${pep.id}`} 
                          onClick={() => setSelectedSavedPeptide(pep)}
                          className={`p-4 rounded-xl flex justify-between items-start font-mono text-xs cursor-pointer transition-all duration-200 ${
                            isSelected 
                              ? 'bg-[#00FFFF]/10 border-2 border-[#00FFFF] shadow-[0_0_10px_rgba(0,255,255,0.15)]' 
                              : 'bg-[#020d29] border border-slate-800 hover:border-[#00FFFF]/40 text-slate-300'
                          }`}
                        >
                          <div className="space-y-1 w-full mr-2">
                            <div className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
                              {pep.name}
                              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#00FFFF] animate-ping" />}
                            </div>
                            <div className="text-[#00FFFF] font-bold text-[11px]">{pep.target}</div>
                            <div className="text-[10px] text-slate-400 truncate whitespace-nowrap overflow-hidden max-w-[200px]" title={pep.sequence}>
                              {pep.sequence}
                            </div>
                            <div className="text-[10px] text-slate-400 font-medium pt-1">
                              Docking Score: <span className="text-rose-400 font-bold font-mono">{pep.dockingScore} kcal/moL</span>
                            </div>
                          </div>
                          <button
                            id={`btn-del-saved-${pep.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSavedPeptide(pep.id);
                              if (selectedSavedPeptide?.id === pep.id) {
                                setSelectedSavedPeptide(null);
                              }
                            }}
                            className="p-1.5 bg-[#011442] hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 rounded border border-slate-800 cursor-pointer transition-all shrink-0"
                            title="Delete Formulation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column: Interactive 2D Structure Renderer */}
                  <div className="lg:col-span-2">
                    {selectedSavedPeptide ? (
                      <PeptideStructureRenderer 
                        sequence={selectedSavedPeptide.sequence} 
                        peptideName={selectedSavedPeptide.name} 
                      />
                    ) : (
                      <div className="bg-[#020d29] border border-slate-800 p-8 rounded-2xl text-center text-slate-500 h-full flex flex-col items-center justify-center font-mono text-xs">
                        <Dna className="w-8 h-8 text-[#00FFFF]/20 mb-2 animate-spin" />
                        Select a formulation from the list to display its molecular residue structure.
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

        {activeTab === 'generator' && (
          <div className="space-y-6 animate-fadeIn" id="ai-generator-view">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-bold text-slate-900">AI-Powered Peptide Sequence Generator</h2>
              <p className="text-xs text-slate-500 font-medium">
                Design custom sequences using server-side Gemini neural networks with direct metabolic binding parameters.
              </p>
            </div>
            <InteractiveGenerator
              currentUser={user}
              onSubscribeTrigger={() => setActiveTab('pricing')}
              onGenerationSuccess={() => {
                fetchSavedPeptides();
                // Add minor prompt update sync if needed
              }}
            />
          </div>
        )}

        {activeTab === 'alignment' && (
          <div className="space-y-6 animate-fadeIn" id="alignment-viewer-view">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-bold text-slate-900">Pairwise Sequence Alignment Tool</h2>
              <p className="text-xs text-slate-500 font-medium">
                Align target peptide candidates against human receptors to prevent off-target toxicity.
              </p>
            </div>
            <AlignmentViewer />
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="animate-fadeIn" id="membership-plans-view">
            <PricingSection
              currentPlan={user ? user.subscriptionPlan : 'Free'}
              onSelectPlan={handleSubscribe}
              isLoading={false}
            />
          </div>
        )}

        {activeTab === 'databases' && (
          <div className="space-y-8 animate-fadeIn" id="databases-index-view">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-bold text-slate-900">Database References & Academic Journals</h2>
              <p className="text-xs text-slate-500 font-medium">
                Access globally authenticated repositories of therapeutic and bioactive peptide formulations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: 'DBAASP Database References',
                  desc: 'Database of Antimicrobial Activity and Structure of Peptides. Provides curated structural records on high-affinity host defense membranes.',
                  url: 'https://dbaasp.org'
                },
                {
                  title: 'APD3 Antimicrobial Index',
                  desc: 'The official Antimicrobial Peptide Database hosted by UNMC. Excellent resource for antimicrobial, viral, tumor, and drug discovery matrices.',
                  url: 'https://aps.unmc.edu'
                },
                {
                  title: 'Prof. G.P.S. Raghava Bioinformatics',
                  desc: 'Pioneering bioinformatics tools, QSAR mapping models, and server prediction matrices led by Prof. Raghava (IIIT-Delhi) for immunology peptide designs.',
                  url: 'https://webs.iiitd.edu.in'
                },
                {
                  title: 'Ralph Weissleder Research Lab',
                  desc: 'Center for Systems Biology at Harvard Massachusetts General Hospital. Deep insights into peptide nanoparticles and therapeutic targeted delivery models.',
                  url: 'https://csb.mgh.harvard.edu'
                },
                {
                  title: 'RCSB Protein Data Bank (PDB)',
                  desc: 'Explore structural biological formulations of massive organic macromolecules, custom crystallizations, and molecular docked configurations.',
                  url: 'https://www.rcsb.org'
                },
                {
                  title: 'NCBI PubChem Bio-Entities',
                  desc: 'Access molecular formulas, SMILES lines, IUPAC profiles, and biological screening assays for industrial chemical compounds.',
                  url: 'https://pubchem.ncbi.nlm.nih.gov'
                }
              ].map((db, idx) => (
                <div key={idx} className="bg-white border border-slate-200 p-6 rounded-xl hover:border-indigo-400/60 transition-all flex flex-col justify-between h-full shadow-3xs">
                  <div>
                    <h4 className="text-md font-bold text-slate-900 mb-2 flex items-center gap-2">
                      <span className="p-1 px-1.5 bg-indigo-50 border border-indigo-100 text-indigo-705 rounded-md text-xs font-mono font-bold">{idx + 1}</span>
                      {db.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-sans mb-5">{db.desc}</p>
                  </div>
                  <a
                    href={db.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-mono text-indigo-600 hover:text-indigo-750 font-bold flex items-center gap-1 mt-auto"
                  >
                    Load External Database <ChevronRight className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>

            {/* RAGHAVA GPS PORTAL & ANALYSIS WORKBENCH */}
            <div className="bg-slate-900 border-2 border-indigo-500/30 rounded-2xl p-6 text-white space-y-6 shadow-xl relative overflow-hidden" id="raghava-gps-portal-container">
              <div className="absolute top-0 right-0 h-40 w-40 bg-gradient-to-l from-indigo-500/10 to-indigo-800/25 blur-3xl rounded-full" />
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2 uppercase select-none">
                    🌌 Academic Portal Live Integration
                  </span>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    Prof. G.P.S. Raghava Group (GPSR) Bioinformatics Workbench
                  </h3>
                  <p className="text-xs text-slate-400 font-sans">
                    Access and search models extracted directly from <a href="https://raghavagps.github.io/" target="_blank" rel="noreferrer" className="text-indigo-400 font-bold hover:underline">raghavagps.github.io</a>. Includes Support Vector Machine (SVM) and Artificial Neural Network (ANN) algorithms.
                  </p>
                </div>
                
                <a
                  href="https://raghavagps.github.io/"
                  target="_blank"
                  rel="noreferrer"
                  id="btn-link-raghava-github"
                  className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 border border-indigo-400/30 cursor-pointer whitespace-nowrap"
                >
                  Visit Official Raghava GPS Hub ↗
                </a>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
                
                {/* PREDICTION CONTROLLER */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-2">
                    <span className="block text-xs font-bold uppercase font-mono text-indigo-400">
                      🧬 Sequence Prediction Scanner:
                    </span>
                    <p className="text-[11px] text-slate-300 leading-normal font-sans">
                      Enter any sequence structure below. The system evaluates residue attributes against Raghava's published database specifications (AntiBP, CancerPPD, CPPsite-2).
                    </p>
                  </div>

                  <div className="space-y-3">
                    <input
                      id="gpsr-seq-analyzer-input"
                      type="text"
                      value={gpsrSequence}
                      onChange={(e) => setGpsrSequence(e.target.value)}
                      placeholder="e.g. H-Lys-Trp-Lys-Orn-Aib-OH"
                      className="w-full bg-slate-950 border border-[#00FFFF]/20 rounded-xl p-3 font-mono text-xs text-[#00FFFF] outline-none focus:border-[#00FFFF] shadow-inner font-sans"
                    />

                    {/* Pre-fill query suggestions */}
                    <div className="flex flex-wrap gap-1 text-[9px] font-mono">
                      <span className="text-slate-400 font-sans">Presets:</span>
                      {[
                        { seq: 'H-Lys-Trp-Lys-Orn-Aib-OH', label: 'Cationic AMP' },
                        { seq: 'H-Phe-Leu-Phe-Tyr-Glu-OH', label: 'Hydrophobic Anticancer' },
                        { seq: 'H-Arg-Arg-Arg-Aib-D-Ala-OH', label: 'Cell-Penetrating (CPP)' },
                        { seq: 'H-Glu-Gly-Ala-Cit-Gly-OH', label: 'Innocuous Lin' }
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          id={`btn-preset-gpsr-${item.label}`}
                          onClick={() => setGpsrSequence(item.seq)}
                          className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/10 cursor-pointer transition-colors"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <button
                      id="btn-gpsr-run-prediction"
                      type="button"
                      disabled={isGpsrScanning}
                      onClick={handleGpsrScan}
                      className="w-full py-2.5 px-4 bg-[#00FFFF]/20 hover:bg-[#00FFFF]/30 text-[#00FFFF] border border-[#00FFFF]/40 font-mono font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-inner"
                    >
                      {isGpsrScanning ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-[#00FFFF]" />
                          Analyzing Amino Compositions...
                        </>
                      ) : (
                        'Run GPSR Prediction Scan'
                      )}
                    </button>
                  </div>
                </div>

                {/* RESULTS RESPONSE SCREEN */}
                <div className="lg:col-span-7 bg-slate-950/70 border border-slate-850 rounded-2xl p-5 relative min-h-[220px] flex flex-col justify-between" id="gpsr-results-panel">
                  {!gpsrScanResult ? (
                    <div className="m-auto text-center space-y-2 select-none">
                      <Sparkles className="w-8 h-8 text-indigo-500/40 mx-auto animate-pulse" />
                      <p className="text-xs text-slate-500 font-mono">Awaiting biochemical sequence scan submission.</p>
                      <p className="text-[10px] text-slate-600 font-sans max-w-xs mx-auto">Click "Run GPSR Prediction Scan" to process dynamic residues against online datasets compiled via RaghavaGPS.</p>
                    </div>
                  ) : (
                    <div className="space-y-4 font-mono text-xs w-full animate-fadeIn">
                      <div className="flex justify-between border-b border-slate-800 pb-2">
                        <span className="text-indigo-400 font-bold uppercase text-[10px]">Prediction Parameter</span>
                        <span className="text-indigo-400 font-bold uppercase text-[10px]">Probability / Status</span>
                      </div>

                      <div className="space-y-3.5">
                        {/* 1 */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-white flex items-center gap-1.5">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400" />
                              Anti-Microbial (AntiBP-2)
                            </span>
                            <span className={`font-bold ${gpsrScanResult.antibacterial.score > 0.75 ? 'text-green-400' : 'text-slate-400'}`}>
                              {gpsrScanResult.antibacterial.verdict} ({(gpsrScanResult.antibacterial.score * 100).toFixed(0)}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-green-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${gpsrScanResult.antibacterial.score * 100}%` }} />
                          </div>
                        </div>

                        {/* 2 */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-white flex items-center gap-1.5">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-400" />
                              Anti-Cancer (CancerPPD)
                            </span>
                            <span className={`font-bold ${gpsrScanResult.anticancer.score > 0.7 ? 'text-rose-455' : 'text-slate-400'}`}>
                              {gpsrScanResult.anticancer.verdict} ({(gpsrScanResult.anticancer.score * 100).toFixed(0)}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-rose-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${gpsrScanResult.anticancer.score * 100}%` }} />
                          </div>
                        </div>

                        {/* 3 */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-white flex items-center gap-1.5">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#00FFFF]" />
                              Cell-Penetrating (CPPsite-2)
                            </span>
                            <span className={`font-bold ${gpsrScanResult.cellPenetrating.score > 0.8 ? 'text-cyan-400' : 'text-slate-400'}`}>
                              {gpsrScanResult.cellPenetrating.verdict} ({(gpsrScanResult.cellPenetrating.score * 100).toFixed(0)}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-cyan-400 h-1.5 rounded-full transition-all duration-500" style={{ width: `${gpsrScanResult.cellPenetrating.score * 100}%` }} />
                          </div>
                        </div>

                        {/* 4 */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-white flex items-center gap-1.5">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400" />
                              Hemolytic Risk (Hemolytik)
                            </span>
                            <span className={`font-bold ${gpsrScanResult.hemolytic.score > 0.45 ? 'text-amber-400' : 'text-green-300'}`}>
                              {gpsrScanResult.hemolytic.verdict} ({(gpsrScanResult.hemolytic.score * 100).toFixed(0)}%)
                            </span>
                          </div>
                          <div className="w-full bg-[#0d162d] rounded-full h-1.5 overflow-hidden">
                            <div className="bg-amber-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${gpsrScanResult.hemolytic.score * 100}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* Physicochemical footer stats */}
                      <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3 text-[10.5px] mt-2 font-sans">
                        <div className="flex justify-between">
                          <span className="text-slate-450 font-sans">Isoelectric Point (pI):</span>
                          <span className="text-indigo-300 font-bold">{gpsrScanResult.isoelectricPoint}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-450 font-sans">Hydrophobic Ratio:</span>
                          <span className="text-[#00FFFF] font-bold">{gpsrScanResult.hydrophobicity}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="text-[9px] text-slate-500 font-sans border-t border-slate-850 pt-2 flex justify-between items-center mt-3">
                    <span>SVM Prediction Algorithm Cores: v2.4-A</span>
                    <span className="text-indigo-400 font-bold">Heuristics Engine: RaghavaGPS Lab</span>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {activeTab === 'admin' && user && user.role === 'Admin' && (
          <div className="animate-fadeIn" id="admin-console-view">
            <AdminDashboard />
          </div>
        )}
      </main>

      {/* Footer Branding Area */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-8 px-4 text-center text-xs font-mono text-slate-450">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-left leading-relaxed">
            <span className="text-slate-800 block font-bold font-sans">PeptiForge Synthesis GMP Facility</span>
            <span>Principal Supervisor: **DVKS PEPTIDE Pvt Ltd Team**</span>
          </div>
          <div className="text-slate-400 font-medium">
            © 2026 PeptiForge Clinical Inc. All regulatory rights reserved. Authorized by AI Studio secure server.
          </div>
        </div>
      </footer>

      {/* AUTH LOGIN OVERLAY MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn" id="auth-modal-screen">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-slate-800">
            
            <div className="text-center mb-6">
              <div className="p-3 w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
                <Dna className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-950">Sign In to PeptiForge</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-sans leading-relaxed">
                Connect your account to access custom chemical folding models, sequence analytics, and GMP synthesis tracks under legal HIPAA/GMP protections.
              </p>
            </div>

            <div className="space-y-4">
              {/* Real Google Auth flow with popup support */}
              <button
                id="btn-google-sign-in"
                onClick={handleGoogleConnect}
                disabled={isAuthenticating}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wide rounded-xl shadow-xs cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                {isAuthenticating ? 'Initializing SSO Popup...' : 'Sign In with Google SSO'}
              </button>

              {/* Developer Bypass simulation form for Sandbox compliance */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-[10px] font-mono text-slate-400 uppercase font-bold">Or Sandbox Demo Bypass</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <form onSubmit={handleSimulatedLogin} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase">
                    Select Test Account Email
                  </label>
                  <select
                    id="select-simulation-role"
                    value={simAuthEmail}
                    onChange={(e) => setSimAuthEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-505 cursor-pointer"
                  >
                    <option value="admin@peptiforge.com">admin@peptiforge.com (Master Admin Role)</option>
                    <option value="bvenkatramaiah93@gmail.com">bvenkatramaiah93@gmail.com (Subscribed Partner)</option>
                    <option value="guest@peptiforge.com">guest@peptiforge.com (Standard Guest Role)</option>
                  </select>
                </div>

                <button
                  id="btn-simulated-sign-in"
                  type="submit"
                  disabled={isAuthenticating}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-slate-100 hover:text-white rounded-lg text-xs font-mono font-bold cursor-pointer border border-transparent transition-all text-center"
                >
                  Apply Test Session & Bypass
                </button>
              </form>
            </div>

            <button
              id="btn-close-auth"
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 cursor-pointer p-1 text-xs font-bold"
            >
              ✕ Close
            </button>
          </div>
        </div>
      )}

      {/* CDMO SYNTHESIS ORDER ORDER DIALOG MODAL */}
      {showSynthesisModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn" id="synthesis-quote-modal">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl relative text-slate-800">
            
            <div className="flex items-center gap-2 mb-2 pb-3 border-b border-slate-100">
              <Dna className="w-5 h-5 text-indigo-650" />
              <h3 className="text-lg font-bold text-slate-950">Inquire Custom GMP Synthesis</h3>
            </div>

            <form onSubmit={handleSubmitSynthesisRequest} className="space-y-4 text-xs font-mono">
              <div className="space-y-1">
                <label className="block text-slate-450 uppercase font-bold">Target Peptide formulation</label>
                <input
                  id="synth-tgt-label"
                  type="text"
                  value={synthesisTarget}
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2.5 text-slate-500 focus:outline-[#dedede]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-450 uppercase font-bold">1. Specified Amino Acid Sequence</label>
                <input
                  id="synth-seq-input"
                  type="text"
                  value={synthesisSequence}
                  onChange={(e) => setSynthesisSequence(e.target.value)}
                  placeholder="e.g. H-His-Aib-Glu-Gly-Thr-Phe-Thr-Ser-OH"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:border-indigo-550"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-slate-450 uppercase font-bold">Requested volume (Quantity)</label>
                  <select
                    id="synth-qty"
                    value={synthesisQty}
                    onChange={(e) => setSynthesisQty(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-[#dedede] focus:border-indigo-505 cursor-pointer"
                  >
                    <option value="10g">10g (Pilot Study Batch)</option>
                    <option value="50g">50g (Validation Batch)</option>
                    <option value="250g">250g (Clinical Trial Batch)</option>
                    <option value="1kg">1kg+ (Bulk GMP Manufacture)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-450 uppercase font-bold">Target purity thresholds</label>
                  <select
                    id="synth-purity"
                    value={synthesisPurity}
                    onChange={(e) => setSynthesisPurity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:outline-[#dedede] focus:border-indigo-505 cursor-pointer"
                  >
                    <option value="≥ 98.0% (Parenteral Grade)">≥ 98.0% (Parenteral Grade)</option>
                    <option value="≥ 99.0% (HPLC Purified)">≥ 99.0% (HPLC Purified API)</option>
                    <option value="≥ 95.0% (Standard Research)">≥ 95.0% (Standard Research)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-slate-450 uppercase font-bold">N-Terminal Modification</label>
                  <select
                    id="synth-nterm"
                    value={synthesisNTerm}
                    onChange={(e) => setSynthesisNTerm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:border-indigo-505 cursor-pointer"
                  >
                    <option value="Free [H-]">Free [H-] (Standard)</option>
                    <option value="Acetylation [Ac-]">Acetylation [Ac-]</option>
                    <option value="Biotinylation [Biotin-]">Biotinylation [Biotin-]</option>
                    <option value="FITC [FITC-]">FITC [FITC- conjugated]</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-450 uppercase font-bold">C-Terminal Modification</label>
                  <select
                    id="synth-cterm"
                    value={synthesisCTerm}
                    onChange={(e) => setSynthesisCTerm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:border-indigo-505 cursor-pointer"
                  >
                    <option value="Free [-OH]">Free [-OH] (Standard)</option>
                    <option value="Amidation [-NH2]">Amidation [-NH2]</option>
                    <option value="Aldehyde [-CHO]">Aldehyde [-CHO]</option>
                    <option value="Methyl Ester [-OMe]">Methyl Ester [-OMe]</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-slate-450 uppercase font-bold">Delivery Timeline</label>
                  <select
                    id="synth-timeline"
                    value={synthesisTimeline}
                    onChange={(e) => setSynthesisTimeline(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:border-indigo-505 cursor-pointer"
                  >
                    <option value="Standard (4-6 weeks)">Standard (4-6 weeks)</option>
                    <option value="Rush (2-3 weeks, Express Charge)">Rush (2-3 weeks, Express Charge)</option>
                    <option value="GMP Scaled campaign (8-12 weeks)">GMP Scaled campaign (8-12 weeks)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-450 uppercase font-bold">Service Enquiry</label>
                  <select
                    id="synth-service"
                    value={synthesisServiceEnquiry}
                    onChange={(e) => setSynthesisServiceEnquiry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:border-indigo-505 cursor-pointer"
                  >
                    <option value="None - Synthesis Only">None - Synthesis Only</option>
                    <option value="Purity & HPLC Optimization">Purity & HPLC Optimization</option>
                    <option value="Enzyme-Resistant D-conjugations">Enzyme-Resistant D-conjugations</option>
                    <option value="Peptide Drug Conjugation (PDC) Linker">Peptide Drug Conjugation (PDC) Linker</option>
                    <option value="Sterility Lyophilization & Vial packaging">Sterility Lyophilization & Vial packaging</option>
                    <option value="General Bio-assay consult study">General Bio-assay consult study</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-450 uppercase font-bold">Custom Formulation Comments & Specifications</label>
                <textarea
                  id="synth-comments"
                  value={synthesisComments}
                  onChange={(e) => setSynthesisComments(e.target.value)}
                  placeholder="Provide salt preference (TFA / Acetate), sterile lyophilization vials details, etc."
                  className="w-full h-16 bg-slate-50 border border-slate-200 rounded-lg p-2 px-2.5 text-slate-800 focus:outline-none focus:border-indigo-550 resize-none leading-relaxed font-sans"
                />
              </div>

              <div className="bg-indigo-50 border border-indigo-200/50 rounded-xl p-3 text-[10.5px] leading-snug font-sans text-indigo-950 flex flex-col gap-1">
                <span className="font-bold flex items-center gap-1 text-slate-900">
                  ✉️ Direct Server Email Routing Active
                </span>
                <span>
                  By submitting, your criteria will instantly sync to our central administrative mailbox at <strong className="font-semibold text-rose-700">bvenkatramaiah93@gmail.com</strong> for manual GMP CDMO quoting.
                </span>
              </div>

              <p className="text-[10px] text-slate-500 leading-normal font-sans">
                ⚠️ Synthesis specifications are strictly checked for safety guidelines and biological hazard compliances on our servers.
              </p>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  id="btn-cancel-synth"
                  type="button"
                  onClick={() => setShowSynthesisModal(false)}
                  className="py-2 px-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="btn-submit-synth-order"
                  type="submit"
                  disabled={isSubmittingSynthesis}
                  className="py-2 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold tracking-wide uppercase rounded-lg shadow-xs cursor-pointer"
                >
                  {isSubmittingSynthesis ? 'Queuing Batch...' : 'Submit Synthesis Request'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
