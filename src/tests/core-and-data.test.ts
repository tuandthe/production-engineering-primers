import { describe, expect, it } from 'vitest';
import { TRACE_SCENARIOS } from '../apps/trace-explorer/data';
import { BLUEPRINTS } from '../apps/war-rooms/data/blueprints';
import { CHAPTERS } from '../apps/war-rooms/data/chapters';
import { CHEATSHEETS } from '../apps/war-rooms/data/cheatsheets';
import { PRACTICE_EXERCISES } from '../apps/war-rooms/data/practice';
import { FastSearchIndex } from '../core/search';
import { computeViewBox, edgePathD, isoProject, lerpPoint } from '../engine/iso-math';

describe('Isometric Math Engine', () => {
  it('projects isometric grid coordinates deterministically', () => {
    const origin = isoProject(0, 0);
    expect(origin).toEqual({ x: 0, y: 0 });
    const right = isoProject(1, 0);
    const left = isoProject(0, 1);
    expect(right.x).toBeGreaterThan(0);
    expect(left.x).toBeLessThan(0);
    expect(right.y).toBe(left.y);
  });

  it('computes valid SVG viewBox and edge paths', () => {
    const vb = computeViewBox([isoProject(-2, 1), isoProject(2, -1)]);
    expect(vb.split(' ').length).toBe(4);
    const d = edgePathD({ x: 0, y: 0 }, { x: 100, y: 50 }, 0);
    expect(d).toBe('M 0.0 0.0 L 100.0 50.0');
    expect(lerpPoint({ x: 0, y: 0 }, { x: 10, y: 20 }, 0.5)).toEqual({ x: 5, y: 10 });
  });
});

describe('FastSearchIndex Vietnamese diacritic-insensitive & speed', () => {
  it('matches accented Vietnamese queries with unaccented input in < 5ms', () => {
    const index = new FastSearchIndex();
    index.setItems([
      {
        id: '1',
        title: 'Connection Pool Cạn Kiệt',
        subtitle: 'PgBouncer Transaction Pooling',
        category: 'Database',
        keywords: 'postgres max_connections',
        route: '#/war-rooms/learn/db-pool-exhaustion/1',
      },
      {
        id: '2',
        title: 'Zero-Downtime Schema Migration',
        subtitle: 'Expand-and-Contract',
        category: 'Database',
        keywords: 'alter table lock',
        route: '#/war-rooms/learn/db-zero-downtime-migration/1',
      },
    ]);

    const t0 = performance.now();
    const res = index.query('can kiet');
    const elapsed = performance.now() - t0;

    expect(res.length).toBe(1);
    expect(res[0].id).toBe('1');
    expect(elapsed).toBeLessThan(5);
  });
});

describe('Production War Rooms Data Integrity', () => {
  const lessonStepCounts = new Map<string, number>();

  it('has 10 deep chapters with >= 5 connected steps per lesson and valid scene graphs', () => {
    expect(CHAPTERS.length).toBe(10);
    let totalLessons = 0;
    let totalSteps = 0;
    for (const ch of CHAPTERS) {
      expect(ch.lessons.length).toBeGreaterThanOrEqual(2);
      for (const lesson of ch.lessons) {
        totalLessons++;
        lessonStepCounts.set(lesson.id, lesson.steps.length);
        expect(lesson.steps.length, `Lesson ${lesson.id} must have >= 5 deep steps`).toBeGreaterThanOrEqual(5);
        for (const step of lesson.steps) {
          totalSteps++;
          const nodeIds = new Set(step.scene.nodes.map((n) => n.id));
          const edgeIds = new Set(step.scene.edges.map((e) => e.id));
          for (const edge of step.scene.edges) {
            expect(nodeIds.has(edge.from), `${lesson.id}: missing from=${edge.from}`).toBe(true);
            expect(nodeIds.has(edge.to), `${lesson.id}: missing to=${edge.to}`).toBe(true);
          }
          for (const flow of step.scene.flows ?? []) {
            expect(edgeIds.has(flow.edgeId), `${lesson.id}: missing flow edgeId=${flow.edgeId}`).toBe(true);
          }
        }
      }
    }
    expect(totalLessons).toBeGreaterThanOrEqual(33);
    expect(totalSteps).toBeGreaterThanOrEqual(180);
  });

  const assertValidLessonRef = (ref: string, context: string) => {
    expect(ref.startsWith('#/war-rooms/learn/'), `${context}: bad prefix ${ref}`).toBe(true);
    const parts = ref.split('/');
    const lessonId = parts[3];
    const stepNum = Number(parts[4] || '1');
    const maxSteps = lessonStepCounts.get(lessonId);
    expect(maxSteps, `${context}: unknown lessonId in ${ref}`).toBeDefined();
    expect(stepNum >= 1 && stepNum <= (maxSteps ?? 0), `${context}: step ${stepNum} out of range 1..${maxSteps} in ${ref}`).toBe(true);
  };

  it('has valid practice exercises, blueprints, cheatsheet deep-links and 13 trace scenarios', () => {
    expect(PRACTICE_EXERCISES.length).toBeGreaterThanOrEqual(16);
    expect(BLUEPRINTS.length).toBeGreaterThanOrEqual(4);
    expect(CHEATSHEETS.length).toBeGreaterThanOrEqual(9);
    expect(TRACE_SCENARIOS.length).toBeGreaterThanOrEqual(13);

    for (const ex of PRACTICE_EXERCISES) {
      assertValidLessonRef(ex.lessonRef, `practice:${ex.id}`);
    }
    for (const bp of BLUEPRINTS) {
      for (const st of bp.stages) {
        for (const item of st.newAtThisSize) {
          if (item.lessonRef) assertValidLessonRef(item.lessonRef, `blueprint:${bp.id}:${st.scaleLabel}`);
        }
      }
    }
    for (const cs of CHEATSHEETS) {
      for (const row of cs.rows) {
        assertValidLessonRef(row.lessonRef, `cheatsheet:${cs.id}`);
      }
    }
  });
});

describe('Internals & Trace Explorer Data Integrity', () => {
  it('has valid topologies, steps and frames in every trace scenario', () => {
    expect(TRACE_SCENARIOS.length).toBeGreaterThanOrEqual(8);
    for (const sc of TRACE_SCENARIOS) {
      const nodeIds = new Set(sc.nodes.map((n) => n.id));
      for (const link of sc.links) {
        expect(nodeIds.has(link.from), `${sc.id}: missing link.from=${link.from}`).toBe(true);
        expect(nodeIds.has(link.to), `${sc.id}: missing link.to=${link.to}`).toBe(true);
      }
      for (const frame of sc.frames) {
        expect(nodeIds.has(frame.srcId), `${sc.id}: missing frame.srcId=${frame.srcId}`).toBe(true);
        expect(nodeIds.has(frame.dstId), `${sc.id}: missing frame.dstId=${frame.dstId}`).toBe(true);
        expect(frame.stepIdx).toBeLessThan(sc.steps.length);
        expect(frame.layers.length).toBeGreaterThan(0);
      }
    }
  });
});
