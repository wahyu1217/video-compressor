"use client";

import { useMemo, useState } from "react";
import ProgressBar from "./ProgressBar";
import ErrorModal from "./ErrorModal";
import { useFFmpegTask } from "@/lib/useFFmpegTask";
import { useMediaDuration } from "@/lib/useMediaDuration";

export type OptionChoice = {
  label: string;
  value: string;
  /** Perkiraan rasio ukuran output dibanding file asli (0-1). Dipakai untuk mode "video-ratio". */
  estimateRatio?: number;
};

function formatMB(bytes: number) {
  const mb = bytes / 1024 / 1024;
  if (mb < 0.1) return "< 0.1 MB";
  return `~${mb.toFixed(1)} MB`;
}

export default function ToolPanel({
  accept,
  fileHint,
  outputExt,
  mimeType,
  optionLabel,
  optionChoices,
  defaultOption,
  buildArgs,
  downloadSuffix,
  estimateMode,
}: {
  accept: string;
  fileHint: string;
  outputExt: string;
  mimeType: string;
  optionLabel: string;
  optionChoices: OptionChoice[];
  defaultOption: string;
  buildArgs: (inputName: string, outputName: string, optionValue: string) => string[];
  downloadSuffix: string;
  /** "audio-bitrate": estimasi dari durasi x bitrate. "video-ratio": estimasi dari rasio ukuran file. */
  estimateMode: "audio-bitrate" | "video-ratio";
}) {
  const [file, setFile] = useState<File | null>(null);
  const [optionValue, setOptionValue] = useState(defaultOption);
  const { status, progress, error, resultUrl, run, reset, setError } = useFFmpegTask();
  const duration = useMediaDuration(estimateMode === "audio-bitrate" ? file : null);

  const estimateFor = useMemo(() => {
    return (choice: OptionChoice): number | null => {
      if (!file) return null;
      if (estimateMode === "video-ratio") {
        return choice.estimateRatio ? file.size * choice.estimateRatio : null;
      }
      // audio-bitrate: ukuran (bytes) = bitrate(bps) * durasi(s) / 8
      if (!duration) return null;
      const kbps = parseInt(choice.value, 10);
      if (!Number.isFinite(kbps)) return null;
      return (kbps * 1000 * duration) / 8;
    };
  }, [file, duration, estimateMode]);

  const selectedEstimate = file
    ? estimateFor(optionChoices.find((c) => c.value === optionValue) ?? optionChoices[0])
    : null;

  const isBusy = status === "loading" || status === "running";

  const handleFileChange = (f: File | null) => {
    reset();
    setFile(f);
  };

  const handleStart = async () => {
    if (!file) {
      setError("Silakan pilih file terlebih dahulu.");
      return;
    }
    const inputName = `input-${Date.now()}.${file.name.split(".").pop() || "dat"}`;
    const outputName = `output-${Date.now()}.${outputExt}`;
    await run(file, inputName, outputName, buildArgs(inputName, outputName, optionValue), mimeType);
  };

  const outputFileName = file
    ? `${file.name.replace(/\.[^/.]+$/, "")}-${downloadSuffix}.${outputExt}`
    : `hasil.${outputExt}`;

  return (
    <div className="w-full">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Pilih File
          </span>
          <input
            type="file"
            accept={accept}
            disabled={isBusy}
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            className="block w-full cursor-pointer rounded-lg border border-zinc-300 bg-zinc-50 text-sm text-zinc-700 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          />
          <span className="mt-1.5 block text-xs text-zinc-500 dark:text-zinc-500">
            {fileHint}
          </span>
        </label>

        {file && (
          <p className="mt-3 truncate text-sm text-zinc-600 dark:text-zinc-400">
            File: <span className="font-medium">{file.name}</span> (
            {(file.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {optionLabel}
          </label>
          <select
            value={optionValue}
            disabled={isBusy}
            onChange={(e) => setOptionValue(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          >
            {optionChoices.map((c) => {
              const est = file ? estimateFor(c) : null;
              return (
                <option key={c.value} value={c.value}>
                  {c.label}
                  {est ? ` — ${formatMB(est)}` : ""}
                </option>
              );
            })}
          </select>

          {file && (
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              {estimateMode === "audio-bitrate" && !duration
                ? "Menghitung perkiraan ukuran..."
                : selectedEstimate
                ? `Perkiraan ukuran hasil: ${formatMB(selectedEstimate)} (dari ${formatMB(
                    file.size
                  )})`
                : "Perkiraan ukuran tidak tersedia untuk pilihan ini."}
            </p>
          )}
        </div>

        <button
          onClick={handleStart}
          disabled={!file || isBusy}
          className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "loading"
            ? "Menyiapkan mesin..."
            : status === "running"
            ? "Memproses..."
            : "Mulai Proses"}
        </button>

        {(isBusy || status === "done") && (
          <div className="mt-6">
            <ProgressBar
              percent={progress}
              label={
                status === "loading"
                  ? "Memuat mesin kompresi..."
                  : status === "running"
                  ? "Sedang memproses file..."
                  : "Selesai"
              }
            />
          </div>
        )}

        {status === "done" && resultUrl && (
          <a
            href={resultUrl}
            download={outputFileName}
            className="mt-5 block w-full rounded-lg bg-green-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-green-700"
          >
            Unduh {outputFileName}
          </a>
        )}
      </div>

      <ErrorModal message={error} onClose={() => setError(null)} />
    </div>
  );
}
