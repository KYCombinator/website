"use client";
import { useEffect, useState, type CSSProperties } from "react";

const COLORS = ["#c9a227", "#e3c35a", "var(--kyx-purple)", "#16130f"];
const PIECES = 80;
const DURATION_MS = 1600;

type Piece = { left: number; dx: number; dy: number; rotate: number; delay: number; color: string; w: number; h: number };

/** One-time gold confetti burst. Decorative only; skipped under prefers-reduced-motion. */
export default function Confetti() {
  const [pieces, setPieces] = useState<Piece[] | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const made: Piece[] = Array.from({ length: PIECES }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 180;
      return {
        left: 50 + (Math.random() - 0.5) * 10,
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance * 0.7 + 60,
        rotate: (Math.random() - 0.5) * 720,
        delay: Math.random() * 120,
        color: COLORS[i % COLORS.length],
        w: 5 + Math.random() * 5,
        h: 8 + Math.random() * 6,
      };
    });
    setPieces(made);
    const timer = window.setTimeout(() => setPieces(null), DURATION_MS + 200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!pieces) return null;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
    <style>{`@keyframes louies-confetti{0%{transform:translate(0,0) rotate(0);opacity:1}80%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}`}</style>
    {pieces.map((p, i) => <span key={i} style={{
      position: "absolute", top: "18%", left: `${p.left}%`, width: p.w, height: p.h, background: p.color,
      borderRadius: 1, animation: `louies-confetti ${DURATION_MS}ms cubic-bezier(.2,.7,.3,1) ${p.delay}ms both`,
      "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--rot": `${p.rotate}deg`,
    } as CSSProperties} />)}
  </div>;
}
