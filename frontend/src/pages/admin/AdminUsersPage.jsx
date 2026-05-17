import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, Checkbox, FormField, Input, Select, Spinner, Table, Textarea } from '../../components/ui'
import { adminService } from '../../services/adminService'
import { choiceLabel, userRoleLabels, userRoles } from './adminChoices'

export function AdminUsersPage({ mode = 'list' }) {
  const { id } = useParams()
  const [users, setUsers] = useState([])
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const request = mode === 'list' ? adminService.users.list() : adminService.users.detail(id)
    request.then((data) => (mode === 'list' ? setUsers(data) : setUser(data))).catch((err) => setError(err.message)).finally(() => setIsLoading(false))
  }, [mode, id])

  async function save(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      setUser(await adminService.users.update(id, user))
      setNotice('Пользователь обновлен')
    } catch (err) {
      setError(err.message)
    }
  }

  if (isLoading) return <Spinner label="Загружаем пользователей" />

  if (mode === 'list') {
    return (
      <div className="admin-page">
        <div className="page-heading"><h1>Пользователи</h1><p>Роли, блокировка и контактные данные.</p></div>
        {error ? <Alert>{error}</Alert> : null}
        <Table
          columns={[
            { key: 'email', title: 'Email' },
            { key: 'full_name', title: 'Имя' },
            { key: 'role', title: 'Роль', render: (row) => <Badge>{choiceLabel(userRoleLabels, row.role)}</Badge> },
            { key: 'is_blocked', title: 'Блокировка', render: (row) => (row.is_blocked ? 'Да' : 'Нет') },
            { key: 'actions', title: '', render: (row) => <Button as={Link} to={`/admin/users/${row.id}`} variant="secondary" size="sm">Открыть</Button> },
          ]}
          rows={users}
        />
      </div>
    )
  }

  if (!user) return <Alert>{error || 'Пользователь не найден'}</Alert>

  return (
    <div className="admin-page">
      <div className="page-heading"><h1>{user.email}</h1><p>Карточка пользователя.</p></div>
      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {error ? <Alert>{error}</Alert> : null}
      <Card className="admin-form-card">
        <form className="form-stack" onSubmit={save}>
          <FormField label="Имя"><Input value={user.full_name || ''} onChange={change(setUser, user, 'full_name')} /></FormField>
          <FormField label="Телефон"><Input value={user.phone || ''} onChange={change(setUser, user, 'phone')} /></FormField>
          <FormField label="Адрес"><Textarea value={user.address || ''} onChange={change(setUser, user, 'address')} /></FormField>
          <FormField label="Роль"><Select value={user.role} onChange={change(setUser, user, 'role')}>{userRoles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select></FormField>
          <Checkbox label="Заблокирован" checked={Boolean(user.is_blocked)} onChange={(event) => setUser({ ...user, is_blocked: event.target.checked })} />
          <Button type="submit">Сохранить</Button>
        </form>
      </Card>
    </div>
  )
}

function change(setUser, user, field) {
  return (event) => setUser({ ...user, [field]: event.target.value })
}
