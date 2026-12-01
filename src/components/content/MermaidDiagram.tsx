"use client";

import { useEffect, useId, useRef, useState } from "react";

export function MermaidDiagram({ source }: { source: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const target = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const title = source.match(/^\s*accTitle:\s*(.+)$/m)?.[1] || "Architecture diagram";

  useEffect(() => {
    let active = true;
    async function draw() {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          suppressErrorRendering: true,
          theme: "base",
          themeVariables: {
            primaryColor: "#f5f5f3",
            primaryTextColor: "#111111",
            primaryBorderColor: "#555555",
            secondaryColor: "#ffffff",
            tertiaryColor: "#ededeb",
            lineColor: "#555555",
            textColor: "#111111",
            fontFamily: "Arial, sans-serif",
            fontSize: "14px",
            clusterBkg: "#fafaf9",
            clusterBorder: "#aaaaaa",
            actorBkg: "#f5f5f3",
            actorBorder: "#555555",
            actorTextColor: "#111111",
            signalColor: "#555555",
            signalTextColor: "#111111",
            noteBkgColor: "#f5f5f3",
            noteTextColor: "#111111",
            noteBorderColor: "#aaaaaa",
          },
          flowchart: { htmlLabels: false, useMaxWidth: true },
          sequence: { useMaxWidth: true },
        });
        const { svg } = await mermaid.render(`diagram${id}`, source);
        if (active && target.current) {
          target.current.innerHTML = svg;
          const drawing = target.current.querySelector("svg");
          if (drawing?.viewBox.baseVal.width) {
            drawing.style.minWidth = `${Math.ceil(drawing.viewBox.baseVal.width)}px`;
          }
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      }
    }
    void draw();
    return () => {
      active = false;
    };
  }, [id, source]);

  return (
    <figure className="not-prose my-8 min-w-0 border border-neutral-200 bg-white">
      <figcaption className="border-b border-neutral-200 px-4 py-3 font-mono text-xs text-neutral-600">
        {title}
        <span className="mt-1 block font-sans text-neutral-500">
          Scroll horizontally to inspect wide diagrams.
        </span>
      </figcaption>
      {!failed && (
        <div
          ref={target}
          tabIndex={0}
          role="region"
          aria-label={title}
          className="overflow-x-auto p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black [&_svg]:mx-auto [&_svg]:h-auto"
        />
      )}
      <details
        className="border-t border-neutral-100 px-4 py-3 font-sans text-xs text-neutral-500"
        open={failed}
      >
        <summary className="cursor-pointer">
          {failed ? "Diagram source (preview unavailable)" : "View diagram source"}
        </summary>
        <pre className="mt-3 overflow-x-auto font-mono text-xs whitespace-pre text-neutral-700">
          <code>{source}</code>
        </pre>
      </details>
    </figure>
  );
}
