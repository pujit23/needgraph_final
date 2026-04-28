import { useState, useEffect, useCallback, useRef } from 'react';
import {
  onSnapshot,
  type Query,
  type DocumentReference,
  type DocumentData,
  type QuerySnapshot,
  type DocumentSnapshot,
} from 'firebase/firestore';
import { httpsCallable, type Functions } from 'firebase/functions';
import { USE_FIREBASE, getFirebaseFunctions } from '../firebase';

// ────────────────────────────────────────────────────────
// useCollection — real-time Firestore collection listener
// ────────────────────────────────────────────────────────
export interface CollectionState<T> {
  data: T[];
  loading: boolean;
  error: Error | null;
}

export function useCollection<T = DocumentData>(
  queryOrNull: Query | null,
  mapFn?: (doc: DocumentData, id: string) => T,
): CollectionState<T> {
  const [state, setState] = useState<CollectionState<T>>({
    data: [],
    loading: !!queryOrNull,
    error: null,
  });

  useEffect(() => {
    if (!queryOrNull || !USE_FIREBASE) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    const unsub = onSnapshot(
      queryOrNull,
      (snap: QuerySnapshot) => {
        const docs = snap.docs.map((d) =>
          mapFn ? mapFn(d.data(), d.id) : ({ id: d.id, ...d.data() } as unknown as T),
        );
        setState({ data: docs, loading: false, error: null });
      },
      (err) => {
        console.error('[useCollection]', err);
        setState({ data: [], loading: false, error: err });
      },
    );
    return unsub;
  }, [queryOrNull]); // eslint-disable-line react-hooks/exhaustive-deps

  return state;
}

// ────────────────────────────────────────────────────────
// useDocument — real-time Firestore document listener
// ────────────────────────────────────────────────────────
export interface DocumentState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

export function useDocument<T = DocumentData>(
  docRefOrNull: DocumentReference | null,
  mapFn?: (doc: DocumentData, id: string) => T,
): DocumentState<T> {
  const [state, setState] = useState<DocumentState<T>>({
    data: null,
    loading: !!docRefOrNull,
    error: null,
  });

  useEffect(() => {
    if (!docRefOrNull || !USE_FIREBASE) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    const unsub = onSnapshot(
      docRefOrNull,
      (snap: DocumentSnapshot) => {
        if (snap.exists()) {
          const d = snap.data()!;
          setState({
            data: mapFn ? mapFn(d, snap.id) : ({ id: snap.id, ...d } as unknown as T),
            loading: false,
            error: null,
          });
        } else {
          setState({ data: null, loading: false, error: null });
        }
      },
      (err) => {
        console.error('[useDocument]', err);
        setState({ data: null, loading: false, error: err });
      },
    );
    return unsub;
  }, [docRefOrNull]); // eslint-disable-line react-hooks/exhaustive-deps

  return state;
}

// ────────────────────────────────────────────────────────
// useCallable — wrapper for Cloud Function calls
// ────────────────────────────────────────────────────────
export function useCallable<TReq = unknown, TRes = unknown>(fnName: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const call = useCallback(
    async (data: TReq): Promise<TRes | null> => {
      if (!USE_FIREBASE) {
        console.warn(`[useCallable] Firebase disabled, cannot call ${fnName}`);
        return null;
      }
      setLoading(true);
      setError(null);
      try {
        const fn = httpsCallable<TReq, TRes>(getFirebaseFunctions(), fnName);
        const result = await fn(data);
        if (mountedRef.current) setLoading(false);
        return result.data;
      } catch (err: any) {
        console.error(`[useCallable:${fnName}]`, err);
        if (mountedRef.current) {
          setError(err);
          setLoading(false);
        }
        return null;
      }
    },
    [fnName],
  );

  return { call, loading, error };
}
