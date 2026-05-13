import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apolloClient } from '@/apollo/client' 
import { GET_TODOS, ADD_TODO, TOGGLE_TODO, DELETE_TODO, TODOS_SUB } from '@/graphql/todos'

export type Todo = {
  id: string
  title: string
  is_done: boolean
  created_at: string
}

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const currentFilter = ref<'all' | 'active' | 'done'>('all')

  const activeTodos = computed(() => todos.value.filter(todo => !todo.is_done))
  const doneTodos = computed(() => todos.value.filter(todo => todo.is_done))

  const filteredTodos = computed(() => {
    if (currentFilter.value === 'active') return activeTodos.value
    if (currentFilter.value === 'done') return doneTodos.value
    return todos.value
  })

  async function fetchTodos() {
    loading.value = true
    error.value = null
    try {
      const { data } = await apolloClient.query<{ todos: Todo[] }>({
        query: GET_TODOS,
        fetchPolicy: 'network-only', 
      })
      todos.value = data.todos
    } catch (e: any) {
      error.value = e.message ?? 'Failed to load todos'
    } finally {
      loading.value = false
    }
  }

  async function addTodo(title: string) {
    const clean = title.trim()
    if (!clean) return

    const tempId = `temp-${Date.now()}` 
    const tempTodo: Todo = {
      id: tempId,
      title: clean,
      is_done: false,
      created_at: new Date().toISOString()
    }
    
    todos.value.unshift(tempTodo)

    try {
      await apolloClient.mutate({
        mutation: ADD_TODO,
        variables: { title: clean },
      })
      await fetchTodos()
    } catch (e: any) {
      todos.value = todos.value.filter(t => t.id !== tempId)
      error.value = 'Failed to add task.'
    }
  }

  async function toggleTodo(todo: Todo) {
    const target = todos.value.find(t => t.id === todo.id)
    if (target) {
      target.is_done = !target.is_done
    }

    try {
      await apolloClient.mutate({
        mutation: TOGGLE_TODO,
        variables: { id: todo.id, done: target?.is_done ?? !todo.is_done }, 
      })
    } catch (e: any) {
      if (target) target.is_done = !target.is_done
      error.value = 'Failed to update task.'
    }
  }

  async function deleteTodo(id: string) {
    const backupIndex = todos.value.findIndex(t => t.id === id)
    const backupTodo = todos.value[backupIndex]
    
    if (backupIndex !== -1) {
      todos.value.splice(backupIndex, 1) 
    }

    try {
      await apolloClient.mutate({
        mutation: DELETE_TODO,
        variables: { id },
      })
    } catch (e: any) {
      if (backupTodo) {
        todos.value.splice(backupIndex, 0, backupTodo)
      }
      error.value = 'Failed to delete task.'
    }
  }

  function startRealtime() {
    const obs = apolloClient.subscribe<{ todos: Todo[] }>({
      query: TODOS_SUB,
    })
    
    const sub = obs.subscribe({
      next: ({ data }) => {
        if (data?.todos) todos.value = data.todos
      },
      error: (e) => {
        console.error('Subscription error', e)
      },
    })
    
    return () => sub.unsubscribe()
  }

  return {
    todos,
    loading,
    error,
    currentFilter,
    filteredTodos,
    fetchTodos,
    addTodo,
    toggleTodo,
    deleteTodo,
    startRealtime,
  }
})