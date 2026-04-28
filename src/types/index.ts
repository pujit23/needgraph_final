export type NeedType =
  | 'Food Insecurity'
  | 'School Dropout'
  | 'Mental Health'
  | 'Healthcare'
  | 'Domestic Violence'
  | 'Unemployment'
  | 'Water Scarcity'
  | 'Child Malnutrition';

export type UrgencyLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type VolunteerStatus = 'Available' | 'Deployed' | 'Off-duty';
export type AlertStatus = 'Active' | 'Assigned' | 'Resolved';

export interface Ward {
  id: number;
  name: string;
  lat: number;
  lng: number;
}

export interface Need {
  id: string;
  wardId: number;
  wardName: string;
  lat: number;
  lng: number;
  needType: NeedType;
  severity: number;
  affectedCount: number;
  urgency: UrgencyLevel;
  description: string;
  language: string;
  status: AlertStatus;
  createdAt: string;
  updatedAt: string;
  submittedBy?: string;
}

export interface Alert {
  id: string;
  needId: string;
  wardId: number;
  wardName: string;
  needType: NeedType;
  severity: number;
  affectedCount: number;
  urgency: UrgencyLevel;
  status: AlertStatus;
  detectedAt: string;
  assignedVolunteer?: string;
}

export interface Prediction {
  id: string;
  needType: NeedType;
  wardId: number;
  wardName: string;
  predictedSeverity: number;
  confidence: number;
  predictedDays: number;
  causalChain: CausalChainLink[];
  recommendedAction: string;
  estimatedImpact: number;
  createdAt: string;
}

export interface CausalChainLink {
  needType: NeedType;
  score: number;
  predicted?: boolean;
}

export interface Volunteer {
  id: string;
  name: string;
  avatar?: string;
  skills: string[];
  wardId: number;
  wardName: string;
  status: VolunteerStatus;
  tasksThisWeek: number;
  totalTasks: number;
  contact: string;
  joinedAt: string;
  assignments: VolunteerAssignment[];
}

export interface VolunteerAssignment {
  id: string;
  date: string;
  wardName: string;
  task: string;
  hours: number;
  outcome: string;
}

export interface GraphNode {
  needType: NeedType;
  urgencyScore: number;
  wardCount: number;
  color: string;
}

export interface GraphEdge {
  source: NeedType;
  target: NeedType;
  relationship: string;
  weight: number;
}

export interface TrendDataPoint {
  date: string;
  foodInsecurity: number;
  schoolDropout: number;
  mentalHealth: number;
  healthcare: number;
  domesticViolence: number;
  unemployment: number;
  waterScarcity: number;
  childMalnutrition: number;
}

export interface WardNeedData {
  ward: string;
  score: number;
  severity: UrgencyLevel;
}

export interface VolunteerDeploymentData {
  date: string;
  volunteers: number;
  needs: number;
}

export interface NeedDistribution {
  name: string;
  value: number;
  color: string;
}

export interface ReportMetrics {
  totalNeeds: number;
  crisesPrevented: number;
  volunteersDeployed: number;
  peopleHelped: number;
}

export interface WeeklyReport {
  week: string;
  recorded: number;
  resolved: number;
}

export interface WardPerformance {
  ward: string;
  recorded: number;
  resolved: number;
  avgResolutionTime: string;
  volunteersDeployed: number;
  outcomeScore: number;
}

export interface PreventedCrisis {
  id: string;
  predictedNeed: NeedType;
  ward: string;
  predictedDate: string;
  intervention: string;
  outcome: string;
  peopleProtected: number;
}
