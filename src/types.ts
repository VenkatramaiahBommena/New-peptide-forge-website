/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Subscriber' | 'Guest';

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isSubscribed: boolean;
  subscriptionPlan: 'Free' | 'Silver' | 'PlatPro';
  apiCallsLimit: number;
  apiCallsUsed: number;
}

export interface PeptideMolecule {
  id: string;
  name: string;
  category: string;
  sequence: string;
  formula: string;
  molecularWeight: string;
  therapeuticArea: string;
  manufacturingCapability: string; // e.g. "Solid Phase Synthesis (SPPS)", "Liquid Phase (LPPS)", "Hybrid"
  developmentStage: string; // e.g. "Commercial API", "Phase III", "Preclinical"
  cdmoDetails: string; // Specific details for CDMO partners, purity levels, stability data
  casNumber?: string;
  purityGrade?: string;
  dosageForm?: string;
  description: string;
}

export interface DockingParameters {
  bindingAffinity: number; // slider 0-100
  stability: number;       // slider 0-100
  specificity: number;     // slider 0-100
  solubility: number;      // slider 0-100
  permeability: number;    // slider 0-100
}

export interface GeneratedPeptide {
  id: string;
  name: string;
  sequence: string;
  target: string;
  dockingScore: number;
  parameters: DockingParameters;
  timestamp: string;
  status: 'Draft' | 'Approved' | 'Queued';
  designer: string;
}

export interface UsageMetric {
  date: string;
  apiCalls: number;
  peptideGenerations: number;
  revenue: number;
}

export interface ServiceApprovalRequest {
  id: string;
  moleculeName: string;
  requestType: 'Custom Synthesis' | 'Bulk Order' | 'Process Development';
  quantity: string;
  purity: string;
  requestedBy: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  timestamp: string;
  sequence?: string;
  nTerminalMod?: string;
  cTerminalMod?: string;
  deliveryTimeline?: string;
  serviceEnquiry?: string;
  additionalComments?: string;
}

export interface ActivityLog {
  id: string;
  userEmail: string;
  action: string;
  details: string;
  timestamp: string;
  status: 'success' | 'warn' | 'info';
}
