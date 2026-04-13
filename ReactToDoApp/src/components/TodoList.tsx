import type { Todo } from '../types'

type TodoListProps = {
  todos: Todo[]
  onEdit: (todo: Todo) => void
  onDelete: (id: number) => void
  onToggleComplete: (todo: Todo) => void
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function TodoList({ todos, onEdit, onDelete, onToggleComplete }: TodoListProps) {
  return (
    <ul className="todo-list">
      {todos.map((todo) => {
        const isOverdue = !todo.isComplete && new Date(todo.dueDate) < new Date()
        return (
          <li key={todo.id} className={isOverdue ? 'todo-item overdue' : 'todo-item'}>
            <div className="todo-details">
              <button
                type="button"
                aria-label={todo.isComplete ? 'Mark incomplete' : 'Mark complete'}
                className={todo.isComplete ? 'toggle completed' : 'toggle'}
                onClick={() => onToggleComplete(todo)}
              >
                {todo.isComplete ? '✔' : '○'}
              </button>
              <div>
                <strong>{todo.name}</strong>
                <p>{formatDate(todo.dueDate)}</p>
              </div>
            </div>

            <div className="todo-actions">
              <button type="button" onClick={() => onEdit(todo)}>
                Edit
              </button>
              <button type="button" className="danger" onClick={() => onDelete(todo.id)}>
                Delete
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
