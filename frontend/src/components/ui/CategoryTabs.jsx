export function CategoryTabs({ categories, value, onChange }) {
  return (
    <div className="category-tabs" aria-label="Категории">
      {categories.map((category) => (
        <button
          type="button"
          key={category.value}
          className={category.value === value ? 'is-active' : ''}
          onClick={() => onChange(category.value)}
        >
          {category.label}
        </button>
      ))}
    </div>
  )
}
