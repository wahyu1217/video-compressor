"use client";

import { useEffect, useState } from "react";

export function useMediaDuration(file: File | null) {
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(() => {
    if (!file) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear estimate once the file is removed
      setDuration(null);
      return;
    }

    setDuration(null);
    const url = URL.createObjectURL(file);
    const el = document.createElement("video");
    el.preload = "metadata";

    const onLoaded = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
    };
    el.addEventListener("loadedmetadata", onLoaded);
    el.addEventListener("error", () => setDuration(null));
    el.src = url;

    return () => {
      el.removeEventListener("loadedmetadata", onLoaded);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return duration;
}
