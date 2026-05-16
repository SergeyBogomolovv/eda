import { useEffect, useState } from 'react'
import { Alert, Button, Card, FormField, Input, Spinner, Textarea } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { authService } from '../services/authService'
import { orderService } from '../services/orderService'

export function ProfilePage() {
  const { user, setUser } = useAuth()
  const [ordersCount, setOrdersCount] = useState(0)
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    avatar_url: user?.avatar_url || '',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    orderService.list().then((orders) => setOrdersCount(orders.length)).catch(() => setOrdersCount(0))
  }, [])

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsSaving(true)
    try {
      const nextUser = await authService.updateProfile(form)
      setUser(nextUser)
      setNotice('Профиль обновлен')
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  if (!user) {
    return <Spinner label="Загружаем профиль" />
  }

  return (
    <section className="profile-page">
      <div className="page-heading">
        <h1>Профиль</h1>
        <p>Контакты, адрес доставки и бонусы.</p>
      </div>
      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {error ? <Alert>{error}</Alert> : null}
      <div className="profile-layout">
        <Card className="profile-card">
          <h2>Данные</h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <FormField label="Имя">
              <Input value={form.full_name} onChange={update('full_name')} />
            </FormField>
            <FormField label="Телефон">
              <Input value={form.phone || ''} onChange={update('phone')} />
            </FormField>
            <FormField label="Адрес">
              <Textarea value={form.address || ''} onChange={update('address')} />
            </FormField>
            <FormField label="URL аватара">
              <Input value={form.avatar_url || ''} onChange={update('avatar_url')} />
            </FormField>
            <Button type="submit" disabled={isSaving}>
              Сохранить
            </Button>
          </form>
        </Card>
        <Card className="profile-card">
          <h2>Сводка</h2>
          <dl className="details-list">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Бонусы</dt>
              <dd>{user.bonus_points}</dd>
            </div>
            <div>
              <dt>Заказы</dt>
              <dd>{ordersCount}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </section>
  )
}
