import { Input } from './Input'

export function SearchInput({ label = 'Поиск', ...props }) {
  return (
    <label className="search-input">
      <span>{label}</span>
      <Input type="search" {...props} />
    </label>
  )
}
