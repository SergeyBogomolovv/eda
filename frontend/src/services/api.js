export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

let authToken = localStorage.getItem('authToken')

export function setAuthToken(token) {
  authToken = token
  if (token) {
    localStorage.setItem('authToken', token)
  } else {
    localStorage.removeItem('authToken')
  }
}

export function getAuthToken() {
  return authToken
}

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (authToken) {
    headers.Authorization = `Token ${authToken}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers,
    ...options,
  })

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok) {
    const error = new Error(formatApiError(data, response.status))
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}

function formatApiError(data, status) {
  if (!data) {
    return `Ошибка API: ${status}`
  }

  if (typeof data === 'string') {
    return data
  }

  if (data.detail) {
    return Array.isArray(data.detail) ? data.detail.join(' ') : data.detail
  }

  if (data.non_field_errors) {
    return asText(data.non_field_errors)
  }

  if (Array.isArray(data)) {
    return asText(data)
  }

  if (typeof data === 'object') {
    return Object.entries(data)
      .map(([field, value]) => {
        const label = fieldLabel(field)
        const text = asText(value)
        return label ? `${label}: ${text}` : text
      })
      .join(' ')
  }

  return `Ошибка API: ${status}`
}

function asText(value) {
  if (Array.isArray(value)) {
    return value.map(asText).join(' ')
  }

  if (value && typeof value === 'object') {
    return Object.values(value).map(asText).join(' ')
  }

  return String(value)
}

function fieldLabel(field) {
  if (/^\d+$/.test(field)) {
    return ''
  }

  const labels = {
    email: 'Email',
    full_name: 'Имя',
    phone: 'Телефон',
    password: 'Пароль',
    password_confirm: 'Повтор пароля',
    delivery_address: 'Адрес',
    contact_phone: 'Телефон',
    promocode: 'Промокод',
  }

  return labels[field] || field
}

export const apiClient = {
  get(path) {
    return apiRequest(path)
  },
  post(path, body) {
    return apiRequest(path, {
      method: 'POST',
      body: JSON.stringify(body || {}),
    })
  },
  patch(path, body) {
    return apiRequest(path, {
      method: 'PATCH',
      body: JSON.stringify(body || {}),
    })
  },
  delete(path) {
    return apiRequest(path, { method: 'DELETE' })
  },
}
