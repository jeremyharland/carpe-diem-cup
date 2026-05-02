type Props = { size?: number; className?: string };

// Carpe Diem Cup logo: yellow shield, Australia silhouette, golf flag.
export function Logo({ size = 96, className = "" }: Props) {
  return (
    <svg
      viewBox="0 0 200 240"
      width={size}
      height={size * 1.2}
      className={className}
      aria-label="Carpe Diem Cup"
    >
      <defs>
        <linearGradient id="goldFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f8df68" />
          <stop offset="1" stopColor="#e8b836" />
        </linearGradient>
      </defs>
      {/* shield */}
      <path
        d="M100 8 L188 32 L188 130 C188 180 150 220 100 232 C50 220 12 180 12 130 L12 32 Z"
        fill="url(#goldFill)"
        stroke="#11321b"
        strokeWidth="3"
      />
      {/* inner ring */}
      <path
        d="M100 22 L176 42 L176 128 C176 172 144 206 100 218 C56 206 24 172 24 128 L24 42 Z"
        fill="none"
        stroke="#11321b"
        strokeWidth="1.5"
      />
      {/* Australia silhouette (simplified) */}
      <g transform="translate(45,72) scale(0.55)" fill="#11321b">
        <path d="M30 40
                 C 25 30, 35 20, 50 22
                 C 65 12, 90 14, 110 22
                 C 130 18, 155 22, 168 35
                 C 185 40, 195 55, 188 72
                 C 195 85, 188 100, 175 105
                 C 170 120, 150 130, 130 128
                 C 120 138, 105 142, 90 138
                 L 80 150 L 75 142
                 C 60 145, 45 140, 35 130
                 C 20 125, 12 110, 18 95
                 C 8 85, 10 65, 25 55
                 Z" />
        {/* Tasmania */}
        <ellipse cx="120" cy="155" rx="11" ry="7" />
      </g>
      {/* golf flag */}
      <g transform="translate(118,118)">
        <line x1="0" y1="0" x2="0" y2="-58" stroke="#11321b" strokeWidth="2.5" />
        <path d="M0 -58 L26 -52 L0 -46 Z" fill="#b03030" stroke="#11321b" strokeWidth="1" />
        <circle cx="0" cy="2" r="3" fill="#11321b" />
      </g>
      {/* banner text */}
      <text
        x="100"
        y="200"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="14"
        fontWeight="bold"
        fill="#11321b"
        letterSpacing="2"
      >
        CARPE DIEM
      </text>
    </svg>
  );
}
