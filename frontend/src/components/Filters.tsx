
import { Search, SlidersHorizontal } from "lucide-react";
import type { TaskPriority } from "../types/task";

interface Props {
  search: string;
  setSearch: (value: string) => void;
  priority: string;
  setPriority: (value: string) => void;
  assignee: string;
  setAssignee: (value: string) => void;
  assignees: string[];
}

function Filters({
  search,
  setSearch,
  priority,
  setPriority,
  assignee,
  setAssignee,
  assignees,
}: Props) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="relative flex-1 min-w-[220px]">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="w-full bg-[#1b1e21] border border-[#303438] rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gray-500"
        />
      </div>

      <div className="flex items-center gap-2 text-gray-500">
        <SlidersHorizontal size={16} />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="bg-[#1b1e21] border border-[#303438] rounded-lg px-3 py-2.5 text-sm text-gray-300 outline-none"
        >
          <option value="">All priorities</option>
          {(["low", "medium", "high"] as TaskPriority[]).map((p) => (
            <option key={p} value={p}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <select
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
        className="bg-[#1b1e21] border border-[#303438] rounded-lg px-3 py-2.5 text-sm text-gray-300 outline-none"
      >
        <option value="">All assignees</option>
        {assignees.map((person) => (
          <option key={person} value={person}>
            {person}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Filters;
