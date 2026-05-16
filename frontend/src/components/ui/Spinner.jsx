export function Spinner({ label = 'Загрузка' }) {
  return (
    <div className="spinner" role="status">
      <span className="spinner__mark" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
