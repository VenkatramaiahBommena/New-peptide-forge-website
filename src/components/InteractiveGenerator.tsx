/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GeneratedPeptide, DockingParameters } from '../types';
import { Microscope, Brain, Share2, Clipboard, ArrowRight, RefreshCw, Layers } from 'lucide-react';

interface InteractiveGeneratorProps {
  currentUser: { email: string; role: string } | null;
  onSubscribeTrigger: () => void;
  onGenerationSuccess: (pep: GeneratedPeptide, desc: string) => void;
}

export default function InteractiveGenerator({ 
  currentUser, 
  onSubscribeTrigger,
  onGenerationSuccess 
}: InteractiveGeneratorProps) {
  const [target, setTarget] = useState('Type 2 Diabetes / GLP-1 Target');
  const [customTarget, setCustomTarget] = useState('');
  const [params, setParams] = useState<DockingParameters>({
    bindingAffinity: 85,
    stability: 75,
    specificity: 80,
    solubility: 90,
    permeability: 55,
  });

  const [loading, setLoading] = useState(false);
  const [loaderMessage, setLoaderMessage] = useState('');
  const [result, setResult] = useState<GeneratedPeptide | null>(null);
  const [moaDescription, setMoaDescription] = useState('');

  const targetPresets = [
    'Type 2 Diabetes / GLP-1 Target',
    'Chronic Weight Management / GIP receptor',
    'Oncology PDC / Integrin alpha-v-beta-3 targeter',
    'Antifungal Mycosis inhibitor',
    'Antimicrobial Host defense peptide (HDP)',
    'Cardiovascular Bivalirudin thrombin blocks',
    'Neuroendocrine Somatostatin cyclic bind receptor',
    'Custom Cell Signaling Domain (Type Below)'
  ];

  const handleSliderChange = (key: keyof DockingParameters, val: number) => {
    setParams(prev => ({ ...prev, [key]: val }));
  };

  const executeGen = async () => {
    const isGuest = !currentUser || currentUser.role === 'Guest';
    if (isGuest) {
      onSubscribeTrigger();
      return;
    }

    const finalTarget = target === 'Custom Cell Signaling Domain (Type Below)' ? customTarget : target;
    if (!finalTarget) {
      alert('Please specify a cellular or clinical sequence target.');
      return;
    }

    setLoading(true);
    
    // Cycle biotechnology loader cues for professional UX realism
    const logs = [
      'Initializing therapeutic binding matrices...',
      'Accessing Gemini structural folding models...',
      'Synthesizing synthetic amino combinations...',
      'Evaluating thermodynamic steric clash grids...',
      'Calculating dynamic molecular docking binding score...',
      'Securing conformation stability guidelines...'
    ];

    let step = 0;
    setLoaderMessage(logs[0]);
    const timer = setInterval(() => {
      step++;
      if (step < logs.length) {
        setLoaderMessage(logs[step]);
      }
    }, 900);

    try {
      const response = await fetch('/api/generate-peptide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: finalTarget,
          parameters: params
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Generation failed');
      }

      const data = await response.json();
      clearInterval(timer);
      setResult(data.peptide);
      setMoaDescription(data.description);
      onGenerationSuccess(data.peptide, data.description);
      
    } catch (err: any) {
      clearInterval(timer);
      console.error(err);
      alert(err.message || 'Error occurred during secure server-side sequence folding.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.sequence);
    alert('Peptide sequence copied to clipboard.');
  };

  return (
    <div id="ai-generator-widget" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden">
      
      {/* Background structural helix decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-500/5 via-slate-50/50 to-white pointer-events-none" />

      {/* Left Column: Tweak controls */}
      <div className="lg:col-span-5 relative space-y-5">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-slate-950">AI Target Synthesis Tweak Console</h3>
        </div>

        <div>
          <label className="block text-xs font-mono font-bold text-slate-500 uppercase mb-2">
            1. Therapeutic Target domain
          </label>
          <select
            id="target-preset-selector"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {targetPresets.map((preset, i) => (
              <option key={i} value={preset}>{preset}</option>
            ))}
          </select>

          {target === 'Custom Cell Signaling Domain (Type Below)' && (
            <input
              id="input-custom-target"
              type="text"
              value={customTarget}
              onChange={(e) => setCustomTarget(e.target.value)}
              placeholder="e.g. MASH / GLP-1/glucagon double co-receptor peptide sequence mapping"
              className="mt-3 w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          )}
        </div>

        {/* Sliding tweak params */}
        <div className="space-y-3.5 pt-4 border-t border-slate-100">
          <span className="block text-xs font-mono font-bold text-slate-500 uppercase mb-2">
            2. Parameter Modeling weights
          </span>

          {Object.entries(params).map(([key, val]) => {
            const labelMap: Record<string, string> = {
              bindingAffinity: 'Required Binding Affinity',
              stability: 'Secondary Peptide Stability',
              specificity: 'Sequence Target Specificity',
              solubility: 'Water Solubility Profile',
              permeability: 'Membrane Permeability Factor'
            };
            return (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono text-slate-500">
                  <span>{labelMap[key] || key}</span>
                  <span className="text-indigo-600 font-bold">{val}%</span>
                </div>
                <input
                  id={`slider-${key}`}
                  type="range"
                  min="30"
                  max="100"
                  value={val}
                  onChange={(e) => handleSliderChange(key as keyof DockingParameters, parseInt(e.target.value))}
                  className="w-full select-none cursor-ew-resize accent-indigo-600 bg-slate-100 rounded-lg h-1.5 appearance-none"
                />
              </div>
            );
          })}
        </div>

        <button
          id="btn-fold-sequence"
          onClick={executeGen}
          disabled={loading}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs tracking-wider uppercase rounded-lg transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" /> Fold in Progress...
            </>
          ) : (
            <>
              🧬 Fold & Dock Sequence with Gemini
            </>
          )}
        </button>
      </div>

      {/* Right Column: Dynamic Output Display */}
      <div className="lg:col-span-7 relative flex flex-col justify-center min-h-[380px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 border border-slate-250/60 rounded-xl h-full animate-pulse">
            <Layers className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
            <p className="text-xs font-mono font-bold text-indigo-750 uppercase tracking-widest">{loaderMessage}</p>
            <p className="text-[11px] text-slate-500 mt-1.5 max-w-sm font-sans">
              Server-side calculations are executing. Model structural analysis of chemical folding maps in progress...
            </p>
          </div>
        ) : result ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between h-full animate-fadeIn" id="generator-output-card">
            
            {/* Header metrics */}
            <div className="flex justify-between items-start border-b border-slate-205 pb-3 mb-4">
              <div>
                <span className="text-[9px] font-mono uppercase bg-indigo-50 border border-indigo-150 text-indigo-705 px-2 py-0.5 rounded-md font-bold">
                  Gemini Folding Complete
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-1.5">{result.name}</h4>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 font-mono uppercase block mb-0.5">Calculated Docking Score</span>
                <span className="text-xl font-black text-rose-600 font-mono">{result.dockingScore} <span className="text-[10px] font-normal text-slate-400">kcal/mol</span></span>
              </div>
            </div>

            {/* MoA & Core sequence display */}
            <div className="space-y-4 flex-1 font-sans">
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Structure Amino Sequence</span>
                <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs font-mono text-emerald-700 break-all select-all leading-normal flex justify-between items-center shadow-2xs">
                  <span>{result.sequence}</span>
                  <button 
                    id="btn-copy-seq"
                    onClick={copyToClipboard}
                    title="Copy Sequence"
                    className="p-1.5 ml-2 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                  >
                    <Clipboard className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Mechanism Action Report (MoA)</span>
                <p className="text-xs text-slate-650 leading-relaxed font-sans">{moaDescription}</p>
              </div>

              {/* Simulated mini analytics */}
              <div className="grid grid-cols-5 gap-2 pt-3 border-t border-slate-200/60 text-center font-mono">
                {Object.entries(result.parameters).map(([k, v]) => (
                  <div key={k} className="bg-white rounded p-1.5 border border-slate-200 shadow-3xs">
                    <span className="text-[8px] text-slate-400 block truncate">{k.replace(/[A-Z]/g, ' $&')}</span>
                    <span className="text-[11px] font-bold text-indigo-605">{v}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200/60 pt-4 flex gap-3 text-xs font-sans">
              <span className="text-[10px] text-slate-500 font-mono mt-2 self-start flex items-center gap-1.5">
                <Microscope className="w-3.5 h-3.5 text-slate-400" /> Preserved in synthesis log
              </span>
              <button 
                id="btn-re-generate"
                onClick={executeGen}
                className="ml-auto py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-all font-semibold cursor-pointer text-xs"
              >
                Re-Generate Sequence
              </button>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50/50 border border-slate-205 border-dashed rounded-xl h-full">
            <Microscope className="w-12 h-12 text-slate-450 mb-3" />
            <p className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">Folding Suite Idle</p>
            <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed font-sans">
              Synthesize novel polypeptide configurations and docking models against therapeutic requirements in under 10 seconds.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
