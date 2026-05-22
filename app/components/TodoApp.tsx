'use client'

import { useState, useEffect, useRef } from 'react'

type Todo = {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const saved = localStorage.getItem('todos')
    if (saved) setTodos(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  function addTodo() {
    const text = input.trim()
    if (!text) return
    setTodos(prev => [
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() },
      ...prev,
    ])
    setInput('')
    inputRef.current?.focus()
  }

  function toggleTodo(id: string) {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  function deleteTodo(id: string) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 flex items-start justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="text-3xl">✓</span>
            <h1 className="text-3xl font-bold text-gray-800 tracking-tight">タスク管理</h1>
          </div>
          <p className="text-sm text-gray-400">
            {activeCount > 0
              ? `残り ${activeCount} 件`
              : todos.length > 0
              ? 'すべて完了！'
              : 'タスクを追加してみましょう'}
          </p>
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="新しいタスクを入力..."
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm outline-none transition placeholder:text-gray-300 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
          <button
            onClick={addTodo}
            disabled={!input.trim()}
            className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-600 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            追加
          </button>
        </div>

        {/* Filter tabs */}
        {todos.length > 0 && (
          <div className="flex gap-1 mb-4 p-1 bg-gray-100 rounded-lg">
            {(['all', 'active', 'completed'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 rounded-md py-1.5 text-xs font-medium transition ${
                  filter === f
                    ? 'bg-white text-violet-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {f === 'all' ? `すべて (${todos.length})` : f === 'active' ? `未完了 (${activeCount})` : `完了済 (${completedCount})`}
              </button>
            ))}
          </div>
        )}

        {/* Todo list */}
        <div className="space-y-2">
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-gray-300">
              {filter === 'completed' ? '完了済みのタスクはありません' : filter === 'active' ? '未完了のタスクはありません' : 'タスクを追加してください'}
            </div>
          )}
          {filtered.map(todo => (
            <div
              key={todo.id}
              className={`group flex items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-sm transition hover:shadow-md ${
                todo.completed ? 'border-gray-100 opacity-60' : 'border-gray-100'
              }`}
            >
              <button
                onClick={() => toggleTodo(todo.id)}
                className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition ${
                  todo.completed
                    ? 'border-violet-400 bg-violet-400 text-white'
                    : 'border-gray-300 hover:border-violet-400'
                }`}
                aria-label={todo.completed ? '未完了に戻す' : '完了にする'}
              >
                {todo.completed && (
                  <svg className="h-2.5 w-2.5" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <span
                className={`flex-1 text-sm leading-relaxed ${
                  todo.completed ? 'text-gray-400 line-through' : 'text-gray-700'
                }`}
              >
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-gray-300 opacity-0 transition hover:bg-red-50 hover:text-red-400 group-hover:opacity-100"
                aria-label="削除"
              >
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* Clear completed */}
        {completedCount > 0 && (
          <div className="mt-4 text-center">
            <button
              onClick={() => setTodos(prev => prev.filter(t => !t.completed))}
              className="text-xs text-gray-400 underline-offset-2 hover:text-red-400 hover:underline transition"
            >
              完了済み {completedCount} 件を削除
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
