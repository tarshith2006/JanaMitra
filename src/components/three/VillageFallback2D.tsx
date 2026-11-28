import React from 'react';

interface VillageFallback2DProps {
  nightProgress: number; // 0 = day, 1 = night
}

export const VillageFallback2D: React.FC<VillageFallback2DProps> = ({ nightProgress }) => {
  const clamped = Math.max(0, Math.min(1, nightProgress));
  const glowOpacity = 0.25 + clamped * 0.75;

  return (
    <div
      className="relative h-full w-full overflow-hidden transition-colors duration-500"
      style={{
        background:
          clamped > 0.45
            ? 'linear-gradient(180deg, #071226 0%, #0F2544 55%, #163A59 100%)'
            : 'linear-gradient(180deg, #EBF4FA 0%, #FDE9D2 58%, #E6F4EC 100%)',
      }}
      aria-label="Stylised illustration of an Indian village connected to digital governance services"
    >
      <svg
        viewBox="0 0 1200 700"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        role="img"
      >
        <defs>
          <radialGradient id="sunMoon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={clamped > 0.45 ? '#FDE68A' : '#FB923C'} stopOpacity="0.95" />
            <stop offset="100%" stopColor={clamped > 0.45 ? '#38BDF8' : '#FDE68A'} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="islandTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={clamped > 0.45 ? '#14532D' : '#228B4E'} />
            <stop offset="100%" stopColor={clamped > 0.45 ? '#0F3D3E' : '#15803D'} />
          </linearGradient>
        </defs>

        {/* Sun / Moon orb */}
        <circle
          cx={clamped > 0.45 ? 920 : 880}
          cy={140 + clamped * 20}
          r={clamped > 0.45 ? 78 : 110}
          fill="url(#sunMoon)"
        />

        {/* Digital network arcs */}
        <g stroke={clamped > 0.45 ? '#38BDF8' : '#0F766E'} strokeWidth="2.5" fill="none" opacity={glowOpacity}>
          <path d="M290 420 Q 480 210 610 370" strokeDasharray="8 6" />
          <path d="M610 370 Q 760 190 910 410" strokeDasharray="8 6" />
          <path d="M430 430 Q 610 250 790 420" strokeDasharray="6 6" />
        </g>

        {/* Floating island rock base */}
        <polygon points="210,480 990,480 860,615 585,660 330,605" fill={clamped > 0.45 ? '#1E293B' : '#785A46'} />
        <ellipse cx="600" cy="480" rx="395" ry="72" fill="url(#islandTop)" />

        {/* Winding road */}
        <path
          d="M350 515 Q 500 475 600 492 T 860 475"
          stroke={clamped > 0.45 ? '#475569' : '#D6B892'}
          strokeWidth="22"
          strokeLinecap="round"
          fill="none"
        />

        {/* Panchayat Bhavan */}
        <g transform="translate(530, 355)">
          <rect x="0" y="34" width="140" height="72" rx="6" fill={clamped > 0.45 ? '#CBD5E1' : '#FFFFFF'} />
          <polygon points="-14,38 70,-12 154,38" fill="#D95B07" />
          <rect x="52" y="64" width="36" height="42" rx="4" fill="#0F766E" />
          <rect x="16" y="54" width="22" height="22" rx="3" fill={clamped > 0.45 ? '#FACC15' : '#38BDF8'} />
          <rect x="102" y="54" width="22" height="22" rx="3" fill={clamped > 0.45 ? '#FACC15' : '#38BDF8'} />
        </g>

        {/* Left village hut */}
        <g transform="translate(320, 395)">
          <rect x="0" y="28" width="84" height="52" rx="4" fill={clamped > 0.45 ? '#94A3B8' : '#F3E8D8'} />
          <polygon points="-12,32 42,-8 96,32" fill="#B45309" />
          <rect x="30" y="48" width="24" height="32" rx="3" fill="#7C2D12" />
          <rect x="10" y="44" width="14" height="14" rx="2" fill={clamped > 0.45 ? '#FDE047' : '#93C5FD'} />
        </g>

        {/* Right solar panel & wind turbine */}
        <g transform="translate(805, 320)">
          <line x1="65" y1="145" x2="65" y2="25" stroke="#E2E8F0" strokeWidth="7" strokeLinecap="round" />
          <circle cx="65" cy="25" r="7" fill="#F97316" />
          <line x1="65" y1="25" x2="112" y2="8" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" />
          <line x1="65" y1="25" x2="35" y2="-16" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" />
          <line x1="65" y1="25" x2="46" y2="72" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" />
          <polygon points="-18,145 34,126 52,148 0,165" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2" />
        </g>

        {/* Floating digital service nodes */}
        {[
          { x: 290, y: 270, label: 'UPI' },
          { x: 455, y: 205, label: 'Aadhaar' },
          { x: 610, y: 185, label: 'DigiLocker' },
          { x: 765, y: 210, label: 'PM-KISAN' },
          { x: 910, y: 275, label: 'e-Seva' },
        ].map((node) => (
          <g key={node.label} transform={`translate(${node.x}, ${node.y})`}>
            <rect
              x="-44"
              y="-18"
              width="88"
              height="36"
              rx="10"
              fill={clamped > 0.45 ? '#0F1A2E' : '#FFFFFF'}
              stroke={clamped > 0.45 ? '#38BDF8' : '#0F766E'}
              strokeWidth="2"
            />
            <text
              x="0"
              y="5"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={clamped > 0.45 ? '#F8FAFC' : '#0C1B33'}
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
