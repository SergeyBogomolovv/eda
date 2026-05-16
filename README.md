# Food Delivery Coursework

Учебный MVP сервиса заказа и доставки еды.

## Backend

```bash
cd backend
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

API health check: `http://127.0.0.1:8000/api/health/`.

### Демо-данные

Заполнить локальную SQLite базу тестовыми пользователями, ресторанами, блюдами с URL-картинками, курьерами и промокодом:

```bash
cd backend
source .venv/bin/activate
python manage.py migrate
python manage.py seed_demo_data
```

Команду можно запускать повторно: она обновляет демо-данные без ручного ввода через админку.

Демо-доступы после заполнения:

- админ: `admin@example.com` / `admin12345`
- пользователь: `user@example.com` / `user12345`
- пользователь: `anna@example.com` / `user12345`

Выдать роль администратора существующему пользователю по email:

```bash
python manage.py make_admin user@example.com
```

Выдать роль администратора и права superuser для Django admin:

```bash
python manage.py make_admin user@example.com --superuser
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite по умолчанию запускает приложение на `http://localhost:5173/`.

## Проверка проекта

Backend:

```bash
cd backend
source .venv/bin/activate
python manage.py check
python manage.py test
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Ограничения MVP

- Оплата только при получении, без реального платежного шлюза.
- Карт и GPS нет, трекинг заказа текстовый.
- Изображения ресторанов и блюд хранятся как URL в базе.
- Симуляция статусов выполняется через кнопку/API, без фонового worker.
