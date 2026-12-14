import { svgEl } from '../core/dom';
import type { IsoPacketFlowSpec } from './iso-blocks';
import { edgeControlPoint, lerpPoint, quadBezierPoint, type Point2D } from './iso-math';

interface ActivePacket {
  group: SVGGElement;
  ring: SVGCircleElement;
  dot: SVGCircleElement;
  from: Point2D;
  to: Point2D;
  curve: number;
  speed: number;
  offset: number;
  reverse: boolean;
  kind: IsoPacketFlowSpec['kind'];
  lastCycle: number;
}

interface BurstFx {
  el: SVGCircleElement;
  age: number;
  maxAge: number;
}

const PACKET_FILL: Record<IsoPacketFlowSpec['kind'], string> = {
  request: '#f3b47f',
  heavy: '#e8834d',
  response: '#8bd17c',
  cache: '#38bdf8',
  slow: '#efb041',
  write: '#8e82a8',
  fail: '#e5534b',
  event: '#b79ce6',
};

export class PacketPoolAnimator {
  private pool: Array<{ group: SVGGElement; ring: SVGCircleElement; dot: SVGCircleElement }> = [];
  private active: ActivePacket[] = [];
  private bursts: BurstFx[] = [];
  private layer: SVGGElement;
  private fxLayer: SVGGElement;
  private lastElapsed = 0;

  constructor(layer: SVGGElement, fxLayer?: SVGGElement) {
    this.layer = layer;
    this.fxLayer = fxLayer ?? layer;
  }

  configure(
    flows: IsoPacketFlowSpec[],
    edgeMap: Map<string, { from: Point2D; to: Point2D; curve: number }>
  ): void {
    this.active.length = 0;
    let poolIdx = 0;

    for (const flow of flows) {
      const geom = edgeMap.get(flow.edgeId);
      if (!geom) continue;
      const count = flow.count ?? 2;
      const speed = flow.speed ?? 0.38;

      for (let i = 0; i < count; i++) {
        let item = this.pool[poolIdx];
        if (!item) {
          const ring = svgEl('circle', {
            r: '8',
            fill: 'none',
            'stroke-width': '1.6',
            opacity: '0',
            class: 'iso-pkt-halo',
          });
          const dot = svgEl('circle', {
            r: '4.6',
            stroke: 'var(--stroke)',
            'stroke-width': '1.35',
            class: 'iso-packet',
          });
          const group = svgEl('g', { class: 'iso-pkt-g' }, ring, dot);
          item = { group, ring, dot };
          this.pool.push(item);
          this.layer.append(group);
        }

        const fill = PACKET_FILL[flow.kind];
        item.group.style.display = '';
        item.dot.setAttribute('fill', fill);
        item.dot.setAttribute('r', flow.kind === 'heavy' || flow.kind === 'fail' ? '5.4' : '4.5');
        item.ring.setAttribute('stroke', fill);
        item.ring.setAttribute('opacity', flow.kind === 'slow' || flow.kind === 'fail' ? '0.55' : '0.28');
        item.group.classList.toggle('is-held', flow.kind === 'slow');

        this.active.push({
          ...item,
          from: geom.from,
          to: geom.to,
          curve: geom.curve,
          speed,
          offset: i / count,
          reverse: Boolean(flow.reverse),
          kind: flow.kind,
          lastCycle: -1,
        });
        poolIdx++;
      }
    }

    for (let i = poolIdx; i < this.pool.length; i++) {
      this.pool[i].group.style.display = 'none';
    }
  }

  private spawnBurst(pt: Point2D, kind: IsoPacketFlowSpec['kind']): void {
    if (this.bursts.length > 10) return;
    const isFail = kind === 'fail';
    const circle = svgEl('circle', {
      cx: pt.x.toFixed(1),
      cy: pt.y.toFixed(1),
      r: '5',
      fill: 'none',
      stroke: isFail ? '#e5534b' : '#68b861',
      'stroke-width': isFail ? '2.2' : '1.6',
      opacity: '0.85',
      class: 'iso-fx-burst',
    });
    this.fxLayer.append(circle);
    this.bursts.push({ el: circle, age: 0, maxAge: isFail ? 0.55 : 0.42 });
  }

  tick(elapsedSec: number): void {
    const dt = Math.max(0, Math.min(0.1, elapsedSec - this.lastElapsed));
    this.lastElapsed = elapsedSec;

    for (let i = 0; i < this.active.length; i++) {
      const p = this.active[i];
      const raw = elapsedSec * p.speed + p.offset;
      const cycle = Math.floor(raw);
      let frac = raw - cycle;
      if (frac < 0) frac += 1;

      // Soft ease in/out at endpoints for organic motion, bounce back slightly on fail
      let posT = p.reverse ? 1 - frac : frac;
      let fadeOpacity = 1;

      if (p.kind === 'fail') {
        // Travels to 82%, hits rejection wall, recoils softly and fades
        if (frac < 0.78) {
          posT = p.reverse ? 1 - frac * 1.05 : frac * 1.05;
        } else {
          const recoil = (frac - 0.78) / 0.22;
          const base = p.reverse ? 0.18 : 0.82;
          posT = base + (p.reverse ? recoil * 0.08 : -recoil * 0.08);
          fadeOpacity = 1 - recoil;
        }
      } else {
        // Gentle fade in/out near endpoints so packets emerge smoothly from nodes
        if (frac < 0.08) fadeOpacity = frac / 0.08;
        else if (frac > 0.92) fadeOpacity = (1 - frac) / 0.08;
      }

      const pt =
        p.curve === 0
          ? lerpPoint(p.from, p.to, posT)
          : quadBezierPoint(p.from, edgeControlPoint(p.from, p.to, p.curve), p.to, posT);

      p.group.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      p.group.setAttribute('opacity', fadeOpacity.toFixed(2));

      if (p.lastCycle >= 0 && cycle !== p.lastCycle && (p.kind === 'fail' || p.kind === 'response')) {
        const endPt = p.reverse ? p.from : p.to;
        const burstPt = p.kind === 'fail' ? lerpPoint(p.from, p.to, p.reverse ? 0.2 : 0.8) : endPt;
        this.spawnBurst(burstPt, p.kind);
      }
      p.lastCycle = cycle;
    }

    // Update impact bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const k = b.age / b.maxAge;
      if (k >= 1) {
        b.el.remove();
        this.bursts.splice(i, 1);
      } else {
        const ease = 1 - Math.pow(1 - k, 3);
        b.el.setAttribute('r', (5 + ease * 15).toFixed(1));
        b.el.setAttribute('opacity', ((1 - k) * 0.8).toFixed(2));
      }
    }
  }

  clear(): void {
    this.active.length = 0;
    for (const item of this.pool) {
      item.group.style.display = 'none';
    }
    for (const b of this.bursts) {
      b.el.remove();
    }
    this.bursts.length = 0;
  }
}
