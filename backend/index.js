const express = require("express");
const db = require("./db");
const jwt = require("jsonwebtoken");
const JWT_SECRET = "super_secret_key";
const authMiddleware = require("./middleware/authMiddleware");

const app = express();
const PORT = 3000;

// ✅ Middleware to read JSON
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

const bcrypt = require("bcryptjs");

app.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  // 1️⃣ Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email, and password are required",
    });
  }

  // 2️⃣ Hash password
  const hashedPassword = bcrypt.hashSync(password, 10);

  // 3️⃣ Insert user into database
  const query = `
    INSERT INTO users (name, email, password)
    VALUES (?, ?, ?)
  `;

  db.run(query, [name, email, hashedPassword], function (err) {
    if (err) {
      return res.status(400).json({
        message: "User already exists or database error",
        error: err.message,
      });
    }

    // 4️⃣ Success response
    res.status(201).json({
      message: "User registered successfully",
      userId: this.lastID,
    });
  });
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  // 1️⃣ Validate input
  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  // 2️⃣ Find user by email
  const query = `SELECT * FROM users WHERE email = ?`;

  db.get(query, [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 3️⃣ Compare password
    const isPasswordCorrect = bcrypt.compareSync(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 4️⃣ Create JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 5️⃣ Send token
    res.json({
      message: "Login successful",
      token,
    });
  });
});

app.post("/tasks", authMiddleware, (req, res) => {
  const { title, description } = req.body;
  const userId = req.user.id;

  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  const query = `
    INSERT INTO tasks (user_id, title, description)
    VALUES (?, ?, ?)
  `;

  db.run(query, [userId, title, description || null], function (err) {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.status(201).json({
      message: "Task created",
      taskId: this.lastID,
    });
  });
});
app.get("/tasks", authMiddleware, (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT * FROM tasks WHERE user_id = ?
  `;

  db.all(query, [userId], (err, tasks) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    res.json(tasks);
  });
});
app.put("/tasks/:id", authMiddleware, (req, res) => {
  const { title, description, status } = req.body;
  const taskId = req.params.id;
  const userId = req.user.id;

  const query = `
    UPDATE tasks
    SET title = ?, description = ?, status = ?
    WHERE id = ? AND user_id = ?
  `;

  db.run(
    query,
    [title, description, status, taskId, userId],
    function (err) {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: "Task not found" });
      }

      res.json({ message: "Task updated" });
    }
  );
});
app.delete("/tasks/:id", authMiddleware, (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;

  const query = `
    DELETE FROM tasks
    WHERE id = ? AND user_id = ?
  `;

  db.run(query, [taskId, userId], function (err) {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted" });
  });
});

// Test POST route
app.post("/test", (req, res) => {
  res.json({
    message: "POST request received",
    data: req.body,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
