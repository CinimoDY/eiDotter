// eiDotter Design System - Main Export File
// DOS-themed React component library with terminal aesthetics

import './styles/fonts.css';
import './styles/tokens.css';
// The DOS dark themes ship in the main bundle so `data-theme="dos-86"` (the
// default since DMNC-1643 PR E: DisplayMenu's `DEFAULT_THEMES.dosDark`) and
// `data-theme="pure-amber"` (the previous default, and its deprecated alias
// `data-theme="amber-mono"`, one selector list) work out of the box
// (DMNC-1079). The override rules are `[data-theme]`-scoped and inert until the
// attribute is set: a page that sets no `data-theme` gets the bare `:root` of
// tokens.css, unchanged. Other themes (cga-amber, modes, light, amber-paper)
// stay as opt-in `eidotter/themes/*.css` subpath imports.
import './styles/theme.dos-86.css';
import './styles/theme.pure-amber.css';
import './styles/tailwind.css';
import './styles/provenance.css';
import './styles/health-patterns.css';
// Shared motion vocabulary (DMNC-1592). Components also import it from their
// TSX; the global import covers health-patterns.css, which uses eidotter-breathe.
import './styles/keyframes.css';

// Core Components
export { Alert } from './components/Alert';
export { Section, AccordionFill } from './components/Accordion';
export { Button } from './components/Button';
export { Card } from './components/Card';
export { Checkbox } from './components/Checkbox';
export { CommandPrompt } from './components/CommandPrompt';
export { Progress } from './components/Progress';
export { ProgressRing } from './components/ProgressRing';
export { Gauge } from './components/Gauge';
export { Meter, MeterGroup } from './components/Meter';
export { RangeBar } from './components/RangeBar';
export { SeriesBars } from './components/SeriesBars';
export { VitalsStrip } from './components/VitalsStrip';
export { DecayStrip } from './components/DecayStrip';
export { CalendarHeatmap } from './components/CalendarHeatmap';
export { HoldToComplete } from './components/HoldToComplete';
export { Icon, ICON_NAMES } from './components/Icon';
export { Input } from './components/Input';
export { Terminal } from './components/Terminal';
export { Tabs } from './components/Tabs';
export { Badge } from './components/Badge';
export { Switch } from './components/Switch';
export { Breadcrumb } from './components/Breadcrumb';
export { RetroEffects } from './components/RetroEffects';
export { TimelineNode } from './components/TimelineNode';
export { TimelineContainer } from './components/TimelineContainer';
export { TimelineFeed } from './components/TimelineFeed';
export { TimelinePage } from './components/TimelinePage';
export { DosDialog } from './components/DosDialog';
export { DosWindow } from './components/DosWindow';
export { Bench } from './components/Bench';
export { PageShell, PageSection } from './components/PageShell';
export { IconButton } from './components/IconButton';
export { DisplayMenu } from './components/DisplayMenu';
export { HeaderButton } from './components/HeaderButton';
export { resolveDisplayTheme, displayMenuItems, syncThemeColor, deviceIsLight, onDeviceLightChange } from './utils/displayTheme';
export { Modal } from './components/Modal';
export { Lightbox } from './components/Lightbox';
export { Stat, trendPhrase, trendVerdict } from './components/Stat';
export { FilterBar } from './components/FilterBar';
export { Tag, TagGroup } from './components/Tag';
export { InlineExpand } from './components/InlineExpand';
export { Separator } from './components/Separator';
export { SectionHeading } from './components/SectionHeading';
export { EmptyState } from './components/EmptyState';
export { ChecklistRow } from './components/ChecklistRow';
export { CopyButton } from './components/CopyButton';
export { Select } from './components/Select';
export { LedgerRow } from './components/LedgerRow';
export { Amount, AmountMaskProvider, useAmountMask, DEFAULT_MASKED_LABEL, formatAmount, formatAmountMasked } from './components/Amount';
export { Pager } from './components/Pager';
export { ActionBar } from './components/ActionBar';
export { ActionMenu } from './components/ActionMenu';
export { CodeBlock } from './components/CodeBlock';
export { RadioGroup } from './components/RadioGroup';
export { ThemePicker } from './components/ThemePicker';
export { UploadList, DEFAULT_UPLOAD_LIST_LABELS } from './components/UploadList';
export { DateRangeInput, DEFAULT_DATE_RANGE_LABELS, lastDays, thisMonth } from './components/DateRangeInput';
export { TrendLine, DEFAULT_TREND_LINE_LABELS } from './components/TrendLine';
export { Table, DEFAULT_TABLE_LABELS } from './components/Table';
export { Slider } from './components/Slider';
export { Dropzone, DROPZONE_DEFAULT_LABELS } from './components/Dropzone';
export { FeedbackForm, FeedbackError, FEEDBACK_DEFAULT_LABELS } from './components/FeedbackForm';
export { DateInput, DEFAULT_DATE_INPUT_LABELS } from './components/DateInput';
export { NumberInput } from './components/NumberInput';
export { Stepper } from './components/Stepper';
export { Textarea } from './components/Textarea';
export { LabeledProgress } from './components/LabeledProgress';
export { TextScramble } from './components/TextScramble';
export { Nav, DesktopNav, MobileNav, resolveActiveHref } from './components/Nav';
export { ChatMessage, ChatHistory, ChatInput, ChatContainer } from './components/Chat';
export { Footer, defaultLegalLinks } from './components/Footer';
export { Header } from './components/Header';
export { Connector } from './components/Connector';
export { Notification, NotificationStack, MIN_ACTION_TIMEOUT_MS, CONFIRMATION_TIMEOUT_MS } from './components/Notification';
export {
  NotificationHost,
  notify,
  dismissNotification,
  clearNotifications,
  createNotificationStore,
  DEFAULT_NOTIFY_DURATION_MS,
} from './components/Notification';
export { InlineLink } from './components/InlineLink';
export { DosFigure } from './components/DosFigure';
export { CmdPalette } from './components/CmdPalette';
export { Logo, Wordmark, BrandLockup, Mark } from './components/Brand';
export { Yolk } from './components/Yolk';
export { YolkNav, YolkPage } from './components/YolkNav';
export { Rhizomorph, RHIZOMORPH_MOTION_DEFAULTS, armWidth, armColour } from './components/Rhizomorph';
export { AIText } from './components/AIText';
export { Skeleton } from './components/Skeleton';
export { RestingHand } from './components/RestingHand';
export type { RestingHandProps, RestingHandOption, RestingHandPlace, RestingHandReason } from './components/RestingHand';
export { Tooltip, TooltipLayer } from './components/Tooltip';
export type { TooltipProps, TooltipLayerProps, TooltipSide } from './components/Tooltip';
export { Sprite, SPRITE_NAMES } from './components/Sprite';
export {
  LegalPage,
  AddressBlock,
  ImpressumAddress,
  ImpressumContact,
  ImpressumResponsible,
  ImpressumLiabilityContent,
  ImpressumLiabilityLinks,
  DatenschutzController,
  DatenschutzHosting,
  DatenschutzPostHog,
  DatenschutzFonts,
  DatenschutzEncryption,
  DatenschutzRights,
} from './components/LegalPage';

// Component Types
export type { AlertProps, AlertAction, AlertColor } from './components/Alert';
export type { NotificationProps, NotificationType, NotificationActionProp } from './components/Notification';
export type {
  NotificationHostProps,
  NotificationHostLabels,
  NotifyOptions,
  NotificationRecord,
  NotificationStore,
} from './components/Notification';
export type { SectionProps, AccordionFillProps } from './components/Accordion';
export type { ButtonProps, ButtonLinkProps, ButtonModeProps } from './components/Button';
export type { PressEvent } from 'react-aria-components';
export type { CardProps } from './components/Card';
export type { CheckboxProps } from './components/Checkbox';
export type { CommandPromptProps } from './components/CommandPrompt';
export type { ProgressProps } from './components/Progress';
export type { ProgressRingProps } from './components/ProgressRing';
export type { GaugeProps } from './components/Gauge';
export type { MeterProps, MeterGroupProps } from './components/Meter';
export type { RangeBarProps } from './components/RangeBar';
export type { SeriesBarsProps } from './components/SeriesBars';
export type { VitalsStripProps, VitalTile } from './components/VitalsStrip';
export type { DecayStripProps, DecayStripItem, DecaySample, TimeInput } from './components/DecayStrip';
export type { CalendarHeatmapProps, HeatmapStatus } from './components/CalendarHeatmap';
export type { HoldToCompleteProps } from './components/HoldToComplete';
export type { IconProps, IconName, IconSize } from './components/Icon';
export type { InputProps } from './components/Input';
export type { TerminalProps, TerminalLabels } from './components/Terminal';
export type { TabsProps, TabItem } from './components/Tabs';
export type { BadgeProps } from './components/Badge';
export type { SwitchProps } from './components/Switch';
export type { BreadcrumbProps, BreadcrumbItem } from './components/Breadcrumb';
export type { RetroEffectsProps, PowerState, RetroEffectsPreset, RetroEffectsGlowMode } from './components/RetroEffects';
export type { TimelineNodeProps, TimelineNodeShape, TimelineNodeVariant } from './components/TimelineNode';
export type {
  TimelineContainerProps,
  TimelineContainerLabels,
  TimelineEntryData,
  TimelineEntry,
  TimelineEntryRenderContext,
  TimelineRenderEntry,
  TimelineImage,
  DateBucket,
  ZoomLevel,
} from './components/TimelineContainer';
export type { TimelineFeedProps, TimelineFilterLabels, TimelineCategory } from './components/TimelineFeed';
export type { TimelinePageProps } from './components/TimelinePage';
export type {
  DosDialogProps,
  DosDialogHead,
  DosDialogPlacement,
  DosDialogSize,
  DosDialogHeadingLevel,
} from './components/DosDialog';
export type { DosWindowProps } from './components/DosWindow';
export type { BenchProps, BenchPane } from './components/Bench';
export type { PageShellProps, PageShellIntro, PageShellTocItem, PageSectionProps } from './components/PageShell';
export type { IconButtonProps, IconButtonSize, IconButtonVariant, IconButtonTone } from './components/IconButton';
export type { DisplayMenuProps, DisplayMenuItem } from './components/DisplayMenu';
export type { HeaderButtonProps } from './components/HeaderButton';
export type { DisplayThemes, DisplayState, DisplayLabels } from './utils/displayTheme';
export type { ModalProps } from './components/Modal';
export type { LightboxProps } from './components/Lightbox';
export type { StatProps, StatGoodDirection, StatTrendLabels, StatVerdict } from './components/Stat';
export type { FilterBarProps, FilterBarItem } from './components/FilterBar';
export type { TagProps, TagGroupProps } from './components/Tag';
export type { InlineExpandProps, InlineExpandLabels, InlineExpandSource } from './components/InlineExpand';
export type { SeparatorProps } from './components/Separator';
export type { SectionHeadingProps } from './components/SectionHeading';
export type { EmptyStateProps } from './components/EmptyState';
export type { ChecklistRowProps } from './components/ChecklistRow';
export type { CopyButtonProps } from './components/CopyButton';
export type { SelectProps, SelectLabels, SelectOption } from './components/Select';
export type {
  LedgerRowProps,
  LedgerRowModeProps,
  LedgerRowStaticProps,
  LedgerRowLinkProps,
  LedgerRowPressProps,
} from './components/LedgerRow';
export type { AmountProps, FormatAmountOptions } from './components/Amount';
export type { PagerProps, PagerTarget, PagerEndName } from './components/Pager';
export type { ActionBarProps, ActionBarAction } from './components/ActionBar';
export type { ActionMenuProps, ActionMenuItem, ActionMenuEntry } from './components/ActionMenu';
export type { CodeBlockProps } from './components/CodeBlock';
export type { RadioGroupProps, RadioOption } from './components/RadioGroup';
export type { ThemePickerProps, ThemeChoice } from './components/ThemePicker';
export type { UploadListProps, UploadListItem, UploadListLabels } from './components/UploadList';
export type { DateRangeInputProps, DateRange, DateRangePreset, DateRangeInputLabels } from './components/DateRangeInput';
export type { TrendLineProps, TrendPoint, TrendBand, TrendLineLabels } from './components/TrendLine';
export type { TableProps, TableColumn, TableSort, TableLabels } from './components/Table';
export type { SliderProps, SliderValue, SliderValueLabel } from './components/Slider';
export type { DropzoneProps, DropzoneLabels, DropzoneRejection, DropzoneRejectionReason } from './components/Dropzone';
export type { FeedbackFormProps, FeedbackFormLabels, FeedbackKind, FeedbackEntry } from './components/FeedbackForm';
export type { DateInputProps, DateInputLabels, DateInputFirstDayOfWeek } from './components/DateInput';
export type { NumberInputProps, NumberInputControls, NumberInputAlign, NumberInputLabels } from './components/NumberInput';
export type { StepperProps, StepperStep, StepperLabels } from './components/Stepper';
export type { TextareaProps, TextareaResize, TextareaLabels } from './components/Textarea';
export type { LabeledProgressProps } from './components/LabeledProgress';
export type { TextScrambleProps } from './components/TextScramble';
export type { NavProps, NavLabels, NavItem, NavActionItem, NavEntry, NavLinkProps, NavLinkComponent } from './components/Nav';
export type { ChatMessageProps, ChatHistoryProps, ChatMessageEntry, ChatInputProps, ChatContainerProps } from './components/Chat';
export type { FooterProps, FooterLink } from './components/Footer';
export type { HeaderProps, HeaderLabels, HeaderContext, HeaderCategory, HeaderReturnTo } from './components/Header';
export type { ConnectorProps, ConnectorTarget } from './components/Connector';
export type { InlineLinkProps } from './components/InlineLink';
export type { DosFigureProps, DosFigurePin } from './components/DosFigure';
export type { CmdPaletteProps, CmdPaletteItem } from './components/CmdPalette';
export type { LogoProps, WordmarkProps, BrandLockupProps, MarkProps, MarkArmsConfig } from './components/Brand';
export type { YolkProps, MorphId as YolkState } from './components/Yolk';
export type { YolkNavProps, YolkNavItem, YolkNavTarget, YolkNavLabels, YolkNavHandle, YolkNavArms, YolkNavCharacter, YolkNavValues, YolkNavFrame, YolkNavNeighbours, YolkNavOrientation, YolkOpenReason, YolkAct, YolkPlace, YolkPose, YolkPageProps } from './components/YolkNav';
export type { RhizomorphProps, RhizomorphItem, RhizomorphMotion } from './components/Rhizomorph';
export type { AITextProps } from './components/AIText';
export type { SkeletonProps, SkeletonVariant } from './components/Skeleton';
export type { SpriteName, SpriteProps } from './components/Sprite';
export type {
  LegalPageProps,
  AddressBlockProps,
  DatenschutzControllerProps,
  DatenschutzPostHogProps,
  DatenschutzRightsProps,
} from './components/LegalPage';

// Hooks
export { useTextScramble } from './hooks/useTextScramble';
export type { UseTextScrambleOptions, UseTextScrambleResult, TextScrambleVariant } from './hooks/useTextScramble';

// Utilities
export { isSafeUrl, isSafeHref } from './utils';
export { checkSiteMenu, siteMenuFor, SITE_MENU_MOST_ITEMS, SITE_MENU_MOST_LEVELS } from './utils';
export type { SiteMenu, SiteMenuEntry } from './utils';
// Health family value model, types only (DMNC-1610)
export type { Tone, ValueStatus, Provenance, Band, HealthLabels } from './utils/health';
export type { SafeHrefOptions } from './utils';
export { ZOOM_LEVELS } from './components/TimelineContainer';

// Component metadata registry
export {
  componentRegistry, projects,
  getComponentMeta, getComponentsByOrigin, getComponentsByConsumer,
  getVariantsUsedBy, getVariantConsumerMap,
} from './components/registry';
export type {
  ComponentMeta, ProjectId, ProjectInfo,
  VariantMeta, PlatformId, PlatformMeta, ChangelogEntry,
} from './components/registry';

// Version information
// NOTE: keep in sync with package.json on release — this constant sat at
// 0.30.0 through eight releases (caught in DMNC-1373); consumers must not
// trust it as ground truth, `npm view eidotter version` is.
export const version = '0.54.0';
