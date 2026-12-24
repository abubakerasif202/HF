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
  const [guest, visit] = useState(0);
  const [reverse, turn] = useState(false);
  const [gift, setGift] = useState(false);
  const [lit, light] = useState(false);
  const root = useRef<HTMLElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const timer = useRef<number>(0);
  const reduced = system || still;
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
  useEffect(() => {
    if (off || paused || reduced) return;
    const next = setTimeout(
      () => {
        visit(0);
        turn(Math.random() < 0.5);
        replay((n) => n + 1);
      },
      60000 + Math.random() * 30000,
    );
    const swap = setInterval(() => visit((n) => (n + 1) % 3), 15000);
    return () => {
      clearTimeout(next);
      clearInterval(swap);
    };
  }, [flight, off, paused, reduced]);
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
  const visitor = ["roo", "koala", "bird"][guest];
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
                  surprise("hat", "Blimey, it’s hot in Adelaide!");
                }}
              />,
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
                  {Array.from({ length: 32 }, (_, i) => (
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
              {season.truck && (
                <button
                  key={"truck" + flight}
                  className="x-truck"
                  aria-label="Meet Santa in the HF truck"
                  onClick={() =>
                    surprise(
                      "truck",
                      "Santa’s sleigh is full. We brought a truck!",
                    )
                  }
                />
              )}
              {season.animals && (
                <button
                  key={flight}
                  className={"x-guest x-" + visitor}
                  aria-label={
                    [
                      "Meet the kangaroo and joey",
                      "Wake the koala",
                      "Meet the cockatoo",
                    ][guest]
                  }
                  onClick={() => {
                    surprise(
                      visitor,
                      [
                        "The joey’s packed and ready!",
                        "Five more minutes…",
                        "Who took my ribbon?",
                      ][guest],
                    );
                    visit((n) => (n + 1) % 3);
                  }}
                />
              )}
              {season.flight && (
                <div
                  key={flight}
                  className={"x-flight " + (reverse ? "x-reverse" : "")}
                >
                  <div className="x-team">
                    <span className="x-trail" aria-hidden="true" />
                    <button
                      className="x-santa"
                      aria-label="Wave to Santa"
                      onClick={() => surprise("Santa", "Ho ho hold that box!")}
                    />
                    <button
                      className="x-box"
                      aria-label="Catch the HF box"
                      onClick={() => surprise("box", "Phew! Nice catch.")}
                    />
                    {[0, 1, 2, 3].map((n) => (
                      <button
                        className="x-deer"
                        key={n}
                        aria-label={"Greet reindeer " + (n + 1)}
                        style={{ animationDelay: -n * 0.22 + "s" }}
                        onClick={() => surprise("deer", "Next stop, Adelaide!")}
                      />
                    ))}
                  </div>
                </div>
              )}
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
            <div className="x-present" />
            <h2>Merry Christmas, Adelaide!</h2>
            <p>
              May your new home be filled with laughter, good company and a few
              boxes that unpack themselves.
            </p>
            <p>With love from the HF Removals Adelaide crew</p>
            <a href="#quote" onClick={() => modal.current?.close()}>
              Get my free moving quote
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
                disabled={system}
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
                  visit(0);
                  turn(false);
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
          {gift ? "Continue exploring" : "Done"}
        </button>
      </dialog>
    </section>
  );
}
