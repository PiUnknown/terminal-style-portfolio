import { useEffect, useId, useRef, useState } from "react";
import "./llm-gateway-figures.css";

/**
 * Animated request-flow diagram for the LLM Gateway post.
 * Uses the supplied 10s SMIL timeline, pausing offscreen and showing the 4.8s
 * timeout frame when prefers-reduced-motion is enabled.
 */
export function LlmGatewayFlow() {
  const figureRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const markerId = `ar-${useId().replace(/:/g, "")}`;

  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() =>
    typeof document !== "undefined" ? !document.hidden : true
  );
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = figureRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(element);

    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const running = visible && pageVisible && !paused && !reducedMotion;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    if (reducedMotion) {
      svg.setCurrentTime?.(4.8);
      svg.pauseAnimations?.();
      return;
    }

    if (running) {
      svg.unpauseAnimations?.();
    } else {
      svg.pauseAnimations?.();
    }
  }, [running, reducedMotion]);

  return (
    <figure
      ref={figureRef}
      className="llm-gateway-figure"
      data-running={running}
    >
      {!reducedMotion && (
        <div className="llm-gateway-controls">
          <button
            type="button"
            className="llm-gateway-toggle"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play request flow animation" : "Pause request flow animation"}
            title={paused ? "Play animation" : "Pause animation"}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              {paused ? (
                <path d="M 7 4 L 15 10 L 7 16 Z" />
              ) : (
                <>
                  <path d="M 7 4 V 16" />
                  <path d="M 13 4 V 16" />
                </>
              )}
            </svg>
          </button>
        </div>
      )}
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 800 400"
        width="100%"
        fontFamily="ui-monospace, Menlo, Consolas, monospace"
        role="img"
        aria-label="A request flows from your app through the gateway to a provider. The first provider times out, so the gateway falls back to a backup provider and returns the answer."
      >
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="#1f6f3d" />
          </marker>
        </defs>
        <g
          fill="none"
          stroke="#1f6f3d"
          strokeWidth="2"
          markerEnd={`url(#${markerId})`}
        >
          <line x1="170" y1="170" x2="326" y2="170" />
          <line x1="474" y1="170" x2="636" y2="70" />
          <line x1="474" y1="170" x2="636" y2="170" />
          <line x1="474" y1="170" x2="636" y2="270" />
        </g>
        <g stroke="#22c55e" strokeWidth="2" fill="#050a06">
          <rect x="40" y="140" width="130" height="60" rx="8" />
          <rect x="330" y="110" width="140" height="120" rx="8">
            <animate
              attributeName="stroke"
              dur="10s"
              repeatCount="indefinite"
              values="#22c55e;#86efac;#22c55e;#22c55e;#86efac;#22c55e"
              keyTimes="0;0.15;0.27;0.55;0.6;0.7"
            />
          </rect>
          <rect x="640" y="40" width="140" height="60" rx="8">
            <animate
              attributeName="stroke"
              dur="10s"
              repeatCount="indefinite"
              values="#22c55e;#22c55e;#f87171;#f87171;#22c55e;#22c55e"
              keyTimes="0;0.38;0.45;0.52;0.58;1"
            />
          </rect>
          <rect x="640" y="140" width="140" height="60" rx="8">
            <animate
              attributeName="stroke"
              dur="10s"
              repeatCount="indefinite"
              values="#22c55e;#22c55e;#86efac;#86efac;#22c55e;#22c55e"
              keyTimes="0;0.64;0.68;0.76;0.8;1"
            />
          </rect>
          <rect
            x="640"
            y="240"
            width="140"
            height="60"
            rx="8"
            strokeOpacity="0.45"
          />
        </g>
        <g fill="#86efac" fontSize="15" textAnchor="middle">
          <text x="105" y="176">
            your app
          </text>
          <text x="400" y="138" fontWeight="bold">
            gateway
          </text>
          <text x="400" y="206" fontSize="12" fill="#22c55e">
            key + budget
          </text>
          <text x="400" y="222" fontSize="12" fill="#22c55e">
            route + retry
          </text>
          <text x="710" y="76">
            provider A
          </text>
          <text x="710" y="176">
            provider B
          </text>
          <text x="710" y="276" fillOpacity="0.55">
            self-hosted
          </text>
        </g>
        <g fontSize="13" textAnchor="middle">
          <text x="710" y="116" fill="#f87171" opacity="0">
            <tspan>timeout</tspan>
            <animate
              attributeName="opacity"
              dur="10s"
              repeatCount="indefinite"
              values="0;0;1;1;0;0"
              keyTimes="0;0.43;0.46;0.52;0.56;1"
            />
          </text>
          <text x="710" y="216" fill="#86efac" opacity="0">
            answer
            <animate
              attributeName="opacity"
              dur="10s"
              repeatCount="indefinite"
              values="0;0;1;1;0;0"
              keyTimes="0;0.68;0.7;0.76;0.8;1"
            />
          </text>
        </g>
        <circle r="8" cx="105" cy="170" fill="#86efac" opacity="0">
          <animate
            attributeName="cx"
            dur="10s"
            repeatCount="indefinite"
            calcMode="linear"
            keyTimes="0;0.12;0.24;0.30;0.40;0.50;0.58;0.66;0.72;0.78;0.84;0.92;1"
            values="105;330;330;474;636;636;474;474;636;636;474;330;105"
          />
          <animate
            attributeName="cy"
            dur="10s"
            repeatCount="indefinite"
            calcMode="linear"
            keyTimes="0;0.12;0.24;0.30;0.40;0.50;0.58;0.66;0.72;0.78;0.84;0.92;1"
            values="170;170;170;170;70;70;170;170;170;170;170;170;170"
          />
          <animate
            attributeName="fill"
            dur="10s"
            repeatCount="indefinite"
            keyTimes="0;0.44;0.46;0.6;0.62;1"
            values="#86efac;#86efac;#f87171;#f87171;#86efac;#86efac"
            calcMode="discrete"
          />
          <animate
            attributeName="opacity"
            dur="10s"
            repeatCount="indefinite"
            keyTimes="0;0.02;0.94;0.98;1"
            values="0;1;1;0;0"
          />
        </circle>
        <g fontSize="14" fill="#86efac" textAnchor="middle">
          <text x="400" y="352" opacity="0">
            1. your app sends one request to the gateway
            <animate
              attributeName="opacity"
              dur="10s"
              repeatCount="indefinite"
              values="0;1;1;0;0"
              keyTimes="0;0.02;0.27;0.29;1"
            />
          </text>
          <text x="400" y="352" opacity="0">
            2. gateway picks provider A and forwards it
            <animate
              attributeName="opacity"
              dur="10s"
              repeatCount="indefinite"
              values="0;0;1;1;0;0"
              keyTimes="0;0.29;0.31;0.42;0.44;1"
            />
          </text>
          <text x="400" y="352" fill="#f87171" opacity="0">
            3. provider A times out
            <animate
              attributeName="opacity"
              dur="10s"
              repeatCount="indefinite"
              values="0;0;1;1;0;0"
              keyTimes="0;0.44;0.46;0.54;0.56;1"
            />
          </text>
          <text x="400" y="352" opacity="0">
            4. fallback: gateway tries provider B
            <animate
              attributeName="opacity"
              dur="10s"
              repeatCount="indefinite"
              values="0;0;1;1;0;0"
              keyTimes="0;0.56;0.58;0.77;0.78;1"
            />
          </text>
          <text x="400" y="352" opacity="0">
            5. answer comes back in one standard shape, cost logged
            <animate
              attributeName="opacity"
              dur="10s"
              repeatCount="indefinite"
              values="0;0;1;1;0;0"
              keyTimes="0;0.78;0.79;0.96;0.98;1"
            />
          </text>
        </g>
      </svg>
    </figure>
  );
}
