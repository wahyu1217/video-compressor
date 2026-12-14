"use client";

export default function ErrorModal({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  if (!message) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400">
            !
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Proses Gagal
          </h2>
        </div>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
        <button
          onClick={onClose}
          className="mt-5 w-full rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
