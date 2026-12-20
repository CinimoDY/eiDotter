'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { ZoomLevel } from './types';
import { ZOOM_LEVELS } from './types';

export interface DrillDownEntry {
  /** ISO period start for this drill-down level */
  periodStart: string;
  /** Human-readable label for breadcrumb display */
  label: string;
}

export interface UseDrillDownOptions {
  /**
   * Controlled zoom level (from parent). Drill-down still works: it asks for
   * the next level through `onZoomChange`. A level the parent sets on its own
   * drops the breadcrumbs that no longer lead to it.
   */
  zoomLevel?: ZoomLevel;
  /** Default zoom level for uncontrolled mode */
  defaultZoomLevel?: ZoomLevel;
  /** Callback when zoom level changes */
  onZoomChange?: (level: ZoomLevel) => void;
}

export interface UseDrillDownReturn {
  /** Current zoom level */
  zoomLevel: ZoomLevel;
  /** Whether zooming in further is possible */
  canZoomIn: boolean;
  /** Whether zooming out further is possible */
  canZoomOut: boolean;
  /** Breadcrumb stack of drill-down entries */
  breadcrumbs: readonly DrillDownEntry[];
  /** Current drilled-into period start, or null if at root */
  currentPeriod: string | null;
  /** Zoom level of `currentPeriod` (one above `zoomLevel`), or null at the root */
  periodLevel: ZoomLevel | null;
  /** Always true: drill-down also works when the zoom level is controlled. */
  isDrillDownEnabled: boolean;
  /** Drill into a specific period */
  drillDown: (periodStart: string, label: string) => void;
  /** Go up one level in the drill-down stack */
  drillUp: () => void;
  /** Reset to root level (year) and clear breadcrumbs */
  reset: () => void;
}

/** A breadcrumb and the zoom level its period was picked at. */
type Crumb = DrillDownEntry & { level: ZoomLevel };

const NONE: readonly Crumb[] = [];

/**
 * Manages drill-down navigation with a breadcrumb stack.
 * When zoom is uncontrolled, keeps its own zoom state so that reset() can go
 * straight to 'year'. When zoom is controlled, every step is a request through
 * `onZoomChange`; the breadcrumbs count only while each one sits one level
 * above the next and the last one directly above the current level.
 */
export function useDrillDown({
  zoomLevel: controlledLevel,
  defaultZoomLevel = 'month',
  onZoomChange,
}: UseDrillDownOptions = {}): UseDrillDownReturn {
  const isControlled = controlledLevel !== undefined;
  const [internalLevel, setInternalLevel] = useState<ZoomLevel>(defaultZoomLevel);
  const [stack, setStack] = useState<readonly Crumb[]>(NONE);

  const currentLevel: ZoomLevel = controlledLevel ?? internalLevel;
  const currentIndex = ZOOM_LEVELS.indexOf(currentLevel);
  const canZoomIn = currentIndex < ZOOM_LEVELS.length - 1;
  const canZoomOut = currentIndex > 0;

  // The stack counts only while its last period sits directly above the
  // current level. Right after a request the parent may not have applied the
  // new level yet, so the stack waits unshown; once the level changes to one
  // that does not fit (the parent zoomed on its own), it is dropped.
  const last = stack[stack.length - 1];
  const fits = !last || ZOOM_LEVELS.indexOf(last.level) + 1 === currentIndex;
  const crumbs = fits ? stack : NONE;
  const fitsRef = useRef(fits);
  fitsRef.current = fits;
  useEffect(() => {
    if (!fitsRef.current) setStack(NONE);
  }, [currentLevel]);

  const breadcrumbs = useMemo(() => crumbs.map(({ periodStart, label }) => ({ periodStart, label })), [crumbs]);
  const top = crumbs[crumbs.length - 1];

  // Refs for stable callbacks
  const state = useRef({ isControlled, canZoomIn, currentIndex, crumbs, onZoomChange });
  useEffect(() => {
    state.current = { isControlled, canZoomIn, currentIndex, crumbs, onZoomChange };
  });

  const updateLevel = useCallback((level: ZoomLevel) => {
    if (!state.current.isControlled) setInternalLevel(level);
    state.current.onZoomChange?.(level);
  }, []);

  const drillDown = useCallback((periodStart: string, label: string) => {
    const { canZoomIn: can, currentIndex: i, crumbs: now } = state.current;
    const nextLevel = ZOOM_LEVELS[i + 1];
    if (!can || nextLevel === undefined) return;
    setStack([...now, { periodStart, label, level: ZOOM_LEVELS[i] }]);
    updateLevel(nextLevel);
  }, [updateLevel]);

  const drillUp = useCallback(() => {
    const { currentIndex: i, crumbs: now } = state.current;
    const prevLevel = ZOOM_LEVELS[i - 1];
    if (now.length === 0 || prevLevel === undefined) return;
    setStack(now.slice(0, -1));
    updateLevel(prevLevel);
  }, [updateLevel]);

  const reset = useCallback(() => {
    setStack(NONE);
    updateLevel('year');
  }, [updateLevel]);

  return {
    zoomLevel: currentLevel,
    canZoomIn,
    canZoomOut,
    breadcrumbs,
    currentPeriod: top ? top.periodStart : null,
    periodLevel: top ? top.level : null,
    isDrillDownEnabled: true,
    drillDown,
    drillUp,
    reset,
  };
}
