import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, FormField, Input, Select, Spinner, Table } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { choiceLabel, courierStatuses, courierTransports, courierTransportLabels, statusLabels } from './adminChoices'

const emptyForm = { name: '', phone: '', transport_type: 'bike', status: 'free', rating: '4.8' }

export function AdminCouriersPage({ mode = 'list' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const request = mode === 'list' ? adminService.couriers.list() : mode === 'edit' ? adminService.couriers.detail(id) : Promise.resolve(emptyForm)
    request.then((data) => (mode === 'list' ? setRows(data) : setForm({ ...emptyForm, ...data }))).catch((err) => setError(err.message)).finally(() => setIsLoading(false))
  }, [mode, id])

  async function submit(event) {
    event.preventDefault()
    try {
      if (mode === 'edit') await adminService.couriers.update(id, form)
      else await adminService.couriers.create(form)
      navigate('/admin/couriers')
    } catch (err) {
      setError(err.message)
    }
  }

  if (isLoading) return <Spinner label="Загружаем курьеров" />

  if (mode === 'list') {
    return (
      <div className="admin-page">
        <div className="page-heading page-heading--row"><div><h1>Курьеры</h1><p>Статусы и транспорт курьеров.</p></div><Button as={Link} to="/admin/couriers/new">Добавить</Button></div>
        {error ? <Alert>{error}</Alert> : null}
        <Table
          columns={[
            { key: 'name', title: 'Имя' },
            { key: 'phone', title: 'Телефон' },
            { key: 'transport_type', title: 'Транспорт', render: (row) => choiceLabel(courierTransportLabels, row.transport_type) },
            { key: 'status', title: 'Статус', render: (row) => <Badge tone={row.status === 'free' ? 'success' : row.status === 'inactive' ? 'danger' : 'neutral'}>{choiceLabel(statusLabels, row.status)}</Badge> },
            { key: 'actions', title: '', render: (row) => <Button as={Link} to={`/admin/couriers/${row.id}/edit`} variant="secondary" size="sm">Редактировать</Button> },
          ]}
          rows={rows}
        />
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="page-heading"><h1>{mode === 'edit' ? 'Редактирование курьера' : 'Новый курьер'}</h1></div>
      {error ? <Alert>{error}</Alert> : null}
      <Card className="admin-form-card">
        <form className="form-stack" onSubmit={submit}>
          <FormField label="Имя"><Input value={form.name} onChange={change(setForm, form, 'name')} /></FormField>
          <FormField label="Телефон"><Input value={form.phone} onChange={change(setForm, form, 'phone')} /></FormField>
          <FormField label="Транспорт"><Select value={form.transport_type} onChange={change(setForm, form, 'transport_type')}>{courierTransports.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select></FormField>
          <FormField label="Статус"><Select value={form.status} onChange={change(setForm, form, 'status')}>{courierStatuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select></FormField>
          <FormField label="Рейтинг"><Input value={form.rating} onChange={change(setForm, form, 'rating')} /></FormField>
          <div className="form-actions"><Button type="submit">Сохранить</Button><Button as={Link} to="/admin/couriers" variant="ghost">Отмена</Button></div>
        </form>
      </Card>
    </div>
  )
}

function change(setForm, form, field) {
  return (event) => setForm({ ...form, [field]: event.target.value })
}
