import axios, { type AxiosRequestConfig } from 'axios'
import type { Todo, TodoForm, PagedResult } from '../types'

const baseUrl = '/api/todos'

function buildErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const responseData = err.response?.data
    if (typeof responseData === 'string') {
      return responseData
    } else {
      const validationErrors = responseData.errors;
      
      if (validationErrors) {
        let message = 'Validation errors: ';
        Object.keys(validationErrors).forEach(field => {
          message += `${validationErrors[field].join(', ')} `;
        });
        return message
      }
    }

    if (responseData && typeof responseData === 'object') {
      const payload = responseData as Record<string, unknown>
      if (typeof payload.message === 'string') {
        return payload.message
      }
      if (typeof payload.title === 'string') {
        return payload.title
      }
      if (payload.errors && typeof payload.errors === 'object') {
        return Object.entries(payload.errors)
          .map(([field, value]) => {
            const details = Array.isArray(value) ? value.join(', ') : String(value)
            return `${field}: ${details}`
          })
          .join('; ')
      }
      return JSON.stringify(payload)
    }

    return err.message ?? 'Request failed'
  }

  if (err instanceof Error) {
    return err.message
  }

  return String(err)
}

async function request<T>(url: string, config?: AxiosRequestConfig) {
  try {
    const response = await axios({
      url,
      headers: { 'Content-Type': 'application/json' },
      ...config,
    })
    return response.status === 204 ? null : (response.data as T)
  } catch (err) {
    throw new Error(buildErrorMessage(err))
  }
}

export async function getTodos(page = 1, pageSize = 10) {
  return request<PagedResult<Todo>>(`${baseUrl}?page=${page}&pageSize=${pageSize}`, {
    method: 'get',
  })
}

export async function getTodosDueDate(dueDate: string, page = 1, pageSize = 10) {
  return request<PagedResult<Todo>>(
    `${baseUrl}/due/${encodeURIComponent(dueDate)}?page=${page}&pageSize=${pageSize}`,
    { method: 'get' },
  )
}

export async function createTodo(payload: TodoForm) {
  return request<Todo>(baseUrl, {
    method: 'post',
    data: payload,
  })
}

export async function updateTodo(id: number, payload: TodoForm) {
  return request<void>(`${baseUrl}/${id}`, {
    method: 'put',
    data: payload,
  })
}

export async function deleteTodo(id: number) {
  return request<void>(`${baseUrl}/${id}`, {
    method: 'delete',
  })
}
