import './core/reset.css';

import { startRouter, type RouteState } from './core/router';
import { applyAppTheme, type AppId } from './core/theme';

const root = document.getElementById('app')!;

let activeApp: AppId | null = null;
let unmountActive: (() => void) | null = null;
let routeUpdater: ((route: RouteState) => void) | null = null;

const prefetched = new Set<string>();

function prefetchApp(app: 'war-rooms' | 'trace-explorer'): void {
  if (prefetched.has(app)) return;
  prefetched.add(app);
  if (app === 'war-rooms') {
    void import('./apps/war-rooms/index');
  } else {
    void import('./apps/trace-explorer/index');
  }
}

async function handleRoute(route: RouteState): Promise<void> {
  if (route.app === activeApp && routeUpdater) {
    routeUpdater(route);
    return;
  }

  if (unmountActive) {
    unmountActive();
    unmountActive = null;
    routeUpdater = null;
  }

  activeApp = route.app;
  applyAppTheme(route.app);

  if (route.app === 'hub') {
    const { mountHub } = await import('./apps/hub/index');
    unmountActive = mountHub(root, prefetchApp);
    return;
  }

  if (route.app === 'war-rooms') {
    const { mountWarRooms } = await import('./apps/war-rooms/index');
    const mounted = mountWarRooms(root, route);
    unmountActive = mounted.unmount;
    routeUpdater = mounted.update;
    return;
  }

  if (route.app === 'trace-explorer') {
    const { mountTraceExplorer } = await import('./apps/trace-explorer/index');
    const mounted = mountTraceExplorer(root, route);
    unmountActive = mounted.unmount;
    routeUpdater = mounted.update;
  }
}

startRouter((route) => {
  void handleRoute(route);
});
