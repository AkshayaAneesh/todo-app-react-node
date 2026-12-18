
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/todoapp";

// Task schema
const taskSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);

// Get all tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });

    res.json(
      tasks.map((task) => ({
        id: task._id.toString(),
        text: task.text,
        completed: task.completed,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a task
app.post("/api/tasks", async (req, res) => {
  try {
    const text = req.body.text || req.body.title;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Task text is required" });
    }

    const task = await Task.create({ text: text.trim() });

    res.status(201).json({
      id: task._id.toString(),
      text: task.text,
      completed: task.completed,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a task
app.patch("/api/tasks/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const updates = {};

    if (typeof req.body.completed === "boolean") {
      updates.completed = req.body.completed;
    }

    if (typeof req.body.text === "string") {
      updates.text = req.body.text.trim();
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({
      id: task._id.toString(),
      text: task.text,
      completed: task.completed,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a task
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Start server after MongoDB connects
const PORT = process.env.PORT || 5000;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });

