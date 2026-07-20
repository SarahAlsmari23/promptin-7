"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "rounded-2xl border border-[#0a1a2f]/8 bg-white shadow-[0_20px_50px_-28px_rgba(10,26,47,0.45)]",
        },
      }}
    />
  );
}
