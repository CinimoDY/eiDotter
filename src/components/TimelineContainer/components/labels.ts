import type { ZoomLevel } from './types';

/** The strings of TimelineContainer; pass any of them in `labels` to translate. */
export interface TimelineContainerLabels {
  /** Name of the region and of its list. Default `Timeline: <first year> to <last year>`, so two on a page have two names. */
  timeline: string;
  /** Name of the zoom toolbar. Default 'Timeline zoom controls'. */
  zoomControls: string;
  /** Default 'Zoom out'. */
  zoomOut: string;
  /** Default 'Zoom in'. */
  zoomIn: string;
  /** Name of the button that shows the zoom level. Default `Current zoom: <level>. Click to reset.` */
  currentZoom: (level: ZoomLevel) => string;
  /** Name of the drill-down trail. Default `Breadcrumb: <period shown>`. */
  breadcrumb: string;
  /** First item of the drill-down trail. Default 'ALL'. */
  all: string;
  /** Spoken after a drill-down; `level` is the level now shown. Default `Showing <months|days|hours> in <period>`. */
  showing: (level: ZoomLevel, period: string) => string;
  /** Spoken after a return to the top. Default 'Showing all years'. */
  showingAll: string;
  /** Text of the feed mode button. Default 'LOAD MORE...'. */
  loadMore: string;
  /** Name of the feed mode button. Default `Load more entries (showing <shown> of <total>)`. */
  loadMoreStatus: (shown: number, total: number) => string;
  /** Text of a timeline without entries. Default 'No entries found.'. */
  empty: string;
  /** Text of a period without entries; `period` is undefined when it has no name. Default `No entries in <period>.` */
  emptyPeriod: (period?: string) => string;
  /** Name of the list in master-detail mode. Default `Timeline entries: <first year> to <last year>`. */
  entries: string;
  /** Name of the detail pane in master-detail mode. Default `Entry detail: <first year> to <last year>`. */
  detail: string;
  /** Text of the back button in master-detail mode. Default 'BACK'. */
  back: string;
  /** Text of the empty detail pane. Default 'Select an entry to read.'. */
  selectEntry: string;
}

export const DEFAULT_TIMELINE_LABELS: TimelineContainerLabels = {
  timeline: 'Timeline',
  zoomControls: 'Timeline zoom controls',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  currentZoom: (level) => `Current zoom: ${level}. Click to reset.`,
  breadcrumb: 'Breadcrumb',
  all: 'ALL',
  showing: (level, period) => `Showing ${level}s in ${period}`,
  showingAll: 'Showing all years',
  loadMore: 'LOAD MORE...',
  loadMoreStatus: (shown, total) => `Load more entries (showing ${shown} of ${total})`,
  empty: 'No entries found.',
  emptyPeriod: (period = 'this period') => `No entries in ${period}.`,
  entries: 'Timeline entries',
  detail: 'Entry detail',
  back: 'BACK',
  selectEntry: 'Select an entry to read.',
};

/** The default names of the landmarks, with the years the entries cover. */
export function spanNames(entries: { date: string }[]): Partial<TimelineContainerLabels> {
  const years = entries.map((e) => new Date(e.date).getUTCFullYear()).filter(Number.isFinite);
  if (!years.length) return {};
  const first = years.reduce((a, b) => Math.min(a, b));
  const last = years.reduce((a, b) => Math.max(a, b));
  const span = first === last ? `${first}` : `${first} to ${last}`;
  const { timeline, entries: list, detail } = DEFAULT_TIMELINE_LABELS;
  return { timeline: `${timeline}: ${span}`, entries: `${list}: ${span}`, detail: `${detail}: ${span}` };
}
