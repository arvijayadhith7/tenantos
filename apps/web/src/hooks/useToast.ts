import { useCallback, useState } from "react";
import type { ToastMessage } from "../types";

export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone: ToastMessage["tone"], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, tone, title, description }]);
      setTimeout(() => dismissToast(id), 3800);
    },
    [dismissToast]
  );

  return { toasts, pushToast, dismissToast };
}
