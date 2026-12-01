import { getLocale, t } from "../i18n/index.js";
import { useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Panel,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  PenTool,
  Headphones,
  FlaskConical,
  Wrench,
  ClipboardCheck,
  Printer,
  TestTube,
  Code2,
  Cpu,
  Smartphone,
  Monitor,
  Bug,
  Maximize2,
  Minimize2,
} from "lucide-react";
import "./DesignerNetworkDiagram.css";

const TRUNCATE_AT = 62;

const DESIGNER = { id: "designer", label: "network.Designer", color: "#161718", icon: PenTool };

const DIRECT_TEAMS = [
  { id: "support", label: "network.Support", comment: "network.comment0", color: "#1d4ed8", icon: Headphones },
  { id: "rnd", label: "network.R&D", comment: "network.comment1", color: "#92400e", icon: FlaskConical },
  { id: "chemistry", label: "network.Chemistry team", comment: "network.comment2", color: "#65a30d", icon: TestTube },
  { id: "engineering", label: "network.Engineering team", comment: "network.comment3", color: "#047857", icon: Wrench },
  { id: "fat", label: "network.FAT team", comment: "network.comment4", color: "#be185d", icon: ClipboardCheck },
  { id: "assembly", label: "network.Assembly team", comment: "network.comment5", color: "#0891b2", icon: Printer },
];

const SOFTWARE = { id: "software", label: "network.Software Team", color: "#0369a1", icon: Code2 };
const SUB_TEAMS = [
  { id: "firmware", label: "network.Firmware dev", comment: "network.comment6", color: "#6d28d9", icon: Cpu },
  { id: "mobile", label: "network.Mobile App", color: "#0f766e", icon: Smartphone },
  { id: "webgui", label: "network.WebGUI", color: "#4338ca", icon: Monitor },
  { id: "qa", label: "network.QA", color: "#c2410c", icon: Bug },
];

const ADJACENT_LINKS = [["chemistry", "rnd"]];

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildPositions() {
  const positions = { designer: { x: 0, y: 0 } };
  const ring = [...DIRECT_TEAMS.map((t) => t.id), "software"];
  const step = 360 / ring.length;
  ring.forEach((id, i) => {
    const angle = -90 + i * step;
    const r = id === "software" ? 460 : 300;
    positions[id] = polar(0, 0, r, angle);
  });
  const softwareAngle = -90 + ring.indexOf("software") * step;
  const fan = [-42, -14, 14, 42];
  SUB_TEAMS.forEach((t, i) => {
    const s = positions.software;
    positions[t.id] = polar(s.x, s.y, 155, softwareAngle + fan[i]);
  });
  return positions;
}

function TeamNode({ data }) {
  const Icon = data.icon;
  const [expanded, setExpanded] = useState(false);
  const size = data.size || 60;
  const iconSize = 2 * Math.round(size * 0.45 / 2);

  return (
    <div className="designer-network__node">
      <Handle type="target" position={Position.top} style={{ opacity: 0 }} />
      <div
        className="designer-network__bubble"
        style={{ width: size, height: size, background: data.color }}
      >
        <Icon color="#fff" size={iconSize} strokeWidth={1.9} />
      </div>
      <div className="designer-network__label">{data.label}</div>

      {data.comment && (
        <div
          className={`designer-network__comment${expanded ? " designer-network__comment--expanded" : ""}`}
          style={{ borderLeftColor: data.color }}
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded
            ? data.comment
            : data.comment.length > TRUNCATE_AT
            ? data.comment.slice(0, TRUNCATE_AT).trim() + "…"
            : data.comment}
        </div>
      )}
      <Handle type="source" position={Position.bottom} style={{ opacity: 0 }} />
    </div>
  );
}

const nodeTypes = { team: TeamNode };

export default function DesignerNetworkDiagram() {
  const locale = getLocale();
  const { nodes, edges } = useMemo(() => {
    const positions = buildPositions();
    const allTeams = [DESIGNER, ...DIRECT_TEAMS, SOFTWARE, ...SUB_TEAMS];

    const nodes = allTeams.map((team) => ({
      id: team.id,
      type: "team",
      position: positions[team.id],
      data: {
        label: t(team.label),
        color: team.color,
        icon: team.icon,
        comment: t(team.comment),
        size: team.id === "designer" ? 76 : team.id === "software" ? 60 : 56,
      },
      draggable: true,
    }));

    const mainEdges = DIRECT_TEAMS.map((t) => ({
      id: `designer-${t.id}`,
      source: "designer",
      target: t.id,
      type: "straight",
      style: { stroke: "#9da2a7", strokeWidth: 1.75 },
    }));

    const trunkEdge = {
      id: "designer-software",
      source: "designer",
      target: "software",
      type: "straight",
      style: { stroke: "#9da2a7", strokeWidth: 1.75 },
    };

    const subEdges = SUB_TEAMS.map((t) => ({
      id: `software-${t.id}`,
      source: "software",
      target: t.id,
      type: "straight",
      style: { stroke: "#9da2a7", strokeWidth: 1.5 },
    }));

    const adjacentEdges = ADJACENT_LINKS.map(([a, b]) => ({
      id: `${a}-${b}-adjacent`,
      source: a,
      target: b,
      type: "straight",
      style: { stroke: "#9da2a7", strokeWidth: 1.5, strokeDasharray: "5 3" },
    }));

    return { nodes, edges: [...mainEdges, trunkEdge, ...subEdges, ...adjacentEdges] };
  }, [locale]);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isFullscreen]);

  return (
    <div className={`designer-network${isFullscreen ? " designer-network--fullscreen" : ""}`}>
      <ReactFlow
        key={isFullscreen ? "fullscreen" : "inline"}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.2}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#d2d4d6" gap={24} />
        <Controls showInteractive={false} />
        <Panel position="top-right">
          <button
            type="button"
            className="designer-network__fullscreen-toggle"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-label={isFullscreen ? t("collapse") : "expand"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
