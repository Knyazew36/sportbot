import { useLayoutEffect } from 'react'

// Обе темы показываем рядом: тёмную задаёт класс на колонке, а светлую внутри тёмного корня вернуть нечем,
// поэтому на время страницы корень светлый
export const useLightRoot = () => {
  useLayoutEffect(() => {
    const root = document.documentElement
    const wasDark = root.classList.contains('dark')
    root.classList.remove('dark')
    return () => void root.classList.toggle('dark', wasDark)
  }, [])
}
