/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, Zap, Server, Microscope, Activity } from 'lucide-react';

interface PricingSectionProps {
  currentPlan: string;
  onSelectPlan: (plan: 'Free' | 'Silver' | 'PlatPro') => void;
  isLoading: boolean;
}

export default function PricingSection({ currentPlan, onSelectPlan, isLoading }: PricingSectionProps) {
  const plans = [
    {
      id: 'Free',
      name: 'Guest Scholar',
      price: '$0',
      period: 'lifetime free',
      description: 'Ideal for prospective research partners and academic lookups.',
      features: [
        'Browse 15+ Peptide CDMO specifications',
        'Verify Molecular Formula & CAS records',
        'View Regulatory Databases & links',
        'Direct email synthesis inquiries',
      ],
      cta: 'Current Starter Tier',
      highlight: false,
      icon: Microscope,
    },
    {
      id: 'Silver',
      name: 'Silver Biotech',
      price: '$249',
      period: 'per month',
      description: 'Optimized for growing clinical researchers and laboratory modeling.',
      features: [
        'AI Peptide Sequence Generator (Unlimited targets)',
        'Full server-side Gemini 3.5 folding engine',
        '500 monthly API generation queries',
        'Custom synthesis quote requests',
        'Active Alignment View with residue coloring',
        'Standard technical alignment audits',
      ],
      cta: 'Upgrade to Silver',
      highlight: true,
      icon: Zap,
    },
    {
      id: 'PlatPro',
      name: 'Platinum Professional',
      price: '$999',
      period: 'per month',
      description: 'Unprecedented access for CDMO partners, pharma executives, and clinical labs.',
      features: [
        '5,000 monthly high-volume API checks',
        'Multi-factor Molecular Docking scoring engine',
        'Tweak binding affinity, specificity & solubility',
        'One-click RAW CSV export datasets',
        'Priority GMP CDMO manufacturing approvals',
        'Direct consultations with DVKS PEPTIDE Pvt Ltd',
        'Ad-free dedicated cloud execution access',
      ],
      cta: 'Upgrade to PlatPro',
      highlight: false,
      icon: Server,
    },
  ];

  return (
    <div className="py-8" id="pricing-screen">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight sm:text-4xl">
          Peptide Engineering Subscription Plans
        </h2>
        <p className="mt-4 text-slate-600 text-sm md:text-base leading-relaxed">
          Gain unrestricted access to our advanced server-side Gemini API simulation models, high-affinity cellular docking matrices, and prioritised global CDMO manufacturing lines.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto px-4">
        {plans.map((p) => {
          const PlanIcon = p.icon;
          const isCurrent = currentPlan === p.id;
          
          return (
            <div 
              key={p.id}
              id={`pricing-card-${p.id}`}
              className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 ${
                p.highlight 
                  ? 'bg-white border-2 border-indigo-600 shadow-lg scale-[1.02] z-10' 
                  : 'bg-white border border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              {p.highlight && (
                <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-indigo-600 text-white font-mono text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  Most Popular Indicator
                </span>
              )}

              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg ${p.highlight ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-700'}`}>
                    <PlanIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">{p.name}</h3>
                    <p className="text-[10px] text-slate-500 lowercase font-mono">{p.period}</p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1 my-5">
                  <span className="text-3xl md:text-4xl font-black text-slate-900">{p.price}</span>
                  <span className="text-xs text-slate-500 font-mono">USD</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-6 font-sans">
                  {p.description}
                </p>

                <ul className="space-y-3 mb-8 text-xs text-slate-600 font-sans leading-relaxed">
                  {p.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-slate-700">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <button
                  id={`btn-plan-select-${p.id}`}
                  disabled={isCurrent || isLoading}
                  onClick={() => onSelectPlan(p.id as any)}
                  className={`w-full py-2.5 px-4 rounded-lg font-bold text-xs tracking-wide transition-all uppercase cursor-pointer ${
                    isCurrent 
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed text-center' 
                      : p.highlight
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs text-center'
                        : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-900 shadow-xs text-center'
                  }`}
                >
                  {isLoading ? 'Processing Pipeline...' : isCurrent ? 'Active Plan' : p.cta}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
