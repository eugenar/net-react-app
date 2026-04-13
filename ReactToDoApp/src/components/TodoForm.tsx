import type { TodoForm } from '../types'

type TodoFormProps = {
  form: TodoForm
  editing: boolean
  onChange: (form: TodoForm) => void
  onSubmit: (event: React.SubmitEvent<HTMLFormElement>) => void
  onCancel: () => void
}

export default function TodoForm({ form, editing, onChange, onSubmit, onCancel }: TodoFormProps) {
  return (
    <form className="todo-form" onSubmit={onSubmit}>
      <div className="field-row">
        <label>
          Task name
          <input
            value={form.name}
            onChange={(event) => onChange({ ...form, name: event.target.value })}
            placeholder="More than 3 characters"
            required
            minLength={3}
          />
        </label>
        <label>
          Due date
          <input
            type="date"
            value={form.dueDate}
            onChange={(event) => onChange({ ...form, dueDate: event.target.value })}
            required
          />
        </label>
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={form.isComplete}
          onChange={(event) => onChange({ ...form, isComplete: event.target.checked })}
        />
        Completed
      </label>

      <div className="form-actions">
        <button type="submit" className="primary-button">
          {editing ? 'Update task' : 'Add task'}
        </button>
        {editing ? (
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  )
}
