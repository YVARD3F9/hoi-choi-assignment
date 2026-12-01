
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { Plus, RefreshCw } from "lucide-react";

import Navbar from "./Navbar";
import Column from "./Column";
import Filters from "./Filters";
import TaskModal from "./TaskModal";
import TaskDrawer from "./TaskDrawer";

import {
  BOARD_COLUMNS,
  type Task,
  type TaskInput,
  type TaskStatus,
} from "../types/task";

import {
  getBoard,
  createTask,
  updateTask,
  deleteTask,
} from "../services/api";

import { connectToEvents } from "../services/events";

function Board() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(
    () => new URLSearchParams(window.location.search).get("search") || ""
  );
  const [priority, setPriority] = useState(
    () => new URLSearchParams(window.location.search).get("priority") || ""
  );
  const [assignee, setAssignee] = useState(
    () => new URLSearchParams(window.location.search).get("assignee") || ""
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [initialStatus, setInitialStatus] = useState<TaskStatus>("Backlog");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const pendingIds = useRef(new Set<string>());

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const loadBoard = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getBoard();
      setTasks(data.tasks);
      setError("");
    } catch {
      setError("Unable to load board. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  // Keep URL synchronized with filters.
  useEffect(() => {
    const params = new URLSearchParams();

    if (search) params.set("search", search);
    if (priority) params.set("priority", priority);
    if (assignee) params.set("assignee", assignee);

    const query = params.toString();

    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    );
  }, [search, priority, assignee]);

  // Restore filters when browser navigation changes the URL.
  useEffect(() => {
    const restoreFilters = () => {
      const params = new URLSearchParams(window.location.search);
      setSearch(params.get("search") || "");
      setPriority(params.get("priority") || "");
      setAssignee(params.get("assignee") || "");
    };

    window.addEventListener("popstate", restoreFilters);
    return () => window.removeEventListener("popstate", restoreFilters);
  }, []);

  // Listen for changes made by other users.
  useEffect(() => {
    const disconnect = connectToEvents((event) => {
      if (event.type === "task:deleted" && event.id) {
        if (pendingIds.current.has(event.id)) return;

        setTasks((current) =>
          current.filter((task) => task.id !== event.id)
        );
      }

      if (event.task) {
        const incoming = event.task;

        if (pendingIds.current.has(incoming.id)) return;

        setTasks((current) => {
          const exists = current.some(
            (task) => task.id === incoming.id
          );

          if (event.type === "task:created") {
            return exists
              ? current
              : [...current, incoming];
          }

          if (event.type === "task:updated") {
            return exists
              ? current.map((task) =>
                  task.id === incoming.id ? incoming : task
                )
              : [...current, incoming];
          }

          return current;
        });
      }
    });

    return disconnect;
  }, []);

  const assignees = useMemo(
    () => [...new Set(tasks.map((task) => task.assignee).filter(Boolean))],
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesPriority =
        !priority || task.priority === priority;

      const matchesAssignee =
        !assignee || task.assignee === assignee;

      return matchesSearch && matchesPriority && matchesAssignee;
    });
  }, [tasks, search, priority, assignee]);

  const groupedTasks = useMemo(() => {
    return BOARD_COLUMNS.reduce((groups, column) => {
      groups[column] = filteredTasks
        .filter((task) => task.status === column)
        .sort((a, b) => a.position - b.position);

      return groups;
    }, {} as Record<TaskStatus, Task[]>);
  }, [filteredTasks]);

  const handleCreate = async (data: TaskInput) => {
    const temporaryId = `temp-${Date.now()}`;

    const optimisticTask: Task = {
      ...data,
      id: temporaryId,
      position: tasks.filter((t) => t.status === data.status).length,
      updatedAt: new Date().toISOString(),
    };

    setTasks((current) => [...current, optimisticTask]);
    setModalOpen(false);
    setError("");

    pendingIds.current.add(temporaryId);

    try {
      const created = await createTask(data);

      setTasks((current) =>
        current.map((task) =>
          task.id === temporaryId ? created : task
        )
      );
    } catch {
      setTasks((current) =>
        current.filter((task) => task.id !== temporaryId)
      );
      setError("Failed to create task. Please try again.");
    } finally {
      pendingIds.current.delete(temporaryId);
    }
  };

  const handleUpdate = async (
    id: string,
    changes: Partial<TaskInput>
  ) => {
    const previous = tasks.find((task) => task.id === id);
    if (!previous) return;

    const optimistic = {
      ...previous,
      ...changes,
      updatedAt: new Date().toISOString(),
    };

    setTasks((current) =>
      current.map((task) => task.id === id ? optimistic : task)
    );

    setSelectedTask(null);
    setError("");
    pendingIds.current.add(id);

    try {
      const updated = await updateTask(id, changes);
      setTasks((current) =>
        current.map((task) => task.id === id ? updated : task)
      );
    } catch {
      setTasks((current) =>
        current.map((task) => task.id === id ? previous : task)
      );
      setError("Failed to update task. Changes were rolled back.");
    } finally {
      pendingIds.current.delete(id);
    }
  };

  const handleDelete = async (id: string) => {
    const previous = tasks.find((task) => task.id === id);
    if (!previous) return;

    setTasks((current) => current.filter((task) => task.id !== id));
    setSelectedTask(null);
    pendingIds.current.add(id);

    try {
      await deleteTask(id);
    } catch {
      setTasks((current) => [...current, previous]);
      setError("Failed to delete task. Changes were rolled back.");
    } finally {
      pendingIds.current.delete(id);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((task) => task.id === active.id);
    if (!activeTask) return;

    const targetTask = tasks.find((task) => task.id === over.id);

    const targetStatus = BOARD_COLUMNS.includes(over.id as TaskStatus)
      ? over.id as TaskStatus
      : targetTask?.status;

    if (!targetStatus) return;

    const previousTasks = tasks;

    const destination = tasks
      .filter((task) => task.status === targetStatus && task.id !== activeTask.id)
      .sort((a, b) => a.position - b.position);

    const targetIndex = targetTask
      ? destination.findIndex((task) => task.id === targetTask.id)
      : destination.length;

    const insertIndex = targetIndex < 0
      ? destination.length
      : targetIndex;

    destination.splice(insertIndex, 0, {
      ...activeTask,
      status: targetStatus,
    });

    const updatedTasks = tasks.map((task) => {
      const index = destination.findIndex((item) => item.id === task.id);

      if (index !== -1) {
        return {
          ...task,
          status: targetStatus,
          position: index,
        };
      }

      return task;
    });

    setTasks(updatedTasks);
    pendingIds.current.add(activeTask.id);

    try {
      const updates = destination.map((task, index) =>
        updateTask(task.id, {
          status: targetStatus,
          position: index,
        })
      );

      await Promise.all(updates);
    } catch {
      setTasks(previousTasks);
      setError("Move failed. Previous positions restored.");
    } finally {
      pendingIds.current.delete(activeTask.id);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-[1600px] mx-auto p-6 md:p-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-7">
          <div>
            <p className="text-xs text-gray-500 mb-2">
              WORKSPACE / PROJECTS
            </p>
            <h1 className="text-2xl font-bold">
              Project Board
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage tasks and collaborate with your team.
            </p>
          </div>

          <button
            onClick={() => {
              setInitialStatus("Backlog");
              setModalOpen(true);
            }}
            className="flex items-center gap-2 bg-white text-black px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-200"
          >
            <Plus size={17} />
            Add task
          </button>
        </div>

        <Filters
          search={search}
          setSearch={setSearch}
          priority={priority}
          setPriority={setPriority}
          assignee={assignee}
          setAssignee={setAssignee}
          assignees={assignees}
        />

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex justify-between">
            {error}
            <button onClick={() => setError("")}>Dismiss</button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-32 text-gray-400 gap-2">
            <RefreshCw size={18} className="animate-spin" />
            Loading board...
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-5 overflow-x-auto pb-6 mt-8">
              {BOARD_COLUMNS.map((column) => (
                <Column
                  key={column}
                  title={column}
                  tasks={groupedTasks[column]}
                  onTaskClick={setSelectedTask}
                  onAddTask={(status) => {
                    setInitialStatus(status);
                    setModalOpen(true);
                  }}
                />
              ))}
            </div>
          </DndContext>
        )}
      </main>

      <TaskModal
        open={modalOpen}
        initialStatus={initialStatus}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />

      <TaskDrawer
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onSave={handleUpdate}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default Board;
