import { useState, useEffect, useRef, useCallback } from "react";
import { EmbeddedProduct } from "@/workers/search.worker";

export interface SearchProduct {
  id: string;
  title: string;
  description: string;
  slug: string;
  category: string;
  score: number;
  matchType: "keyword" | "semantic" | "hybrid";
}

interface WorkerProgress {
  status: string;
  file?: string;
  progress?: number;
}

export function useSemanticSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [isModelReady, setIsModelReady] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [embeddedProducts, setEmbeddedProducts] = useState<
    EmbeddedProduct[] | null | undefined
  >(null);

  const workerRef = useRef<Worker | null>(null);

  // Tracks the latest query to discard out-of-order responses from the worker
  const latestQueryRef = useRef("");

  useEffect(() => {
    // Vite automatically bundles workers instantiated with new URL(..., import.meta.url)
    const worker = new Worker(
      new URL("../workers/search.worker.js", import.meta.url),
      { type: "module" },
    );

    workerRef.current = worker;

    worker.addEventListener("message", (event) => {
      const data = event.data;

      switch (data.type) {
        case "INIT": {
          setEmbeddedProducts(data.productIndex);
          break;
        }
        case "MODEL_PROGRESS": {
          const prog = data.progress as WorkerProgress;
          if (prog.status === "progress" && typeof prog.progress === "number") {
            setLoadingProgress(prog.progress);
          }
          break;
        }
        case "READY":
          setIsModelReady(true);
          setLoadingProgress(null);
          break;
        case "RESULTS":
          // Only update UI if this response matches what is currently in the input
          if (data.query === latestQueryRef.current) {
            setResults(data.results);
            setIsSearching(false);
          }
          break;

        case "ERROR":
          setError(data.error);
          setIsSearching(false);
          setLoadingProgress(null);
          break;
      }
    });

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  // Pre-warm the Wasm model & fetch products-embedded.json
  const warmUpModel = useCallback(() => {
    if (!isModelReady && workerRef.current) {
      workerRef.current.postMessage({ type: "INIT" });
    }
  }, [isModelReady]);

  // Send search queries directly to the worker on every change
  useEffect(() => {
    latestQueryRef.current = query;

    if (!query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    if (workerRef.current) {
      workerRef.current.postMessage({
        type: "SEARCH",
        query,
        topK: 5,
        minScore: 0.25,
      });
    }
  }, [query]);

  const clearSearch = useCallback(() => {
    setQuery("");
    setResults([]);
    latestQueryRef.current = "";
  }, []);

  return {
    query,
    setQuery,
    results,
    isModelReady,
    isSearching,
    loadingProgress,
    error,
    warmUpModel,
    clearSearch,
    embeddedProducts,
  };
}
