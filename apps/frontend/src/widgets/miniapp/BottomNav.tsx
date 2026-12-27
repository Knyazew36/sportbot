import { TabBar } from '@/shared/ui/kit/TabBar'

import type { NavBadges, NavItem } from './nav'

// Нижнее меню Mini App: разделы и счётчики поверх меню-острова из kit
export const BottomNav = ({ nav, badges }: { nav: NavItem[]; badges?: NavBadges }) => (
  <TabBar items={nav.map(item => ({ ...item, badge: badges?.[item.to] }))} />
)
