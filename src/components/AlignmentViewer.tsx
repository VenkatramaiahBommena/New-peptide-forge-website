/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AlignLeft, Download, RefreshCw, BarChart2, Compass } from 'lucide-react';

interface AlignmentResidue {
  amino: string;
  type: 'hydrophobic' | 'polar' | 'basic' | 'acidic' | 'gap' | 'unknown';
}

export default function AlignmentViewer() {
  const [seq1, setSeq1] = useState('HAEGTFTSDVSSYLEGQAAKEFIAWLVRGRG');
  const [seq2, setSeq2] = useState('HGEGTFTSDLSKQMEEEAVRLFIEWLKNGGP');
  const [alignmentResult, setAlignmentResult] = useState<any | null>(null);

  // Mapping chemical specifications to colors
  const getResidueType = (char: string): AlignmentResidue['type'] => {
    const c = char.toUpperCase();
    if (c === '-') return 'gap';
    if (['A', 'V', 'L', 'I', 'P', 'F', 'W', 'M'].includes(c)) return 'hydrophobic';
    if (['G', 'S', 'T', 'C', 'Y', 'N', 'Q'].includes(c)) return 'polar';
    if (['K', 'R', 'H'].includes(c)) return 'basic';
    if (['D', 'E'].includes(c)) return 'acidic';
    return 'unknown';
  };

  const getResidueColorClass = (type: AlignmentResidue['type']): string => {
    switch (type) {
      case 'hydrophobic': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'polar': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'basic': return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'acidic': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'gap': return 'bg-slate-100 text-slate-500 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  // Process standard 3-letter formats to 1-letter IUPAC code
  const convertToSingleLetter = (input: string): string => {
    const clean = input.replace(/\s+/g, '');
    if (clean.includes('-') && clean.length > 5) {
      const parts = clean.split('-');
      const dict: Record<string, string> = {
        'HIS': 'H', 'ALA': 'A', 'GLU': 'E', 'GLY': 'G', 'THR': 'T', 'PHE': 'F',
        'SER': 'S', 'ASP': 'D', 'VAL': 'V', 'TYR': 'Y', 'LEU': 'L', 'GLN': 'Q',
        'LYS': 'K', 'ILE': 'I', 'TRP': 'W', 'ARG': 'R', 'PRO': 'P', 'ASN': 'N',
        'CYS': 'C', 'MET': 'M', 'AIB': 'U', // pseudo
      };
      return parts.map(p => {
        const key = p.toUpperCase().replace(/[^A-Z]/g, '');
        return dict[key] || '?';
      }).join('');
    }
    return clean.toUpperCase().replace(/[^A-Z]/g, '');
  };

  const handleAlign = () => {
    const s1 = convertToSingleLetter(seq1);
    const s2 = convertToSingleLetter(seq2);

    if (!s1 || !s2) return;

    // Direct pairwise Needleman-Wunsch alignment implementation
    const matchScore = 2;
    const mismatchScore = -1;
    const gapPenalty = -2;

    const n = s1.length;
    const m = s2.length;

    // Initialize DP scoring array
    const dp: number[][] = Array(n + 1).fill(0).map(() => Array(m + 1).fill(0));
    for (let i = 0; i <= n; i++) dp[i][0] = i * gapPenalty;
    for (let j = 0; j <= m; j++) dp[0][j] = j * gapPenalty;

    // DP scoring step
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const match = dp[i - 1][j - 1] + (s1[i - 1] === s2[j - 1] ? matchScore : mismatchScore);
        const del = dp[i - 1][j] + gapPenalty;
        const ins = dp[i][j - 1] + gapPenalty;
        dp[i][j] = Math.max(match, del, ins);
      }
    }

    // Backtracking step
    let align1 = '';
    let align2 = '';
    let i = n;
    let j = m;

    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (s1[i - 1] === s2[j - 1] ? matchScore : mismatchScore)) {
        align1 = s1[i - 1] + align1;
        align2 = s2[j - 1] + align2;
        i--;
        j--;
      } else if (i > 0 && dp[i][j] === dp[i - 1][j] + gapPenalty) {
        align1 = s1[i - 1] + align1;
        align2 = '-' + align2;
        i--;
      } else {
        align1 = '-' + align1;
        align2 = s2[j - 1] + align2;
        j--;
      }
    }

    // Calculate metrics and stats
    let matchesCount = 0;
    let similarityCount = 0;
    const consensusSymbols: string[] = [];
    const len = align1.length;

    for (let idx = 0; idx < len; idx++) {
      const c1 = align1[idx];
      const c2 = align2[idx];
      if (c1 === c2 && c1 !== '-') {
        matchesCount++;
        consensusSymbols.push('*');
      } else if (c1 !== '-' && c2 !== '-') {
        // Evaluate similarity by amino acid charge
        const t1 = getResidueType(c1);
        const t2 = getResidueType(c2);
        if (t1 === t2) {
          similarityCount++;
          consensusSymbols.push(':');
        } else {
          consensusSymbols.push('.');
        }
      } else {
        consensusSymbols.push(' ');
      }
    }

    const identityPercent = ((matchesCount / len) * 100).toFixed(1);
    const similarityPercent = (((matchesCount + similarityCount) / len) * 100).toFixed(1);

    const formatResidues = (str: string): AlignmentResidue[] => {
      return str.split('').map(char => ({
        amino: char,
        type: getResidueType(char)
      }));
    };

    setAlignmentResult({
      aligned1: formatResidues(align1),
      aligned2: formatResidues(align2),
      consensus: consensusSymbols,
      identity: identityPercent,
      similarity: similarityPercent,
      score: dp[n][m],
      totalLength: len
    });
  };

  const downloadCSV = () => {
    if (!alignmentResult) return;
    const { aligned1, aligned2, consensus } = alignmentResult;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Position,Sequence 1,Matching Consensus,Sequence 2\n";
    
    for (let idx = 0; idx < aligned1.length; idx++) {
      csvContent += `${idx + 1},${aligned1[idx].amino},${consensus[idx] === '*' ? 'Match' : consensus[idx] === ':' ? 'Similar' : 'Mismatch'},${aligned2[idx].amino}\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "peptiforge_alignment_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs" id="alignment-viewer-panel">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <AlignLeft className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-950">Needleman-Wunsch Pairwise Sequence Aligner</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Compare therapeutic mutations, analyze sequence conservation, and compute identity scores safely.
          </p>
        </div>
        <div className="flex gap-2 w-full lg:w-auto">
          <button
            id="btn-trigger-alignment"
            onClick={handleAlign}
            className="flex-1 lg:flex-none py-2 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all uppercase cursor-pointer text-center shadow-xs"
          >
            Compute Alignment
          </button>
          {alignmentResult && (
            <button
              id="btn-export-alignment-csv"
              onClick={downloadCSV}
              className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-200/80"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div>
          <label className="block text-xs font-mono font-bold text-slate-500 uppercase mb-2">
            Target Sequence / Reference (A or 3-letter)
          </label>
          <textarea
            id="input-sequence-ref"
            value={seq1}
            onChange={(e) => setSeq1(e.target.value)}
            className="w-full h-24 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed resize-none"
            placeholder="e.g. HAEGTFTSDVSSYLE"
          />
        </div>
        <div>
          <label className="block text-xs font-mono font-bold text-slate-500 uppercase mb-2">
            Mutant Candidate / Query Sequence (B or 3-letter)
          </label>
          <textarea
            id="input-sequence-query"
            value={seq2}
            onChange={(e) => setSeq2(e.target.value)}
            className="w-full h-24 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed resize-none"
            placeholder="e.g. HGEGTFTSDLSKQME"
          />
        </div>
      </div>

      {alignmentResult ? (
        <div className="bg-slate-100/50 border border-slate-200/80 rounded-xl p-5" id="alignment-results-grid">
          {/* Quick Metrics Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 border-b border-slate-200/60 pb-4">
            <div className="bg-white rounded-lg p-3 text-center border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1">Therapeutic Identity</span>
              <span className="text-2xl font-black text-emerald-600 font-mono">{alignmentResult.identity}%</span>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1">Functional Similarity</span>
              <span className="text-2xl font-black text-teal-600 font-mono">{alignmentResult.similarity}%</span>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1">Global Alignment Score</span>
              <span className="text-2xl font-black text-amber-600 font-mono">{alignmentResult.score}</span>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-slate-200 shadow-2xs">
              <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1">Synthesised Length</span>
              <span className="text-2xl font-black text-indigo-600 font-mono">{alignmentResult.totalLength} res</span>
            </div>
          </div>

          <h4 className="text-xs font-bold text-slate-500 font-mono uppercase mb-3">Interactive Residue Map Layout</h4>
          
          <div className="overflow-x-auto pb-4 scrollbar-thin">
            <div className="min-w-max space-y-1.5 p-1">
              
              {/* Row 1: Sequence 1 Aligned */}
              <div className="flex items-center gap-1.5">
                <span className="w-16 text-[10px] font-mono text-slate-500 font-semibold uppercase">Ref Chain:</span>
                {alignmentResult.aligned1.map((r: AlignmentResidue, idx: number) => (
                  <div 
                    key={idx}
                    className={`w-7 h-8 flex items-center justify-center font-mono text-[11px] font-bold border rounded ${getResidueColorClass(r.type)}`}
                    title={`Residue ${idx+1}: ${r.amino} (${r.type})`}
                  >
                    {r.amino}
                  </div>
                ))}
              </div>

              {/* Row 2: Consensus Symbols */}
              <div className="flex items-center gap-1.5 h-6">
                <span className="w-16 text-[10px] font-mono text-slate-400 uppercase">Match Map:</span>
                {alignmentResult.consensus.map((sym: string, idx: number) => (
                  <div 
                    key={idx}
                    className="w-7 text-center font-mono font-bold text-xs"
                    style={{ color: sym === '*' ? '#16a34a' : sym === ':' ? '#0d9488' : '#94a3b8' }}
                  >
                    {sym}
                  </div>
                ))}
              </div>

              {/* Row 3: Sequence 2 Aligned */}
              <div className="flex items-center gap-1.5">
                <span className="w-16 text-[10px] font-mono text-slate-500 font-semibold uppercase">Query Chain:</span>
                {alignmentResult.aligned2.map((r: AlignmentResidue, idx: number) => (
                  <div 
                    key={idx}
                    className={`w-7 h-8 flex items-center justify-center font-mono text-[11px] font-bold border rounded ${getResidueColorClass(r.type)}`}
                    title={`Residue ${idx+1}: ${r.amino} (${r.type})`}
                  >
                    {r.amino}
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* Color Key Indicators */}
          <div className="mt-5 flex flex-wrap gap-4 text-[10px] font-mono text-slate-500 border-t border-slate-200/60 pt-4 justify-center">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-amber-100 text-amber-800 border border-amber-200 rounded flex items-center justify-center text-[8px] font-extrabold">H</span> Hydrophobic
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded flex items-center justify-center text-[8px] font-extrabold">P</span> polar uncharged
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-sky-100 text-sky-800 border border-sky-200 rounded flex items-center justify-center text-[8px] font-extrabold">+</span> basic positive
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-rose-100 text-rose-800 border border-rose-200 rounded flex items-center justify-center text-[8px] font-extrabold">-</span> acidic negative
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-slate-100 text-slate-500 border border-slate-200 rounded flex items-center justify-center text-[8px] font-extrabold">G</span> gap insertions
            </span>
            <span className="ml-auto text-slate-400 flex items-center gap-2">
              <span>* identical match</span>
              <span>: similar charge category</span>
            </span>
          </div>

        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <BarChart2 className="w-9 h-9 text-slate-400 mx-auto mb-3" />
          <p className="text-xs font-mono uppercase tracking-wider font-semibold">No alignment calculated yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 font-sans">
            Input sequences above and click "Compute Alignment" to visualize conservation scores.
          </p>
        </div>
      )}
    </div>
  );
}
