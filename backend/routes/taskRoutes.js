
const express = require("express");
const router = express.Router();

const controller = require("../controllers/taskController");

router.get("/board", controller.getBoard);

router.post("/tasks", controller.createTask);

router.patch("/tasks/:id", controller.updateTask);

router.delete("/tasks/:id", controller.deleteTask);

router.get("/events", controller.getEvents);

module.exports = router;
