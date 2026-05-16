export function QuantityStepper({ value, onChange, min = 0 }) {
  return (
    <div className="quantity-stepper">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))}>
        -
      </button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  )
}
