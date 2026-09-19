import { toast as sonnerToast, type ExternalToast } from "sonner";
import type { ReactNode } from "react";

export interface ToastOptions extends Omit<ExternalToast, "icon" | "action"> {
  icon?: ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

/** Themed toast wrapper using sonner with our design tokens. */
export function toast(message: string, options?: ToastOptions) {
  return sonnerToast(message, {
    ...options,
    classNames: {
      toast: "nm-toast nm-raised",
      description: "text-[var(--nm-muted)]",
      actionButton: "nm-btn nm-btn-ghost text-sm",
      closeButton: "text-[var(--nm-muted)] hover:text-[var(--nm-text)]",
      ...options?.classNames,
    },
    icon: options?.icon as ReactNode,
    action: options?.action ? {
      label: options.action.label,
      onClick: options.action.onClick,
    } : undefined,
  });
}

/** Success toast with check icon. */
export function toastSuccess(message: string, options?: Omit<ToastOptions, "icon">) {
  return toast(message, { ...options, icon: undefined });
}

/** Error toast with alert icon. */
export function toastError(message: string, options?: Omit<ToastOptions, "icon">) {
  return toast(message, { ...options, icon: undefined });
}

/** Info toast with info icon. */
export function toastInfo(message: string, options?: Omit<ToastOptions, "icon">) {
  return toast(message, { ...options, icon: undefined });
}

/** Warning toast with warning icon. */
export function toastWarning(message: string, options?: Omit<ToastOptions, "icon">) {
  return toast(message, { ...options, icon: undefined });
}

/** Promise toast - shows loading, then success/error. */
export function toastPromise<T>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string | ((data: T) => string);
    error: string | ((error: Error) => string);
  },
  options?: ToastOptions
) {
  return sonnerToast.promise(promise, {
    ...options,
    loading: messages.loading,
    success: messages.success,
    error: messages.error,
    classNames: {
      toast: "nm-toast nm-raised",
      description: "text-[var(--nm-muted)]",
      ...options?.classNames,
    },
  });
}

/** Dismiss all toasts. */
export function dismissAll() {
  sonnerToast.dismiss();
}

/** Dismiss specific toast. */
export function dismiss(toastId: string | number) {
  sonnerToast.dismiss(toastId);
}
