import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { CreateNewsDto } from '../../generated/model'
import {
  newsControllerAudience,
  newsControllerList,
  newsControllerSend,
  newsControllerTest,
} from '../../generated/news/news'

import type { NewsValues } from './model/schemas'

export const newsKeys = {
  list: ['news', 'list'] as const,
  audience: ['news', 'audience'] as const,
}

// Пустые поля кнопки-ссылки не отправляем
const toDto = ({ text, openApp, linkText, linkUrl }: NewsValues): CreateNewsDto => ({
  text,
  openApp,
  ...(linkUrl ? { linkText, linkUrl } : {}),
})

/** Пока рассылка идёт, счётчики обновляются сами */
export const useNewsList = () =>
  useQuery({
    queryKey: newsKeys.list,
    queryFn: () => newsControllerList(),
    staleTime: 0,
    refetchInterval: query => (query.state.data?.some(n => !n.finishedAt) ? 3000 : false),
  })

export const useNewsAudience = () =>
  useQuery({
    queryKey: newsKeys.audience,
    queryFn: () => newsControllerAudience(),
    staleTime: 0,
  })

export const useTestNews = () =>
  useMutation({
    mutationFn: (values: NewsValues) => newsControllerTest(toDto(values)),
    meta: { successMessage: 'Отправил тебе в бота', inlineFieldErrors: true },
  })

export const useSendNews = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: NewsValues) => newsControllerSend(toDto(values)),
    meta: { successMessage: 'Рассылка пошла', inlineFieldErrors: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: newsKeys.list }),
  })
}
