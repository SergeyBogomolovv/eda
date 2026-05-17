import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, FormField, Price, Select, Spinner, Table } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { choiceLabel, historyActorLabels, orderStatuses, statusLabels } from './adminChoices'

export function AdminOrdersPage({ mode = 'list' }) {
  const { id } = useParams()
  const [orders, setOrders] = useState([])
  const [order, setOrder] = useState(null)
  const [couriers, setCouriers] = useState([])
  const [status, setStatus] = useState('accepted')
  const [courierId, setCourierId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const requests = mode === 'list'
      ? [adminService.orders.list()]
      : [adminService.orders.detail(id), adminService.couriers.list({ status: 'free' })]
    Promise.all(requests)
      .then(([orderData, courierData = []]) => {
        if (mode === 'list') setOrders(orderData)
        else {
          setOrder(orderData)
          setStatus(nextStatus(orderData.status))
          setCouriers(courierData)
          setCourierId(courierData[0]?.id || '')
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [mode, id])

  async function changeStatus() {
    setError('')
    try {
      setOrder(await adminService.orders.changeStatus(id, { status, comment: 'Изменено администратором' }))
    } catch (err) {
      setError(err.message)
    }
  }

  async function assignCourier() {
    setError('')
    try {
      setOrder(await adminService.orders.assignCourier(id, { courier_id: Number(courierId) }))
    } catch (err) {
      setError(err.message)
    }
  }

  if (isLoading) return <Spinner label="Загружаем заказы" />

  if (mode === 'list') {
    return (
      <div className="admin-page">
        <div className="page-heading"><h1>Заказы</h1><p>Просмотр и сопровождение заказов.</p></div>
        {error ? <Alert>{error}</Alert> : null}
        <Table
          columns={[
            { key: 'order_number', title: 'Номер' },
            { key: 'restaurant', title: 'Ресторан', render: (row) => row.restaurant?.name },
            { key: 'status', title: 'Статус', render: (row) => <Badge>{choiceLabel(statusLabels, row.status)}</Badge> },
            { key: 'total_price', title: 'Сумма', render: (row) => <Price value={row.total_price} /> },
            { key: 'actions', title: '', render: (row) => <Button as={Link} to={`/admin/orders/${row.id}`} variant="secondary" size="sm">Открыть</Button> },
          ]}
          rows={orders}
        />
      </div>
    )
  }

  if (!order) return <Alert>{error || 'Заказ не найден'}</Alert>

  return (
    <div className="admin-page">
      <div className="page-heading page-heading--row">
        <div><h1>{order.order_number}</h1><p>{order.restaurant?.name}</p></div>
        <Badge>{choiceLabel(statusLabels, order.status)}</Badge>
      </div>
      {error ? <Alert>{error}</Alert> : null}
      <div className="admin-two-column">
        <Card className="admin-form-card">
          <h2>Управление</h2>
          <FormField label="Новый статус">
            <Select value={status} onChange={(event) => setStatus(event.target.value)}>
              {orderStatuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </Select>
          </FormField>
          <Button type="button" onClick={changeStatus}>Изменить статус</Button>
          <FormField label="Свободный курьер">
            <Select value={courierId} onChange={(event) => setCourierId(event.target.value)}>
              {couriers.map((courier) => <option key={courier.id} value={courier.id}>{courier.name}</option>)}
            </Select>
          </FormField>
          <Button type="button" variant="secondary" disabled={!courierId} onClick={assignCourier}>Назначить курьера</Button>
        </Card>
        <Card className="admin-form-card">
          <h2>Состав</h2>
          {order.items.map((item) => (
            <div className="summary-line" key={item.id}>
              <span>{item.item_name} x {item.quantity}</span>
              <Price value={item.total_price} />
            </div>
          ))}
          <div className="summary-row summary-row--strong"><span>Итого</span><Price value={order.total_price} /></div>
        </Card>
      </div>
      <Table
        columns={[
          { key: 'status', title: 'Статус', render: (row) => choiceLabel(statusLabels, row.status) },
          { key: 'changed_by', title: 'Кем', render: (row) => choiceLabel(historyActorLabels, row.changed_by) },
          { key: 'comment', title: 'Комментарий' },
          { key: 'created_at', title: 'Дата', render: (row) => new Date(row.created_at).toLocaleString('ru-RU') },
        ]}
        rows={order.status_history}
      />
    </div>
  )
}

function nextStatus(current) {
  const values = orderStatuses.map(([value]) => value)
  return values[Math.min(values.indexOf(current) + 1, values.length - 1)] || 'accepted'
}
