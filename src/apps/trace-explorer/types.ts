import type { BiText } from '../../core/i18n';

export type TraceCategory = 'core' | 'distributed' | 'fintech';
export type FrameColor = 'blue' | 'green' | 'amber' | 'violet' | 'teal' | 'red';

export interface CadNode {
  id: string;
  kind: 'client' | 'router' | 'server' | 'db' | 'cloud' | 'queue' | 'shield';
  label: string;
  ip: string;
  x: number; // 0..640 canvas coordinate
  y: number; // 0..400 canvas coordinate
}

export interface CadLink {
  from: string;
  to: string;
}

export interface ByteLayer {
  name: string;
  bytes: number;
  color: FrameColor;
  fields: Array<{
    name: string;
    value: string;
    example?: boolean;
    note: BiText;
  }>;
}

export interface TraceFrame {
  no: number;
  stepIdx: number;
  time: string;
  srcId: string;
  dstId: string;
  srcLabel: string;
  dstLabel: string;
  protocol: string;
  badgeTitle: string;
  badgeSub: string;
  info: string;
  size: string;
  color: FrameColor;
  payloadAscii: string;
  layers: ByteLayer[];
}

export interface TraceStep {
  title: BiText;
  subtitle: BiText;
  description: BiText;
  facts: Array<{ key: string; value: string }>;
}

export interface TraceScenario {
  id: string;
  category: TraceCategory;
  name: string;
  fullName: BiText;
  overview: BiText;
  legend: Array<{ color: FrameColor; label: string }>;
  facts: Array<{ key: string; value: string }>;
  nodes: CadNode[];
  links: CadLink[];
  steps: TraceStep[];
  frames: TraceFrame[];
}
