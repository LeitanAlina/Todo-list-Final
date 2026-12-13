require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const todoRoutes = require("./routes/todoRoutes");
const Todo = require("./models/Todo");
const validateTodo = require("./middlewares/todoValidation");

const app = express();

app.set("view engine", "ejs");
app.set("views", "./views");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/tasks", todoRoutes);
app.use(express.static("public"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);

    if (err.reason?.servers) {
      for (const [address, server] of err.reason.servers) {
        console.log("Server:", address);
        console.log("Status:", server.type);
        console.log("Error:", server.error?.message);
      }
    }
  });

app.get("/", async (req, res) => {
  try {
    const todos = await Todo.find();

    res.render("index", { todos });
  } catch (error) {
    res.status(500).send("Error loading todos");
  }
});

app.post("/tasks", validateTodo, async (req, res) => {
  try {
    if (req.validationErrors) {
      const todos = await Todo.find();

      return res.status(400).render("index", {
        todos,
        errors: req.validationErrors,
        formData: req.body,
      });
    }

    const { title, description } = req.body;

    const newTodo = new Todo({
      title,
      description,
    });

    await newTodo.save();

    res.redirect("/");
  } catch (error) {
    res.status(500).send("Error creating todo");
  }
});

app.get("/tasks/:id/edit", async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).send("Todo not found");
    }

    res.render("edit", { todo });
  } catch (error) {
    res.status(500).send("Error loading todo");
  }
});

app.post("/tasks/:id/update", validateTodo, async (req, res) => {
  try {
    if (req.validationErrors) {
      const todo = await Todo.findById(req.params.id);

      return res.status(400).render("edit", {
        todo: {
          ...todo.toObject(),
          title: req.body.title,
          description: req.body.description,
          completed: Boolean(req.body.completed),
        },
        errors: req.validationErrors,
      });
    }

    const { title, description } = req.body;

    await Todo.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        completed: Boolean(req.body.completed),
      },
      {
        new: true,
        runValidators: true,
      },
    );

    res.redirect("/");
  } catch (error) {
    res.status(500).send("Error updating todo");
  }
});

app.post("/tasks/:id/delete", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);

    res.redirect("/");
  } catch (error) {
    res.status(500).send("Error deleting todo");
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
