# Экзамент+ — Frontend

Отдельная папка веб-интерфейса проекта. React, TypeScript и Vite.

## Запуск

Требуется Node.js 20 или новее.

```bash
npm install
npm run dev
```

Откройте адрес, который напечатает Vite (по умолчанию `http://localhost:5173`).

## Подключение к Backend

По умолчанию запросы `/api` проксируются через Vite на `http://localhost:8080`.

Если backend работает по другому адресу, создайте файл `.env` в этой папке и задайте:

```env
VITE_API_BASE=http://localhost:8080/api
```

## Production-сборка

```bash
npm run build
npm run preview
```

Сборка создаётся в `dist/`.
