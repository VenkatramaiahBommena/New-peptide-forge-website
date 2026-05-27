/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, HelpCircle, Dna, Layers } from 'lucide-react';

interface PeptideStructureRendererProps {
  sequence: string;
  peptideName: string;
}

export default function PeptideStructureRenderer({ sequence, peptideName }: PeptideStructureRendererProps) {
  const [hoveredNode, setHoveredNode] = useState<{ id: string; name: string; formula: string; type: string } | null>(null);

  // Parse sequence e.g., H-His-Aib-Glu-Gly-Thr-Phe-Thr-Ser-Asp-Val-Ser-Ser-Tyr-Leu-Glu-Gly-OH
  const rawParts = sequence ? sequence.replace(/^H-/, '').replace(/-OH$/, '').split('-') : [];
  const validParts = rawParts.filter(p => p && p !== 'H' && p !== 'OH');

  // Human-friendly chemical and biological descriptions for standard + unnatural amino acids
  const aminoDetails: Record<string, { name: string; formula: string; type: string; charge: string; details: string; color: string; smiles: string }> = {
    'His': { name: 'Histidine', formula: 'C6H9N3O2', type: 'Basic Aromatic', charge: '+ (Partial)', details: 'Catalytic proton translocator and active metal chelator.', color: '#00FFFF', smiles: 'N[C@@H](Cc1c[nH]cn1)C(=O)O' },
    'Ala': { name: 'Alanine', formula: 'C3H7NO2', type: 'Aliphatic hydrophobic', charge: 'Neutral', details: 'Aids metabolic pathway synthesis and protein configuration stabilizer.', color: '#10b981', smiles: 'N[C@@H](C)C(=O)O' },
    'Glu': { name: 'Glutamic Acid', formula: 'C5H9NO4', type: 'Acidic hydrophilic', charge: '- Negative', details: 'Enhances water-affinity and key neuro-transmitter conjugation.', color: '#ef4444', smiles: 'N[C@@H](CCC(=O)O)C(=O)O' },
    'Gly': { name: 'Glycine', formula: 'C2H5NO2', type: 'Aliphatic minimal', charge: 'Neutral', details: 'Enhances high sequence rotational flexibility; lacks sterics.', color: '#6366f1', smiles: 'NCC(=O)O' },
    'Thr': { name: 'Threonine', formula: 'C4H9NO3', type: 'Polar hydrophilic', charge: 'Neutral', details: 'Target for in-vivo O-glycosylation metabolic protection enzymes.', color: '#3b82f6', smiles: 'N[C@@H]([C@H](O)C)C(=O)O' },
    'Phe': { name: 'Phenylalanine', formula: 'C9H11NO2', type: 'Aromatic hydrophobic', charge: 'Neutral', details: 'Enforces high hydrophobic core stability; locks spatial binding.', color: '#f59e0b', smiles: 'N[C@@H](Cc1ccccc1)C(=O)O' },
    'Ser': { name: 'Serine', formula: 'C3H7NO3', type: 'Polar hydrophilic', charge: 'Neutral', details: 'Critical hydrogen bonder; anchors ligand orientation in clefts.', color: '#e0f2fe', smiles: 'N[C@@H](CO)C(=O)O' },
    'Asp': { name: 'Aspartic Acid', formula: 'C4H7NO4', type: 'Acidic hydrophilic', charge: '- Negative', details: 'Forms strong in-vivo electrostatic salt-bridges with targets.', color: '#ec4899', smiles: 'N[C@@H](CC(=O)O)C(=O)O' },
    'Val': { name: 'Valine', formula: 'C5H11NO2', type: 'Aliphatic hydrophobic', charge: 'Neutral', details: 'Promotes high steric packing inside cellular receptor bindings.', color: '#fb923c', smiles: 'N[C@@H](C(C)C)C(=O)O' },
    'Tyr': { name: 'Tyrosine', formula: 'C9H11NO3', type: 'Aromatic amphipathic', charge: 'Neutral', details: 'Supports hydrogen-bonding alongside high stacking potentials.', color: '#a855f7', smiles: 'N[C@@H](Cc1ccc(O)cc1)C(=O)O' },
    'Leu': { name: 'Leucine', formula: 'C6H13NO2', type: 'Aliphatic hydrophobic', charge: 'Neutral', details: 'Stabilizes hydrophobic helicity; standard peptide scaffold block.', color: '#14b8a6', smiles: 'N[C@@H](CC(C)C)C(=O)O' },
    'Lys': { name: 'Lysine', formula: 'C6H14N2O2', type: 'Basic hydrophilic', charge: '+ Positive', details: 'Can be modified with lipids (e.g. Semaglutide) to bind albumin.', color: '#06b6d4', smiles: 'N[C@@H](CCCCN)C(=O)O' },
    'Trp': { name: 'Tryptophan', formula: 'C11H12N2O2', type: 'Aromatic hydrophobic', charge: 'Neutral', details: 'High-volume double ring side-chain; locks hydrophobic pocket fit.', color: '#ec4899', smiles: 'N[C@@H](Cc1c[nH]c2ccccc12)C(=O)O' },
    'Arg': { name: 'Arginine', formula: 'C6H14N4O2', type: 'Basic hydrophilic', charge: '+ Positive', details: 'Provides rigid highly-polarized guanidinium side chain binding.', color: '#f43f5e', smiles: 'N[C@@H](CCCNC(=N)N)C(=O)O' },
    'Gln': { name: 'Glutamine', formula: 'C5H10N2O3', type: 'Polar sidechain', charge: 'Neutral', details: 'Neutral polar residue; prevents solvent collapse limits.', color: '#0284c7', smiles: 'N[C@@H](CCC(N)=O)C(=O)O' },
    'Aib': { name: 'α-Aminoisobutyric Acid', formula: 'C4H9NO2', type: 'Un-natural Modifier', charge: 'Neutral', details: 'Synthetically locks helical conformations preventing serum enzyme cleavage.', color: '#fbbf24', smiles: 'NC(C)(C)C(=O)O' },
    'Orn': { name: 'Ornithine', formula: 'C5H12N2O2', type: 'Un-natural basic', charge: '+ Positive', details: 'Enables specialized intracellular target penetration modifiers.', color: '#bef264', smiles: 'N[C@@H](CCCN)C(=O)O' },
    'Nle': { name: 'Norleucine', formula: 'C6H13NO2', type: 'Un-natural hydrophobic', charge: 'Neutral', details: 'Oxidation-resistant isostere of Methionine; improves shelf-life.', color: '#a3a3a3', smiles: 'N[C@@H](CCCC)C(=O)O' },
    'D-Ala': { name: 'D-Alanine', formula: 'C3H7NO2', type: 'Un-natural D-isomer', charge: 'Neutral', details: 'Inhibits serum dipeptidyl peptidase IV (DPP4) protease cleavage loops.', color: '#f472b6', smiles: 'N[C@H](C)C(=O)O' },
    'D-Phe': { name: 'D-Phenylalanine', formula: 'C9H11NO2', type: 'Un-natural D-isomer', charge: 'Neutral', details: 'Steric inversion yields exceptional in-vivo chemical shelf-life.', color: '#ca8a04', smiles: 'N[C@H](Cc1ccccc1)C(=O)O' },
    'Cit': { name: 'Citrulline', formula: 'C6H13N3O3', type: 'Un-natural polar', charge: 'Neutral', details: 'Alters urea-based target transport and selective tissue delivery.', color: '#fed7aa', smiles: 'NC(=O)NCCC[C@H](N)C(=O)O' }
  };

  const getDetails = (code: string) => {
    return aminoDetails[code] || {
      name: `Amino Acid: ${code}`,
      formula: 'CxHxNxOx',
      type: 'Standard residue',
      charge: 'Neutral',
      details: 'Active coordinate block forming the primary peptide string chain.',
      color: '#94a3b8',
      smiles: 'N/A'
    };
  };

  // Build a reactive topological structure SVG path
  // We place nodes along a sine-wave backbone (folding conformation representation)
  const nodeCount = validParts.length;
  const nodeSpacing = 68;
  const paddingX = 40;
  const svgWidth = Math.max(500, nodeCount * nodeSpacing + paddingX * 2);
  const svgHeight = 240;

  // Compute nodal coordination points
  const nodes = validParts.map((code, idx) => {
    const x = paddingX + idx * nodeSpacing;
    // Waver wave to represent therapeutic fold (secondary helical conformation)
    const y = 120 + Math.sin(idx * 1.1) * 35;
    const details = getDetails(code);
    return { id: `node-${idx}`, code, x, y, details };
  });

  return (
    <div id="2d-peptide-molecular-drawer" className="bg-[#02102f] border border-[#00FFFF]/30 rounded-2xl p-5 space-y-4 shadow-[0_0_15px_rgba(0,255,255,0.1)] relative">
      <div className="flex items-center justify-between border-b border-[#00FFFF]/20 pb-3">
        <div className="flex items-center gap-2">
          <Dna className="w-5 h-5 text-[#00FFFF] animate-pulse" />
          <div>
            <h4 className="text-sm font-bold text-white font-sans flex items-center gap-2">
              Molecular Structure Generator: {peptideName || 'Custom API'}
              <span className="text-[9px] bg-[#00FFFF]/10 border border-[#00FFFF]/40 text-[#00FFFF] font-mono px-1.5 py-0.5 rounded-full">
                2D Topological Conformation
              </span>
            </h4>
            <p className="text-[11px] text-slate-300 font-sans">
              Topological rendering of peptide bonds (-NH-CH-CO-). Hover residues for bioreactivity analytics.
            </p>
          </div>
        </div>
      </div>

      {nodes.length === 0 ? (
        <div className="h-40 flex items-center justify-center text-slate-400 text-xs font-mono">
          Enter sequence chains to dynamically construct chemical bonds.
        </div>
      ) : (
        <div className="space-y-4 text-slate-200">
          
          {/* Scrollable topological layout visual block */}
          <div className="overflow-x-auto bg-[#001035]/80 border border-slate-800 rounded-xl p-3 scrollbar-thin scrollbar-thumb-[#00FFFF]/30 scrollbar-track-slate-900">
            <div style={{ width: `${svgWidth}px` }} className="relative mx-auto">
              <svg 
                width={svgWidth} 
                height={svgHeight} 
                className="select-none font-mono"
              >
                {/* Visual grid backing */}
                <defs>
                  <pattern id="grid-dots" width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1" fill="#00FFFF" fillOpacity="0.08" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid-dots)" rx="6" />

                {/* Draw backbone peptide bonds */}
                {nodes.map((n, idx) => {
                  if (idx === 0) return null;
                  const prev = nodes[idx - 1];
                  
                  // Double chemical links representation
                  return (
                    <g key={`bond-${idx}`}>
                      {/* Peptide bond backbone line */}
                      <line 
                        x1={prev.x} 
                        y1={prev.y} 
                        x2={n.x} 
                        y2={n.y} 
                        stroke="#00FFFF" 
                        strokeWidth="3" 
                        strokeOpacity="0.75" 
                      />
                      {/* Inner bond detail */}
                      <line 
                        x1={prev.x} 
                        y1={prev.y + 4} 
                        x2={n.x} 
                        y2={n.y + 4} 
                        stroke="#02102f" 
                        strokeWidth="1.2" 
                      />
                      {/* Peptide carbonyl alignment hint */}
                      <circle 
                        cx={(prev.x + n.x) / 2} 
                        cy={(prev.y + n.y) / 2} 
                        r="3.5" 
                        fill="#ef4444" 
                        title="Carbonyl oxygen C=O contribution"
                      />
                    </g>
                  );
                })}

                {/* Terminus Label representation */}
                {nodes.length > 0 && (
                  <g>
                    {/* H amine terminus link */}
                    <line x1={nodes[0].x - 30} y1={nodes[0].y} x2={nodes[0].x} y2={nodes[0].y} stroke="#00FFFF" strokeWidth="1.5" strokeDasharray="3,3" />
                    <text x={nodes[0].x - 42} y={nodes[0].y + 4} fill="#00FFFF" fontSize="11" fontWeight="bold" textAnchor="end">H+</text>

                    {/* C acid carboxyl terminus link */}
                    <line x1={nodes[nodes.length - 1].x} y1={nodes[nodes.length - 1].y} x2={nodes[nodes.length - 1].x + 30} y2={nodes[nodes.length - 1].y} stroke="#00FFFF" strokeWidth="1.5" strokeDasharray="3,3" />
                    <text x={nodes[nodes.length - 1].x + 42} y={nodes[nodes.length - 1].y + 4} fill="#ec4899" fontSize="11" fontWeight="bold" textAnchor="start">COO-</text>
                  </g>
                )}

                {/* Draw amino acid node circles */}
                {nodes.map((n, idx) => {
                  const isHovered = hoveredNode?.id === n.id;
                  const isUnnatural = n.details.type.includes('Un-natural');
                  
                  return (
                    <g 
                      key={n.id} 
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredNode({ 
                        id: n.id, 
                        name: n.details.name, 
                        formula: n.details.formula, 
                        type: n.details.type 
                      })}
                      onMouseLeave={() => setHoveredNode(null)}
                    >
                      {/* Pulse ring for hovering */}
                      <circle 
                        cx={n.x} 
                        cy={n.y} 
                        r={isHovered ? "28" : "20"} 
                        fill={isUnnatural ? '#fbbf24' : '#00FFFF'} 
                        fillOpacity={isHovered ? "0.2" : "0.08"}
                        stroke={isUnnatural ? '#fbbf24' : '#00FFFF'}
                        strokeWidth={isHovered ? "2" : "1"}
                        className="transition-all duration-200"
                      />
                      
                      {/* Absolute atom core element */}
                      <circle 
                        cx={n.x} 
                        cy={n.y} 
                        r="14" 
                        fill={isUnnatural ? '#fbbf24' : '#001242'} 
                        stroke={isUnnatural ? '#f59e0b' : '#00FFFF'} 
                        strokeWidth="2" 
                      />

                      {/* Display residue code initials */}
                      <text 
                        x={n.x} 
                        y={n.y + 4} 
                        textAnchor="middle" 
                        fill={isUnnatural ? '#02102f' : '#ffffff'} 
                        fontSize="10" 
                        fontWeight="black"
                      >
                        {n.code}
                      </text>

                      {/* Chemical sequence placement coordinate count */}
                      <text 
                        x={n.x} 
                        y={n.y - 24} 
                        textAnchor="middle" 
                        fill="#94a3b8" 
                        fontSize="8.5"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Interactive metadata sheet of current hovered or general selected residue */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#011442] p-4 rounded-xl border border-slate-800">
            <div>
              <h5 className="text-xs font-mono font-bold text-[#00FFFF] uppercase mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Core Synthetic Residue Specifications
              </h5>
              <div className="text-[11px] text-slate-350 space-y-1.5 leading-snug font-sans">
                {hoveredNode ? (
                  <div className="animate-fadeIn space-y-1 text-slate-200">
                    <div>Residue Name: <strong className="text-white font-mono text-xs">{hoveredNode.name}</strong></div>
                    <div>Empirical Formula: <span className="font-mono text-[#00FFFF]">{hoveredNode.formula}</span></div>
                    <div>Structural Type: <span className="font-mono text-amber-500 uppercase text-[9px] font-bold border border-amber-500/30 px-1 py-0.2 rounded">{hoveredNode.type}</span></div>
                    <p className="text-[10px] text-slate-400 italic mt-1.5 leading-relaxed bg-[#02102f] p-2 rounded">
                      {aminoDetails[rawParts[parseInt(hoveredNode.id.split('-')[1])]]?.details || getDetails(rawParts[parseInt(hoveredNode.id.split('-')[1])]).details}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic font-medium">
                    🔍 Hover over individual amino acid nodes above to see structural details, steric classifications, charges, and bioreactivity parameters.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-4 space-y-2">
              <h5 className="text-xs font-mono font-bold text-pink-500 uppercase flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Global Backbone Attributes
              </h5>
              <div className="space-y-1.5 text-[11px] text-slate-300 font-mono">
                <div className="flex justify-between">
                  <span>Amino chain length:</span>
                  <span className="text-white font-bold">{nodeCount} residues</span>
                </div>
                <div className="flex justify-between">
                  <span>Isomers count:</span>
                  <span className="text-white bg-slate-800 px-1.5 py-0.2 rounded font-bold">
                    {validParts.filter(p => p.startsWith('D-')).length} D-Isomers
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Unnatural modifiers:</span>
                  <span className="text-amber-400 font-bold">
                    {validParts.filter(p => ['Aib', 'Orn', 'Nle', 'D-Ala', 'D-Phe', 'Cit'].includes(p)).length} elements
                  </span>
                </div>
                {hoveredNode && (
                  <div className="pt-1.5 border-t border-slate-800 text-[9.5px]">
                    <span className="text-[#00FFFF] block uppercase text-[10px] font-bold mb-0.5">SMILES format:</span>
                    <span className="text-slate-400 truncate block select-all break-all">{aminoDetails[rawParts[parseInt(hoveredNode.id.split('-')[1])]]?.smiles || 'C(C)N...'}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
