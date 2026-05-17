import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, Checkbox, FormField, Input, Select, Spinner, Table, Textarea } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { choiceLabel, menuCategories, menuCategoryLabels } from './adminChoices'

const emptyForm = {
  restaurant: '',
  name: '',
  description: '',
  price: '0.00',
  image_url: '',
  category: 'main',
  weight: '',
  is_available: true,
  is_popular: false,
  discount_percent: 0,
}

export function AdminMenuItemsPage({ mode = 'list' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      adminService.restaurants.list(),
      mode === 'list' ? adminService.menuItems.list() : mode === 'edit' ? adminService.menuItems.detail(id) : Promise.resolve(emptyForm),
    ])
      .then(([restaurantData, data]) => {
        setRestaurants(restaurantData)
        if (mode === 'list') setRows(data)
        else setForm({ ...emptyForm, ...data, restaurant: data.restaurant || restaurantData[0]?.id || '' })
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [mode, id])

  async function submit(event) {
    event.preventDefault()
    setError('')
    try {
      const payload = {
        ...form,
        restaurant: Number(form.restaurant),
        price: String(form.price),
        discount_percent: Number(form.discount_percent),
      }
      if (mode === 'edit') await adminService.menuItems.update(id, payload)
      else await adminService.menuItems.create(payload)
      navigate('/admin/menu-items')
    } catch (err) {
      setError(err.message)
    }
  }

  if (isLoading) return <Spinner label="Загружаем блюда" />

  if (mode === 'list') {
    return (
      <div className="admin-page">
        <Header title="Блюда" action="/admin/menu-items/new" />
        {error ? <Alert>{error}</Alert> : null}
        <Table
          columns={[
            { key: 'name', title: 'Название' },
            { key: 'restaurant', title: 'Ресторан', render: (row) => restaurantName(restaurants, row.restaurant) },
            { key: 'category', title: 'Категория', render: (row) => choiceLabel(menuCategoryLabels, row.category) },
            { key: 'price', title: 'Цена' },
            { key: 'is_available', title: 'Доступность', render: (row) => <Badge tone={row.is_available ? 'success' : 'danger'}>{row.is_available ? 'Да' : 'Нет'}</Badge> },
            { key: 'actions', title: '', render: (row) => <Button as={Link} to={`/admin/menu-items/${row.id}/edit`} variant="secondary" size="sm">Редактировать</Button> },
          ]}
          rows={rows}
        />
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="page-heading"><h1>{mode === 'edit' ? 'Редактирование блюда' : 'Новое блюдо'}</h1></div>
      {error ? <Alert>{error}</Alert> : null}
      <Card className="admin-form-card">
        <form className="form-stack" onSubmit={submit}>
          <FormField label="Ресторан"><Select value={form.restaurant} onChange={change(setForm, form, 'restaurant')}>{restaurants.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></FormField>
          <FormField label="Название"><Input value={form.name} onChange={change(setForm, form, 'name')} /></FormField>
          <FormField label="Описание"><Textarea value={form.description || ''} onChange={change(setForm, form, 'description')} /></FormField>
          <div className="form-grid">
            <FormField label="Цена"><Input value={form.price} onChange={change(setForm, form, 'price')} /></FormField>
            <FormField label="Вес"><Input value={form.weight || ''} onChange={change(setForm, form, 'weight')} /></FormField>
            <FormField label="Скидка %"><Input type="number" value={form.discount_percent} onChange={change(setForm, form, 'discount_percent')} /></FormField>
          </div>
          <FormField label="Категория"><Select value={form.category} onChange={change(setForm, form, 'category')}>{menuCategories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select></FormField>
          <FormField label="URL картинки"><Input value={form.image_url || ''} onChange={change(setForm, form, 'image_url')} /></FormField>
          <Checkbox label="Доступно" checked={Boolean(form.is_available)} onChange={(event) => setForm({ ...form, is_available: event.target.checked })} />
          <Checkbox label="Популярное" checked={Boolean(form.is_popular)} onChange={(event) => setForm({ ...form, is_popular: event.target.checked })} />
          <div className="form-actions">
            <Button type="submit">Сохранить</Button>
            <Button as={Link} to="/admin/menu-items" variant="ghost">Отмена</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

function Header({ title, action }) {
  return (
    <div className="page-heading page-heading--row">
      <div><h1>{title}</h1><p>Меню ресторанов, цены и доступность.</p></div>
      <Button as={Link} to={action}>Добавить</Button>
    </div>
  )
}

function restaurantName(restaurants, id) {
  return restaurants.find((item) => item.id === id)?.name || id
}

function change(setForm, form, field) {
  return (event) => setForm({ ...form, [field]: event.target.value })
}
