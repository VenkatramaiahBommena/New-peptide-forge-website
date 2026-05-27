/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PeptideMolecule } from '../types';
import { Beaker, ShieldAlert, CheckCircle, HelpCircle, Compass, Database } from 'lucide-react';

interface CDMOServiceCardProps {
  key?: string | number;
  molecule: PeptideMolecule;
  currentUser: { role: string; subscriptionPlan: string } | null;
  onSubscribeTrigger: () => void;
  onRequestSynthesis: (moleculeName: string) => void;
}

export default function CDMOServiceCard({ 
  molecule, 
  currentUser, 
  onSubscribeTrigger,
  onRequestSynthesis 
}: CDMOServiceCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const isGuest = !currentUser || currentUser.role === 'Guest';

  return (
    <div 
      id={`molecule-card-${molecule.id}`}
      className="group relative bg-white border border-slate-200/95 hover:border-indigo-500/50 rounded-xl overflow-hidden transition-all duration-300 shadow-xs hover:shadow-md flex flex-col h-full"
    >
      {/* Top Accent Strip */}
      <div className="h-1 bg-gradient-to-r from-indigo-500 via-teal-500 to-emerald-500 group-hover:opacity-100 opacity-60 transition-opacity" />

      {/* Main Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100/80 font-bold">
              {molecule.category}
            </span>
            {molecule.casNumber && (
              <span className="text-[10px] font-mono text-slate-500 font-medium">
                CAS: {molecule.casNumber}
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors mb-2">
            {molecule.name}
          </h3>

          <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
            {molecule.description}
          </p>

          <div className="space-y-2.5 font-mono text-xs text-slate-500 border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <span className="text-slate-400">Therapeutic Target:</span>
              <span className="text-slate-700 text-right font-medium line-clamp-1 max-w-[180px]" title={molecule.therapeuticArea}>
                {molecule.therapeuticArea}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Formula:</span>
              <span className="text-slate-700 select-all font-medium">{molecule.formula}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Molecular Weight:</span>
              <span className="text-slate-700 font-medium">{molecule.molecularWeight}</span>
            </div>
          </div>
        </div>

        {/* Dynamic CDMO actions & pricing visibility */}
        <div className="mt-5 pt-3 border-t border-slate-100">
          {isGuest ? (
            <div className="bg-slate-50 rounded-lg p-3 text-center border border-slate-200/60">
              <p className="text-xs text-slate-500 mb-2 font-medium">
                🔒 Premium Synthesis parameters hidden
              </p>
              <button
                id={`btn-locked-cdmo-${molecule.id}`}
                onClick={onSubscribeTrigger}
                className="w-full text-xs font-semibold py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-sans rounded-md transition-all cursor-pointer shadow-xs"
              >
                Unlock CDMO Protocols
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                id={`btn-toggle-details-${molecule.id}`}
                onClick={() => setShowDetails(!showDetails)}
                className="w-full text-center text-xs text-indigo-600 hover:text-indigo-800 font-mono font-semibold transition-colors py-1 hover:bg-indigo-50/50 rounded-md"
              >
                {showDetails ? '▲ Hide Synthesis Specs' : '▼ Inspect Synthesis Specs'}
              </button>

              {showDetails && (
                <div className="bg-slate-50 rounded-lg p-3.5 space-y-2.5 border border-slate-200/80 text-xs font-mono text-slate-700 animate-fadeIn">
                  <div>
                    <span className="text-indigo-600 font-bold block mb-0.5">Manufacturing Capability:</span>
                    <p className="text-slate-600 font-sans text-xs">{molecule.manufacturingCapability}</p>
                  </div>
                  <div>
                    <span className="text-indigo-600 font-bold block mb-0.5">Development Stage:</span>
                    <p className="text-slate-600 font-sans text-xs">{molecule.developmentStage}</p>
                  </div>
                  <div>
                    <span className="text-indigo-600 font-bold block mb-0.5">Purity Levels:</span>
                    <p className="text-slate-600 font-sans text-xs">{molecule.cdmoDetails}</p>
                  </div>
                  {molecule.purityGrade && (
                    <div>
                      <span className="text-indigo-600 font-bold block mb-0.5">Compliance Grade:</span>
                      <p className="text-slate-600 font-sans text-xs">{molecule.purityGrade}</p>
                    </div>
                  )}
                </div>
              )}

              <button
                id={`btn-request-quote-${molecule.id}`}
                onClick={() => onRequestSynthesis(molecule.name)}
                className="w-full py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 hover:border-indigo-300 rounded-lg transition-all text-xs font-bold cursor-pointer text-center shadow-xs"
              >
                Inquire CDMO Manufacture Quote
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
