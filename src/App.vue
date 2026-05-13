<template>
  <div class="todo-container">
    <h1>Hasura + Vue To-Do List</h1>

    <form @submit.prevent="onAdd" class="add-form">
      <input 
        v-model="title" 
        type="text" 
        placeholder="What needs to be done?" 
        required 
      />
      <button type="submit" :disabled="todoStore.loading">Add Todo</button>
    </form>

    <div class="filters">
      <button 
        @click="todoStore.currentFilter = 'all'" 
        :class="{ active: todoStore.currentFilter === 'all' }">All</button>
      <button 
        @click="todoStore.currentFilter = 'active'" 
        :class="{ active: todoStore.currentFilter === 'active' }">Active</button>
      <button 
        @click="todoStore.currentFilter = 'done'" 
        :class="{ active: todoStore.currentFilter === 'done' }">Done</button>
    </div>

    <p v-if="todoStore.loading" class="loading">Loading your tasks...</p>
    <p v-if="todoStore.error" class="error">{{ todoStore.error }}</p>

    <ul v-if="!todoStore.loading && todoStore.filteredTodos.length > 0" class="todo-list">
      <li v-for="todo in todoStore.filteredTodos" :key="todo.id" class="todo-item">
        
        <label class="todo-label">
          <input 
            type="checkbox" 
            :checked="todo.is_done" 
            @change="todoStore.toggleTodo(todo)" 
          />
          <span :class="{ 'is-done': todo.is_done }">{{ todo.title }}</span>
        </label>

        <button @click="todoStore.deleteTodo(todo.id)" class="delete-btn">Delete</button>

      </li>
    </ul>
    
    <p v-else-if="!todoStore.loading" class="empty-state">No to-dos yet. Add one above!</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
// Note: Using relative path to avoid any Vite alias issues
import { useTodoStore } from './stores/todo.store'

const todoStore = useTodoStore()
const title = ref('')
let stopRealtime: null | (() => void) = null

onMounted(async () => {
  await todoStore.fetchTodos()
  // Optional realtime:
  stopRealtime = todoStore.startRealtime()
})

onBeforeUnmount(() => {
  if (stopRealtime) stopRealtime()
})

function onAdd() {
  // Prevent adding empty tasks
  if (!title.value.trim()) return
  
  todoStore.addTodo(title.value)
  title.value = '' // Clear input after adding
}
</script>

<style scoped>
/* A little bit of CSS to make it look nice */
.todo-container {
  max-width: 500px;
  margin: 2rem auto;
  font-family: sans-serif;
}

.add-form {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.add-form input {
  flex-grow: 1;
  padding: 8px;
  font-size: 1rem;
}

.todo-list {
  list-style: none;
  padding: 0;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #eee;
}

.todo-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.is-done {
  text-decoration: line-through;
  color: #888;
}

.delete-btn {
  background-color: #ff4d4f;
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
}

.delete-btn:hover {
  background-color: #d9363e;
}

.error {
  color: red;
}

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.filters button {
  padding: 5px 15px;
  border: 1px solid #ccc;
  background: white;
  cursor: pointer;
  border-radius: 4px;
}
.filters button.active {
  background: #42b883;
  color: white;
  border-color: #42b883;
}
</style>