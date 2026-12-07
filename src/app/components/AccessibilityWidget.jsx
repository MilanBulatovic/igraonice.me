"use client";

import { useEffect } from "react";

const ACCESSIBILITY_SCRIPT_ID = "cookieyes-accessibility-widget";
const ACCESSIBILITY_SCRIPT_SRC =
  "https://cdn-cookieyes.com/widgets/accessibility.js?id=f6270b40-32b6-42c1-89e0-999f97bc0475";

export default function AccessibilityWidget() {
  useEffect(() => {
    window._cyA11yConfig = {
      iconId: "default",
      position: {
        mobile: "bottom-left",
        desktop: "bottom-left",
      },
      language: {
        default: "sr",
        selected: [],
      },
      primaryColor: "#665CAC",
      keyboard: {
        enabled: true,
        shortcut: "alt+a",
      },
      // modules: {
      //   pageRead: { enabled: false },
      // },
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
