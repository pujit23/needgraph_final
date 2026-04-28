/**
 * dataService.ts — The abstraction layer between pages and data sources.
 * When USE_FIREBASE is true: real-time Firestore listeners.
 * When USE_FIREBASE is false: mock data from ../data/mockData.
 *
 * Every page should import from here, never directly from mockData.
 */
import { useMemo, useState, useEffect } from 'react';
import {
  collection, query, where, orderBy, limit,
  doc, addDoc, updateDoc, deleteDoc,
  serverTimestamp, type DocumentData,
} from 'firebase/firestore';
import { USE_FIREBASE, getDb } from './firebase';
import { useCollection, useDocument, useCallable } from './hooks/useFirestore';
import type { Need, Alert, Prediction, Volunteer, GraphEdge } from '../types';
import {
  needs as mockNeeds,
  alerts as mockAlerts,
  predictions as mockPredictions,
  volunteers as mockVolunteers,
  graphEdges as mockGraphEdges,
  wards,
  trendData,
  wardNeedData,
  volunteerDeploymentData,
  needDistribution,
  weeklyReports,
  wardPerformance,
  preventedCrises,
  kpiSparklines,
  wardRiskLevels,
  severityColors,
  wardCoords,
} from '../data/mockData';

// ── Re-export static data that does not change ──────────
export {
  wards,
  trendData,
  wardNeedData,
  volunteerDeploymentData,
  needDistribution,
  weeklyReports,
  wardPerformance,
  preventedCrises,
  kpiSparklines,
  wardRiskLevels,
  severityColors,
  wardCoords,
};

// ── Needs ───────────────────────────────────────────────
export function useNeeds(filters?: {
  wardId?: number;
  status?: string;
  needType?: string;
  limitCount?: number;
}) {
  const q = useMemo(() => {
    if (!USE_FIREBASE) return null;
    const db = getDb();
    const constraints: any[] = [];
    if (filters?.status) constraints.push(where('status', '==', filters.status));
    if (filters?.needType) constraints.push(where('needType', '==', filters.needType));
    if (filters?.wardId) constraints.push(where('wardId', '==', filters.wardId));
    constraints.push(orderBy('createdAt', 'desc'));
    if (filters?.limitCount) constraints.push(limit(filters.limitCount));
    return query(collection(db, 'needs'), ...constraints);
  }, [filters?.wardId, filters?.status, filters?.needType, filters?.limitCount]);

  const firestore = useCollection<Need>(q, (d, id) => ({ ...d, id } as Need));

  if (!USE_FIREBASE) {
    let data = [...mockNeeds];
    if (filters?.status) data = data.filter((n) => n.status === filters.status);
    if (filters?.needType) data = data.filter((n) => n.needType === filters.needType);
    if (filters?.wardId) data = data.filter((n) => n.wardId === filters.wardId);
    if (filters?.limitCount) data = data.slice(0, filters.limitCount);
    return { data, loading: false, error: null };
  }

  return firestore;
}

// ── Alerts ──────────────────────────────────────────────
export function useAlerts(filters?: { urgency?: string; status?: string }) {
  const q = useMemo(() => {
    if (!USE_FIREBASE) return null;
    const db = getDb();
    const constraints: any[] = [];
    if (filters?.urgency && filters.urgency !== 'All')
      constraints.push(where('urgency', '==', filters.urgency));
    if (filters?.status) constraints.push(where('status', '==', filters.status));
    constraints.push(orderBy('detectedAt', 'desc'));
    return query(collection(db, 'alerts'), ...constraints);
  }, [filters?.urgency, filters?.status]);

  const firestore = useCollection<Alert>(q, (d, id) => ({ ...d, id } as Alert));

  if (!USE_FIREBASE) {
    let data = [...mockAlerts];
    if (filters?.urgency && filters.urgency !== 'All')
      data = data.filter((a) => a.urgency === filters.urgency);
    if (filters?.status) data = data.filter((a) => a.status === filters.status);
    return { data, loading: false, error: null };
  }

  return firestore;
}

// ── Predictions ─────────────────────────────────────────
export function usePredictions() {
  const q = useMemo(() => {
    if (!USE_FIREBASE) return null;
    return query(
      collection(getDb(), 'predictions'),
      orderBy('confidence', 'desc'),
    );
  }, []);

  const firestore = useCollection<Prediction>(q, (d, id) => ({ ...d, id } as Prediction));

  if (!USE_FIREBASE) {
    return { data: mockPredictions, loading: false, error: null };
  }

  return firestore;
}

// ── Volunteers ──────────────────────────────────────────
export function useVolunteers(filters?: {
  skill?: string;
  status?: string;
  search?: string;
}) {
  const q = useMemo(() => {
    if (!USE_FIREBASE) return null;
    const db = getDb();
    const constraints: any[] = [];
    if (filters?.status && filters.status !== 'All')
      constraints.push(where('status', '==', filters.status));
    constraints.push(orderBy('name'));
    return query(collection(db, 'volunteers'), ...constraints);
  }, [filters?.status]);

  const firestore = useCollection<Volunteer>(q, (d, id) => ({ ...d, id } as Volunteer));

  if (!USE_FIREBASE) {
    let data = [...mockVolunteers];
    if (filters?.skill && filters.skill !== 'All')
      data = data.filter((v) => v.skills.includes(filters.skill!));
    if (filters?.status && filters.status !== 'All')
      data = data.filter((v) => v.status === filters.status);
    if (filters?.search)
      data = data.filter((v) =>
        v.name.toLowerCase().includes(filters.search!.toLowerCase()),
      );
    return { data, loading: false, error: null };
  }

  // Client-side filtering for fields Firestore can't query (skill, search)
  let data = [...firestore.data];
  if (filters?.skill && filters.skill !== 'All')
    data = data.filter((v) => v.skills.includes(filters.skill!));
  if (filters?.search)
    data = data.filter((v) =>
      v.name.toLowerCase().includes(filters.search!.toLowerCase()),
    );

  return { ...firestore, data };
}

// ── Graph Edges ─────────────────────────────────────────
export function useGraphEdges() {
  const q = useMemo(() => {
    if (!USE_FIREBASE) return null;
    return query(collection(getDb(), 'causalEdges'), orderBy('weight', 'desc'));
  }, []);

  const firestore = useCollection<GraphEdge>(q, (d, id) => ({ ...d } as unknown as GraphEdge));

  if (!USE_FIREBASE) {
    return { data: mockGraphEdges, loading: false, error: null };
  }

  return firestore;
}

// ── Resources ───────────────────────────────────────────
export interface Resource {
  id: string;
  name: string;
  category: 'Food' | 'Water' | 'Medical' | 'Shelter' | 'Education' | 'Other';
  quantity: number;
  unit: string;
  wardId: number;
  wardName: string;
  ngoId: string;
  ngoName: string;
  status: 'Available' | 'Reserved' | 'Dispatched' | 'Depleted';
  lastUpdated: string;
}

const mockResources: Resource[] = [
  { id: 'res-1', name: 'Rice Bags (25kg)', category: 'Food', quantity: 120, unit: 'bags', wardId: 12, wardName: 'Ward 12 - Charminar', ngoId: '9', ngoName: 'Annabrahma Trust', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-2', name: 'Water Tanker (5000L)', category: 'Water', quantity: 3, unit: 'tankers', wardId: 9, wardName: 'Ward 9 - Chandanagar', ngoId: '4', ngoName: 'Jal Suraksha Abhiyan', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-3', name: 'First Aid Kits', category: 'Medical', quantity: 45, unit: 'kits', wardId: 5, wardName: 'Ward 5 - Banjara Hills', ngoId: '2', ngoName: 'Sanjivani Health', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-4', name: 'Emergency Tarpaulins', category: 'Shelter', quantity: 80, unit: 'sheets', wardId: 7, wardName: 'Ward 7 - Kukatpally', ngoId: '1', ngoName: 'Aashray Foundation', status: 'Reserved', lastUpdated: new Date().toISOString() },
  { id: 'res-5', name: 'Textbook Bundles', category: 'Education', quantity: 200, unit: 'sets', wardId: 1, wardName: 'Ward 1 - Secunderabad', ngoId: '3', ngoName: 'Vidya Vikas Trust', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-6', name: 'Nutritional Supplements', category: 'Medical', quantity: 500, unit: 'packs', wardId: 12, wardName: 'Ward 12 - Charminar', ngoId: '15', ngoName: 'Aarogya Seva', status: 'Dispatched', lastUpdated: new Date().toISOString() },
  { id: 'res-7', name: 'Water Purification Tablets', category: 'Water', quantity: 2000, unit: 'tablets', wardId: 11, wardName: 'Ward 11 - Gachibowli', ngoId: '12', ngoName: 'Clean City Initiative', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-8', name: 'Hygiene Kits', category: 'Medical', quantity: 60, unit: 'kits', wardId: 3, wardName: 'Ward 3 - Ameerpet', ngoId: '10', ngoName: 'Swaastha Mission', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-9', name: 'Ready-to-Eat Meals', category: 'Food', quantity: 350, unit: 'packets', wardId: 7, wardName: 'Ward 7 - Kukatpally', ngoId: '1', ngoName: 'Aashray Foundation', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-10', name: 'Blankets', category: 'Shelter', quantity: 150, unit: 'pieces', wardId: 15, wardName: 'Ward 15 - Uppal', ngoId: '13', ngoName: 'Safe Haven Homes', status: 'Available', lastUpdated: new Date().toISOString() },
  { id: 'res-11', name: 'IV Fluid Bags', category: 'Medical', quantity: 30, unit: 'bags', wardId: 5, wardName: 'Ward 5 - Banjara Hills', ngoId: '2', ngoName: 'Sanjivani Health', status: 'Reserved', lastUpdated: new Date().toISOString() },
  { id: 'res-12', name: 'School Uniforms', category: 'Education', quantity: 100, unit: 'sets', wardId: 4, wardName: 'Ward 4 - Jubilee Hills', ngoId: '3', ngoName: 'Vidya Vikas Trust', status: 'Depleted', lastUpdated: new Date().toISOString() },
];

export function useResources(filters?: { category?: string; wardId?: number }) {
  const q = useMemo(() => {
    if (!USE_FIREBASE) return null;
    const db = getDb();
    const constraints: any[] = [];
    if (filters?.category && filters.category !== 'All')
      constraints.push(where('category', '==', filters.category));
    if (filters?.wardId) constraints.push(where('wardId', '==', filters.wardId));
    return query(collection(db, 'resources'), ...constraints);
  }, [filters?.category, filters?.wardId]);

  const firestore = useCollection<Resource>(q, (d, id) => ({ ...d, id } as Resource));

  if (!USE_FIREBASE) {
    let data = [...mockResources];
    if (filters?.category && filters.category !== 'All')
      data = data.filter((r) => r.category === filters.category);
    if (filters?.wardId) data = data.filter((r) => r.wardId === filters.wardId);
    return { data, loading: false, error: null };
  }

  return firestore;
}

// ── Deduplication Stats ─────────────────────────────────
export interface DedupStats {
  totalDuplicatesFound: number;
  lastRunAt: string;
  mergedToday: number;
  pendingReview: number;
}

export function useDedupStats(): DedupStats {
  const [stats] = useState<DedupStats>({
    totalDuplicatesFound: 12,
    lastRunAt: new Date(Date.now() - 45 * 60000).toISOString(),
    mergedToday: 8,
    pendingReview: 4,
  });
  // In production, this would listen to /system/dedupStats doc
  return stats;
}

// ── Write operations ────────────────────────────────────
export async function submitNeed(data: Omit<Need, 'id'>) {
  if (!USE_FIREBASE) {
    console.log('[Mock] submitNeed:', data);
    return 'mock-need-id';
  }
  const docRef = await addDoc(collection(getDb(), 'needs'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function resolveAlert(alertId: string) {
  if (!USE_FIREBASE) {
    console.log('[Mock] resolveAlert:', alertId);
    return;
  }
  await updateDoc(doc(getDb(), 'alerts', alertId), {
    status: 'Resolved',
    resolvedAt: serverTimestamp(),
  });
}

export async function assignVolunteerToAlert(
  alertId: string,
  volunteerName: string,
) {
  if (!USE_FIREBASE) {
    console.log('[Mock] assignVolunteer:', alertId, volunteerName);
    return;
  }
  await updateDoc(doc(getDb(), 'alerts', alertId), {
    status: 'Assigned',
    assignedVolunteer: volunteerName,
    assignedAt: serverTimestamp(),
  });
}

export async function dispatchResource(
  resourceId: string,
  needId: string,
  quantity: number,
) {
  if (!USE_FIREBASE) {
    console.log('[Mock] dispatchResource:', resourceId, needId, quantity);
    return;
  }
  await updateDoc(doc(getDb(), 'resources', resourceId), {
    status: 'Dispatched',
    dispatchedTo: needId,
    dispatchedQuantity: quantity,
    dispatchedAt: serverTimestamp(),
  });
}
