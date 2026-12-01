import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

interface Props {
  title: TaskStatus;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
}

function Column({
  title,
  tasks,
  onTaskClick,
  onAddTask,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: title,
  });

  return (
    <div className="flex flex-col min-w-[270px] w-[270px]">
      <div className="flex justify-between items-center mb-4 px-1">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-sm text-gray-200">
            {title}
          </h2>

          <span className="text-xs bg-[#292d30] text-gray-400 px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => onAddTask(title)}
          className="text-gray-500 hover:text-white"
          aria-label={`Add task to ${title}`}
        >
          <Plus size={17} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 min-h-[400px] rounded-xl p-2 space-y-3 transition-colors ${
          isOver ? "bg-[#252a2e]" : "bg-[#171a1c]"
        }`}
      >
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onTaskClick}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="text-center text-xs text-gray-600 py-10">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}

export default Column;
