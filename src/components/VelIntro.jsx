import { useEffect, useRef } from "react";
import { BRAND } from "../data/siteData";

function hasWebGLSupport() {
  try {
    const testCanvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
      (testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl"))
    );
  } catch (_e) {
    return false;
  }
}

export default function VelIntro({ onComplete }) {
  const overlayRef = useRef(null);
  const canvasRef = useRef(null);
  const groundGlowRef = useRef(null);
  const impactPulseRef = useRef(null);
  const brandLeftRef = useRef(null);
  const brandRightRef = useRef(null);
  const trailLeftRef = useRef(null);
  const trailRightRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !hasWebGLSupport()) {
      onComplete?.();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let cancelled = false;
    let controller = null;

    import("../utils/velScene")
      .then(({ mountFullScreenVelIntro }) =>
        mountFullScreenVelIntro({
          overlayEl: overlayRef.current,
          canvas: canvasRef.current,
          groundGlowEl: groundGlowRef.current,
          impactPulseEl: impactPulseRef.current,
          brandLeft: brandLeftRef.current,
          brandRight: brandRightRef.current,
          trailLeft: trailLeftRef.current,
          trailRight: trailRightRef.current,
          theme: "dark",
          onComplete: () => {
            document.body.style.overflow = prevOverflow;
            if (!cancelled) onComplete?.();
          }
        })
      )
      .then((ctrl) => {
        if (cancelled) {
          ctrl?.cleanup();
          return;
        }
        if (!ctrl) {
          onComplete?.();
          return;
        }
        controller = ctrl;
      })
      .catch(() => {
        if (!cancelled) onComplete?.();
      });

    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      controller?.cleanup();
    };
  }, [onComplete]);

  return (
    <div
      className="vel-intro-overlay"
      data-intro-theme="dark"
      ref={overlayRef}
      role="presentation"
      aria-label={`${BRAND.name} cinematic introduction`}
    >
      <div className="vel-intro-atmosphere" aria-hidden="true" />
      <div className="vel-intro-ground-glow" ref={groundGlowRef} aria-hidden="true" />
      <div className="vel-intro-impact-pulse" ref={impactPulseRef} aria-hidden="true" />

      <canvas ref={canvasRef} className="vel-intro-canvas" aria-hidden="true" />

      <div className="vel-intro-brand" aria-hidden="true">
        <span className="intro-trail intro-trail-left" ref={trailLeftRef} />
        <span className="intro-word intro-word-left" ref={brandLeftRef}>
          Velavan
        </span>
        <span className="intro-word-spacer" />
        <span className="intro-word intro-word-right" ref={brandRightRef}>
          Websites
        </span>
        <span className="intro-trail intro-trail-right" ref={trailRightRef} />
      </div>
    </div>
  );
}
