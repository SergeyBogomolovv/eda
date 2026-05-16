export function Button({ children, className = '', variant = 'primary', size = 'md', as: Tag = 'button', ...props }) {
  return (
    <Tag className={`button button--${variant} button--${size} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  )
}
