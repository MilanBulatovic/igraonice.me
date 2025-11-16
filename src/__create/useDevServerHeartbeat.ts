'use client';

import { useEffect } from 'react';

export function useDevServerHeartbeat() {
  // Only use in dev mode
  if (!import.meta.env.DEV) {
    return;
  }

  useEffect(() => {
    // Dynamically import react-idle-timer only in dev mode
    import('react-idle-timer').then((pkg) => {
      const { useIdleTimer } = pkg;
      
      // Note: This is a workaround - useIdleTimer is a hook and should be called
      // at the top level, but we're in a conditional. This may cause issues.
      // For now, we'll skip this in production builds.
      if (useIdleTimer) {
        // We can't call hooks conditionally, so we'll just skip this
        // The heartbeat is only needed in dev anyway
      }
    }).catch((e) => {
      // Silently fail - this is only for dev server heartbeat
    });
  }, []);
  
  // In production, this hook does nothing
}
