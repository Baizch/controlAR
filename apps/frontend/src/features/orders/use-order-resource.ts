import { useEffect, useState } from "react";

type Resource<T> = { data: T } | { error: unknown };

export function useOrderResource<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<Resource<T>>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void load().then(
      (data) => { if (active) setResult({ data }); },
      (error) => { if (active) setResult({ error }); },
    );
    return () => { active = false; };
  }, [load, attempt]);

  function retry() {
    setResult(undefined);
    setAttempt((value) => value + 1);
  }

  return { result, retry };
}
