import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import TodoForm from './TodoForm'
import type { TodoForm as TodoFormType } from '../types'

test('renders add task form and updates input values', async () => {
  const handleChange = vi.fn()
  const handleSubmit = vi.fn((event) => event.preventDefault())
  const handleCancel = vi.fn()

  const form: TodoFormType = {
    name: 'Test task',
    dueDate: '2026-05-01',
    isComplete: false,
  }

  render(<TodoForm form={form} editing={false} onChange={handleChange} onSubmit={handleSubmit} onCancel={handleCancel} />)

  expect(screen.getByLabelText('Task name')).toHaveValue('Test task')
  expect(screen.getByLabelText('Due date')).toHaveValue('2026-05-01')
  expect(screen.getByRole('checkbox')).not.toBeChecked()
  expect(screen.getByRole('button', { name: 'Add task' })).toBeInTheDocument()

  await userEvent.type(screen.getByLabelText('Task name'), ' updated')
  expect(handleChange).toHaveBeenCalled()

  await userEvent.click(screen.getByRole('button', { name: 'Add task' }))
  expect(handleSubmit).toHaveBeenCalled()
  expect(handleCancel).not.toHaveBeenCalled()
})

test('renders edit state with cancel button', async () => {
  const handleChange = vi.fn()
  const handleSubmit = vi.fn((event) => event.preventDefault())
  const handleCancel = vi.fn()

  const form: TodoFormType = {
    name: 'Edit task',
    dueDate: '2026-06-10',
    isComplete: true,
  }

  render(<TodoForm form={form} editing onChange={handleChange} onSubmit={handleSubmit} onCancel={handleCancel} />)

  expect(screen.getByRole('button', { name: 'Update task' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(handleCancel).toHaveBeenCalled()
})
