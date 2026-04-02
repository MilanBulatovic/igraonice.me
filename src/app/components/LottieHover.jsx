"use client";

import React, { useRef, useState } from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { HEADER_LOTTIE_SRC } from "@/lottie";

export default function LottieHover({ children, className = "" }) {
  const dotLottieRef = useRef(null);
  const shouldPlayRef = useRef(false);
  const [hovering, setHovering] = useState(false);

  const isReady = (instance) => {
    try {
      if (typeof instance.is_loaded === "function" && instance.is_loaded()) return true;
      if (instance.isLoaded === true) return true;
    } catch {
      /* ignore */
    }
    return false;
  };

  const playWhenReady = (instance) => {
    if (!instance) return;
    const run = () => {
      if (!shouldPlayRef.current) return;
      try {
        if (typeof instance.unfreeze === "function") instance.unfreeze();
      } catch {
        /* ignore */
      }
      try {
        if (typeof instance.resize === "function") instance.resize();
      } catch {
        /* ignore */
      }
      instance.play();
    };

    if (isReady(instance)) {
      run();
      return;
    }

    let started = false;
    const onLoaded = () => {
      if (started) return;
      started = true;
      if (shouldPlayRef.current) run();
    };
    instance.addEventListener("load", onLoaded, { once: true });
    instance.addEventListener("ready", onLoaded, { once: true });
  };

  const handleEnter = () => {
    shouldPlayRef.current = true;
    setHovering(true);
    // After opacity swap, canvas may need a frame + unfreeze before playback runs.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        playWhenReady(dotLottieRef.current);
      });
    });
  };

  const handleLeave = () => {
    shouldPlayRef.current = false;
    setHovering(false);
    const inst = dotLottieRef.current;
    if (!inst) return;
    try {
      inst.stop();
    } catch {
      /* ignore */
    }
  };

  const child = React.Children.only(children);

  return (
    <div
      className={`relative inline-flex items-center justify-center min-w-[96px] md:min-w-[112px] min-h-[45px] ${className}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {React.cloneElement(child, {
        className: `${child.props.className ?? ""} relative z-10 max-h-[1.5rem] md:max-h-[2rem] w-auto transition-opacity duration-200 ease-out ${
          hovering ? "opacity-0" : "opacity-100"
        }`,
        "aria-hidden": hovering ? true : undefined,
      })}
      <div
        className={`absolute inset-0 z-0 flex items-center justify-center p-1 transition-opacity duration-200 ease-out ${
          hovering ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden
      >
        <DotLottieReact
          src={HEADER_LOTTIE_SRC}
          loop
          autoplay={false}
          renderConfig={{ freezeOnOffscreen: false }}
          dotLottieRefCallback={(instance) => {
            dotLottieRef.current = instance;
            if (instance && shouldPlayRef.current) {
              playWhenReady(instance);
            }
          }}
          style={{ width: "100%", height: "100%" }}
          className="min-h-0 min-w-0 object-contain"
        />
      </div>
    </div>
  );
}
