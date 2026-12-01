"use client";

// Un hook pour écouter un flux SSE avec des événements typés (SseEvents dans shared/events.ts).
// Le navigateur gère seul la reconnexion (EventSource) ; le flux est fermé quand le composant disparaît.
//
//   useEventSource("/sse/news", { news: (actu) => ajouter(actu) });
import { useEffect, useLayoutEffect, useRef } from "react";
import type { SseEvents } from "@/shared/events";

export type SseHandlers = { [E in keyof SseEvents]?: (data: SseEvents[E]) => void };

export function useEventSource(url: string, handlers: SseHandlers, onError?: () => void) {
  // On garde les derniers handlers sans rouvrir le flux à chaque rendu.
  const handlersRef = useRef(handlers);
  const onErrorRef = useRef(onError);
  useLayoutEffect(() => {
    handlersRef.current = handlers;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    const source = new EventSource(url);
    for (const name of Object.keys(handlersRef.current) as (keyof SseEvents)[]) {
      source.addEventListener(name, (event) => {
        const handler = handlersRef.current[name] as ((data: unknown) => void) | undefined;
        handler?.(JSON.parse((event as MessageEvent<string>).data));
      });
    }
    source.onerror = () => onErrorRef.current?.();
    return () => source.close();
  }, [url]);
}
