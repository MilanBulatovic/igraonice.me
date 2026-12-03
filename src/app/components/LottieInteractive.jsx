"use client";

import React, { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { LOTTIE } from "@/lottie";

function isLottieReady(instance) {
  try {
    if (typeof instance.is_loaded === "function" && instance.is_loaded()) return true;
    if (instance.isLoaded === true) return true;
  } catch {
    /* ignore */
  }
  return false;
}

function playWhenReadyHover(instance, shouldPlayRef) {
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

  if (isLottieReady(instance)) {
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
}

function HoverMode({ children, src, className = "" }) {
  const dotLottieRef = useRef(null);
  const shouldPlayRef = useRef(false);
  const [hovering, setHovering] = useState(false);
  const child = React.Children.only(children);

  const handleEnter = () => {
    shouldPlayRef.current = true;
    setHovering(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        playWhenReadyHover(dotLottieRef.current, shouldPlayRef);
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
          src={src}
          loop
          autoplay={false}
          renderConfig={{ freezeOnOffscreen: false }}
          dotLottieRefCallback={(instance) => {
            dotLottieRef.current = instance;
            if (instance && shouldPlayRef.current) {
              playWhenReadyHover(instance, shouldPlayRef);
            }
          }}
          style={{ width: "100%", height: "100%" }}
          className="min-h-0 min-w-0 object-contain"
        />
      </div>
    </div>
  );
}

/** Jednokratna reprodukcija — eksplicitne px dimenzije + layout „contain“ (DotLottie često kvari prikaz sa samo %). */
const ONCE_SIZE_PX = 72;

function kickOncePlayback(instance) {
  if (!instance) return;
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
  try {
    instance.play();
  } catch {
    /* ignore */
  }
}

function OnceMode({ src, className = "" }) {
  const handleDotLottieRef = (instance) => {
    if (!instance) return;

    const run = () => kickOncePlayback(instance);

    if (isLottieReady(instance)) {
      run();
      return;
    }

    const onReady = () => run();
    instance.addEventListener("load", onReady, { once: true });
    instance.addEventListener("ready", onReady, { once: true });
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${className}`}
      style={{ width: ONCE_SIZE_PX, height: ONCE_SIZE_PX }}
      aria-hidden
    >
      <DotLottieReact
        src={src}
        loop={false}
        autoplay
        layout={{ fit: "contain", align: [0.5, 0.5] }}
        renderConfig={{
          freezeOnOffscreen: false,
          autoResize: true,
        }}
        dotLottieRefCallback={handleDotLottieRef}
        style={{ width: ONCE_SIZE_PX, height: ONCE_SIZE_PX, display: "block" }}
      />
    </span>
  );
}

const LOOP_SIZE_PX = 280;

function LoopMode({ src, className = "", size = LOOP_SIZE_PX }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <DotLottieReact
        src={src}
        loop
        autoplay
        layout={{ fit: "contain", align: [0.5, 0.5] }}
        renderConfig={{
          freezeOnOffscreen: false,
          autoResize: true,
        }}
        style={{ width: size, height: size, display: "block" }}
      />
    </span>
  );
}

function BurstMode({ src, isFavorite, onFavoriteToggle, className = "", ariaLabel }) {
  const [burstKey, setBurstKey] = useState(0);
  const [burstPlay, setBurstPlay] = useState(false);
  const [lottieEntered, setLottieEntered] = useState(false);
  const [lottieExit, setLottieExit] = useState(false);
  const [heartHidden, setHeartHidden] = useState(false);
  const burstLockRef = useRef(false);
  const exitTimerRef = useRef(null);

  /** Veći canvas od srca (24px). */
  const burstSizePx = 120;
  /** Izlaz Lottie (ms) — uskladiti sa `duration-300` ispod + mali buffer u setTimeout */
  const LOTTIE_OUT_MS = 320;

  useEffect(() => {
    if (!burstPlay) {
      setLottieEntered(false);
      return;
    }
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setLottieEntered(true));
    });
    return () => cancelAnimationFrame(id);
  }, [burstPlay, burstKey]);

  useEffect(
    () => () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    },
    []
  );

  const finishBurst = () => {
    if (exitTimerRef.current) return;
    setLottieExit(true);
    exitTimerRef.current = setTimeout(() => {
      exitTimerRef.current = null;
      setBurstPlay(false);
      setLottieExit(false);
      setLottieEntered(false);
      burstLockRef.current = false;
      setHeartHidden(false);
    }, LOTTIE_OUT_MS);
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (burstLockRef.current) return;
    burstLockRef.current = true;
    onFavoriteToggle();
    setBurstKey((k) => k + 1);
    setLottieExit(false);
    setHeartHidden(true);
    setBurstPlay(true);
  };

  const lottieOpacityClass =
    lottieExit || !lottieEntered
      ? "opacity-0"
      : "opacity-100";

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`overflow-visible ${className} ${burstPlay ? "cursor-default" : ""}`.trim()}
      aria-label={ariaLabel}
      aria-busy={burstPlay}
      aria-pressed={isFavorite}
    >
      <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-visible">
        <Heart
          size={24}
          className={`relative z-10 drop-shadow-sm transition-opacity duration-200 ease-out ${
            isFavorite ? "fill-red-500 text-red-500" : "fill-white/70 text-white stroke-2"
          } ${heartHidden ? "opacity-0" : "opacity-100"}`}
        />
        {burstPlay ? (
          <span
            className={`pointer-events-none absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-opacity ease-out ${
              lottieExit ? "duration-300" : "duration-200"
            } ${lottieOpacityClass}`}
            style={{ width: burstSizePx, height: burstSizePx }}
            aria-hidden
          >
            <DotLottieReact
              key={burstKey}
              src={src}
              loop={false}
              autoplay
              renderConfig={{ freezeOnOffscreen: false }}
              dotLottieRefCallback={(inst) => {
                if (!inst) return;
                inst.addEventListener("complete", finishBurst, { once: true });
                inst.addEventListener("loadError", finishBurst, { once: true });
              }}
              style={{ width: "100%", height: "100%" }}
              className="min-h-0 min-w-0 object-contain"
            />
          </span>
        ) : null}
      </span>
    </button>
  );
}

/**
 * Jedna komponenta: DotLottie na hover (logo), na klik / burst (favorite), ili jednokratno (npr. brojač).
 *
 * @param {object} props
 * @param {'hover'|'burst'|'once'|'loop'} props.mode
 * @param {string} [props.src] — URL animacije (`?url` import); podrazumevano po modu: logo / favorites / shopOpen
 * @param {number} [props.size] — samo za `loop` (px, podrazumevano 280)
 *
 * **hover:** `children` (jedan element), opciono `className`
 * **burst:** `isFavorite`, `onFavoriteToggle`, `ariaLabel`, opciono `className`
 * **once:** opciono `className` — jednom, bez petlje; fiksno 72×72 px, „contain“ layout
 */
export default function LottieInteractive(props) {
  const { mode, src: srcProp, className = "", children, ...rest } = props;
  const src =
    srcProp !== undefined && srcProp !== null && srcProp !== ""
      ? srcProp
      : mode === "hover"
        ? LOTTIE.logo
        : mode === "once"
          ? LOTTIE.shopOpen
          : LOTTIE.favorites;

  if (mode === "burst") {
    const { isFavorite, onFavoriteToggle, ariaLabel } = rest;
    return (
      <BurstMode
        src={src}
        isFavorite={isFavorite}
        onFavoriteToggle={onFavoriteToggle}
        className={className}
        ariaLabel={ariaLabel}
      />
    );
  }

  if (mode === "once") {
    return <OnceMode src={src} className={className} />;
  }

  if (mode === "loop") {
    const { size } = rest;
    return <LoopMode src={src} className={className} size={size} />;
  }

  return (
    <HoverMode src={src} className={className}>
      {children}
    </HoverMode>
  );
}
