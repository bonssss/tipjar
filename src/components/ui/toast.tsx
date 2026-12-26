"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

type Notify = (message: string, type?: "success" | "error") => void;
interface Item {
  id: number;
  message: string;
  type: "success" | "error";
}

const ToastContext = React.createContext<Notify | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Item[]>([]);
  const nextId = React.useRef(0);

  const remove = (id: number) => setItems((prev) => prev.filter((t) => t.id !== id));

  const notify = React.useCallback<Notify>((message, type = "success") => {
    const id = nextId.current++;
    setItems((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 6000);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-center gap-2 md:bottom-6 print:hidden"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl bg-foreground p-4 text-background"
          >
            {t.type === "success" ? (
              <CheckCircle2 className="size-5 shrink-0" />
            ) : (
              <AlertCircle className="size-5 shrink-0" />
            )}
            <p className="flex-1 leading-snug">{t.message}</p>
            <button type="button" onClick={() => remove(t.id)} aria-label="Dismiss" className="cursor-pointer">
              <X className="size-5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const notify = React.useContext(ToastContext);
  if (!notify) throw new Error("useToast must be used within a ToastProvider");
  return notify;
}
