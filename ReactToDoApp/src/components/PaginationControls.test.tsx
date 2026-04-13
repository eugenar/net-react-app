import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import PaginationControls from './PaginationControls'

test('renders pagination controls and handles navigation', async () => {
  const handlePrevious = vi.fn()
  const handleNext = vi.fn()
  const handlePageSizeChange = vi.fn()

  render(
    <PaginationControls
      page={2}
      pageSize={10}
      totalCount={30}
      totalPages={3}
      loading={false}
      onPrevious={handlePrevious}
      onNext={handleNext}
      onPageSizeChange={handlePageSizeChange}
    />,
  )

  expect(screen.getByText('Showing 10 items per page · Page 2 of 3 · 30 total')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(handlePrevious).toHaveBeenCalled()

  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(handleNext).toHaveBeenCalled()

  await userEvent.selectOptions(screen.getByLabelText('Page size'), '20')
  expect(handlePageSizeChange).toHaveBeenCalledWith(20)
})
