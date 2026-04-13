type FilterBarProps = {
  dueDateQuery: string
  onDueDateChange: (value: string) => void
  onApply: () => void
  onClear: () => void
}

export default function FilterBar({ dueDateQuery, onDueDateChange, onApply, onClear }: FilterBarProps) {
  return (
    <div className="filter-row">
      <label>
        Due before
        <input type="date" value={dueDateQuery} onChange={(event) => onDueDateChange(event.target.value)} />
      </label>
      <div className="filter-actions">
        <button type="button" className="primary-button" onClick={onApply}>
          Filter due date
        </button>
        <button type="button" className="secondary-button" onClick={onClear}>
          Clear filter
        </button>
      </div>
    </div>
  )
}
