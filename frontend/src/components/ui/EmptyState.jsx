export function EmptyState({ title, text, action }) {
  return (
    <section className="empty-state">
      <h1>{title}</h1>
      {text ? <p>{text}</p> : null}
      {action}
    </section>
  )
}
