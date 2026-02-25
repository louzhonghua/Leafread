import { useState, useEffect, useRef } from 'react';
import type { Chapter } from '../types/book';
import Worker from '../workers/txtParser.worker.ts?worker';

export const useTxtParser = () => {
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    // Vite 能够直接导入 Worker
    workerRef.current = new Worker();

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const parseTxt = (file: File): Promise<Chapter[]> => {
    setIsParsing(true);
    setError(null);

    return new Promise((resolve, reject) => {
      if (!workerRef.current) return reject('Worker not initialized');

      workerRef.current.onmessage = (e) => {
        const { type, payload } = e.data;
        setIsParsing(false);
        if (type === 'SUCCESS') {
          resolve(payload as Chapter[]);
        } else {
          setError(payload);
          reject(payload);
        }
      };

      workerRef.current.onerror = (e) => {
        setIsParsing(false);
        setError(e.message);
        reject(e.message);
      };

      workerRef.current.postMessage({ file });
    });
  };

  return { parseTxt, isParsing, error };
};
