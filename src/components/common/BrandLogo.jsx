export default function BrandLogo({ size = 34, showWordmark = true }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: 'drop-shadow(0 0 10px rgba(0, 255, 163, 0.35))' }}
      >
        <path
          d="M24 3L42 13.5V34.5L24 45L6 34.5V13.5L24 3Z"
          fill="rgba(0, 255, 163, 0.08)"
          stroke="url(#tc_grad)"
          strokeWidth="2.4"
        />
        <path
          d="M24 12L34.5 18V30L24 36L13.5 30V18L24 12Z"
          stroke="#00D1FF"
          strokeWidth="1.6"
          strokeOpacity="0.85"
        />
        <circle cx="24" cy="24" r="4.5" fill="#00FFA3" />
        <circle cx="24" cy="12" r="2.3" fill="#00D1FF" />
        <circle cx="34.5" cy="30" r="2.3" fill="#00FFA3" />
        <circle cx="13.5" cy="30" r="2.3" fill="#00FFA3" />
        <defs>
          <linearGradient id="tc_grad" x1="6" y1="3" x2="42" y2="45" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00FFA3" />
            <stop offset="1" stopColor="#00D1FF" />
          </linearGradient>
        </defs>
      </svg>
      {showWordmark && (
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.18rem',
            letterSpacing: '0.09em',
            color: '#F8FAFC',
          }}
        >
          TRACE<span style={{ color: '#00FFA3' }}>CHAIN</span>
        </span>
      )}
    </div>
  );
}
