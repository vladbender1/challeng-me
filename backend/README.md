# Backend

## Локальный запуск

1. Создайте базу PostgreSQL с именем `challenges`.
2. Выполните `schema.sql` в этой базе.
3. Скопируйте `.env.example` в `.env` и укажите пароль PostgreSQL в `PGPASSWORD`.
4. В каталоге `backend/` выполните `npm ci`, затем `npm run dev`.

Файл `.env` содержит локальные настройки подключения и не должен попадать в Git. На новом компьютере создайте его заново по `.env.example`.
