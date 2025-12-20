interface RobotIconProps {
  size?: number;
  className?: string;
  animate?: boolean;
}

export function RobotIcon({ size = 48, className = '', animate = true }: RobotIconProps) {
  return (
    <g className={`robot-icon ${animate ? 'robot-bounce' : ''} ${className}`}>
      {/* Body */}
      <rect x={size * 0.15} y={size * 0.35} width={size * 0.7} height={size * 0.5} rx={size * 0.08} fill="#ff6b6b" />
      {/* Head */}
      <rect x={size * 0.2} y={size * 0.1} width={size * 0.6} height={size * 0.3} rx={size * 0.06} fill="#ff8787" />
      {/* Antenna */}
      <line x1={size * 0.5} y1={size * 0.1} x2={size * 0.5} y2={size * 0.02} stroke="#ffd43b" strokeWidth={2} />
      <circle cx={size * 0.5} cy={size * 0.02} r={size * 0.04} fill="#ffd43b" />
      {/* Eyes */}
      <circle cx={size * 0.35} cy={size * 0.22} r={size * 0.06} fill="#ffd43b" />
      <circle cx={size * 0.65} cy={size * 0.22} r={size * 0.06} fill="#ffd43b" />
      <circle cx={size * 0.35} cy={size * 0.22} r={size * 0.025} fill="#1a1a2e" />
      <circle cx={size * 0.65} cy={size * 0.22} r={size * 0.025} fill="#1a1a2e" />
      {/* Smile */}
      <path d={`M ${size * 0.35} ${size * 0.32} Q ${size * 0.5} ${size * 0.4} ${size * 0.65} ${size * 0.32}`} stroke="#1a1a2e" strokeWidth={2} fill="none" strokeLinecap="round" />
      {/* Arms */}
      <rect x={size * 0.02} y={size * 0.45} width={size * 0.12} height={size * 0.2} rx={size * 0.04} fill="#ff8787" />
      <rect x={size * 0.86} y={size * 0.45} width={size * 0.12} height={size * 0.2} rx={size * 0.04} fill="#ff8787" />
      {/* Legs */}
      <rect x={size * 0.25} y={size * 0.85} width={size * 0.15} height={size * 0.15} rx={size * 0.03} fill="#ff8787" />
      <rect x={size * 0.6} y={size * 0.85} width={size * 0.15} height={size * 0.15} rx={size * 0.03} fill="#ff8787" />
    </g>
  );
}
