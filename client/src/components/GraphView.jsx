// Interactive graph of notes and links, styled after Obsidian's graph view.
// react-force-graph-2d draws on a canvas with live physics: drag nodes,
// scroll to zoom, drag the background to pan, hover to highlight neighbours.
//
// A canvas has no per-node DOM elements, so a visually hidden list below it
// mirrors every node and link. Screen readers and the QA tests use that list
// (data-testid="graph-node" / "graph-link"), exactly as with the old SVG.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { forceCollide } from 'd3-force';
import { useTheme } from '../theme.js';

const PALETTES = {
  dark: {
    background: '#1e1e1e',
    node: '#9a9a9a',
    nodeActive: '#a88bfa',
    link: 'rgba(160, 160, 170, 0.35)',
    linkDim: 'rgba(160, 160, 170, 0.06)',
    linkActive: '#a88bfa',
    label: '#dcddde',
    faded: 0.15,
  },
  light: {
    background: '#ffffff',
    node: '#8b8b93',
    nodeActive: '#6d5bd0',
    link: 'rgba(90, 90, 100, 0.3)',
    linkDim: 'rgba(90, 90, 100, 0.06)',
    linkActive: '#6d5bd0',
    label: '#2a2a2e',
    faded: 0.2,
  },
};

// More links, bigger node (gently, so hubs don't swamp the view).
const radius = (linkCount) => 4 + Math.sqrt(linkCount) * 2.6;
const shorten = (text) => (text.length > 28 ? text.slice(0, 27) + '…' : text);

export default function GraphView({ nodes, links, onNodeClick }) {
  const wrapperRef = useRef(null);
  const graphRef = useRef(null);
  const fittedRef = useRef(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hoverId, setHoverId] = useState(null);
  const [theme] = useTheme();
  const COLORS = PALETTES[theme];

  // The library mutates the objects it is given, so hand it copies.
  const graphData = useMemo(
    () => ({ nodes: nodes.map((n) => ({ ...n })), links: links.map((l) => ({ ...l })) }),
    [nodes, links]
  );

  // Which notes are directly connected to each note (for hover highlighting).
  const neighbours = useMemo(() => {
    const map = new Map(nodes.map((n) => [n.id, new Set()]));
    links.forEach((l) => {
      map.get(l.source)?.add(l.target);
      map.get(l.target)?.add(l.source);
    });
    return map;
  }, [nodes, links]);

  const titles = useMemo(() => new Map(nodes.map((n) => [n.id, n.title])), [nodes]);

  const isActive = useCallback(
    (id) => !hoverId || id === hoverId || neighbours.get(hoverId)?.has(id),
    [hoverId, neighbours]
  );

  // Keep the canvas the same size as its container.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.floor(width), height: Math.floor(height) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Spread nodes out more than the library default.
  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;
    graph.d3Force('charge')?.strength(-300);
    graph.d3Force('link')?.distance(80);
    // Keep circles (and their labels) from sitting on top of each other.
    graph.d3Force('collide', forceCollide((n) => radius(n.link_count) + 26));
    graph.d3ReheatSimulation();
  }, [graphData, size.width]);

  const drawNode = useCallback(
    (node, ctx, scale) => {
      const active = isActive(node.id);
      const hovered = node.id === hoverId;
      const r = radius(node.link_count);

      ctx.globalAlpha = active ? 1 : COLORS.faded;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
      ctx.fillStyle = hovered || (hoverId && active) ? COLORS.nodeActive : COLORS.node;
      ctx.fill();

      // Labels fade in as you zoom; always shown for the hovered group.
      const labelAlpha = hoverId ? (active ? 1 : 0) : Math.min(1, Math.max(0, (scale - 0.4) * 2));
      if (labelAlpha > 0) {
        const fontSize = 12 / scale;
        ctx.globalAlpha = labelAlpha * (active ? 1 : COLORS.faded);
        ctx.font = `${hovered ? 600 : 400} ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = COLORS.label;
        ctx.fillText(shorten(node.title), node.x, node.y + r + 3 / scale);
      }
      ctx.globalAlpha = 1;
    },
    [hoverId, isActive, COLORS]
  );

  // Make the clickable area match the drawn circle (plus a little slack).
  const paintHitArea = useCallback((node, color, ctx) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius(node.link_count) + 2, 0, 2 * Math.PI);
    ctx.fill();
  }, []);

  const linkTouchesHover = (link) =>
    hoverId && (link.source.id === hoverId || link.target.id === hoverId);

  return (
    <div className="graph-wrapper" ref={wrapperRef}>
      {size.width > 0 && (
        <ForceGraph2D
          ref={graphRef}
          width={size.width}
          height={size.height}
          graphData={graphData}
          backgroundColor={COLORS.background}
          nodeId="id"
          nodeCanvasObject={drawNode}
          nodePointerAreaPaint={paintHitArea}
          linkColor={(l) =>
            linkTouchesHover(l) ? COLORS.linkActive : hoverId ? COLORS.linkDim : COLORS.link
          }
          linkWidth={(l) => (linkTouchesHover(l) ? 1.6 : 0.8)}
          onNodeHover={(node) => {
            setHoverId(node ? node.id : null);
            if (wrapperRef.current) wrapperRef.current.style.cursor = node ? 'pointer' : 'grab';
          }}
          onNodeClick={(node) => onNodeClick(node.id)}
          onNodeDragEnd={(node) => {
            // Pin a dragged node where it was dropped, as Obsidian does.
            node.fx = node.x;
            node.fy = node.y;
          }}
          cooldownTicks={200}
          onEngineStop={() => {
            if (!fittedRef.current) {
              fittedRef.current = true;
              graphRef.current?.zoomToFit(400, 60);
            }
          }}
        />
      )}

      {/* Hidden mirror of the graph for screen readers and tests. */}
      <div className="visually-hidden" data-testid="graph-index">
        <ul aria-label="Notes in graph">
          {nodes.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                data-testid="graph-node"
                data-note-id={n.id}
                data-link-count={n.link_count}
                onClick={() => onNodeClick(n.id)}
              >
                {n.title}
              </button>
            </li>
          ))}
        </ul>
        <ul aria-label="Links in graph">
          {links.map((l) => (
            <li key={l.id} data-testid="graph-link" data-link-id={l.id} data-source={l.source} data-target={l.target}>
              {titles.get(l.source)} – {titles.get(l.target)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
