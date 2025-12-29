'use client'

import { useState, useEffect } from 'react'
import { Brain, Clock, Target, Shield, Lightbulb, Play, Pause, Plus, Trash2, CheckCircle2, Circle, ChevronUp, ChevronDown } from 'lucide-react'

interface Task {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  completed: boolean
  estimatedMinutes: number
}

interface FocusSession {
  startTime: number
  endTime?: number
  taskId?: string
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskMinutes, setNewTaskMinutes] = useState(25)
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>('medium')
  const [focusSession, setFocusSession] = useState<FocusSession | null>(null)
  const [totalFocusTime, setTotalFocusTime] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [activeTab, setActiveTab] = useState<'tasks' | 'focus' | 'tips'>('tasks')
  const [distractionMode, setDistractionMode] = useState(false)
  const [aiInsight, setAiInsight] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('productivity-data')
    if (saved) {
      const data = JSON.parse(saved)
      setTasks(data.tasks || [])
      setTotalFocusTime(data.totalFocusTime || 0)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('productivity-data', JSON.stringify({
      tasks,
      totalFocusTime
    }))
  }, [tasks, totalFocusTime])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const addTask = () => {
    if (newTaskTitle.trim()) {
      const newTask: Task = {
        id: Date.now().toString(),
        title: newTaskTitle,
        priority: newTaskPriority,
        completed: false,
        estimatedMinutes: newTaskMinutes
      }
      setTasks([...tasks, newTask])
      setNewTaskTitle('')
      setNewTaskMinutes(25)
      generateAIInsight([...tasks, newTask])
    }
  }

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  const movePriority = (id: string, direction: 'up' | 'down') => {
    setTasks(tasks.map(task => {
      if (task.id === id) {
        const priorities: ('high' | 'medium' | 'low')[] = ['high', 'medium', 'low']
        const currentIndex = priorities.indexOf(task.priority)
        const newIndex = direction === 'up'
          ? Math.max(0, currentIndex - 1)
          : Math.min(priorities.length - 1, currentIndex + 1)
        return { ...task, priority: priorities[newIndex] }
      }
      return task
    }))
  }

  const startFocusSession = (taskId?: string) => {
    setFocusSession({ startTime: Date.now(), taskId })
    setDistractionMode(true)
  }

  const endFocusSession = () => {
    if (focusSession) {
      const duration = Date.now() - focusSession.startTime
      setTotalFocusTime(totalFocusTime + duration)
      setFocusSession(null)
      setDistractionMode(false)
    }
  }

  const getCurrentSessionDuration = () => {
    if (!focusSession) return 0
    return Math.floor((currentTime - focusSession.startTime) / 1000)
  }

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    if (hrs > 0) {
      return `${hrs}h ${mins}m ${secs}s`
    }
    return `${mins}m ${secs}s`
  }

  const formatTotalTime = (ms: number) => {
    const hours = Math.floor(ms / 3600000)
    const minutes = Math.floor((ms % 3600000) / 60000)
    return `${hours}h ${minutes}m`
  }

  const generateAIInsight = (taskList: Task[]) => {
    const incomplete = taskList.filter(t => !t.completed)
    const highPriority = incomplete.filter(t => t.priority === 'high')
    const totalTime = incomplete.reduce((sum, t) => sum + t.estimatedMinutes, 0)

    if (incomplete.length === 0) {
      setAiInsight("🎉 Great job! You've completed all your tasks. Take a break or plan tomorrow's work.")
    } else if (highPriority.length > 3) {
      setAiInsight("⚠️ You have many high-priority tasks. Consider if they're all truly urgent, or if some can be rescheduled.")
    } else if (totalTime > 480) {
      setAiInsight("📊 You have over 8 hours of work planned. Break your day into focused chunks and prioritize ruthlessly.")
    } else if (highPriority.length > 0) {
      setAiInsight(`🎯 Focus on your ${highPriority.length} high-priority task${highPriority.length > 1 ? 's' : ''} first. Start with: "${highPriority[0].title}"`)
    } else {
      setAiInsight("✨ Your tasks look balanced. Start with what energizes you most, then tackle the rest.")
    }
  }

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  const productivityTips = [
    {
      icon: "🧠",
      title: "Use the 2-Minute Rule",
      description: "If a task takes less than 2 minutes, do it immediately instead of adding it to your list."
    },
    {
      icon: "🍅",
      title: "Try Pomodoro Technique",
      description: "Work for 25 minutes, then take a 5-minute break. After 4 cycles, take a longer 15-30 minute break."
    },
    {
      icon: "🎯",
      title: "Set 3 MITs Daily",
      description: "Identify your 3 Most Important Tasks each morning. Complete these before anything else."
    },
    {
      icon: "📵",
      title: "Batch Similar Tasks",
      description: "Group similar tasks together (emails, calls, coding) to minimize context switching."
    },
    {
      icon: "⚡",
      title: "Eat the Frog First",
      description: "Start your day with the most challenging or dreaded task. Everything else will feel easier."
    },
    {
      icon: "🔕",
      title: "Create No-Distraction Zones",
      description: "Use app blockers, turn off notifications, and create a dedicated focus environment."
    },
    {
      icon: "📊",
      title: "Track Your Energy",
      description: "Notice when you're most alert and schedule high-focus work during those peak hours."
    },
    {
      icon: "🎪",
      title: "Use Timeboxing",
      description: "Assign specific time blocks to tasks. This creates urgency and prevents perfectionism."
    }
  ]

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              AI Productivity Assistant
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Your intelligent companion for planning, prioritizing, and staying focused
          </p>
        </div>

        {/* Focus Status Banner */}
        {focusSession && (
          <div className="mb-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-8 h-8 animate-pulse" />
                <div>
                  <div className="text-2xl font-bold">{formatTime(getCurrentSessionDuration())}</div>
                  <div className="text-green-100">Focus session active</div>
                </div>
              </div>
              <button
                onClick={endFocusSession}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm px-6 py-3 rounded-xl font-semibold transition-all"
              >
                <Pause className="w-5 h-5" />
                End Session
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <Target className="w-6 h-6 text-blue-500" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Tasks</h3>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {tasks.filter(t => !t.completed).length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {tasks.filter(t => t.completed).length} completed
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-6 h-6 text-purple-500" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Focus Time</h3>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {formatTotalTime(totalFocusTime)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total focused time
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-6 h-6 text-green-500" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Distraction Shield</h3>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {distractionMode ? 'ON' : 'OFF'}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {distractionMode ? 'Stay focused!' : 'Ready to start'}
            </div>
          </div>
        </div>

        {/* AI Insight */}
        {aiInsight && (
          <div className="mb-6 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-6 h-6 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold mb-1">AI Insight</div>
                <div className="text-indigo-100">{aiInsight}</div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'tasks'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Target className="w-5 h-5" />
            Tasks
          </button>
          <button
            onClick={() => setActiveTab('focus')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'focus'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Clock className="w-5 h-5" />
            Focus Timer
          </button>
          <button
            onClick={() => setActiveTab('tips')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'tips'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Lightbulb className="w-5 h-5" />
            Productivity Tips
          </button>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8">
          {activeTab === 'tasks' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Task Manager</h2>

              {/* Add Task Form */}
              <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-700 rounded-xl">
                <h3 className="font-semibold mb-4 text-gray-900 dark:text-gray-100">Add New Task</h3>
                <div className="flex flex-col gap-4">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTask()}
                    placeholder="What needs to be done?"
                    className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex gap-4 flex-wrap">
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Priority</label>
                      <select
                        value={newTaskPriority}
                        onChange={(e) => setNewTaskPriority(e.target.value as 'high' | 'medium' | 'low')}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="high">🔴 High</option>
                        <option value="medium">🟡 Medium</option>
                        <option value="low">🟢 Low</option>
                      </select>
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Estimated Time (minutes)</label>
                      <input
                        type="number"
                        value={newTaskMinutes}
                        onChange={(e) => setNewTaskMinutes(parseInt(e.target.value) || 25)}
                        min="5"
                        max="480"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <button
                    onClick={addTask}
                    className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition-all"
                  >
                    <Plus className="w-5 h-5" />
                    Add Task
                  </button>
                </div>
              </div>

              {/* Task List */}
              <div className="space-y-3">
                {sortedTasks.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No tasks yet. Add one to get started!</p>
                  </div>
                ) : (
                  sortedTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                        task.completed
                          ? 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 opacity-60'
                          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md'
                      }`}
                    >
                      <button
                        onClick={() => toggleTask(task.id)}
                        className="flex-shrink-0"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        ) : (
                          <Circle className="w-6 h-6 text-gray-400 hover:text-indigo-500" />
                        )}
                      </button>

                      <div className="flex-1">
                        <div className={`font-medium ${task.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-gray-100'}`}>
                          {task.title}
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-sm">
                          <span className={`px-2 py-1 rounded-full font-medium ${
                            task.priority === 'high'
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                              : task.priority === 'medium'
                              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                              : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          }`}>
                            {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'} {task.priority}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">⏱️ {task.estimatedMinutes}m</span>
                        </div>
                      </div>

                      {!task.completed && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => movePriority(task.id, 'up')}
                            disabled={task.priority === 'high'}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronUp className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                          </button>
                          <button
                            onClick={() => movePriority(task.id, 'down')}
                            disabled={task.priority === 'low'}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ChevronDown className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                          </button>
                          <button
                            onClick={() => startFocusSession(task.id)}
                            disabled={!!focusSession}
                            className="flex items-center gap-1 px-3 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white rounded-lg transition-all disabled:cursor-not-allowed"
                          >
                            <Play className="w-4 h-4" />
                            Focus
                          </button>
                        </div>
                      )}

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all"
                      >
                        <Trash2 className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'focus' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Focus Timer</h2>

              <div className="text-center py-12">
                {!focusSession ? (
                  <div>
                    <Clock className="w-24 h-24 mx-auto mb-6 text-indigo-500" />
                    <p className="text-xl mb-6 text-gray-600 dark:text-gray-400">Ready to start a focus session?</p>
                    <button
                      onClick={() => startFocusSession()}
                      className="inline-flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg transition-all transform hover:scale-105"
                    >
                      <Play className="w-6 h-6" />
                      Start Focus Session
                    </button>
                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                      Or start a session from your task list
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="text-6xl font-bold mb-6 text-gray-900 dark:text-gray-100">
                      {formatTime(getCurrentSessionDuration())}
                    </div>
                    <p className="text-xl mb-8 text-gray-600 dark:text-gray-400">Keep going! You're in the zone.</p>
                    <button
                      onClick={endFocusSession}
                      className="inline-flex items-center gap-3 bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg transition-all transform hover:scale-105"
                    >
                      <Pause className="w-6 h-6" />
                      End Session
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-12 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-700 rounded-xl">
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-gray-100">Focus Mode Benefits</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Tracks your focused work time automatically</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Visual reminder to stay on task</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Helps build consistency and momentum</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Creates accountability for deep work</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'tips' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Productivity Tips</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {productivityTips.map((tip, index) => (
                  <div
                    key={index}
                    className="p-6 bg-gradient-to-br from-white to-gray-50 dark:from-gray-700 dark:to-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-all"
                  >
                    <div className="text-4xl mb-3">{tip.icon}</div>
                    <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-gray-100">{tip.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{tip.description}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-6 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl text-white">
                <h3 className="font-semibold text-lg mb-3">Pro Tip: The 80/20 Rule</h3>
                <p className="text-indigo-100">
                  80% of your results come from 20% of your efforts. Identify the tasks that truly move the needle and prioritize them ruthlessly. Not all tasks are created equal!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
