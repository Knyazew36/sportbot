import type { AdminUserDetail } from '@sportbot/api/entities/admin';
import type { ReactNode } from 'react';
import { Linking } from 'react-native';

import { formatDate, formatDateTime, NO_DATA } from '@/shared/lib/format';
import { WEEKDAYS } from '@/shared/lib/weekdays';
import { FactList, FactRow } from '@/shared/ui/kit/FactRow';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

const GENDER = { MALE: 'мужской', FEMALE: 'женский' } as const;

// Дни — с понедельника, как в настройках пользователя
const days = (values: number[]) =>
  WEEKDAYS.filter((d) => values.includes(d.value))
    .map((d) => d.short)
    .join(', ') || NO_DATA;

// Профиль строками «поле — значение»: всё, о чём спрашивают в поддержке
export const UserProfile = ({ user }: { user: AdminUserDetail }) => {
  const rows: [string, ReactNode][] = [
    ['id', user.id],
    ['Telegram id', user.telegramId ?? NO_DATA],
    ['MAX id', user.maxId ?? NO_DATA],
    [
      'Ник',
      user.telegramUrl ? (
        <Text
          key="nick"
          size="sm"
          accessibilityRole="link"
          className="font-sans-medium text-sb-ink underline"
          onPress={() => void Linking.openURL(user.telegramUrl!)}>
          @{user.username}
        </Text>
      ) : user.username ? (
        `@${user.username}`
      ) : (
        NO_DATA
      ),
    ],
    ['Пришёл', formatDateTime(user.createdAt)],
    ['Прошёл настройку', user.onboardedAt ? formatDate(user.onboardedAt) : 'нет'],
    ['Часовой пояс', user.timeZone],
    ['Пол', user.gender ? GENDER[user.gender] : NO_DATA],
    ['Дни тренировок', days(user.trainingDays)],
    ['Вопросы бота', user.questionsEnabled ? 'включены' : 'выключены'],
    ['Программа', user.activeProgram ?? NO_DATA],
    ['Своих программ', user.programs],
    ['Друзей', user.friends],
    ['Заявок в справочник', user.requests],
    ['Жалоб', user.complaints],
  ];

  return (
    <Tile className="py-1">
      <FactList>
        {rows.map(([label, value]) => (
          <FactRow key={label} label={label} value={value} />
        ))}
      </FactList>
    </Tile>
  );
};
