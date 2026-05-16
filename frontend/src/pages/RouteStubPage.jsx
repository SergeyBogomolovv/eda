import { EmptyState } from '../components/ui'

export function RouteStubPage({ title, text = 'Экран будет реализован на следующем этапе.' }) {
  return <EmptyState title={title} text={text} />
}
