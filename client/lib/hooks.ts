"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, type RequestOptions } from "@/lib/api";

type State<T> = { data: T | null; error: Error | null; loading: boolean };

/** Minimal data-fetching hook: refetches when `path` or serialized `params` change. */
export function useApi<T>(path: string | null, params?: RequestOptions["params"]) {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loading: !!path });
  const key = path ? `${path}?${JSON.stringify(params ?? {})}` : null;
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const seq = useRef(0);

  const load = useCallback(async () => {
    if (!path) return;
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api<T>(path, { params: paramsRef.current });
      if (id === seq.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (id === seq.current) setState((s) => ({ data: s.data, error: error as Error, loading: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, reload: load, setData: (data: T) => setState((s) => ({ ...s, data })) };
}

export function useDebounced<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
