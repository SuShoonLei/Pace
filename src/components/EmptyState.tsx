import { Card } from './Card.tsx'

type EmptyStateProps = {
  title: string
  message: string
}

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <section className="flex flex-col gap-4 pt-4">
      <h1 className="text-2xl font-medium">{title}</h1>
      <Card>
        <p className="text-base text-muted">{message}</p>
      </Card>
    </section>
  )
}
