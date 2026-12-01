
import { useState } from "react";
import { X } from "lucide-react";
import type {
  TaskInput,
  TaskPriority,
  TaskStatus,
} from "../types/task";

interface Props {
  open: boolean;
  initialStatus: TaskStatus;
  onClose: () => void;
  onSubmit: (data: TaskInput) => void;
}

function TaskModal({
  open,
  initialStatus,
  onClose,
  onSubmit,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assignee, setAssignee] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return;

    onSubmit({
      title: title.trim(),
      description,
      priority,
      assignee,
      status: initialStatus,
    });

    setTitle("");
    setDescription("");
    setPriority("medium");
    setAssignee("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-[#1b1e21] border border-[#353a3e] rounded-2xl p-6 w-full max-w-md space-y-4"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Create task</h2>
          <button type="button" onClick={onClose}>
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <input
          autoFocus
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          className="w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3 text-sm outline-none focus:border-gray-500"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description..."
          rows={4}
          className="w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3 text-sm outline-none resize-none"
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          className="w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3 text-sm"
        >
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>

        <input
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Assignee"
          className="w-full bg-[#111315] border border-[#353a3e] rounded-lg p-3 text-sm outline-none"
        />

        <div className="text-xs text-gray-400">
          Column: {initialStatus}
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black text-sm font-semibold"
          >
            Create task
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskModal;
