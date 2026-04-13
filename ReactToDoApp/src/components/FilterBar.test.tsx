import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import FilterBar from './FilterBar'

test('renders filter controls and calls handlers', async () => {
  const handleDueDateChange = vi.fn()
  const handleApply = vi.fn()
  const handleClear = vi.fn()

  render(
    <FilterBar dueDateQuery="2026-05-01" onDueDateChange={handleDueDateChange} onApply={handleApply} onClear={handleClear} />,
  )

  const dateInput = screen.getByLabelText('Due before')
  expect(dateInput).toHaveValue('2026-05-01')

  fireEvent.change(dateInput, { target: { value: '2026-06-01' } })
  expect(handleDueDateChange).toHaveBeenCalledWith('2026-06-01')

  await userEvent.click(screen.getByRole('button', { name: 'Filter due date' }))
  expect(handleApply).toHaveBeenCalled()

  await userEvent.click(screen.getByRole('button', { name: 'Clear filter' }))
  expect(handleClear).toHaveBeenCalled()
})
