export default function TasksPage() {
  const columns = [
    { id: 'inbox', title: 'Inbox', color: 'border-gray-500' },
    { id: 'assigned', title: 'Assigned', color: 'border-blue-500' },
    { id: 'in_progress', title: 'In Progress', color: 'border-yellow-500' },
    { id: 'testing', title: 'Testing', color: 'border-purple-500' },
    { id: 'review', title: 'Review', color: 'border-orange-500' },
    { id: 'done', title: 'Done', color: 'border-green-500' },
  ]

  const sampleTasks = [
    { id: 1, title: 'Build Digital Pantheon', status: 'in_progress', assignee: 'Zeus', priority: 'high' },
    { id: 2, title: 'Create database schema', status: 'done', assignee: 'Athena', priority: 'high' },
    { id: 3, title: 'Design UI components', status: 'in_progress', assignee: 'Aphrodite', priority: 'medium' },
    { id: 4, title: 'Setup Supabase', status: 'done', assignee: 'Hephaestus', priority: 'high' },
    { id: 5, title: 'Write documentation', status: 'inbox', assignee: 'Thoth', priority: 'low' },
  ]

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500'
      case 'high': return 'bg-orange-500'
      case 'medium': return 'bg-yellow-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-[#D4AF37]">📋 Taskboard</h1>
        <button className="bg-[#D4AF37] text-gray-900 px-4 py-2 rounded-lg font-medium hover:bg-yellow-400 transition-colors">
          + New Task
        </button>
      </div>

      <div className="flex-1 flex gap-4 overflow-x-auto pb-4 min-h-0">
        {columns.map((column) => (
          <div
            key={column.id}
            className={`flex-shrink-0 w-80 bg-gray-800 rounded-lg border-t-4 ${column.color} flex flex-col max-h-full`}
          >
            <div className="p-4 border-b border-gray-700">
              <h2 className="font-semibold text-gray-200 flex items-center justify-between">
                {column.title}
                <span className="text-sm text-gray-500 bg-gray-700 px-2 py-1 rounded">
                  {sampleTasks.filter(t => t.status === column.id).length}
                </span>
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {sampleTasks
                .filter((task) => task.status === column.id)
                .map((task) => (
                  <div
                    key={task.id}
                    className="bg-gray-700 p-4 rounded-lg hover:bg-gray-600 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-white pr-2">{task.title}</h3>
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getPriorityColor(task.priority)}`} />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <span>@{task.assignee}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
