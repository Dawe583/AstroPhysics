import { createElement, type ComponentType } from "react";
import {
  Apple,
  ArrowLeftRight,
  ArrowRight as ArrowRightIcon,
  ArrowUpRight as ArrowUpRightIcon,
  Atom as AtomIcon,
  AudioWaveform,
  BarChart3,
  Bell as BellIcon,
  Book as BookIconBase,
  BookOpen,
  Bookmark as BookmarkIcon,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calculator as CalculatorIcon,
  ChartLine as ChartLineIcon,
  ChartNoAxesCombined,
  ChartPie as ChartPieIcon,
  ChartScatter as ChartScatterIcon,
  Check as CheckIcon,
  CircleCheck,
  CirclePlay,
  CircleUserRound,
  Clock as ClockIcon,
  CloudDownload,
  CloudUpload,
  Compass as CompassIcon,
  Crosshair as CrosshairBase,
  Database as DatabaseIcon,
  Download,
  Ellipsis,
  ExternalLink,
  Eye as EyeIcon,
  EyeOff,
  FilePenLine,
  Flag as FlagIcon,
  Flame as FlameIcon,
  FlaskConical,
  Folder as FolderIconBase,
  FolderOpen,
  Gauge as GaugeIcon,
  Globe as GlobeIcon,
  GraduationCap,
  Info as InfoIcon,
  LayoutGrid,
  ListChecks as ListChecksIcon,
  Minus as MinusIcon,
  Monitor,
  MoonStar,
  Notebook as NotebookIcon,
  Orbit,
  Pause as PauseIcon,
  Pencil as PencilIcon,
  Play as PlayIcon,
  Plus as PlusIcon,
  Rocket,
  RotateCcw,
  Save,
  Search,
  Settings,
  Share as ShareIcon,
  Sparkles,
  Star as StarIcon,
  Sun as SunIcon,
  Timer as TimerIcon,
  Trash as TrashIcon,
  Smartphone,
  Upload,
  X as XIcon,
  Zap,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

/**
 * Application-wide icon surface.
 * Lucide's 24px rounded stroke language is the chosen UI icon library, matching
 * the Framer Community's free Stylokit/coolicons treatment while remaining
 * accessible and tree-shakeable in React.
 */
export type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
export type IconProps = Omit<LucideProps, "strokeWidth"> & { weight?: IconWeight };
export type Icon = ComponentType<IconProps>;
export type IconType = Icon;

const strokeWidths: Record<IconWeight, number> = {
  thin: 1,
  light: 1.35,
  regular: 1.75,
  bold: 2.3,
  fill: 2.3,
  duotone: 1.75,
};

function adapt(IconComponent: LucideIcon): Icon {
  return ({ weight = "regular", ...props }) =>
    createElement(IconComponent, {
      ...props,
      fill: weight === "fill" ? "currentColor" : props.fill,
      strokeWidth: strokeWidths[weight],
    });
}

export const ArrowClockwise = adapt(RotateCcw);
export const ArrowRight = adapt(ArrowRightIcon);
export const ArrowSquareOut = adapt(ExternalLink);
export const ArrowUpRight = adapt(ArrowUpRightIcon);
export const AppleLogo = adapt(Apple);
export const ArrowsLeftRight = adapt(ArrowLeftRight);
export const Atom = adapt(AtomIcon);
export const Bell = adapt(BellIcon);
export const Book = adapt(BookIconBase);
export const BookIcon = adapt(BookOpen);
export const Bookmark = adapt(BookmarkIcon);
export const BookmarkSimple = adapt(BookmarkIcon);
export const Browser = adapt(Monitor);
export const Calculator = adapt(CalculatorIcon);
export const Calendar = adapt(CalendarIcon);
export const CaretDown = adapt(ChevronDown);
export const CaretLeft = adapt(ChevronLeft);
export const CaretRight = adapt(ChevronRight);
export const ChartBar = adapt(BarChart3);
export const ChartLineUp = adapt(ChartNoAxesCombined);
export const ChartLine = adapt(ChartLineIcon);
export const ChartPie = adapt(ChartPieIcon);
export const ChartScatter = adapt(ChartScatterIcon);
export const Check = adapt(CheckIcon);
export const CheckCircle = adapt(CircleCheck);
export const Clock = adapt(ClockIcon);
export const CloudArrowDown = adapt(CloudDownload);
export const CloudArrowUp = adapt(CloudUpload);
export const Compass = adapt(CompassIcon);
export const Crosshair = adapt(CrosshairBase);
export const CrosshairIcon = adapt(CrosshairBase);
export const Database = adapt(DatabaseIcon);
export const DesktopTower = adapt(Monitor);
export const DeviceMobile = adapt(Smartphone);
export const DownloadSimple = adapt(Download);
export const DotsThree = adapt(Ellipsis);
export const Eye = adapt(EyeIcon);
export const EyeSlash = adapt(EyeOff);
export const Flag = adapt(FlagIcon);
export const Flame = adapt(FlameIcon);
export const Flask = adapt(FlaskConical);
export const FloppyDisk = adapt(Save);
export const Folder = adapt(FolderIconBase);
export const FolderIcon = adapt(FolderOpen);
export const Gauge = adapt(GaugeIcon);
export const Gear = adapt(Settings);
export const GearIcon = adapt(Settings);
export const Globe = adapt(GlobeIcon);
export const GraduationCapIcon = adapt(GraduationCap);
export const Info = adapt(InfoIcon);
export const Lightning = adapt(Zap);
export const ListChecks = adapt(ListChecksIcon);
export const MagnifyingGlass = adapt(Search);
export const Minus = adapt(MinusIcon);
export const MoonStars = adapt(MoonStar);
export const NotePencil = adapt(FilePenLine);
export const NotePencilIcon = adapt(FilePenLine);
export const Notebook = adapt(NotebookIcon);
export const Pause = adapt(PauseIcon);
export const Pencil = adapt(PencilIcon);
export const Planet = adapt(Orbit);
export const Play = adapt(PlayIcon);
export const PlayCircle = adapt(CirclePlay);
export const Plus = adapt(PlusIcon);
export const RocketLaunch = adapt(Rocket);
export const Share = adapt(ShareIcon);
export const Sparkle = adapt(Sparkles);
export const Spiral = adapt(Orbit);
export const SquaresFour = adapt(LayoutGrid);
export const Star = adapt(StarIcon);
export const StarFour = adapt(Sparkles);
export const Sun = adapt(SunIcon);
export const Timer = adapt(TimerIcon);
export const Trash = adapt(TrashIcon);
export const UploadSimple = adapt(Upload);
export const UserCircle = adapt(CircleUserRound);
export const Waveform = adapt(AudioWaveform);
export const X = adapt(XIcon);
