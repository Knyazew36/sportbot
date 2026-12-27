import type { Context } from 'telegraf';

import type { MessengerUser } from '../messenger.types';
import {
  TelegramLinkButton,
  TelegramPreCheckout,
  TelegramPreCheckoutResult,
  TelegramSuccessfulPayment,
  TelegramUserInfo,
  TelegramWebSession,
} from './telegram.types';

/**
 * Контракт между модулем Telegram и конкретным проектом.
 *
 * Модуль сам умеет: проверять initData, держать бота, вести вход/привязку через диплинки,
 * помнить, может ли бот писать пользователю. Но он не знает, как в проекте выдаются сессии,
 * как сливаются аккаунты и что делать с кнопками, которые проект шлёт в своих сообщениях.
 * Это проект реализует в своём классе-наследнике и передаёт в TelegramIntegrationModule.forRoot.
 *
 * Обязательные методы — abstract, необязательные имеют поведение по умолчанию.
 */
export abstract class TelegramAppAdapter {
  // ── Обязательные ────────────────────────────────────────────────────────

  /**
   * Выдать веб-сессию пользователю, который подтвердил вход кнопкой в чате бота.
   * Вызывается один раз на подтверждение; результат забирает браузер поллингом статуса.
   */
  public abstract issueWebSession(
    user: MessengerUser,
  ): Promise<TelegramWebSession>;

  /**
   * Привязать Telegram-аккаунт к веб-аккаунту targetUserId. Пользователь уже подтвердил это кнопкой.
   *
   * @param existingUser пользователь, у которого этот telegramId уже записан (например, заходил
   *   в мини-приложение раньше). Проект решает: слить его в target, отказать или что-то ещё.
   *   null — telegramId свободен, достаточно записать его в target.
   * @returns итоговый пользователь, у которого теперь стоит telegramId.
   * @throws Error с понятным пользователю текстом — модуль покажет его в чате.
   */
  public abstract linkAccount(params: {
    targetUserId: number;
    telegramUser: TelegramUserInfo;
    existingUser: MessengerUser | null;
  }): Promise<MessengerUser>;

  /**
   * Как назвать веб-аккаунт в вопросе «Привязать Telegram к аккаунту …?» — обычно email.
   * Показ, к какому аккаунту идёт привязка, — защита от фишинга чужой ссылкой привязки.
   */
  public abstract describeAccount(userId: number): Promise<string | null>;

  // ── Необязательные ──────────────────────────────────────────────────────

  /** Текст приветствия бота (на /start без payload и на любое сообщение). */
  public welcomeText(): string {
    return '👋 Добро пожаловать! Приложение открывается по кнопке ниже. Сюда же будут приходить уведомления — не блокируйте бота.';
  }

  /** Картинка над приветствием (https-адрес); null — приветствие текстом. */
  public welcomePhotoUrl(): string | null {
    return null;
  }

  /** Дополнительные кнопки-ссылки в приветствии (сайт, веб-кабинет и т.п.). */
  public welcomeLinks(): TelegramLinkButton[] {
    return [];
  }

  /** Кнопка возврата туда, откуда начали вход; null — кнопки нет. */
  public loginReturnLink(): TelegramLinkButton | null {
    return null;
  }

  /**
   * Callback-кнопки проекта в приветствии (по одной в ряд); нажатие придёт в onCallback с этим payload.
   * user — кому показываем (null — аккаунта ещё нет): кнопки могут зависеть от прав.
   */

  public welcomeCallbacks(
    _user: MessengerUser | null,
  ): { text: string; payload: string }[] {
    return [];
  }

  /**
   * /start без диплинка входа/привязки (payload — свой, например приглашение в друзья).
   * @returns true — обработано; false — модуль покажет приветствие.
   */

  public async onStart(
    _ctx: Context,
    _user: MessengerUser,
    _payload: string | undefined,
  ): Promise<boolean> {
    return false;
  }

  /**
   * Команда `/имя` (кроме /start). command — без слэша и без @бота.
   * @returns true — обработано; false — сообщение уйдёт в onMessage.
   */

  public async onCommand(
    _ctx: Context,
    _user: MessengerUser,
    _command: string,
  ): Promise<boolean> {
    return false;
  }

  /**
   * Нажатие callback-кнопки, которую модуль не распознал (кнопки проекта: опросы и т.п.).
   * @returns true — обработано; false — модуль ответит, что кнопка устарела.
   */

  public async onCallback(
    _ctx: Context,
    _user: MessengerUser | null,
  ): Promise<boolean> {
    return false;
  }

  /**
   * Текстовое сообщение пользователя боту (например, ждём комментарий к опросу).
   * @returns true — обработано; false — модуль ответит приветствием.
   */

  public async onMessage(
    _ctx: Context,
    _user: MessengerUser | null,
  ): Promise<boolean> {
    return false;
  }

  // ── Оплата звёздами ─────────────────────────────────────────────────────

  /**
   * Telegram спрашивает перед списанием звёзд: можно ли принять этот счёт (payload выдал проект).
   * Проект без платежей не переопределяет — любой счёт отклоняется.
   */

  public async onPreCheckout(
    _query: TelegramPreCheckout,
  ): Promise<TelegramPreCheckoutResult> {
    return { ok: false, error: 'Оплата недоступна' };
  }

  /** Звёзды списаны. Вызывается и при повторной доставке апдейта — обработка должна быть идемпотентной. */

  public async onSuccessfulPayment(
    _payment: TelegramSuccessfulPayment,
  ): Promise<void> {}
}
