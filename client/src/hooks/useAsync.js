import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../api/axios";


export default function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const latest = useRef(0);

  const run = useCallback(async () => {
    const id = ++latest.current;
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await fn();
      if (id === latest.current) setState({ data, loading: false, error: "" });
    } catch (err) {
      if (id === latest.current) setState({ data: null, loading: false, error: getErrorMessage(err) });
    }
   
  }, deps);

  useEffect(() => {
    run();
  }, [run]);

  return { ...state, reload: run };
}