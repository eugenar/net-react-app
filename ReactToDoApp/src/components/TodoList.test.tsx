import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import TodoList from './TodoList'

test('renders todos and invokes edit/delete/toggle callbacks', async () => {
  const handleEdit = vi.fn()
  const handleDelete = vi.fn()
  const handleToggleComplete = vi.fn()

  const todos = [
    {
      id: 1,
      name: 'Incomplete task',
      dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      isComplete: false,
    },
    {
      id: 2,
      name: 'Completed task',
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      isComplete: true,
    },
  ]

  const { container } = render(
    <TodoList todos={todos} onEdit={handleEdit} onDelete={handleDelete} onToggleComplete={handleToggleComplete} />,
  )

  expect(screen.getByText('Incomplete task')).toBeInTheDocument()
  expect(screen.getByText('Completed task')).toBeInTheDocument()
  expect(container.querySelector('.overdue')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Mark complete' }))
  expect(handleToggleComplete).toHaveBeenCalledWith(todos[0])

  await userEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0])
  expect(handleEdit).toHaveBeenCalledWith(todos[0])

  await userEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])
  expect(handleDelete).toHaveBeenCalledWith(1)
})
