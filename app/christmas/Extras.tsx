import { useEffect, useRef, useState } from "react";
import { season } from "./config";
import "./extras.css";

export function Parcel() {
  return (
    <div aria-hidden="true" className="x-parcel">
      <span className="x-pop" />
      <span className="x-wrap-base" />
      <span className="x-lid"><i /><i /><i /></span>
      {Array.from({ length: 15 }, (_, i) => (
        <b key={i} style={{ rotate: `${i * 24}deg` }} />
      ))}
    </div>
  );
}

type Props = {
  reduced: boolean;
  surprise: (visitor: string, message: string) => void;
};

export default function Extras({ reduced, surprise }: Props) {
  const deer = useRef<HTMLButtonElement>(null);
  const [awake, wake] = useState(0);
  const [flutter, flap] = useState(0);
  const [hidden, hide] = useState(0);

  useEffect(() => {
    const nose = deer.current;
    const stage = nose?.closest<HTMLElement>(".x-stage");
    if (!stage || !nose || reduced) return;
    function look(event: PointerEvent) {
      if (!nose || event.pointerType !== "mouse") return;
      const rect = nose.getBoundingClientRect();
      const angle = Math.atan2(event.clientY - rect.top - rect.height / 2,
        Math.max(50, event.clientX - rect.left));
      nose.style.setProperty("--look", angle * 8 + "deg");
    }
    stage.addEventListener("pointermove", look);
    return () => stage.removeEventListener("pointermove", look);
  }, [reduced]);

  return (
    <>
      {season.animals && (
        <>
          <button className="x-snooze" aria-label="Wake the koala"
            onClick={() => {
              wake(n => n + 1);
              surprise("koala", "Five more minutes…");
            }}>
            <span key={awake} aria-hidden="true" className={awake ? "awake" : ""}>
              <i /><i /><b />
            </span>
          </button>
          <button className="x-ribbon" aria-label="Meet the cockatoo"
            onClick={() => {
              flap(n => n + 1);
              surprise("bird", "Who took my ribbon?");
            }}>
            <span key={flutter} aria-hidden="true" className={flutter ? "flutter" : ""}>
              <i /><i /><i />
            </span>
          </button>
        </>
      )}
      {season.surprises && (
        <button ref={deer} aria-label="Play peekaboo with the reindeer" className="x-peek"
          onClick={() => {
            hide(n => n + 1);
            surprise("peek", "Moving ho-ho-home?");
          }}>
          <span key={hidden} aria-hidden="true" className={hidden ? "hide" : ""} />
        </button>
      )}
    </>
  );
}
