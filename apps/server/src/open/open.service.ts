import { Injectable, Logger } from '@nestjs/common';

import { botAppLink, botStartLink } from '@/bot';

const ANDROID_PACKAGE = 'ru.sportbot.app';
const RUSTORE_URL = `https://www.rustore.ru/catalog/app/${ANDROID_PACKAGE}`;

type Link = { text: string; url: string | undefined };

/** HTML страницы-развилки. Без скриптов: только ссылки, поэтому работает и во встроенных браузерах. */
@Injectable()
export class OpenService {
  private readonly logger = new Logger(`🔗 ${OpenService.name}`);

  public page(to?: string, userAgent?: string): string {
    // Сам код и токен в лог не пишем: по ним открывают чужие приглашения и программы
    this.logger.debug(`Открыта развилка: ${to?.split('_')[0] ?? 'возврат'}`);
    const links: Link[] = [
      {
        text: to ? 'Открыть в приложении' : 'Вернуться в приложение',
        url: this.appLink(userAgent, to),
      },
      ...(to ? this.messengerLinks(to) : []),
      ...(to ? [{ text: 'Скачать из RuStore', url: RUSTORE_URL }] : []),
    ];
    return this.html(links.filter((link) => link.url));
  }

  /**
   * Android: intent:// с пакетом — ссылку получит только наше приложение, чужое с той же схемой
   * sportbot:// не перехватит код приглашения; приложения нет — откроется RuStore
   */
  private appLink(userAgent: string | undefined, to?: string): string {
    const path = `open${to ? `?to=${to}` : ''}`;
    if (!/Android/i.test(userAgent ?? '')) return `sportbot://${path}`;
    const fallback = encodeURIComponent(RUSTORE_URL);
    return `intent://${path}#Intent;scheme=sportbot;package=${ANDROID_PACKAGE};S.browser_fallback_url=${fallback};end`;
  }

  private messengerLinks(to: string): Link[] {
    // Приглашение принимают в чате с ботом, программу смотрят в мини-приложении
    const build = to.startsWith('fr_') ? botStartLink : botAppLink;
    return [
      { text: 'Открыть в Telegram', url: build('TELEGRAM', to) },
      { text: 'Открыть в MAX', url: build('MAX', to) },
    ];
  }

  private html(links: Link[]): string {
    const buttons = links
      .map((link) => `<a href="${link.url}">${link.text}</a>`)
      .join('\n');
    return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Спортбот</title>
<style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:24px;box-sizing:border-box;font-family:system-ui,sans-serif;background:#fff8f1;color:#0a0a0a}
h1{margin:0 0 12px;text-align:center}
a{display:block;max-width:360px;width:100%;margin:0 auto;box-sizing:border-box;padding:16px;text-align:center;border:2px solid #0a0a0a;border-radius:14px;color:inherit;text-decoration:none;font-weight:600}
a:first-of-type{background:#006eff;color:#fff8f1}
@media (prefers-color-scheme:dark){body{background:#070d1a;color:#fff8f1}a{border-color:#fff8f1}}
</style>
</head>
<body>
<h1>Спортбот</h1>
${buttons}
</body>
</html>`;
  }
}
