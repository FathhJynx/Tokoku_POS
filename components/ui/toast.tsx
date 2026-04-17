"use client";

import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastProps = {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
};

const ToastContext = React.createContext<{
  toast: (props: Omit<ToastProps, "id">) => void;
}>({
  toast: () => undefined
});

export function useToast() {
  return React.useContext(ToastContext);
}

function Toaster({
  toasts,
  setToasts
}: {
  toasts: ToastProps[];
  setToasts: React.Dispatch<React.SetStateAction<ToastProps[]>>;
}) {
  return (
    <ToastPrimitives.Provider swipeDirection="right" duration={3000}>
      {toasts.map((toastItem) => (
        <ToastPrimitives.Root
          key={toastItem.id}
          open
          onOpenChange={(open) => {
            if (!open) {
              setToasts((current) => current.filter((item) => item.id !== toastItem.id));
            }
          }}
          className={cn(
            "group pointer-events-auto relative flex w-full max-w-sm items-start justify-between gap-4 overflow-hidden rounded-lg border p-4 shadow-panel data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
            toastItem.variant === "destructive" ? "border-danger bg-danger text-danger-foreground" : "border-border bg-card"
          )}
        >
          <div className="grid gap-1">
            <ToastPrimitives.Title className="text-sm font-semibold">{toastItem.title}</ToastPrimitives.Title>
            {toastItem.description ? (
              <ToastPrimitives.Description className={cn(
                "text-sm",
                toastItem.variant === "destructive" ? "text-danger-foreground/90" : "text-muted-foreground"
              )}>
                {toastItem.description}
              </ToastPrimitives.Description>
            ) : null}
          </div>
          <ToastPrimitives.Close className="rounded p-1 text-muted-foreground transition hover:text-foreground">
            <X className="h-4 w-4" />
          </ToastPrimitives.Close>
        </ToastPrimitives.Root>
      ))}
      <ToastPrimitives.Viewport className="fixed bottom-4 right-4 z-[100] flex max-h-screen w-full max-w-sm flex-col gap-2 outline-none" />
    </ToastPrimitives.Provider>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastProps[]>([]);

  const toast = React.useCallback((props: Omit<ToastProps, "id">) => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, ...props }]);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <Toaster toasts={toasts} setToasts={setToasts} />
    </ToastContext.Provider>
  );
}
