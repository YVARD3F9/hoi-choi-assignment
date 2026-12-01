
const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(
  path.join(__dirname, "kanban.db")
);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high')),
    assignee TEXT DEFAULT '',
    status TEXT NOT NULL CHECK(status IN ('Backlog', 'Todo', 'In Progress', 'Done')),
    position INTEGER NOT NULL DEFAULT 0,
    updatedAt TEXT NOT NULL
  )
`);

const count = db.prepare(
  "SELECT COUNT(*) AS count FROM tasks"
).get().count;

if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO tasks (
      id, title, description, priority,
      assignee, status, position, updatedAt
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleTasks = [
    [
      "task-1",
      "Research competitors",
      "Review competing project management tools.",
      "high",
      "Yash",
      "Backlog",
      0
    ],
    [
      "task-2",
      "Define project requirements",
      "Prepare the initial project specification.",
      "medium",
      "Alex",
      "Backlog",
      1
    ],
    [
      "task-3",
      "Build dashboard",
      "Create the main Kanban dashboard interface.",
      "high",
      "Yash",
      "Todo",
      0
    ],
    [
      "task-4",
      "Design task cards",
      "Create reusable task card components.",
      "medium",
      "Sam",
      "Todo",
      1
    ],
    [
      "task-5",
      "Implement API",
      "Connect the frontend to the backend.",
      "high",
      "Alex",
      "In Progress",
      0
    ],
    [
      "task-6",
      "Prepare documentation",
      "Write the project README.",
      "low",
      "Sam",
      "Done",
      0
    ]
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) {
      insert.run(...item, new Date().toISOString());
    }
  });

  insertMany(sampleTasks);
}

module.exports = db;
