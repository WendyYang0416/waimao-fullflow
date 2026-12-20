import { useCallback, useEffect, useRef, useState } from 'react';
import type { PageQuery, PageResult } from '@/types';

export interface TableQueryState<T, Q> {
  /** 实际提交给接口的查询条件 */
  query: Q;
  /** 搜索框即时输入值（防抖后写入 query.keyword） */
  keywordInput: string;
  list: T[];
  total: number;
  loading: boolean;
  error: string | null;
  setKeyword: (keyword: string) => void;
  setFilter: <K extends keyof Q>(key: K, value: Q[K]) => void;
  setPage: (page: number, pageSize?: number) => void;
  /** 仅改分页大小，回到第一页 */
  setPageSize: (pageSize: number) => void;
  reload: () => void;
  reset: () => void;
}

/**
 * 列表页通用查询 hook：搜索防抖 + 筛选 + 分页 + 三态
 * 适用于所有返回 PageResult 的接口。
 */
export function useTableQuery<T, Q extends PageQuery>(
  fetcher: (query: Q) => Promise<PageResult<T>>,
  initialQuery: Q,
): TableQueryState<T, Q> {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const initialRef = useRef(initialQuery);
  const [keywordInput, setKeywordInput] = useState(initialQuery.keyword ?? '');
  const [query, setQuery] = useState<Q>(initialQuery);
  const [list, setList] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // 关键词防抖 350ms，避免逐字触发请求
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery((prev) =>
        prev.keyword === keywordInput ? prev : { ...prev, keyword: keywordInput, page: 1 },
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [keywordInput]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);

    fetcherRef
      .current(query)
      .then((result) => {
        if (!alive) return;
        setList(result.list);
        setTotal(result.total);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setList([]);
        setTotal(0);
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [query, tick]);

  const setFilter = useCallback(<K extends keyof Q>(key: K, value: Q[K]) => {
    setQuery((prev) => ({ ...prev, [key]: value, page: 1 }));
  }, []);

  const setPage = useCallback((page: number, pageSize?: number) => {
    setQuery((prev) => ({ ...prev, page, pageSize: pageSize ?? prev.pageSize }));
  }, []);

  const setPageSize = useCallback((pageSize: number) => {
    setQuery((prev) => ({ ...prev, page: 1, pageSize }));
  }, []);

  const reload = useCallback(() => setTick((value) => value + 1), []);

  const reset = useCallback(() => {
    setKeywordInput(initialRef.current.keyword ?? '');
    setQuery(initialRef.current);
  }, []);

  return {
    query,
    keywordInput,
    list,
    total,
    loading,
    error,
    setKeyword: setKeywordInput,
    setFilter,
    setPage,
    setPageSize,
    reload,
    reset,
  };
}
