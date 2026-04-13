export type Todo = {
  id: number
  name: string
  dueDate: string
  isComplete: boolean
}

export type TodoForm = {
  name: string
  dueDate: string
  isComplete: boolean
}

export type PagedResult<T> = {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}
