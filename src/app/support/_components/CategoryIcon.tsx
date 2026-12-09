import React from 'react';
import {
  BookOpen,
  Compass,
  CircleHelp,
  CreditCard,
  FileText,
  LayoutGrid,
  LifeBuoy,
  Mail,
  RotateCcw,
  Settings,
  ShieldCheck,
  User,
  type LucideIcon,
} from 'lucide-react';

/**
 * Lucide icons the support pages can draw, keyed by the name an editor picks in
 * the Studio (supportCategory.icon). Only these are imported, so the bundle does
 * not carry the whole library. Keep in step with SUPPORT_CATEGORY_ICONS in
 * fluxline-pro-cms. Until the DSM ships an Icon component, this is the one place
 * support icons come from.
 */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  user: User,
  'credit-card': CreditCard,
  'rotate-ccw': RotateCcw,
  'layout-grid': LayoutGrid,
  'life-buoy': LifeBuoy,
  'book-open': BookOpen,
  'shield-check': ShieldCheck,
  mail: Mail,
  settings: Settings,
  'file-text': FileText,
  'circle-help': CircleHelp,
};

export default function CategoryIcon({ name }: { name: string }) {
  const Icon = CATEGORY_ICONS[name] ?? CircleHelp;
  return <Icon size={22} strokeWidth={1.8} aria-hidden='true' focusable='false' />;
}
