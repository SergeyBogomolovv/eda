# Frontend

Клиентская часть проекта `Еда рядом`.

## Команды

```bash
npm install
npm run dev
npm run lint
npm run build
```

Frontend ожидает backend API по адресу `http://127.0.0.1:8000/api`.

Если backend запущен на другом адресе, создайте локальный файл `.env.local` в папке `frontend`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```
