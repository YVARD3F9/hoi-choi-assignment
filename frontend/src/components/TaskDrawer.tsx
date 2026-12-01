
import { useEffect, useState } from "react";
import { X, Trash2 } from "lucide-react";
import type {
  Task,
  TaskInput,
  TaskPriority,
  TaskStatus,
} from "../types/task";
import { BOARD_COLUMNS } from "../types/task";

interface Props {
  task: Task | null;
  onClose: () => void;
  onSave: (id: string, data: Partial<TaskInput>) => void;
  onDelete: (id: string) => void;
}

function TaskDrawer({
  task,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assignee, setAssignee] = useState("");
  const [status, setStatus] = useState<TaskStatus>("Todo");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setAssignee(task.assignee);
      setStatus(task.status);
    }
  }, [task]);

  if (!task) return null;

  const handleSave = () => {
    if (!title.trim()) return;

    onSave(task.id, {
      title: title.trim(),
      description,
      priority,
      assignee,
      status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
      <div className="w-full max-w-md h-full bg-[#1b1e21] border-l border-[#353a3e] p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-lg font-semibold">Task details</h2>
          <button onClick={onClose}>
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <div className="space-y-5">
          <label className="block text-sm text-gray-400">
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3 text-white outline-none"
            />
          </label>

          <label className="block text-sm text-gray-400">
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              className="mt-2 w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3 text-white outline-none resize-none"
            />
          </label>

          <label className="block text-sm text-gray-400">
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="mt-2 w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label className="block text-sm text-gray-400">
            Assignee
            <input
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="mt-2 w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3"
            />
          </label>

          <label className="block text-sm text-gray-400">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="mt-2 w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3"
            >
              {BOARD_COLUMNS.map((column) => (
                <option key={column} value={column}>
                  {column}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-between mt-10">
          <button
            onClick={() => onDelete(task.id)}
            className="flex items-center gap-2 text-red-400 text-sm"
          >
            <Trash2 size={16} />
            Delete
          </button>

          <button
            onClick={handleSave}
            className="bg-white text-black rounded-lg px-5 py-2.5 text-sm font-semibold"
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskDrawer;
