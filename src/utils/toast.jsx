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

const accentToastStyle = (border, shadow) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'nowrap',
  gap: '8px',
  boxSizing: 'border-box',
  maxWidth: '100%',
  padding: '6px 10px',
  background: '#ffffff',
  border: `1px solid ${border}`,
  borderRadius: '10px',
  boxShadow: `0 4px 14px ${shadow}`,
  color: '#1F2937',
  fontSize: '12px',
  fontWeight: 500,
  lineHeight: 1.3,
});

const closeButtonStyle = (color) => ({
  marginLeft: 'auto',
  padding: 0,
  border: 'none',
  background: 'transparent',
  color,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '16px',
  height: '16px',
  lineHeight: 0,
});

const AccentToast = ({ id, message, accent, border, shadow, iconPath, iconTitle }) => (
  <div className="ig-toast" style={accentToastStyle(border, shadow)}>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill={accent}
      height="14"
      width="14"
      style={{ flexShrink: 0 }}
    >
      <title>{iconTitle}</title>
      <path fillRule="evenodd" d={iconPath} clipRule="evenodd" />
    </svg>
    <span style={{ flex: '1 1 auto', minWidth: 0 }}>{message}</span>
    <button
      type="button"
      className="no-border-radius"
      aria-label="Zatvori"
      onClick={() => toast.dismiss(id)}
      style={closeButtonStyle(accent)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        height="14"
        width="14"
      >
        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
      </svg>
    </button>
  </div>
);

const successIconPath =
  'M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z';

const errorIconPath =
  'M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z';

/**
 * Show success toast notification
 */
export const showSuccessToast = (message) => {
  toast.custom(
    (id) => (
      <AccentToast
        id={id}
        message={message}
        accent="#059669"
        border="#A7F3D0"
        shadow="rgba(16, 185, 129, 0.12)"
        iconPath={successIconPath}
        iconTitle="Success"
      />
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
    (id) => (
      <AccentToast
        id={id}
        message={message}
        accent="#E74C3C"
        border="#FECACA"
        shadow="rgba(231, 76, 60, 0.12)"
        iconPath={errorIconPath}
        iconTitle="Error"
      />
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

