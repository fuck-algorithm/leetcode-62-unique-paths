interface StarIconProps {
  size?: number;
  className?: string;
  pulse?: boolean;
}

export function StarIcon({ size = 36, className = '', pulse = false }: StarIconProps) {
  const points = [];
  const outerRadius = size * 0.45;
  const innerRadius = size * 0.2;
  const cx = size / 2;
  const cy = size / 2;

  for (let i = 0; i < 5; i++) {
    const outerAngle = (i * 72 - 90) * (Math.PI / 180);
    const innerAngle = ((i * 72) + 36 - 90) * (Math.PI / 180);
    
    points.push(`${cx + outerRadius * Math.cos(outerAngle)},${cy + outerRadius * Math.sin(outerAngle)}`);
    points.push(`${cx + innerRadius * Math.cos(innerAngle)},${cy + innerRadius * Math.sin(innerAngle)}`);
  }

  return (
    <g className={`star-icon ${pulse ? 'star-pulse' : ''} ${className}`}>
      {/* Outer glow */}
      <polygon
        points={points.join(' ')}
        fill="#ffd43b"
        stroke="#fab005"
        strokeWidth={2}
        filter="url(#starGlow)"
      />
      {/* Inner highlight */}
      <circle cx={cx} cy={cy} r={size * 0.12} fill="#fff3bf" opacity={0.8} />
    </g>
  );
}
