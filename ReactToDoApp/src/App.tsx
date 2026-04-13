import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import TodoForm from './components/TodoForm'
import TodoList from './components/TodoList'
import FilterBar from './components/FilterBar'
import PaginationControls from './components/PaginationControls'
import { type Todo, type TodoForm as TodoFormType, type PagedResult } from './types'
import { createTodo, deleteTodo, getTodos, getTodosDueDate, updateTodo } from './services/todoService'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

function makeFormFromTodo(todo?: Todo): TodoFormType {
  return {
    name: todo?.name ?? '',
    dueDate: todo ? todo.dueDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
    isComplete: todo?.isComplete ?? false,
  }
}

type TodoUpdatePayload = {
  id: number
  payload: TodoFormType
}

function App() {
  const [form, setForm] = useState<TodoFormType>(makeFormFromTodo())
  const [editingId, setEditingId] = useState<number | null>(null)
  const [dueDateQuery, setDueDateQuery] = useState<string>(new Date().toISOString().slice(0, 10))
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [isDueFilterActive, setIsDueFilterActive] = useState(false)

  const queryClient = useQueryClient()

  const queryKey = ['todos', page, pageSize, isDueFilterActive ? dueDateQuery : null]
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<PagedResult<Todo> | null, Error>({
    queryKey,
    queryFn: async () => {
      if (isDueFilterActive) {
        return getTodosDueDate(new Date(dueDateQuery).toISOString(), page, pageSize)
      }

      return getTodos(page, pageSize)
    },
    staleTime: 10_000,
  })

  const createMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: TodoUpdatePayload) => updateTodo(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteTodo(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  const todos = data?.items ?? []
  const totalCount = data?.totalCount ?? 0
  const totalPages = data?.totalPages ?? 1
  const sortedTodos = useMemo(
    () => [...todos].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [todos],
  )

  const errorMessage = isError
    ? error instanceof Error
      ? error.message
      : String(error)
    : undefined
  const mutationError =
    createMutation.error instanceof Error
      ? createMutation.error.message
      : updateMutation.error instanceof Error
      ? updateMutation.error.message
      : deleteMutation.error instanceof Error
      ? deleteMutation.error.message
      : undefined

  const isBusy = isLoading || isFetching || createMutation.isPending || updateMutation.isPending || deleteMutation.isPending
  const statusMessage = isBusy
    ? createMutation.isPending || updateMutation.isPending || deleteMutation.isPending
      ? 'Saving changes...'
      : 'Loading todos...'
    : undefined

  function handleEdit(todo: Todo) {
    setEditingId(todo.id)
    setForm(makeFormFromTodo(todo))
  }

  function handlePageChange(newPage: number) {
    setPage(newPage)
  }

  function handlePageSizeChange(newSize: number) {
    setPageSize(newSize)
    setPage(1)
  }

  function handleClearDueDateFilter() {
    setDueDateQuery(new Date().toISOString().slice(0, 10))
    setIsDueFilterActive(false)
    setPage(1)
  }

  function handleApplyDueDateFilter() {
    setIsDueFilterActive(true)
    setPage(1)
  }

  async function saveTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const payload = {
      ...form,
      dueDate: new Date(form.dueDate).toISOString(),
    }

    try {
      if (editingId !== null) {
        await updateMutation.mutateAsync({ id: editingId, payload })
      } else {
        await createMutation.mutateAsync(payload)
      }

      setForm(makeFormFromTodo())
      setEditingId(null)
      await queryClient.invalidateQueries({ queryKey: ['todos'] })
    } catch {
      // handled through mutation state
    }
  }

  function handleDelete(id: number) {
    void deleteMutation.mutate(id)
  }

  function handleToggleComplete(todo: Todo) {
    void updateMutation.mutate({
      id: todo.id,
      payload: {
        name: todo.name,
        dueDate: new Date(todo.dueDate).toISOString(),
        isComplete: !todo.isComplete,
      },
    })
  }

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div>
          <h1>Tasks CRUD Application</h1>
        </div>

        <TodoForm
          form={form}
          editing={editingId !== null}
          onChange={setForm}
          onSubmit={saveTodo}
          onCancel={() => {
            setEditingId(null)
            setForm(makeFormFromTodo())
          }}
        />
      </section>

      {errorMessage || mutationError ? (
        <div className="status-bar error">{errorMessage ?? mutationError}</div>
      ) : null}
      {statusMessage ? <div className="status-bar">{statusMessage}</div> : null}

      <section className="todo-list-card">
        <div className="list-header">
          <div>
            <h2>Tasks</h2>
          </div>

          <button type="button" className="refresh-button" onClick={() => void refetch()}>
            Refresh
          </button>
        </div>

        <FilterBar
          dueDateQuery={dueDateQuery}
          onDueDateChange={setDueDateQuery}
          onApply={handleApplyDueDateFilter}
          onClear={handleClearDueDateFilter}
        />

        {sortedTodos.length === 0 ? (
          <p className="empty-state">No tasks found.</p>
        ) : (
          <>
            <TodoList
              todos={sortedTodos}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleComplete={handleToggleComplete}
            />

            <PaginationControls
              page={page}
              pageSize={pageSize}
              totalCount={totalCount}
              totalPages={totalPages}
              loading={isBusy}
              onPrevious={() => handlePageChange(Math.max(1, page - 1))}
              onNext={() => handlePageChange(Math.min(totalPages, page + 1))}
              onPageSizeChange={handlePageSizeChange}
            />
          </>
        )}
      </section>
    </main>
  )
}

export default App
