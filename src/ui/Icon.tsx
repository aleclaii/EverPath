import {
  Activity, ArrowLeft, BookOpen, BookOpenText, Brain, BriefcaseBusiness, Check, ChevronDown, ChevronRight, CircleHelp,
  Coins, Compass, Dices, DoorOpen, Dumbbell, Ellipsis, Film, Flower2, FolderOpen, Gamepad2, GitBranch, Globe, GraduationCap, Heart,
  HeartPulse, Landmark, Leaf, ListFilter, LockKeyhole, Menu, Mic, Music, PanelsTopLeft, Plus, Scale, ShieldCheck,
  ShoppingBag, Smile, Sparkles, Sprout, Star, Stethoscope, Store, Sun, Ticket, Trees, TriangleAlert, Trophy, Users, Wallet, X,
  type LucideIcon,
} from 'lucide-react'

/** Icon names used by the UI and by action/activity data. Unknown names render a leaf. */
const icons: Record<string, LucideIcon> = {
  // Navigation and controls
  life: PanelsTopLeft, activities: Compass, menu: Menu, help: CircleHelp, folder: FolderOpen, journal: BookOpenText,
  plus: Plus, right: ChevronRight, more: Ellipsis, down: ChevronDown, back: ArrowLeft, x: X, check: Check, lock: LockKeyhole,
  filter: ListFilter, dice: Dices, branch: GitBranch, trophy: Trophy, alert: TriangleAlert,
  // Stats
  happiness: Smile, health: HeartPulse, smarts: Brain, looks: Sparkles, discipline: ShieldCheck, karma: Leaf, stress: Activity,
  // Actions and activities
  people: Users, briefcase: BriefcaseBusiness, wallet: Wallet, book: BookOpen, grad: GraduationCap, heart: Heart,
  fitness: Dumbbell, flower: Flower2, tree: Trees, game: Gamepad2, music: Music, film: Film, travel: Globe,
  medical: Stethoscope, star: Star, mic: Mic, scale: Scale, ticket: Ticket, sprout: Sprout, door: DoorOpen, sun: Sun,
  bank: Landmark, bag: ShoppingBag, coins: Coins, shop: Store,
}

export function Icon({name, size = 19}: {name: string; size?: number}) {
  const Glyph = icons[name] || Leaf
  return <Glyph size={size} strokeWidth={1.8} aria-hidden="true" />
}
