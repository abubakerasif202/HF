import Flight from "./Flight";
import Ground from "./Ground";
import Extras, { Parcel } from "./Extras";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { season } from "./config";

function read(key: string, session = false) {
  try {
    return (
      (session ? sessionStorage : localStorage).getItem("hf-" + key) === "1"
    );
  } catch {
    return false;
  }
}
function save(key: string, value: boolean, session = false) {
  try {
    (session ? sessionStorage : localStorage).setItem(
      "hf-" + key,
      value ? "1" : "0",
    );
  } catch {}
}

function Skyline() {
  return (
    <svg
      aria-hidden="true"
      className="x-city"
      viewBox="0 0 800 130"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id="hf-windows"
          width="10"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <rect width="10" height="9" fill="#113e40" />
          <rect width="3" height="3" fill="#ffdf94" opacity=".45" />
        </pattern>
      </defs>
      <path fill="#39716b" d="M0 89Q70 35 155 70T345 62T540 57T800 66V130H0Z" />
      <path
        fill="url(#hf-windows)"
        d="M0 130V85H70V66H90V78H120V44H150V70H174V28H204V61H230V42H260V89H315V51H346V24H380V54H400V15H436V76H455V42H491V80H600V58H680V97H800V130Z"
      />
      <path
        fill="#092c2b"
        stroke="#efcd85"
        strokeWidth="2"
        d="M22 115Q59 42 108 83Q144 42 184 83Q224 42 269 115Z"
      />
      <path
        stroke="#ffe1a0"
        strokeWidth="3"
        fill="none"
        d="M60 95L53 37m-9 0h18m162 58 7-58m-9 0h18M290 110Q413 20 503 110"
      />
      <path fill="#061f20" d="M0 102Q128 99 243 107T530 102T800 99V130H0Z" />
      <path stroke="#ebc16d" strokeDasharray="7 10" d="M0 116H800" />
    </svg>
  );
}

export default function Scene() {
  const [off, setOff] = useState(() => read("off"));
  const [still, setStill] = useState(() => read("still"));
  const [system, setSystem] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [dry, setDry] = useState(() => read("dry"));
  const [opened, setOpened] = useState(() => read("opened", true));
  const [flight, replay] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [message, say] = useState("");
  const [paused, pause] = useState(false);
  const [shake, setShake] = useState(0);
  const [gift, setGift] = useState(false);
  const [lit, light] = useState(false);
  const root = useRef<HTMLElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const timer = useRef<number>(0);
  const reduced = system || season.reducedMotion || still;
  const brand = document.querySelector(".site-header .header-inner");
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setSystem(media.matches);
    media.addEventListener("change", change);
    const node = root.current!;
    let visible = true;
    const sync = () => pause(document.hidden || !visible);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", change);
      clearTimeout(timer.current);
    };
  }, []);
  function surprise(name: string, line: string) {
    const list = found.includes(name) ? found : [...found, name];
    setFound(list);
    say(
      season.surprises && list.length === 5 && found.length === 4
        ? "You’re officially on Santa’s nice list!"
        : line,
    );
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => say(""), 3000);
  }
  function show(isGift: boolean) {
    setGift(isGift);
    if (isGift) {
      setOpened(true);
      save("opened", true, true);
    }
    modal.current?.showModal();
  }
  function toggle() {
    document.getElementById("hf-season")!.dataset.size = off ? "full" : "small";
    save("off", !off);
    setOff(!off);
    modal.current?.close();
  }
  return (
    <section
      ref={root}
      aria-label="Christmas in Adelaide"
      className={`x-scene ${off ? "x-off" : ""} ${reduced ? "x-still" : ""} ${paused ? "x-paused" : ""}`}
    >
      {off ? (
        <button onClick={toggle}>Turn Christmas back on</button>
      ) : (
        <>
          {brand &&
            createPortal(
              <button
                type="button"
                className="x-hat"
                aria-label="Shake Santa’s hat"
                onClick={(e) => {
                  e.preventDefault();
                  setShake((n) => n + 1);
                  surprise("hat", "Blimey, it’s hot in Adelaide!");
                }}
              >
                <span key={shake} aria-hidden="true" className={shake ? "shake" : ""}>
                  <i /><i />
                </span>
              </button>,
              brand,
            )}
          <div className="x-wrap">
            <div className="x-title">
              <p>
                Merry Christmas, <em>Adelaide!</em>
              </p>
              <div className="x-tools">
                {season.gift && (
                  <button className="x-gift" onClick={() => show(true)}>
                    {opened ? "Read your card" : "Open your surprise"}
                  </button>
                )}
                <button onClick={() => show(false)}>Effects</button>
              </div>
            </div>
            <div className="x-stage">
              <Skyline />
              <span className="x-moon" />
              {season.lights && (
                <button
                  aria-label="Change the fairy lights"
                  className={"x-lights " + (lit ? "lit" : "")}
                  onClick={() => {
                    light(!lit);
                    surprise("lights", "All lit up for Christmas!");
                  }}
                />
              )}
              {season.snow && !dry && (
                <div aria-hidden="true" className="x-snow">
                  {Array.from({ length: matchMedia("(max-width: 720px)").matches ? 14 : 28 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        left: ((i * 37) % 100) + "%",
                        animationDelay: -i * 0.83 + "s",
                        animationDuration: 5 + (i % 6) + "s",
                        width: 2 + (i % 3),
                        top: reduced ? ((i * 19) % 90) + "%" : 0,
                      }}
                    />
                  ))}
                </div>
              )}
              <div key={flight} className="x-story">
                {season.flight && <Flight surprise={surprise} />}
                <Ground surprise={surprise} />
                <Extras surprise={surprise} reduced={reduced} />
                {season.flight && season.animals && season.truck && !reduced && (
                  <span aria-hidden="true" className="x-speech x-line">
                    Good thing we called HF Removals!
                  </span>
                )}
              </div>
              <div role="status" className="x-speech">
                {message}
              </div>
              {message && (
                <div key={message} className="x-burst" aria-hidden="true">
                  {Array.from({ length: 14 }, (_, n) => (
                    <i
                      key={n}
                      style={{ transform: "rotate(" + n * 26 + "deg)" }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
      <dialog
        className="x-dialog"
        ref={modal}
        aria-label={gift ? "Christmas card" : "Christmas effects"}
      >
        {gift ? (
          <>
            <Parcel />
            <h2>Merry Christmas, Adelaide!</h2>
            <p>
              May your new home be filled with happiness, laughter and wonderful memories.
            </p>
            <p>From our family at HF Removals Adelaide to yours.</p>
            <a href="#quote" onClick={() => modal.current?.close()}>
              Get My Free Moving Quote
            </a>
          </>
        ) : (
          <>
            <h2>Christmas effects</h2>
            {season.snow && (
              <label>
                <input
                  type="checkbox"
                  checked={!dry}
                  onChange={() => {
                    setDry(!dry);
                    save("dry", !dry);
                  }}
                />{" "}
                Snowfall
              </label>
            )}
            <label>
              <input
                type="checkbox"
                checked={reduced}
                disabled={system || season.reducedMotion}
                onChange={() => {
                  setStill(!still);
                  save("still", !still);
                }}
              />{" "}
              Reduce motion {system && "(device setting)"}
            </label>
            {season.flight && !reduced && (
              <button
                onClick={() => {
                  replay((n) => n + 1);
                  modal.current?.close();
                }}
              >
                Replay Santa’s flight
              </button>
            )}
            <button onClick={toggle}>Turn Christmas off</button>
          </>
        )}
        <button onClick={() => modal.current?.close()}>
          {gift ? "Continue Exploring" : "Done"}
        </button>
      </dialog>
    </section>
  );
}
