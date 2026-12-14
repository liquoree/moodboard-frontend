# Moodboard Frontend

Клиент для Moodboard: React + TypeScript + Vite + SCSS Modules. Минималистичный интерфейс с голубым акцентом, masonry-лента и отдельные маршруты для всех страниц технического задания. Все данные поступают из FastAPI; демоданные не используются.

## 1. Подготовка

Клонируйте репозиторий и перейдите в каталог проекта. Требуется **Node.js 22 LTS (или Node.js >=20.19)** и npm. Для работы API должен быть запущен бэкенд Moodboard из отдельного репозитория.

### Windows — PowerShell

Откройте терминал в каталоге фронтенда:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

### Linux — bash

```bash
npm install
cp .env.example .env.local
npm run dev
```

Откройте **http://127.0.0.1:5173**.

## 2. Запуск бэкенда

Перейдите в корень клонированного `moodboard-backend`. Убедитесь, что Docker запущен и присутствует корректный `.env.deploy` (пример — `env.deploy.example`). Значения `POSTGRES_PASSWORD` и пароля в `POSTGRES_DSN` должны совпадать.

**Windows — PowerShell** (при первом запуске настройте переменные в `.env.deploy`):

```powershell
Copy-Item env.deploy.example .env.deploy
# отредактируйте пароли и jwt_secret_key в .env.deploy

docker compose --env-file .env.deploy -f compose.deploy.yml up --build -d
```

**Linux — bash:**

```bash
cp env.deploy.example .env.deploy
# отредактируйте пароли и jwt_secret_key в .env.deploy

docker compose --env-file .env.deploy -f compose.deploy.yml up --build -d
```

Если `.env.deploy` уже создан, **не копируйте пример поверх него**, просто запустите команду Docker. Проверка: **http://127.0.0.1:8000/health/ready**, Swagger: **http://127.0.0.1:8000/docs**.

В `.env.deploy` разрешите CORS для адресов Vite:

```dotenv
CORS_ORIGINS=["http://127.0.0.1:5173","http://localhost:5173"]
```

В `.env.local` фронтенда:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

После изменения `.env.local` перезапустите `npm run dev`. При изменении переменных бэкенда пересоздайте соответствующие контейнеры, **не удаляя тома PostgreSQL**.

## 3. Все маршруты из ТЗ

| Экран                         | Маршрут                      | Доступ                      |
| ----------------------------- | ---------------------------- | --------------------------- |
| Лента и поиск                 | `/` и `/?q=...`              | Все                         |
| Карточка изображения          | `/cards/:cardId`             | Все                         |
| Список тегов                  | `/tags`                      | Все                         |
| Карточки по тегу              | `/tags/:name`                | Все                         |
| Загрузка изображения с кропом | `/upload`                    | После входа                 |
| Мои карточки                  | `/my/cards`                  | После входа                 |
| Коллекции                     | `/collections`               | Все (приватные — владельцу) |
| Конкретная коллекция          | `/collections/:collectionId` | По правам доступа           |
| Профиль                       | `/profile/:username`         | Все                         |
| Вход                          | `/login`                     | Все                         |
| Регистрация                   | `/register`                  | Все                         |
| Редактирование карточки       | `/cards/:cardId/edit`        | Автор                       |
| Редактирование профиля        | `/profile/edit`              | После входа                 |

У каждого экрана **свой URL**; React Router управляет переходами без перезагрузки. Визуально похожие страницы могут переиспользовать одни и те же компоненты.

## 4. Модульная архитектура

```text
src/
├── app/                     # роутер, общий layout и шапка
├── modules/
│   ├── auth/
│   ├── cards/
│   ├── collections/
│   ├── feed/
│   ├── profile/
│   ├── tags/
│   └── upload/
├── shared/
│   ├── api/                 # HTTP-клиент, токены, адреса медиа
│   ├── config/              # константы маршрутов
│   ├── lib/                 # функции без UI
│   ├── styles/              # переменные, миксины и общий SCSS
│   └── ui/                  # библиотека универсальных компонентов
└── main.tsx
```

Внутри модуля:

```text
modules/cards/
├── api/                     # запросы к FastAPI
├── components/              # компоненты модуля
├── pages/                   # страницы модуля
├── types/                   # доменные TypeScript-типы
└── index.ts                 # публичный интерфейс модуля
```

**Правило:** код одного модуля может использовать другой **только через `@/modules/<имя>`** (его `index.ts`). Запрещены обращения вида `@/modules/cards/components/CardTile`. Для проверки предусмотрена команда `npm run check:architecture`.

SCSS оформлен через `*.module.scss`; общие токены находятся в `src/shared/styles/_tokens.scss`, миксины — в `_mixins.scss`. Не используйте устаревший `@import`, только `@use`.

## 5. Проверки

```bash
npm run check:architecture
npm run typecheck
npm run lint
npm run test
npm run build
```

Или всё сразу:

```bash
npm run check
```

Для production-предпросмотра локального бандла: `npm run preview`.

## 6. Коммиты и ветка

Если репозиторий фронтенда уже инициализирован и склонирован, создайте отдельную ветку:

```bash
git switch -c feat/modular-frontend-foundation
```

После переноса содержимого архива в корень проекта и проверок:

```bash
git add .
git commit -m "feat(frontend): add modular React application with routed pages"
git push -u origin feat/modular-frontend-foundation
```

Вместе с исходниками следует сохранить сгенерированный `package-lock.json`. Файлы `.env.local` и `node_modules/` не добавляйте в Git.

## 7. Что реализовано и что проверить вручную

Все обязательные маршруты и базовые действия реализованы: регистрация/вход, лента, поиск по карточкам, теги, детальная карточка, лайки, сохранение в коллекцию, загрузка с выбором области, редактирование/удаление своих карточек, управление коллекциями и профиль с аватаром.

Перед демонстрацией пройдите реальный сценарий от регистрации до публикации и коллекции. В этой среде недоступна установка npm-пакетов, поэтому сборку, браузерный интерфейс и интеграцию с запущенным бэкендом требуется проверить командами выше на вашей машине. Ограничения API: сервер отдаёт карточки по времени создания, поэтому дополнительные алгоритмы сортировки не добавлялись; состояние «уже поставил лайк» сервер не возвращает в `CardPublic`, поэтому эта кнопка получает подтверждённое состояние после нажатия.
