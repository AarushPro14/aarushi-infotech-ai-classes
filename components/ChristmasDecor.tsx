import type { CSSProperties } from "react";

// Fixed values keep the decoration identical across server and client renders.
const flakes = Array.from({ length: 48 }, (_, index) => {
  const size = 3 + ((index * 7) % 8);
  const duration = 9 + ((index * 13) % 15);
  return {
    left: `${(index * 37 + 11) % 100}%`,
    "--snow-size": `${size}px`,
    "--snow-duration": `${duration}s`,
    "--snow-delay": `${-((index * 17) % duration)}s`,
    "--snow-drift": `${((index * 29) % 101) - 50}px`,
    "--snow-opacity": 0.35 + ((index * 3) % 5) * 0.12,
  } as CSSProperties;
});

export default function ChristmasDecor() {
  return (
    <div className="christmas-decor" aria-hidden="true">
      {flakes.map((style, index) => (
        <span key={index} className="christmas-snow" style={style}>
          {index % 6 === 0 ? "❄" : null}
        </span>
      ))}
      <div className="christmas-lights">
        {Array.from({ length: 32 }, (_, index) => (
          <span key={index} style={{ "--light-index": index % 4 } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
