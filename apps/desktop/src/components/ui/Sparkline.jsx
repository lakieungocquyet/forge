import { useId } from "react";

export function Sparkline({
    data,
    width = 200,
    height = 100,
    color = "#ff6b35",
    max = 100,
    style
}) {
    const id = useId();
    const pad = 3;
    const step = width / (data.length - 1);

    const points = data.map((v, i) => {
        const clamped = Math.min(Math.max(v, 0), max);
        const y = pad + (height - pad * 2) * (1 - clamped / max);
        return [i * step, y];
    });

    const line = points
        .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
        .join(" ");
    const area = `${line} L${width},${height} L0,${height} Z`;
    const [lastX, lastY] = points[points.length - 1];

    return (
        <svg style={{...style}} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.25" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={area} fill={`url(#${id})`} />
            <path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
            />
            <circle cx={lastX} cy={lastY} r="2.5" fill={color} />
        </svg>
    );
}