import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, Checkbox, FormField, Input, Select, Spinner, Table, Textarea } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { choiceLabel, restaurantCategories, restaurantCategoryLabels, restaurantStatuses, statusLabels } from './adminChoices'

const emptyForm = {
  name: '',
  description: '',
  address: '',
  category: 'pizza',
  image_url: '',
  delivery_time_min: 20,
  delivery_time_max: 45,
  rating: '4.5',
  status: 'open',
  is_visible: true,
}

export function AdminRestaurantsPage({ mode = 'list' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const request = mode === 'list'
      ? adminService.restaurants.list()
      : mode === 'edit'
        ? adminService.restaurants.detail(id)
        : Promise.resolve(emptyForm)

    request
      .then((data) => {
        if (mode === 'list') setRows(data)
        else setForm({ ...emptyForm, ...data })
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [mode, id])

  async function submit(event) {
    event.preventDefault()
    setError('')
    try {
      const payload = normalizeRestaurant(form)
      if (mode === 'edit') {
        await adminService.restaurants.update(id, payload)
      } else {
        await adminService.restaurants.create(payload)
      }
      navigate('/admin/restaurants')
    } catch (err) {
      setError(err.message)
    }
  }

  if (isLoading) return <Spinner label="Загружаем рестораны" />

  if (mode === 'list') {
    return (
      <div className="admin-page">
        <PageHeader title="Рестораны" action="/admin/restaurants/new" />
        {error ? <Alert>{error}</Alert> : null}
        <Table
          columns={[
            { key: 'name', title: 'Название' },
            { key: 'category', title: 'Категория', render: (row) => choiceLabel(restaurantCategoryLabels, row.category) },
            { key: 'status', title: 'Статус', render: (row) => <Badge>{choiceLabel(statusLabels, row.status)}</Badge> },
            { key: 'is_visible', title: 'Виден', render: (row) => (row.is_visible ? 'Да' : 'Нет') },
            { key: 'actions', title: '', render: (row) => <Button as={Link} to={`/admin/restaurants/${row.id}/edit`} variant="secondary" size="sm">Редактировать</Button> },
          ]}
          rows={rows}
        />
      </div>
    )
  }

  return (
    <AdminForm title={mode === 'edit' ? 'Редактирование ресторана' : 'Новый ресторан'} error={error} onSubmit={submit}>
      <FormField label="Название"><Input value={form.name} onChange={update(setForm, form, 'name')} /></FormField>
      <FormField label="Описание"><Textarea value={form.description || ''} onChange={update(setForm, form, 'description')} /></FormField>
      <FormField label="Адрес"><Input value={form.address} onChange={update(setForm, form, 'address')} /></FormField>
      <FormField label="Категория"><Select value={form.category} onChange={update(setForm, form, 'category')}>{options(restaurantCategories)}</Select></FormField>
      <FormField label="URL картинки"><Input value={form.image_url || ''} onChange={update(setForm, form, 'image_url')} /></FormField>
      <div className="form-grid">
        <FormField label="Доставка от"><Input type="number" value={form.delivery_time_min} onChange={update(setForm, form, 'delivery_time_min')} /></FormField>
        <FormField label="Доставка до"><Input type="number" value={form.delivery_time_max} onChange={update(setForm, form, 'delivery_time_max')} /></FormField>
        <FormField label="Рейтинг"><Input value={form.rating} onChange={update(setForm, form, 'rating')} /></FormField>
      </div>
      <FormField label="Статус"><Select value={form.status} onChange={update(setForm, form, 'status')}>{options(restaurantStatuses)}</Select></FormField>
      <Checkbox label="Показывать пользователям" checked={Boolean(form.is_visible)} onChange={(event) => setForm({ ...form, is_visible: event.target.checked })} />
    </AdminForm>
  )
}

function normalizeRestaurant(data) {
  return {
    ...data,
    delivery_time_min: Number(data.delivery_time_min),
    delivery_time_max: Number(data.delivery_time_max),
  }
}

function PageHeader({ title, action }) {
  return (
    <div className="page-heading page-heading--row">
      <div><h1>{title}</h1><p>Управление данными сервиса.</p></div>
      {action ? <Button as={Link} to={action}>Добавить</Button> : null}
    </div>
  )
}

function AdminForm({ title, error, onSubmit, children }) {
  return (
    <div className="admin-page">
      <div className="page-heading"><h1>{title}</h1></div>
      {error ? <Alert>{error}</Alert> : null}
      <Card className="admin-form-card">
        <form className="form-stack" onSubmit={onSubmit}>
          {children}
          <div className="form-actions">
            <Button type="submit">Сохранить</Button>
            <Button as={Link} to="/admin/restaurants" variant="ghost">Отмена</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

function update(setForm, form, field) {
  return (event) => setForm({ ...form, [field]: event.target.value })
}

function options(items) {
  return items.map(([value, label]) => <option key={value} value={value}>{label}</option>)
}
