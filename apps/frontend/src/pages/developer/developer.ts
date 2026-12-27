import { BotIcon, MonitorSmartphoneIcon, PencilRulerIcon, WorkflowIcon } from 'lucide-react'

export const KM_TEAM_URL = 'https://km-team.ru/'
export const TELEGRAM_HANDLE = '@Knyaz_sv'
export const TELEGRAM_URL = 'https://t.me/Knyaz_sv'

export const SERVICES = [
  {
    title: 'Боты и Mini App',
    icon: BotIcon,
    text: 'Telegram, MAX, VK: запись, оплата, личные кабинеты прямо в мессенджере.',
  },
  {
    title: 'Веб и мобильные приложения',
    icon: MonitorSmartphoneIcon,
    text: 'Сайты, кабинеты, SaaS, приложения для iOS и Android.',
  },
  {
    title: 'Автоматизация и AI',
    icon: WorkflowIcon,
    text: 'Интеграции с CRM, сценарии в n8n, AI-ассистенты, которые снимают рутину.',
  },
  {
    title: 'Дизайн и поддержка',
    icon: PencilRulerIcon,
    text: 'UI/UX, развитие и сопровождение после запуска.',
  },
] as const
