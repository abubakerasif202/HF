import type { CSSProperties } from "react";
import "./flight.css";

// Masks and pivots are in the native coordinates of the two wool illustrations.
function Piece({ deer, mask }: { deer?: boolean; mask: string }) {
  const size = deer ? 156 : 210;
  return (
    <image
      href={deer ? "/christmas/deer.webp" : "/christmas/santa.webp"}
      width={size}
      height={deer ? size : 201}
      style={{ clipPath: `path("${mask}")` }}
    />
  );
}

function Sleigh() {
  return (
    <svg viewBox="0 0 210 201" aria-hidden="true">
      <g className="hf-wave">
        <Piece mask="M137 49 L147 0 H210 V80 L179 74 L151 96 L131 80Z" />
        <path className="hf-thumb" fill="#b31028" stroke="#78061a" strokeWidth="2" d="M155 45 Q145 23 151 21 Q155 20 161 31 L175 27 Q185 29 179 39 L172 49Z" />
      </g>
      <g className="hf-seat">
        <ellipse cx="109" cy="97" rx="38" ry="30" fill="#870720" />
        <g className="hf-look">
          <Piece mask="M59 60 L64 29 L100 7 L132 16 L146 65 L141 88 L82 91 L70 81Z" />
          <g className="hf-cap">
            <Piece mask="M44 28 L52 0 H141 L134 24 Q100 16 64 65 L55 44Z" />
            <g className="hf-pom">
              <Piece mask="M16 0 H50 L52 28 L33 35 L16 31Z" />
            </g>
          </g>
          <path className="hf-blink" stroke="#efb888" strokeLinecap="round" strokeWidth="9" d="M100 45h6 M119 41h5" />
          <g className="hf-beard">
            <Piece mask="M66 67 L84 56 L105 54 L127 49 L143 55 L145 78 L105 85 L80 89Z" />
            <ellipse className="hf-gasp" cx="116" cy="62" rx="6" ry="8" fill="#4a1220" />
          </g>
        </g>
        <Piece mask="M75 85 L110 81 L143 87 L162 95 L160 117 H102Z" />
      </g>
      <Piece mask="M0 39 L23 36 L59 23 L67 57 L76 85 L117 115 L141 109 L163 108 L159 88 L210 96 V201 H0Z" />
    </svg>
  );
}

function Deer({ lead }: { lead: boolean }) {
  return (
    <svg viewBox="0 0 156 156" aria-hidden="true">
      <g className="hf-hind">
        <Piece deer mask="M0 99 L49 89 L70 118 L48 156 H0Z" />
      </g>
      <g className="hf-fore">
        <Piece deer mask="M99 106 L131 85 L156 90 V156 H99Z" />
      </g>
      <Piece deer mask="M33 55 L81 70 L104 49 L130 66 L133 92 L113 114 L69 120 L45 126 L28 116Z" />
      <g className="hf-turn">
        <g className="hf-trot">
          <Piece deer mask="M51 0 H156 V80 L135 85 L97 72 L92 55 L59 32Z" />
          <g className="hf-ear">
            <Piece deer mask="M74 35 Q93 26 110 48 L101 56 Q82 57 74 35" />
          </g>
          {lead && <circle cx="146" cy="49" r="6" fill="#ff2445" className="hf-ruby" />}
        </g>
      </g>
    </svg>
  );
}

export default function Flight({ surprise }: { surprise: (name: string, line: string) => void }) {
  return (
    <div className="hf-flight">
      <button type="button" aria-label="Wave to Santa" onClick={() => surprise("Santa", "Moving ho-ho-home?")}>
        <Sleigh />
      </button>
      {[0, 1, 2, 3].map((n) => (
        <button
          type="button"
          key={n}
          style={{ "--lag": `-${n * 137}ms` } as CSSProperties}
          aria-label={`Greet reindeer ${n + 1}`}
          onClick={() => surprise("deer", "From the North Pole to Adelaide!")}
        >
          <svg className="hf-rein" viewBox="0 0 100 32" aria-hidden="true">
            <path d="M0 4 Q42 34 100 4" fill="none" stroke="#e6c462" strokeWidth="2.4" />
          </svg>
          <Deer lead={n === 3} />
        </button>
      ))}
    </div>
  );
}
