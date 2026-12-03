import React from 'react';
import { formatBdtCompact } from '../utils/formatters';

export const WashTradeGraph = ({ graph }) => {
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const hasCycle = graph.edges.some((e) => e.isWashCycle);

  return (
    <div className="rounded-lg border border-[#DDE2DD] bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#121A17]">
            Counterparty transaction network
          </h4>
          <p className="mt-0.5 text-xs text-[#5A6661]">
            Dispersion entropy: {graph.counterpartyEntropy}
          </p>
        </div>
        <span
          className={`font-mono tabular-nums rounded-sm border px-2 py-0.5 text-xs font-semibold ${
            hasCycle
              ? 'border-[#F3C2C2] bg-[#FDF0F0] text-[#B91C1C]'
              : 'border-[#B7D6CB] bg-[#EAF3F0] text-[#0E5A47]'
          }`}
        >
          Authenticity {graph.authenticityScore}/100
        </span>
      </div>

      <div className="overflow-hidden rounded-md border border-[#DDE2DD] bg-[#F6F7F4]">
        <svg viewBox="0 0 380 240" className="h-52 w-full">
          <defs>
            <marker
              id="arrow-normal"
              markerWidth="8"
              markerHeight="8"
              refX="18"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" fill="#8D9993" />
            </marker>
            <marker
              id="arrow-wash"
              markerWidth="8"
              markerHeight="8"
              refX="18"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" fill="#B91C1C" />
            </marker>
          </defs>

          {graph.edges.map((edge, idx) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const midX = (fromNode.x + toNode.x) / 2;
            const midY = (fromNode.y + toNode.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={edge.isWashCycle ? '#B91C1C' : '#CBD3CE'}
                  strokeWidth={edge.isWashCycle ? 2.25 : 1.5}
                  strokeDasharray={edge.isWashCycle ? '5 3' : undefined}
                  markerEnd={
                    edge.isWashCycle ? 'url(#arrow-wash)' : 'url(#arrow-normal)'
                  }
                />
                <rect
                  x={midX - 30}
                  y={midY - 9}
                  width={60}
                  height={16}
                  rx={3}
                  fill={edge.isWashCycle ? '#FDF0F0' : '#FFFFFF'}
                  stroke={edge.isWashCycle ? '#F3C2C2' : '#DDE2DD'}
                />
                <text
                  x={midX}
                  y={midY + 2}
                  textAnchor="middle"
                  className="font-mono tabular-nums text-[9px] font-semibold"
                  fill={edge.isWashCycle ? '#B91C1C' : '#121A17'}
                >
                  {formatBdtCompact(edge.amountBdt)}
                  {edge.timingLabel ? ` (${edge.timingLabel})` : ''}
                </text>
              </g>
            );
          })}

          {graph.nodes.map((node) => {
            const fill =
              node.role === 'applicant'
                ? '#0B3B32'
                : node.role === 'accomplice'
                ? '#B91C1C'
                : node.role === 'supplier'
                ? '#0E5A47'
                : '#4A5D56';
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={17}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
                <text
                  x={node.x}
                  y={node.y + 3}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  className="text-[8.5px] font-semibold"
                >
                  {node.role === 'applicant'
                    ? 'Shop'
                    : node.role === 'accomplice'
                    ? 'Loop'
                    : node.role === 'supplier'
                    ? 'Sup'
                    : 'In'}
                </text>
                <text
                  x={node.x}
                  y={node.y + 30}
                  textAnchor="middle"
                  fill="#121A17"
                  className="text-[10px] font-medium"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
