import { useMemo } from "react";

export type PlatformInfo = {
  isIOS: boolean;
  isAndroid: boolean;
  statusBarInset: number;
};

function detectPlatform(): PlatformInfo {
  if (typeof navigator === "undefined") {
    return { isIOS: false, isAndroid: false, statusBarInset: 0 };
  }

  const ua = navigator.userAgent || "";
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);

  // Approximate safe-area fallback when CSS env() is unavailable
  const statusBarInset = isIOS ? 44 : isAndroid ? 24 : 0;

  return { isIOS, isAndroid, statusBarInset };
}

export function usePlatform(): PlatformInfo {
  return useMemo(() => detectPlatform(), []);
}

export default usePlatform;
