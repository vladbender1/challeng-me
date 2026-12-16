# Challenges

Учебный проект веб-приложения для челленджей. Фронтенд находится в `frontend/`, API на Express и PostgreSQL — в `backend/`.

## Локальный запуск

1. Установите Node.js 22 и PostgreSQL.
2. Создайте базу `challenges` и выполните в ней `backend/schema.sql`.
3. В `backend/` скопируйте `.env.example` в `.env`, укажите пароль PostgreSQL в `PGPASSWORD` и выполните `npm ci`.
4. В `backend/` запустите `npm run dev`.
5. В `frontend/` выполните `npm ci` и `npm run dev`.

## Продолжение обучения

`AGENTS.md` содержит программу обучения, правила наставничества и актуальный прогресс. `CLAUDE.md` хранит исходный план и исторические записи занятий с Claude. `backend-learning-examples.md` содержит пример учебного диалога.
