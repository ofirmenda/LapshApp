import { useEffect, useState } from 'react';

type Subscribe<T> = (
  cb: (rows: T[]) => void,
  onError?: (err: Error) => void,
) => () => void;

export function useCollection<T>(subscribe: Subscribe<T>) {
  const [data, setData] = useState<T[] | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setError(null);
    const unsub = subscribe(
      (rows) => setData(rows),
      (err) => setError(err),
    );
    return unsub;
    // We intentionally re-subscribe whenever the subscribe identity changes.
  }, [subscribe]);

  return {
    data,
    error,
    loading: data === null && error === null,
  };
}
