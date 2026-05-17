import { useEffect, useState } from 'react'
import { Alert, Card, Price, Spinner, Table } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { choiceLabel, statusLabels } from './adminChoices'

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminService.dashboard().then(setDashboard).catch((err) => setError(err.message))
  }, [])

  if (error) {
    return <Alert>{error}</Alert>
  }

  if (!dashboard) {
    return <Spinner label="Загружаем сводку" />
  }

  const metrics = [
    { label: 'Пользователи', value: dashboard.users_count },
    { label: 'Рестораны', value: dashboard.restaurants_count },
    { label: 'Активные заказы', value: dashboard.active_orders_count },
    { label: 'Завершенные', value: dashboard.completed_orders_count },
    { label: 'Курьеры', value: dashboard.couriers_count },
    { label: 'Выручка сегодня', value: <Price value={dashboard.today_revenue} /> },
  ]

  return (
    <div className="admin-page">
      <div className="page-heading">
        <h1>Панель администратора</h1>
        <p>Сводка по сервису и текущим заказам.</p>
      </div>
      <div className="metric-grid metric-grid--six">
        {metrics.map((metric) => (
          <Card key={metric.label} className="metric-card">
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </Card>
        ))}
      </div>
      <Table
        columns={[
          { key: 'status', title: 'Статус', render: (row) => choiceLabel(statusLabels, row.status) },
          { key: 'count', title: 'Количество' },
        ]}
        rows={dashboard.orders_by_status || []}
      />
    </div>
  )
}
