# User Guide

Этот файл описывает минимальные шаги, чтобы скачать проект, запустить его локально, добавить тестовые данные и выдать пользователю права администратора.

## Что нужно установить

Перед запуском установите:

- Python 3.12 или новее;
- Node.js 20 или новее;
- Git;
- терминал: Terminal на macOS или PowerShell на Windows.

Проект запускается локально: backend работает на `http://127.0.0.1:8000`, frontend работает на `http://localhost:5173`.

## 1. Скачать проект

macOS:

```bash
git clone https://github.com/SergeyBogomolovv/eda.git
cd eda
```

Windows PowerShell:

```powershell
git clone https://github.com/SergeyBogomolovv/eda.git
cd eda
```

Если проект нужно выложить в свой GitHub-репозиторий, после клонирования замените `origin` на адрес своего репозитория.

macOS:

```bash
git remote set-url origin <URL_вашего_репозитория>
git remote -v
```

Windows PowerShell:

```powershell
git remote set-url origin <URL_вашего_репозитория>
git remote -v
```

После команды `git remote -v` в выводе должен быть адрес вашего репозитория. Затем проект можно отправить к себе:

```bash
git push -u origin main
```

Если основная ветка называется `master`, используйте:

```bash
git push -u origin master
```

## 2. Запуск backend на macOS

Перейдите в папку backend:

```bash
cd backend
```

Создайте виртуальное окружение Python. Оно хранит зависимости проекта отдельно от системы:

```bash
python3 -m venv .venv
```

Активируйте окружение:

```bash
source .venv/bin/activate
```

Установите зависимости backend:

```bash
pip install -r requirements.txt
```

Создайте таблицы SQLite:

```bash
python manage.py migrate
```

Заполните базу тестовыми данными:

```bash
python manage.py seed_demo_data
```

Запустите backend:

```bash
python manage.py runserver
```

Проверка: откройте `http://127.0.0.1:8000/api/health/`. Должен вернуться JSON со статусом `ok`.

## 3. Запуск backend на Windows

Перейдите в папку backend:

```powershell
cd backend
```

Создайте виртуальное окружение Python:

```powershell
py -m venv .venv
```

Активируйте окружение:

```powershell
.\.venv\Scripts\Activate.ps1
```

Если PowerShell запрещает запуск скрипта активации, выполните один раз:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

После этого повторите активацию:

```powershell
.\.venv\Scripts\Activate.ps1
```

Установите зависимости backend:

```powershell
pip install -r requirements.txt
```

Создайте таблицы SQLite:

```powershell
python manage.py migrate
```

Заполните базу тестовыми данными:

```powershell
python manage.py seed_demo_data
```

Запустите backend:

```powershell
python manage.py runserver
```

Проверка: откройте `http://127.0.0.1:8000/api/health/`. Должен вернуться JSON со статусом `ok`.

## 4. Запуск frontend на macOS

Откройте второй терминал. Backend должен продолжать работать в первом терминале.

Из корня проекта перейдите в папку frontend:

```bash
cd frontend
```

Установите зависимости frontend:

```bash
npm install
```

Запустите Vite:

```bash
npm run dev
```

Откройте приложение: `http://localhost:5173/`.

## 5. Запуск frontend на Windows

Откройте второй PowerShell. Backend должен продолжать работать в первом окне.

Из корня проекта перейдите в папку frontend:

```powershell
cd frontend
```

Установите зависимости frontend:

```powershell
npm install
```

Запустите Vite:

```powershell
npm run dev
```

Откройте приложение: `http://localhost:5173/`.

## 6. Тестовые данные

Команда:

```bash
python manage.py seed_demo_data
```

создает или обновляет:

- демо-пользователей;
- рестораны;
- блюда с URL картинок;
- курьеров;
- промокод `FOOD10`;
- несколько демо-заказов с разными статусами.

Команду можно запускать повторно. Она обновляет демо-данные и не требует ручного заполнения через админку.

Демо-доступы:

- `admin@example.com` / `admin12345`
- `user@example.com` / `user12345`
- `anna@example.com` / `user12345`

## 7. Как выдать админку пользователю

Если пользователь уже зарегистрирован, ему можно выдать роль администратора по email.

Обычная админка приложения:

```bash
python manage.py make_admin user@example.com
```

Админка приложения плюс доступ в стандартную Django admin-панель:

```bash
python manage.py make_admin user@example.com --superuser
```

После этого пользователь сможет войти на frontend и открыть раздел `Админка`.

## 8. Полезные команды проверки

Backend:

```bash
python manage.py check
python manage.py test
```

Frontend:

```bash
npm run lint
npm run build
```

## 9. Частые проблемы

Если frontend пишет, что API недоступен, проверьте, что backend запущен командой `python manage.py runserver`.

Если `python` не найден на macOS, используйте `python3`.

Если `py` не найден на Windows, попробуйте `python`.

Если база пустая, выполните в папке `backend`:

```bash
python manage.py migrate
python manage.py seed_demo_data
```
