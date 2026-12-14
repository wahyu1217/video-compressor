"use client";

import { useState } from "react";
import ToolPanel from "@/components/ToolPanel";

type Tab = "video" | "mp3" | "mp4-to-mp3";

const TABS: { id: Tab; label: string }[] = [
  { id: "video", label: "Kompres Video" },
  { id: "mp3", label: "Kompres MP3" },
  { id: "mp4-to-mp3", label: "Convert MP4 to MP3" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("video");

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 px-4 py-10 dark:bg-black">
      <div className="w-full max-w-xl">
        <h1 className="text-center text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Kompresor Video & MP3
        </h1>
        <p className="mt-1.5 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Semua proses berjalan langsung di browser kamu, file tidak diunggah ke server.
        </p>

        <div className="mt-6 flex gap-1 rounded-xl bg-zinc-200 p-1 dark:bg-zinc-800">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                tab === t.id
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "video" && (
            <ToolPanel
              key="video"
              accept="video/*"
              fileHint="Format didukung: MP4, MOV, MKV, AVI, dll."
              outputExt="mp4"
              mimeType="video/mp4"
              optionLabel="Tingkat Kompresi"
              defaultOption="28"
              optionChoices={[
                { label: "Ringan (kualitas tinggi)", value: "23", estimateRatio: 0.7 },
                { label: "Sedang (rekomendasi)", value: "28", estimateRatio: 0.45 },
                { label: "Kuat (ukuran lebih kecil)", value: "32", estimateRatio: 0.28 },
                { label: "Maksimal (ukuran terkecil)", value: "36", estimateRatio: 0.15 },
              ]}
              estimateMode="video-ratio"
              downloadSuffix="compressed"
              buildArgs={(input, output, crf) => [
                "-i",
                input,
                "-vcodec",
                "libx264",
                "-crf",
                crf,
                "-preset",
                "veryfast",
                "-acodec",
                "aac",
                "-b:a",
                "128k",
                output,
              ]}
            />
          )}

          {tab === "mp3" && (
            <ToolPanel
              key="mp3"
              accept="audio/*"
              fileHint="Format didukung: MP3, WAV, M4A, dll."
              outputExt="mp3"
              mimeType="audio/mpeg"
              optionLabel="Bitrate Output"
              defaultOption="96k"
              optionChoices={[
                { label: "64 kbps (ukuran terkecil)", value: "64k" },
                { label: "96 kbps (rekomendasi)", value: "96k" },
                { label: "128 kbps", value: "128k" },
                { label: "192 kbps (kualitas tinggi)", value: "192k" },
              ]}
              estimateMode="audio-bitrate"
              downloadSuffix="compressed"
              buildArgs={(input, output, bitrate) => [
                "-i",
                input,
                "-vn",
                "-acodec",
                "libmp3lame",
                "-b:a",
                bitrate,
                output,
              ]}
            />
          )}

          {tab === "mp4-to-mp3" && (
            <ToolPanel
              key="mp4-to-mp3"
              accept="video/*"
              fileHint="Unggah file video (misal MP4) untuk diambil audionya."
              outputExt="mp3"
              mimeType="audio/mpeg"
              optionLabel="Bitrate Output"
              defaultOption="192k"
              optionChoices={[
                { label: "128 kbps", value: "128k" },
                { label: "192 kbps (rekomendasi)", value: "192k" },
                { label: "256 kbps", value: "256k" },
                { label: "320 kbps (kualitas terbaik)", value: "320k" },
              ]}
              estimateMode="audio-bitrate"
              downloadSuffix="converted"
              buildArgs={(input, output, bitrate) => [
                "-i",
                input,
                "-vn",
                "-acodec",
                "libmp3lame",
                "-b:a",
                bitrate,
                output,
              ]}
            />
          )}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400 dark:text-zinc-600">
          Catatan: file besar membutuhkan waktu lebih lama karena proses dilakukan di browser.
        </p>
      </div>
    </div>
  );
}
