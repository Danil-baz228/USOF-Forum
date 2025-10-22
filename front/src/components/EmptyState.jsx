export default function EmptyState({ message }) {
  return (
    <div className="text-center text-gray-400 py-10">
      {message || 'Ничего не найдено 😢'}
    </div>
  )
}
