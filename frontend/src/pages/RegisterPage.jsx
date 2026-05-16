import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, FormField, Input } from '../components/ui'
import { useAuth } from '../context/useAuth'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    password_confirm: '',
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const validationErrors = validateRegisterForm(form)
    setFieldErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      setError('Проверьте поля формы.')
      return
    }

    setIsSubmitting(true)
    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
      setFieldErrors(extractFieldErrors(err.data))
    } finally {
      setIsSubmitting(false)
    }
  }

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value })
  }

  return (
    <section className="auth-page">
      <Card className="auth-card">
        <h1>Регистрация</h1>
        {error ? <Alert>{error}</Alert> : null}
        <form className="form-stack" onSubmit={handleSubmit}>
          <FormField label="Имя">
            <Input value={form.full_name} onChange={update('full_name')} />
            {fieldErrors.full_name ? <small>{fieldErrors.full_name}</small> : null}
          </FormField>
          <FormField label="Email">
            <Input value={form.email} onChange={update('email')} />
            {fieldErrors.email ? <small>{fieldErrors.email}</small> : null}
          </FormField>
          <FormField label="Телефон">
            <Input value={form.phone} onChange={update('phone')} />
            {fieldErrors.phone ? <small>{fieldErrors.phone}</small> : null}
          </FormField>
          <FormField label="Пароль">
            <Input type="password" value={form.password} onChange={update('password')} />
            {fieldErrors.password ? <small>{fieldErrors.password}</small> : null}
          </FormField>
          <FormField label="Повтор пароля">
            <Input type="password" value={form.password_confirm} onChange={update('password_confirm')} />
            {fieldErrors.password_confirm ? <small>{fieldErrors.password_confirm}</small> : null}
          </FormField>
          <Button type="submit" disabled={isSubmitting}>
            Создать аккаунт
          </Button>
        </form>
        <p>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </Card>
    </section>
  )
}

function validateRegisterForm(form) {
  const errors = {}

  if (!form.full_name.trim()) {
    errors.full_name = 'Введите имя.'
  }
  if (!form.email.trim()) {
    errors.email = 'Введите email.'
  }
  if (!form.phone.trim()) {
    errors.phone = 'Введите телефон.'
  }
  if (form.password.length < 6) {
    errors.password = 'Пароль должен быть не короче 6 символов.'
  }
  if (form.password !== form.password_confirm) {
    errors.password_confirm = 'Пароли не совпадают.'
  }

  return errors
}

function extractFieldErrors(data) {
  if (!data || typeof data !== 'object') {
    return {}
  }

  return Object.fromEntries(
    Object.entries(data).map(([field, value]) => [
      field,
      Array.isArray(value) ? value.join(' ') : String(value),
    ]),
  )
}
