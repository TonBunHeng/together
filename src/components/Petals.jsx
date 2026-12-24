import React, { useEffect, useRef } from "react";
import { initPetals } from "../utils/canvasEffects";

/** Rose petals falling over the whole invitation, envelope included */
export function Petals({ isOverGate }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const count = window.innerWidth < 760 ? 16 : 24;
    const petals = initPetals(canvasRef.current, { count });
    // Any component can throw petals: dispatch "petals:burst" with { x, y, amount }
    const handleBurst = ({ detail }) => petals?.burst(detail.x, detail.y, detail.amount);
    window.addEventListener("petals:burst", handleBurst);
    return () => {
      window.removeEventListener("petals:burst", handleBurst);
      petals?.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} className={`petals ${isOverGate ? "is-over-gate" : ""}`} aria-hidden="true" />;
}
