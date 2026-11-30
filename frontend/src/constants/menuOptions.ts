import { routes } from '../routes/routes'
import type { NavMenuOption } from '../types/interfaces/navigation.interface'

export const headerNavOptions: NavMenuOption[] = [
  { label: 'Створити пост', key: routes.CREATE_POST },
  { label: 'Про нас', key: routes.ABOUT },
  { label: 'Контакти', key: routes.CONTACT },
]

export const menuOptions: NavMenuOption[] = [
  ...headerNavOptions,
  { label: 'Збережені', key: routes.SAVED_POSTS },
  { label: 'Правила спільноти', key: routes.TERMS },
  { label: 'Конфіденційність', key: routes.PRIVACY },
]
