import React, { createContext, useContext, useMemo, useState } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';

type ToastVariant = 'success' | 'danger' | 'warning' | 'info';

type ToastPayload = {
  title?: string;
  message: string;
  variant?: ToastVariant;
};

type ToastItem = ToastPayload & {
  id: number;
};

type ToastContextValue = {
  showToast: (payload: ToastPayload) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const variantClassMap: Record<ToastVariant, string> = {
  success: 'admin-toast-success',
  danger: 'admin-toast-danger',
  warning: 'admin-toast-warning',
  info: 'admin-toast-info',
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = ({ title, message, variant = 'success' }: ToastPayload) => {
    setToasts((current) => [
      ...current,
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        title,
        message,
        variant,
      },
    ]);
  };

  const value = useMemo(() => ({ showToast }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer
        position="top-end"
        className="p-3 admin-toast-container"
      >
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            autohide
            delay={3500}
            onClose={() =>
              setToasts((current) =>
                current.filter((item) => item.id !== toast.id)
              )
            }
            className={variantClassMap[toast.variant || 'success']}
          >
            <Toast.Header closeButton>
              <strong className="me-auto">
                {toast.title || 'Notification'}
              </strong>
            </Toast.Header>
            <Toast.Body>{toast.message}</Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }

  return context;
};
