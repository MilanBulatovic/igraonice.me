"use client";

import { useEffect } from "react";

const ACCESSIBILITY_SCRIPT_ID = "cookieyes-accessibility-widget";
const ACCESSIBILITY_SCRIPT_SRC =
  "https://cdn-cookieyes.com/widgets/accessibility.js?id=c7fbafd2-2157-4c74-8b1d-e830a5d6e5c6";

export default function AccessibilityWidget() {
  useEffect(() => {
    window._cyA11yConfig = {
      iconId: "default",
      position: {
        mobile: "bottom-left",
        desktop: "bottom-left",
      },
      language: {
        default: "en",
        selected: ["en"],
      },
      keyboard: {
        enabled: true,
        shortcut: "alt+a",
      },
    };

    if (document.getElementById(ACCESSIBILITY_SCRIPT_ID)) {
      return;
    }

    const script = document.createElement("script");
    script.id = ACCESSIBILITY_SCRIPT_ID;
    script.src = ACCESSIBILITY_SCRIPT_SRC;
    script.async = true;

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return null;
}
