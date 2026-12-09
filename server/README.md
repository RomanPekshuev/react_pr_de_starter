# Бэкенд для магазина обуви «Шаг вперёд»

REST API на Node.js + Express + Sequelize + PostgreSQL.

## Стек
- Node.js
- Express
- Sequelize
- PostgreSQL

## Установка
1. `npm install`
2. Создать БД `de_store` в PostgreSQL
3. Скопировать `.env.example` в `.env` и заполнить данные
4. `node src/seed.js` — заполнить базу тестовыми данными
5. `npm run dev` — запустить сервер

## API эндпоинты
- POST `/api/auth/login` — вход по логину
- GET `/api/categories` — список категорий
- GET `/api/products` — каталог с фильтрами и скидками
- GET `/api/products/:id` — один товар
- GET `/api/orders` — список заказов (требует `x-user-id`)
- POST `/api/orders` — создание заказа
- PATCH `/api/orders/:id` — отмена заказа
- DELETE `/api/orders/:id` — удаление (только админ)

## Тестовые данные
- Логины: `client1`, `manager1`, `admin1`
- Товар с id:1 имеет заказ в прошлом месяце → без скидки