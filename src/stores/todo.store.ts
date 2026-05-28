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

  // --- CACHE UPDATE: ADD ---
  async function addTodo(title: string) {
    const clean = title.trim()
    if (!clean) return

    await apolloClient.mutate({
      mutation: ADD_TODO,
      variables: { title: clean },
      update: (cache, { data }) => {
        // 1. Get the new todo returned by the mutation
        const newTodo = data?.insert_todos_one
        if (!newTodo) return

        // 2. Read the current list from the cache
        const existingData = cache.readQuery<{ todos: Todo[] }>({ query: GET_TODOS })
        
        // 3. Write the updated list back to the cache
        if (existingData) {
          cache.writeQuery({
            query: GET_TODOS,
            data: {
              // Add the new task to the top of the existing list
              todos: [newTodo, ...existingData.todos],
            },
          })
        }
      },
    })
    // No more fetchTodos()!
  }

  // --- CACHE UPDATE: TOGGLE ---
  async function toggleTodo(todo: Todo) {
    await apolloClient.mutate({
      mutation: TOGGLE_TODO,
      variables: { id: todo.id, done: !todo.is_done },
      // MAGIC TRICK: You actually don't need a manual cache update here!
      // Because your GraphQL mutation returns the 'id' and the updated 'is_done' field, 
      // Apollo Client is smart enough to automatically find the item in its cache 
      // with that ID and update the boolean for you.
    })
    // No more fetchTodos()!
  }

  // --- CACHE UPDATE: DELETE ---
  async function deleteTodo(id: string) {
    await apolloClient.mutate({
      mutation: DELETE_TODO,
      variables: { id },
      update: (cache) => {
        // 1. Read the current list from the cache
        const existingData = cache.readQuery<{ todos: Todo[] }>({ query: GET_TODOS })
        
        // 2. Write the filtered list back to the cache
        if (existingData) {
          cache.writeQuery({
            query: GET_TODOS,
            data: {
              // Keep all tasks EXCEPT the one with the deleted ID
              todos: existingData.todos.filter((t) => t.id !== id),
            },
          })
        }
      },
    })
    // No more fetchTodos()!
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