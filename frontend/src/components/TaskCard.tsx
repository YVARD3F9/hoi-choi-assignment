
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { Task } from "../types/task";

interface Props {
  task: Task;
  onClick: (task: Task) => void;
}

const priorityStyles = {
  low: "bg-blue-500/10 text-blue-400",
  medium: "bg-amber-500/10 text-amber-400",
  high: "bg-red-500/10 text-red-400",
};

function TaskCard({ task, onClick }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onClick(task)}
      className="group rounded-xl border border-[#292d30] bg-[#1b1e21] p-4 hover:border-[#50565c] transition cursor-pointer"
    >
      <div className="flex justify-between items-start gap-2">
        <h3 className="text-sm font-semibold text-gray-100">
          {task.title}
        </h3>

        <button
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="text-gray-500 hover:text-white cursor-grab"
          aria-label="Drag task"
        >
          <GripVertical size={16} />
        </button>
      </div>

      <p className="text-xs text-gray-400 mt-2 line-clamp-2">
        {task.description || "No description"}
      </p>

      <div className="flex justify-between items-center mt-4">
        <span
          className={`text-[10px] uppercase font-semibold px-2 py-1 rounded-md ${priorityStyles[task.priority]}`}
        >
          {task.priority}
        </span>

        <span className="text-xs text-gray-400">
          {task.assignee || "Unassigned"}
        </span>
      </div>
    </div>
  );
}

export default TaskCard;
