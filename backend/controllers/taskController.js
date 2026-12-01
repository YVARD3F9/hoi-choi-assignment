
const db = require("../database/database");
const { randomUUID } = require("crypto");

const clients = new Set();

function broadcast(type, payload) {
  const message = JSON.stringify({
    type,
    ...payload,
  });

  for (const client of clients) {
    client.write(`event: ${type}\n`);
    client.write(`data: ${message}\n\n`);
  }
}

// GET /api/board
exports.getBoard = (req, res) => {
  try {
    const tasks = db.prepare(`
      SELECT * FROM tasks
      ORDER BY
        CASE status
          WHEN 'Backlog' THEN 1
          WHEN 'Todo' THEN 2
          WHEN 'In Progress' THEN 3
          WHEN 'Done' THEN 4
        END,
        position ASC
    `).all();

    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch board" });
  }
};

// POST /api/tasks
exports.createTask = (req, res) => {
  try {
    const {
      title,
      description = "",
      priority = "medium",
      assignee = "",
      status = "Backlog",
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        error: "Task title is required",
      });
    }

    if (!["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({
        error: "Invalid priority",
      });
    }

    if (!["Backlog", "Todo", "In Progress", "Done"].includes(status)) {
      return res.status(400).json({
        error: "Invalid status",
      });
    }

    const position = db.prepare(`
      SELECT COALESCE(MAX(position), -1) + 1 AS nextPosition
      FROM tasks WHERE status = ?
    `).get(status).nextPosition;

    const task = {
      id: randomUUID(),
      title: title.trim(),
      description,
      priority,
      assignee,
      status,
      position,
      updatedAt: new Date().toISOString(),
    };

    db.prepare(`
      INSERT INTO tasks (
        id, title, description, priority,
        assignee, status, position, updatedAt
      )
      VALUES (
        @id, @title, @description, @priority,
        @assignee, @status, @position, @updatedAt
      )
    `).run(task);

    broadcast("task:created", { task });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: "Failed to create task" });
  }
};

// PATCH /api/tasks/:id
exports.updateTask = (req, res) => {
  try {
    const { id } = req.params;

    const existing = db.prepare(
      "SELECT * FROM tasks WHERE id = ?"
    ).get(id);

    if (!existing) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "priority",
      "assignee",
      "status",
      "position",
    ];

    const changes = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        changes[field] = req.body[field];
      }
    }

    if (
      changes.title !== undefined &&
      (typeof changes.title !== "string" || !changes.title.trim())
    ) {
      return res.status(400).json({
        error: "Invalid task title",
      });
    }

    if (
      changes.priority !== undefined &&
      !["low", "medium", "high"].includes(changes.priority)
    ) {
      return res.status(400).json({
        error: "Invalid priority",
      });
    }

    if (
      changes.status !== undefined &&
      !["Backlog", "Todo", "In Progress", "Done"].includes(changes.status)
    ) {
      return res.status(400).json({
        error: "Invalid status",
      });
    }

    if (
      changes.position !== undefined &&
      (!Number.isInteger(changes.position) || changes.position < 0)
    ) {
      return res.status(400).json({
        error: "Invalid position",
      });
    }

    if (
      changes.description !== undefined &&
      typeof changes.description !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid description",
      });
    }

    if (
      changes.assignee !== undefined &&
      typeof changes.assignee !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid assignee",
      });
    }

    if (changes.title !== undefined) {
      changes.title = changes.title.trim();
    }

    const updated = {
      ...existing,
      ...changes,
      updatedAt: new Date().toISOString(),
    };

    db.prepare(`
      UPDATE tasks SET
        title = @title,
        description = @description,
        priority = @priority,
        assignee = @assignee,
        status = @status,
        position = @position,
        updatedAt = @updatedAt
      WHERE id = @id
    `).run(updated);

    const task = db.prepare(
      "SELECT * FROM tasks WHERE id = ?"
    ).get(id);

    broadcast("task:updated", { task });

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: "Failed to update task" });
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = (req, res) => {
  try {
    const { id } = req.params;

    const existing = db.prepare(
      "SELECT * FROM tasks WHERE id = ?"
    ).get(id);

    if (!existing) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    db.prepare(
      "DELETE FROM tasks WHERE id = ?"
    ).run(id);

    broadcast("task:deleted", { id });

    res.json({
      message: "Task deleted successfully",
      id,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete task" });
  }
};

// GET /api/events
exports.getEvents = (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  res.write(": connected\n\n");

  clients.add(res);

  const heartbeat = setInterval(() => {
    res.write(": heartbeat\n\n");
  }, 20000);

  req.on("close", () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
};
