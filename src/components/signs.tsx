import type { Sign } from "@/data/variants";

/** Знаки к заданию 6. Рисунок в поле 120 × 120, рамка зависит от вида знака. */

const black = "#16181f";
const red = "#c8202c";
const blue = "#1f5fae";

type Frame = "prohibit" | "warning" | "square" | "circle" | "service" | "label" | "own";

/** Идущий человечек: из него собраны пешеходные знаки. */
function Walker({ color = black, x = 0, y = 0, size = 1 }: { color?: string; x?: number; y?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx="62" cy="26" r="8" fill={color} stroke="none" />
      <path d="M60 40 54 68M54 68 44 92M54 68 66 90M58 46 46 60M58 46 72 58" />
    </g>
  );
}

const drawings: Record<Sign, { frame: Frame; draw: React.ReactNode }> = {
  noPhone: {
    frame: "prohibit",
    draw: (
      <>
        <rect x="39" y="27" width="42" height="66" rx="6" fill={black} />
        <path d="M45 38h30v36H45z" fill="#fff" />
        <path d="M55 32.5h10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="83" r="4" fill="#fff" />
      </>
    ),
  },
  noSwimming: {
    frame: "prohibit",
    draw: (
      <>
        <circle cx="84" cy="46" r="8.5" fill={black} />
        <path d="M28 64 50 47l-9-9-14 2M48 48l22 15" fill="none" stroke={black} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M22 76q8-7 15.5 0t15.5 0 15.5 0 15.5 0 14 0M30 90q7.5-7 15 0t15 0 15 0 14 0" fill="none" stroke={black} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  voltage: {
    frame: "own",
    draw: (
      <>
        <path d="M60 12 112 102H8z" fill="#f6c21c" stroke={black} strokeWidth="7" strokeLinejoin="round" />
        <path d="M66 34 46 68h13l-7 26 23-36H61z" fill={black} />
      </>
    ),
  },
  noFire: {
    frame: "prohibit",
    draw: (
      <>
        <path d="M34 90 86 74M34 74 86 90" stroke={black} strokeWidth="8" strokeLinecap="round" />
        <path d="M60 26c14 14 18 26 12 38-4 7-20 8-25 0-7-11 0-21 7-29 0 9 5 13 8 9 3-5 0-12-2-18z" fill={black} />
      </>
    ),
  },
  noFlowers: {
    frame: "prohibit",
    draw: (
      <>
        <path d="M60 96V58" stroke={black} strokeWidth="5" strokeLinecap="round" />
        <path d="M60 82c-6-10-16-12-22-8 6 8 14 10 22 8z" fill={black} />
        {[0, 72, 144, 216, 288].map((angle) => (
          <circle key={angle} cx={60 + 11 * Math.sin((angle * Math.PI) / 180)} cy={44 - 11 * Math.cos((angle * Math.PI) / 180)} r="8.5" fill={black} />
        ))}
        <circle cx="60" cy="44" r="5" fill="#fff" />
      </>
    ),
  },
  noIceCream: {
    frame: "prohibit",
    draw: (
      <>
        <path d="M45 58h30L60 98z" fill={black} />
        <circle cx="51" cy="50" r="10" fill={black} />
        <circle cx="69" cy="50" r="10" fill={black} />
        <circle cx="60" cy="36" r="10" fill={black} />
      </>
    ),
  },
  noPhoto: {
    frame: "prohibit",
    draw: (
      <>
        <rect x="47" y="35" width="22" height="10" rx="3" fill={black} />
        <rect x="28" y="42" width="64" height="42" rx="7" fill={black} />
        <circle cx="60" cy="63" r="13" fill="#fff" />
        <circle cx="60" cy="63" r="7" fill={black} />
      </>
    ),
  },
  noFishing: {
    frame: "prohibit",
    draw: (
      <>
        <path d="M80 18v34a9 9 0 0 1-18 0v-4" fill="none" stroke={black} strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="60" cy="80" rx="21" ry="11" fill={black} />
        <path d="M40 80 26 69v22z" fill={black} />
        <circle cx="72" cy="77" r="2.5" fill="#fff" />
      </>
    ),
  },
  noTracks: {
    frame: "prohibit",
    draw: (
      <>
        <Walker x={4} y={-6} size={0.85} />
        <path d="M18 88h84M18 100h84" stroke={black} strokeWidth="4" />
        <path d="M30 84v20M46 84v20M62 84v20M78 84v20M94 84v20" stroke={black} strokeWidth="3" />
      </>
    ),
  },
  children: {
    frame: "warning",
    draw: (
      <>
        <Walker x={12} y={34} size={0.62} />
        <Walker x={38} y={44} size={0.52} />
      </>
    ),
  },
  crossing: {
    frame: "square",
    draw: (
      <>
        <path d="M60 20 104 98H16z" fill="#fff" />
        <path d="M30 92h12M50 92h12M70 92h12" stroke={black} strokeWidth="5" />
        <Walker x={20} y={36} size={0.62} />
      </>
    ),
  },
  bicycle: {
    frame: "circle",
    draw: (
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="37" cy="72" r="15" />
        <circle cx="83" cy="72" r="15" />
        <path d="M37 72 52 48h26L83 72M52 48l12 24 14-24M46 44h12M78 48l-3-10h8" />
      </g>
    ),
  },
  footpath: {
    frame: "circle",
    draw: <Walker color="#fff" x={-2} y={2} size={1} />,
  },
  firstAid: {
    frame: "service",
    draw: <path d="M52 25h16v15h15v16H68v15H52V56H37V40h15z" fill={red} />,
  },
  phone: {
    frame: "service",
    draw: <path transform="translate(9 2) scale(0.78)" d="M42 36c3-4 9-4 11 0l5 9c2 3 0 6-3 8 2 7 7 12 14 15 2-3 5-5 8-3l8 5c4 2 4 8 0 11-6 6-14 6-22 1-11-7-19-17-24-29-2-6-2-12 3-17z" fill={black} />,
  },
  swimming: {
    frame: "square",
    draw: (
      <>
        <circle cx="84" cy="46" r="8.5" fill="#fff" />
        <path d="M28 64 50 47l-9-9-14 2M48 48l22 15" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M22 78q8-7 15.5 0t15.5 0 15.5 0 15.5 0 14 0M28 92q7.5-7 15 0t15 0 15 0 15 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  parking: {
    frame: "square",
    draw: (
      <text x="60" y="64" fill="#fff" fontSize="84" fontWeight="700" textAnchor="middle" dominantBaseline="central" fontFamily="Arial, sans-serif">
        P
      </text>
    ),
  },
  underpass: {
    frame: "square",
    draw: (
      <>
        <path d="M18 102V90h18V78h18V66h18V54h30" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
        <Walker color="#fff" x={22} y={-2} size={0.62} />
      </>
    ),
  },
  handWash: {
    frame: "label",
    draw: (
      <>
        <path d="M14 52h92L94 100H26z" fill="none" stroke={black} strokeWidth="6" strokeLinejoin="round" />
        <path d="M16 64q11-7 22 0t22 0 22 0 22 0" fill="none" stroke={black} strokeWidth="5" />
        <path d="M66 14c8 0 12 6 10 14l-6 22c-2 6-10 8-15 4l-14-12c-4-4-2-9 3-8l8 3-4-22c-1-4 6-5 7-1z" fill={black} />
      </>
    ),
  },
};

export function SignDrawing({ sign }: { sign: Sign }) {
  const { frame, draw } = drawings[sign];
  return (
    <>
      {frame === "prohibit" && <circle cx="60" cy="60" r="50" fill="#fff" />}
      {frame === "warning" && <path d="M60 12 112 102H8z" fill="#fff" stroke={red} strokeWidth="9" strokeLinejoin="round" />}
      {frame === "square" && <rect x="8" y="8" width="104" height="104" rx="8" fill={blue} />}
      {frame === "circle" && <circle cx="60" cy="60" r="52" fill={blue} />}
      {frame === "service" && (
        <>
          <rect x="16" y="4" width="88" height="112" rx="8" fill={blue} />
          <rect x="26" y="18" width="68" height="62" fill="#fff" />
        </>
      )}
      {draw}
      {frame === "prohibit" && <path d="M25 25 95 95M110 60a50 50 0 1 1-100 0 50 50 0 0 1 100 0z" fill="none" stroke={red} strokeWidth="9" />}
    </>
  );
}
