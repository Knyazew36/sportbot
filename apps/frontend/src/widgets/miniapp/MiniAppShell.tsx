import { Outlet, useLocation, useNavigate } from 'react-router'

import { type ReactNode, useCallback, useEffect, useState } from 'react'

import { cn } from '@/shared/lib/utils'
import { showBackButton } from '@/shared/miniapp'
import { ScreenChromeProvider } from '@/shared/ui/kit/screen-chrome'
import { UndoBar } from '@/shared/ui/kit/UndoBar'

import { BottomNav } from './BottomNav'
import { backTarget, isFocusRoute, isLiveHidden, isSectionRoot, type NavBadges, type ShellNav } from './nav'

type MiniAppShellProps = {
  nav: ShellNav
  /** Счётчики на пунктах меню по их `to` */
  badges?: NavBadges
  /** Живая полоса идущей тренировки (LiveWorkoutBar). Слотом: превью макетов обходится без запросов */
  liveBar?: ReactNode
  className?: string
}

// Оболочка Mini App: телефонная колонка на бумаге с зерном, экран и нижнее меню
export const MiniAppShell = ({ nav, badges, liveBar, className }: MiniAppShellProps) => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searchFocused, setSearchFocused] = useState(false)
  const [onBack, setOnBackState] = useState<(() => void) | null>(null)
  // Функцию в useState кладём через обёртку, иначе React вызовет её как апдейтер
  const setOnBack = useCallback((next: (() => void) | null) => setOnBackState(() => next), [])
  const navVisible = !isFocusRoute(nav, pathname) && !searchFocused
  const sectionRoot = isSectionRoot(nav, pathname)
  const backTo = backTarget(nav, pathname)

  // Системная «Назад» мессенджера — шаг назад внутри приложения (frontend-tz, раздел 6). На корне раздела её нет,
  // пока поверх него не открыта подстраница со своим onBack
  useEffect(() => {
    if (sectionRoot && !onBack) return
    const hide = showBackButton(() => {
      if (onBack) onBack()
      else if (backTo) navigate(backTo, { replace: true })
      else navigate(-1)
    })
    return hide || undefined
  }, [sectionRoot, backTo, onBack, navigate])

  return (
    <div
      className={cn(
        'sb bg-background text-foreground relative mx-auto flex min-h-svh w-full max-w-[440px] flex-col pt-(--sb-top-inset) transition-[padding-top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        className,
      )}
    >
      {/* Полоса под кнопками Telegram в fullscreen: контент уезжает под неё, а не под «Закрыть» */}
      <div className='bg-background fixed inset-x-0 top-0 z-40 mx-auto h-(--sb-top-inset) max-w-[440px]' />
      {!isLiveHidden(nav, pathname) && liveBar}
      {/* Зерно бумаги */}
      <div className='sb-grain pointer-events-none fixed inset-0 z-50 mx-auto max-w-[440px] opacity-[0.07] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-screen' />
      <ScreenChromeProvider value={{ navVisible, setSearchFocused, setOnBack }}>
        <div className='flex flex-1 flex-col'>
          <Outlet />
        </div>
        <UndoBar />
      </ScreenChromeProvider>
      {navVisible && (
        <BottomNav
          nav={nav.items}
          badges={badges}
        />
      )}
    </div>
  )
}
