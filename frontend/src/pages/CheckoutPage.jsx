import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, FormField, Input, Price, Select, Spinner, Textarea } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { cartService } from '../services/cartService'
import { orderService } from '../services/orderService'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { cart, refreshCart } = useCart()
  const [summary, setSummary] = useState(null)
  const [form, setForm] = useState({
    delivery_address: user?.address || '',
    contact_phone: user?.phone || '',
    comment: '',
    receive_type: 'delivery',
    promocode: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!cart) return
    cartService
      .summary({ promocode: form.promocode, receive_type: form.receive_type })
      .then(setSummary)
      .catch(() => setSummary(null))
  }, [cart, form.promocode, form.receive_type])

  const items = useMemo(() => cart?.items || [], [cart])

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      const order = await orderService.create(form)
      await refreshCart()
      navigate(`/orders/${order.id}`, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!cart) {
    return <Spinner label="Готовим оформление" />
  }

  if (!items.length) {
    return <Alert>Корзина пуста. Добавьте блюда перед оформлением.</Alert>
  }

  return (
    <section className="checkout-page">
      <div className="page-heading">
        <h1>Оформление заказа</h1>
        <p>Проверьте контакты, способ получения и промокод.</p>
      </div>
      {error ? <Alert>{error}</Alert> : null}
      <form className="checkout-layout" onSubmit={handleSubmit}>
        <div className="checkout-form">
          <Card className="form-section">
            <h2>Получение</h2>
            <FormField label="Способ получения">
              <Select value={form.receive_type} onChange={update('receive_type')}>
                <option value="delivery">Доставка</option>
                <option value="pickup">Самовывоз</option>
              </Select>
            </FormField>
            <FormField label="Адрес доставки">
              <Input value={form.delivery_address} onChange={update('delivery_address')} disabled={form.receive_type === 'pickup'} />
            </FormField>
          </Card>
          <Card className="form-section">
            <h2>Контакты</h2>
            <FormField label="Телефон">
              <Input value={form.contact_phone} onChange={update('contact_phone')} />
            </FormField>
            <FormField label="Комментарий">
              <Textarea value={form.comment} onChange={update('comment')} placeholder="Домофон, подъезд или пожелания" />
            </FormField>
          </Card>
          <Card className="form-section">
            <h2>Оплата и скидка</h2>
            <p>Оплата при получении наличными или картой.</p>
            <FormField label="Промокод">
              <Input value={form.promocode} onChange={update('promocode')} placeholder="FOOD10" />
            </FormField>
          </Card>
        </div>
        <Card className="summary-card summary-card--sticky">
          <h2>Ваш заказ</h2>
          {items.map((item) => (
            <div className="summary-line" key={item.id}>
              <span>
                {item.menu_item.name} x {item.quantity}
              </span>
              <Price value={item.total_price} />
            </div>
          ))}
          <SummaryRow label="Блюда" value={summary?.items_total || cart.items_total} />
          <SummaryRow label="Доставка" value={summary?.delivery_price || 0} />
          <SummaryRow label="Скидка" value={summary?.discount_amount || 0} />
          <SummaryRow label="Итого" value={summary?.total_price || cart.items_total} strong />
          <Button type="submit" disabled={isSubmitting}>
            Создать заказ
          </Button>
        </Card>
      </form>
    </section>
  )
}

function SummaryRow({ label, value, strong = false }) {
  return (
    <div className={`summary-row ${strong ? 'summary-row--strong' : ''}`}>
      <span>{label}</span>
      <Price value={value} />
    </div>
  )
}
