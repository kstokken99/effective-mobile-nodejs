# User Management Service

Сервис управления пользователями на Express + TypeScript.

## Стек

- **Runtime:** Node.js 20+
- **Фреймворк:** Express
- **ORM:** Drizzle ORM
- **БД:** SQLite (better-sqlite3)
- **Аутентификация:** JWT (jsonwebtoken + bcryptjs)
- **Валидация:** Zod
- **Тесты:** Vitest + Supertest
- **Линтер/Форматтер:** ESLint + Prettier
- **Git hooks:** Husky + lint-staged

## Быстрый старт

```bash
# Установка зависимостей
npm install

# Копирование переменных окружения
cp .env.example .env

# Создание схемы БД
npm run db:migrate

# Создание администратора
npm run seed

# Запуск в режиме разработки
npm run dev
```

## Переменные окружения

| Переменная       | Значение по умолчанию | Описание            |
| ---------------- | --------------------- | ------------------- |
| `PORT`           | `3000`                | Порт сервера        |
| `DATABASE_PATH`  | `./data/users.db`     | Путь к файлу SQLite |
| `JWT_SECRET`     | —                     | Секретный ключ JWT  |
| `JWT_EXPIRES_IN` | `7d`                  | Срок жизни токена   |

## API

### Auth

| Метод  | Путь             | Описание                        |
| ------ | ---------------- | ------------------------------- |
| `POST` | `/auth/register` | Регистрация нового пользователя |
| `POST` | `/auth/login`    | Вход, получение JWT             |

### Users (требуется JWT в заголовке `Authorization: Bearer <token>`)

| Метод   | Путь               | Доступ | Описание                                             |
| ------- | ------------------ | ------ | ---------------------------------------------------- |
| `GET`   | `/users/:id`       | Все    | Получить пользователя по ID (только свой или админ)  |
| `GET`   | `/users/`          | Admin  | Список пользователей с пагинацией (`page`, `limit`)  |
| `PATCH` | `/users/:id/block` | Все    | Заблокировать пользователя (себя или админ — любого) |
| `PATCH` | `/users/:id`       | Все    | Обновить профиль (свои `fullName`, `birthDate`)      |

### Health

| Метод | Путь      | Описание                   |
| ----- | --------- | -------------------------- |
| `GET` | `/health` | Проверка работоспособности |

## Примеры

```bash
# Регистрация
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"John Doe","birthDate":"1990-01-15","email":"john@example.com","password":"secret123"}'

# Вход
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"secret123"}'

# Получение пользователя по ID
curl http://localhost:3000/users/1 \
  -H "Authorization: Bearer <token>"

# Список пользователей (admin)
curl "http://localhost:3000/users/?page=1&limit=10" \
  -H "Authorization: Bearer <admin_token>"

# Блокировка пользователя
curl -X PATCH http://localhost:3000/users/1/block \
  -H "Authorization: Bearer <token>"
```
