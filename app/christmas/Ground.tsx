import { season } from "./config";
import "./ground.css";

function Wheel({ x, y, width, radius }: { x: number; y: number; width: number; radius: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${width / radius} 1)`}>
      <g className={radius === 30 ? "xg-front" : "xg-rear"}>
        <circle r={radius} fill="#211e1c" stroke="#403832" strokeWidth="2" />
        <circle r={radius * .68} fill="url(#xg-rim)" stroke="#928a76" strokeWidth="2" />
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} transform={`rotate(${i * 360 / 7})`} cy={radius * .48} r="3.3" fill="#27231f" />
        ))}
        <circle r="7" fill="#88786a" stroke="#fff3cf" strokeWidth="2" />
      </g>
    </g>
  );
}

function Lorry() {
  return (
    <svg aria-hidden="true" viewBox="0 0 314 262">
      <defs>
        <linearGradient id="xg-rim" x2=".3" y2="1">
          <stop stopColor="#fffaf2" />
          <stop offset=".5" stopColor="#796959" />
          <stop offset="1" stopColor="#eee0c8" />
        </linearGradient>
      </defs>
      <g className="xg-suspension">
        <image href="/christmas/truck.webp" width="314" height="262" />
        <path fill="#c8102e" d="M13 71l10-3v116H13z" />
        <g className="xg-load">
          <rect x="-19" y="98" width="50" height="88" rx="3" fill="#392523" stroke="#d4af37" strokeWidth="4" />
          <image href="/christmas/gift.webp" x="-15" y="139" width="43" height="45" />
          <path fill="#123d2b" stroke="#d4af37" strokeWidth="3" d="M-19 98l-22-18v89l22 17z" />
        </g>
        {season.animals && <image href="/christmas/koala.webp" x="254" y="92" width="39" height="43" />}
        <path className="xg-window" fill="#fffaf2" opacity=".26" d="M208 87l18-2 45 45-26 2z" />
        <path className="xg-driver" fill="#fffaf2" stroke="#684232" strokeWidth="2" d="M222 132q-25-17-17-28 5-5 10 5 9-8 5 9l12 9z" />
        {season.lights && <g className="xg-lamps" fill="#ffe7b3">
          {[31, 65, 99, 133].map(x => <circle key={x} cx={x} cy={73 - x * .33} r="5" />)}
          <ellipse cx="224" cy="211" rx="10" ry="6" />
          <ellipse cx="300" cy="208" rx="7" ry="6" />
        </g>}
      </g>
      <Wheel x={54} y={222} width={13} radius={25} />
      <Wheel x={176} y={227} width={17} radius={30} />
    </svg>
  );
}

function Roo() {
  const fur = <image href="/christmas/roo.webp" width="170" height="212" />;
  return (
    <svg aria-hidden="true" viewBox="0 0 170 212">
      <defs>
        <clipPath id="xg-tail"><path d="M0 167l54-4 23 39-77 10z" /></clipPath>
        <clipPath id="xg-body"><path d="M46 169l22-72 63-6 22 77 17 20v24H49z" /></clipPath>
        <clipPath id="xg-head"><path d="M0 0h170v87l-63 20-58-16z" /></clipPath>
        <clipPath id="xg-ear"><path d="M33 4l40 6-6 32-30-8z" /></clipPath>
      </defs>
      <g className="xg-tail" clipPath="url(#xg-tail)">{fur}</g>
      <g clipPath="url(#xg-body)">{fur}</g>
      <path fill="#123d2b" stroke="#d4af37" strokeWidth="3" d="M74 79q34 18 49 3l11 29q-29-11-42 33l-36-16z" />
      <text x="68" y="120" fill="#fffaf2" fontWeight="900" fontSize="21">HF</text>
      <g className="xg-head" clipPath="url(#xg-head)">
        {fur}
        <g className="xg-ear" clipPath="url(#xg-ear)">{fur}</g>
      </g>
      <g className="xg-arm">
        <path fill="#d49b60" stroke="#995428" strokeWidth="3" d="M94 114q-9-20 9-21l34 18q18-10 20 6t-28 10z" />
        <path fill="#123d2b" stroke="#d4af37" strokeWidth="2" d="M93 115q-8-24 13-22l13 7-11 21z" />
      </g>
    </svg>
  );
}

export default function Ground({ surprise }: { surprise: (name: string, line: string) => void }) {
  return (
    <>
      {season.truck && (
        <button type="button" className="xg-truck" aria-label="Meet Santa in the HF truck"
          onClick={() => surprise("truck", "Santa’s sleigh is full. We’ve got trucks!")}>
          <Lorry />
        </button>
      )}
      {season.animals && (
        <button type="button" className="xg-roo" aria-label="Meet the kangaroo and joey"
          onClick={() => surprise("roo", "These boxes aren’t moving themselves!")}>
          <Roo />
        </button>
      )}
      {season.flight && season.animals && season.truck && (
        <button type="button" className="xg-carton" aria-label="Catch the HF box"
          onClick={() => surprise("box", "Phew! Nice catch.")} />
      )}
    </>
  );
}
