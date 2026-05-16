import { Button } from './Button'

export function Dialog({ title, children, isOpen, onClose }) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="dialog" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()}>
        <div className="dialog__header">
          <h2>{title}</h2>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Закрыть
          </Button>
        </div>
        {children}
      </section>
    </div>
  )
}
