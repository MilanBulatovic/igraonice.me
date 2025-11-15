import { toast } from 'sonner';
import React from 'react';

const toastStyle = {
  padding: '16px',
  background: '#18191B',
  border: '1px solid #2C2D2F',
  color: 'white',
  borderRadius: '8px',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
  fontSize: '13px',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
};

const successToastStyle = {
  padding: '16px',
  background: '#10B981',
  border: '1px solid #059669',
  color: 'white',
  borderRadius: '8px',
  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
  fontSize: '13px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontWeight: '500',
};

/**
 * Show success toast notification
 */
export const showSuccessToast = (message, useGreenStyle = false) => {
  const style = useGreenStyle ? successToastStyle : toastStyle;
  
  toast.custom(
    () => (
      <div style={style}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          height="20"
          width="20"
          style={{ flexShrink: 0 }}
        >
          <title>Success</title>
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
            clipRule="evenodd"
          />
        </svg>
        <span>{message}</span>
      </div>
    ),
    {
      duration: 5000,
    }
  );
};

/**
 * Show error toast notification
 */
export const showErrorToast = (message) => {
  toast.custom(
    () => (
      <div style={toastStyle}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          height="20"
          width="20"
        >
          <title>Error</title>
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
            clipRule="evenodd"
          />
        </svg>
        <span>{message}</span>
      </div>
    ),
    {
      duration: 5000,
    }
  );
};

/**
 * Show loading toast notification
 */
export const showLoadingToast = (message = 'Loading...') => {
  return toast.custom(
    () => (
      <div style={{ ...toastStyle, padding: '10px' }}>
        <img
          src="https://www.create.xyz/images/project-revision-button-building-loading-state-white.gif"
          alt="loading"
          className="w-8 h-8"
        />
        <span>{message}</span>
      </div>
    ),
    {
      duration: 30000,
    }
  );
};

/**
 * Show info toast notification
 */
export const showInfoToast = (message) => {
  toast.custom(
    () => (
      <div style={toastStyle}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          height="20"
          width="20"
        >
          <title>Info</title>
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
            clipRule="evenodd"
          />
        </svg>
        <span>{message}</span>
      </div>
    ),
    {
      duration: 4000,
    }
  );
};

