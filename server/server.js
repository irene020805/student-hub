const path = require("path");
const express = require("express");
const students = require("./data/students");

const app = express();
app.disable("x-powered-by");
const PORT = 3000;

// Logger: runs for every request, prints one line when the response is finished
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

app.use(express.json());
app.use("/static", express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.send("Student Hub API is running");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.get("/students", (req, res) => {
  res.json(students);
});

// GET /students/top?n=2 -> the n best students by grade (3 if n is missing)
// This route must be written BEFORE /students/:id
app.get("/students/top", (req, res) => {
  const n = Number(req.query.n) || 3;
  const ranked = [...students].sort((a, b) => b.grade - a.grade);
  res.json(ranked.slice(0, n));
});

app.get("/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.json(student);
});

// Last: anything that did not match a route above
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
