/// <reference types="vitest/globals" />

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import App from './App'
import { vi } from 'vitest'

vi.mock('./services/todoService', () => ({
  getTodos: vi.fn(async () => ({ items: [], page: 1, pageSize: 10, totalCount: 0, totalPages: 1 })),
  getTodosDueDate: vi.fn(async () => ({ items: [], page: 1, pageSize: 10, totalCount: 0, totalPages: 1 })),
  createTodo: vi.fn(async () => null),
  updateTodo: vi.fn(async () => null),
  deleteTodo: vi.fn(async () => null),
}))

const renderWithQueryClient = (ui: ReactElement) => {
  const queryClient = new QueryClient()
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}

test('renders main app and shows empty state', async () => {
  renderWithQueryClient(<App />)

  expect(await screen.findByText('Tasks CRUD Application')).toBeInTheDocument()
  expect(await screen.findByText('No tasks found.')).toBeInTheDocument()
})
