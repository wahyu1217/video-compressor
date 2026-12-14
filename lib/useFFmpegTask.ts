"use client";

import { useCallback, useRef, useState } from "react";
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "./ffmpeg";

export type TaskStatus = "idle" | "loading" | "running" | "done" | "error";

export function useFFmpegTask() {
  const [status, setStatus] = useState<TaskStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  const progressHandlerRef = useRef<((e: { progress: number }) => void) | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setProgress(0);
    setError(null);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setResultName(null);
  }, [resultUrl]);

  const run = useCallback(
    async (
      file: File,
      inputName: string,
      outputName: string,
      args: string[],
      mimeType: string
    ) => {
      setError(null);
      setResultUrl(null);
      setResultName(null);
      setProgress(0);

      try {
        setStatus("loading");
        const ffmpeg = await getFFmpeg();

        if (progressHandlerRef.current) {
          ffmpeg.off("progress", progressHandlerRef.current);
        }
        const handler = ({ progress: p }: { progress: number }) => {
          if (Number.isFinite(p)) {
            setProgress(Math.min(100, Math.max(0, p * 100)));
          }
        };
        progressHandlerRef.current = handler;
        ffmpeg.on("progress", handler);

        setStatus("running");
        await ffmpeg.writeFile(inputName, await fetchFile(file));
        await ffmpeg.exec(args);
        const data = await ffmpeg.readFile(outputName);
        const bytes =
          data instanceof Uint8Array ? new Uint8Array(data) : new TextEncoder().encode(data);

        const blob = new Blob([bytes], { type: mimeType });
        const url = URL.createObjectURL(blob);

        await ffmpeg.deleteFile(inputName).catch(() => {});
        await ffmpeg.deleteFile(outputName).catch(() => {});

        setResultUrl(url);
        setResultName(outputName);
        setProgress(100);
        setStatus("done");
      } catch (err) {
        console.error(err);
        const msg =
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan tidak terduga saat memproses file.";
        setError(
          `Gagal memproses file "${file.name}". ${msg || "Pastikan file valid dan coba lagi."}`
        );
        setStatus("error");
      }
    },
    []
  );

  return { status, progress, error, resultUrl, resultName, run, reset, setError };
}
