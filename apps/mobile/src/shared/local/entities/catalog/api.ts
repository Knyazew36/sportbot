import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import type { ExerciseCreateValues, ExerciseFilter, StretchFilter, StretchFormValues } from '@sportbot/api/entities/catalog';
import {
  catalogControllerExercise,
  catalogControllerExercises,
  catalogControllerJoints,
  catalogControllerMuscles,
  catalogControllerStretch,
  catalogControllerStretches,
} from '@sportbot/api/generated/catalog/catalog';

import { useIsGuest } from '@/shared/api';
import { type LocalDb, useLocalDb } from '@/shared/db';

import { LOCAL_ROOT, useLocalQuery } from '../../local-query';
import {
  readExercise,
  readExercisePage,
  readJoints,
  readMuscles,
  readStretch,
  readStretchPage,
} from './read-catalog';
import { createLocalExercise, createLocalStretch } from './write-catalog';
import { useLocalMutation } from '../../local-mutation';

// Как PAGE_SIZE в пакете: страница выдачи та же, что у сервера
const PAGE_SIZE = 30;

// У гостя сервера нет: пока справочник не в базе, это пустой список, а не ошибка запроса
const EMPTY_PAGE = {
  items: [],
  meta: { total: 0, page: 1, limit: PAGE_SIZE, totalPages: 0, hasNextPage: false, hasPrevPage: false },
};

const nextPage = (last: { meta?: { page: number; hasNextPage: boolean } }) =>
  last.meta?.hasNextPage ? last.meta.page + 1 : undefined;

/** Мышцы справочника сверху вниз по телу — кнопки фильтра */
export const useMuscles = () =>
  useLocalQuery({ key: ['catalog', 'muscles'], read: readMuscles, fallback: () => catalogControllerMuscles() });

/** Суставы — зоны ограничений */
export const useJoints = () =>
  useLocalQuery({ key: ['catalog', 'joints'], read: readJoints, fallback: () => catalogControllerJoints() });

/** Упражнения справочника и свои черновики, страницами — из базы, а до первого синка с сервера */
export const useCatalogExercises = (filter: ExerciseFilter, enabled = true) => {
  const db = useLocalDb();
  const guest = useIsGuest();
  return useInfiniteQuery({
    queryKey: [LOCAL_ROOT, db ? 'db' : 'rest', 'catalog', 'exercises', filter],
    queryFn: async ({ pageParam }) =>
      (db && readExercisePage(db, filter, pageParam, PAGE_SIZE)) ??
      (guest ? EMPTY_PAGE : catalogControllerExercises({ ...filter, page: pageParam, limit: PAGE_SIZE })),
    // Читает базу телефона: без этого react-query без сети ставит запрос на паузу — вечный скелетон
    networkMode: 'offlineFirst',
    enabled: enabled && (!guest || !!db),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: Infinity,
    // Смена фильтра не мигает пустым списком
    placeholderData: keepPreviousData,
  });
};

export const useCatalogStretches = (filter: StretchFilter, enabled = true) => {
  const db = useLocalDb();
  const guest = useIsGuest();
  return useInfiniteQuery({
    queryKey: [LOCAL_ROOT, db ? 'db' : 'rest', 'catalog', 'stretches', filter],
    queryFn: async ({ pageParam }) =>
      (db && readStretchPage(db, filter, pageParam, PAGE_SIZE)) ??
      (guest ? EMPTY_PAGE : catalogControllerStretches({ ...filter, page: pageParam, limit: PAGE_SIZE })),
    // Читает базу телефона: без этого react-query без сети ставит запрос на паузу — вечный скелетон
    networkMode: 'offlineFirst',
    enabled: enabled && (!guest || !!db),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: Infinity,
    placeholderData: keepPreviousData,
  });
};

export const useCatalogExercise = (id: number) =>
  useLocalQuery({
    key: ['catalog', 'exercise', id],
    read: (db) => readExercise(db, id),
    fallback: () => catalogControllerExercise(id),
  });

export const useCatalogStretch = (id: number) =>
  useLocalQuery({
    key: ['catalog', 'stretch', id],
    read: (db) => readStretch(db, id),
    fallback: () => catalogControllerStretch(id),
  });

/** Запись своего гостем — в базу телефона; экраны перечитает синк по изменению таблицы */
const useCreateLocal = <V>(create: (db: LocalDb, values: V) => { id: number; name: string }) => {
  const db = useLocalDb();
  return useLocalMutation({
    mutationFn: async (values: V) => {
      if (!db) throw new Error('База ещё открывается');
      return create(db, values);
    },
    // Итог показывает шторка создания экраном «Сохранено»
    meta: { skipSuccessToast: true },
  });
};

export const useCreateLocalExercise = () => useCreateLocal<ExerciseCreateValues>(createLocalExercise);

export const useCreateLocalStretch = () => useCreateLocal<StretchFormValues>(createLocalStretch);
