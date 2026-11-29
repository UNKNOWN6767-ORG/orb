"use client";
import { useRef, useState } from "react";
import { RotateCcw, Rotate3d, ListTree } from "lucide-react";
import { clusters } from "../lib/data";
export default function Universe() {
  const [cluster, choose] = useState(0),
    [item, inspect] = useState(0),
    [angle, rotate] = useState(0),
    [flat, flatten] = useState(false),
    drag = useRef<number | null>(null);
  const c = clusters[cluster];
  function point(x: number, y: number, z: number) {
    const a = angle * 0.012,
      rx = x * Math.cos(a) + z * Math.sin(a),
      rz = z * Math.cos(a) - x * Math.sin(a),
      p = 620 / (620 - rz);
    return [300 + rx * p, 172 + y * p];
  }
  const hubs = [
    [-112, -48, 30],
    [113, -35, -35],
    [22, 90, 10],
  ];
  function pick(i: number, j = 0) {
    choose(i);
    inspect(j);
  }
  return (
    <div className="universe">
      <div className="maptop">
        <span className="mini">
          <i className="dot" /> ARCHITECTURE SAMPLE
        </span>
        <button onClick={() => flatten(!flat)}>
          {flat ? <Rotate3d size={16} /> : <ListTree size={16} />}{" "}
          {flat ? "Spatial view" : "List view"}
        </button>
      </div>
      {flat ? (
        <div className="map-list">
          {clusters.map((c, i) => (
            <div key={c.name}>
              <strong>{c.name}</strong>
              {c.nodes.map((n, j) => (
                <button key={n} onClick={() => pick(i, j)}>
                  {n}
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <svg
          className="network"
          viewBox="0 0 600 350"
          role="img"
          aria-label="Rotatable sample architecture. Use the category and node buttons below to explore."
          onPointerDown={(e) => {
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current !== null) {
              const delta = e.clientX - drag.current;
              rotate((a) => a + delta);
              drag.current = e.clientX;
            }
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <g stroke="#273753" fill="none">
            {[65, 105, 155, 200].map((r) => (
              <ellipse
                key={r}
                cx="300"
                cy="176"
                rx={r}
                ry={r * 0.48}
                transform="rotate(-14 300 176)"
                strokeDasharray="2 7"
              />
            ))}
          </g>
          {hubs.map((h, i) => {
            const [x, y] = point(h[0], h[1], h[2]),
              col = i === cluster ? "#86b5ff" : "#59708c";
            return (
              <g key={i}>
                <path
                  d={`M300 172 Q${x} 160 ${x} ${y}`}
                  stroke={col}
                  fill="none"
                />
                {clusters[i].nodes.map((n, j) => {
                  const a = j * 1.1 + i + 0.6,
                    [nx, ny] = point(
                      h[0] + Math.cos(a) * 65,
                      h[1] + Math.sin(a) * 42,
                      h[2] + (j - 2) * 21,
                    );
                  return (
                    <g key={n} onClick={() => pick(i, j)}>
                      <title>{n}</title>
                      <path
                        d={`M${x} ${y} Q${nx} ${y} ${nx} ${ny}`}
                        stroke={col}
                        fill="none"
                      />
                      <circle
                        cx={nx}
                        cy={ny}
                        r={i === cluster && j === item ? 6 : 4}
                        fill={col}
                      />
                    </g>
                  );
                })}
                <circle
                  cx={x}
                  cy={y}
                  r="11"
                  fill="#182e53"
                  stroke={col}
                  onClick={() => pick(i)}
                />
                <text x={x} y={y - 18} textAnchor="middle">
                  {clusters[i].name}
                </text>
              </g>
            );
          })}
          <circle cx="300" cy="172" r="21" fill="#182e53" stroke="#9ac5ff" />
          <text x="300" y="177" textAnchor="middle">
            ORB
          </text>
        </svg>
      )}
      <div className="map-controls">
        <label>
          Cluster
          <select
            aria-label="Cluster"
            value={cluster}
            onChange={(e) => pick(+e.target.value)}
          >
            {clusters.map((c, i) => (
              <option value={i} key={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Control
          <select
            aria-label="Control"
            value={item}
            onChange={(e) => inspect(+e.target.value)}
          >
            {c.nodes.map((n, j) => (
              <option key={n} value={j}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <button aria-label="Rotate map" onClick={() => rotate((a) => a + 20)}>
          <Rotate3d size={18} />
        </button>
        <button aria-label="Reset map camera" onClick={() => rotate(0)}>
          <RotateCcw size={16} />
        </button>
      </div>
      <p aria-live="polite">{c.detail[item]}</p>
    </div>
  );
}
