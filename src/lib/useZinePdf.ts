import { useCallback, useEffect, useState } from "react";
import type { ZineSlots } from "../context/zineStore";
import { ZinePdfError, createZinePdf } from "./zinePdf";

const MIN_DURATION = 1400;

export type ZinePdfState =
  | { status: "working" }
  | { status: "ready"; url: string }
  | { status: "error"; message: string };

const wait = (duration: number) =>
  new Promise((resolve) => window.setTimeout(resolve, duration));

export function useZinePdf(slots: ZineSlots) {
  const [state, setState] = useState<ZinePdfState>({ status: "working" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let url: string | null = null;

    Promise.all([createZinePdf(slots, controller.signal), wait(MIN_DURATION)])
      .then(([blob]) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setState({ status: "ready", url });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setState({
          status: "error",
          message:
            error instanceof ZinePdfError
              ? error.message
              : "algo deu errado ao montar o pdf. tente de novo.",
        });
      });

    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [slots, attempt]);

  const retry = useCallback(() => {
    setState({ status: "working" });
    setAttempt((current) => current + 1);
  }, []);

  return { state, retry };
}
