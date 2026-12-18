const path = require("path");
const express = require("express");
const cors = require("cors");
const students = require("./data/students");

const app = express();
app.disable("x-powered-by");
const PORT = 3000;

// ids only go up, so a deleted id is never given again
let nextId = Math.max(...students.map((s) => s.id)) + 1;

function parseId(text) {
  const id = Number(text);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const ALLOWED_FIELDS = ["name", "age", "email", "city", "course", "bio", "enrolled", "grade"];

function validateStudent(data) {
  const { name, age, email, city, course, bio, enrolled, grade } = data ?? {};

  if (typeof name !== "string" || name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (!Number.isInteger(age) || age < 1 || age > 120) {
    return "Age must be a whole number between 1 and 120";
  }
  if (email !== undefined && email !== null) {
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Email must look like name@example.com";
    }
  }
  if (city !== undefined) {
    if (typeof city !== "string" || city.trim().length < 2 || city.trim().length > 30) {
      return "City must be 2 to 30 characters";
    }
  }
  if (course !== undefined && course !== null) {
    if (typeof course !== "string" || course.trim().length < 2 || course.trim().length > 40) {
      return "Course must be 2 to 40 characters";
    }
  }
  if (bio !== undefined && bio !== null) {
    if (typeof bio !== "string" || bio.trim().length > 200) {
      return "Bio must be at most 200 characters";
    }
  }
  if (enrolled !== undefined && typeof enrolled !== "boolean") {
    return "Enrolled must be true or false";
  }
  if (grade !== undefined) {
    if (typeof grade !== "number" || Number.isNaN(grade) || grade < 0 || grade > 100) {
      return "Grade must be a number between 0 and 100";
    }
  }
  return null;
}

function clean(data) {
  const { name, age, email, city = "Unknown", course, bio, enrolled = false, grade = 0 } = data;
  return {
    name: name.trim(),
    age,
    email: email ? email.trim().toLowerCase() : null,
    city: city.trim(),
    course: course ? course.trim() : null,
    bio: bio ? bio.trim() : "",
    enrolled,
    grade,
  };
}

function emailTaken(email, exceptId) {
  return email !== null && students.some((s) => s.id !== exceptId && s.email === email);
}

// Logger: runs for every request, prints one line when the response is finished
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

app.use(cors({ exposedHeaders: ["X-Total-Count"] }));
app.use(express.json());
app.use("/static", express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.send("Student Hub API is running");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// GET /students?q=&city=&enrolled=&sort=&order=&page=&limit=
app.get("/students", (req, res) => {
  const { q, city, enrolled, sort, order = "asc", page, limit } = req.query;

  if (enrolled !== undefined && enrolled !== "true" && enrolled !== "false") {
    return res.status(400).json({ error: "enrolled must be true or false" });
  }
  if (sort !== undefined && !["name", "age", "grade"].includes(sort)) {
    return res.status(400).json({ error: "sort must be name, age or grade" });
  }
  if (order !== "asc" && order !== "desc") {
    return res.status(400).json({ error: "order must be asc or desc" });
  }

  const usePaging = page !== undefined || limit !== undefined;
  const pageNum = page === undefined ? 1 : Number(page);
  const limitNum = limit === undefined ? 10 : Number(limit);
  if (usePaging) {
    if (!Number.isInteger(pageNum) || pageNum < 1) {
      return res.status(400).json({ error: "page must be a whole number of at least 1" });
    }
    if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 50) {
      return res.status(400).json({ error: "limit must be a whole number from 1 to 50" });
    }
  }

  // filter returns a new array, so sorting it never changes `students`
  let result = students.filter((s) => {
    if (q && !s.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (city && s.city.toLowerCase() !== city.toLowerCase()) return false;
    if (enrolled !== undefined && s.enrolled !== (enrolled === "true")) return false;
    return true;
  });

  if (sort) {
    const direction = order === "desc" ? -1 : 1;
    result.sort((a, b) => {
      const diff = sort === "name" ? a.name.localeCompare(b.name) : a[sort] - b[sort];
      return diff * direction;
    });
  }

  const total = result.length;
  if (usePaging) {
    result = result.slice((pageNum - 1) * limitNum, pageNum * limitNum);
  }

  res.set("X-Total-Count", String(total));
  res.json(result);
});

// GET /students/top?n=2 -> the n best students by grade (3 if n is missing)
// This route must be written BEFORE /students/:id
app.get("/students/top", (req, res) => {
  const n = Number(req.query.n) || 3;
  const ranked = [...students].sort((a, b) => b.grade - a.grade);
  res.json(ranked.slice(0, n));
});

// Must be above /students/:id, otherwise "stats" is read as an id
app.get("/students/stats", (req, res) => {
  const count = students.length;
  const enrolled = students.filter((s) => s.enrolled).length;
  const sum = students.reduce((total, s) => total + s.grade, 0);
  const averageGrade = count === 0 ? 0 : Math.round((sum / count) * 10) / 10;
  const byCity = {};
  for (const s of students) {
    byCity[s.city] = (byCity[s.city] || 0) + 1;
  }
  res.json({ count, enrolled, averageGrade, byCity });
});

app.get("/students/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Id must be a whole number greater than 0" });
  }
  const student = students.find((s) => s.id === id);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }
  res.json(student);
});

app.post("/students", (req, res) => {
  const message = validateStudent(req.body);
  if (message) {
    return res.status(400).json({ error: message });
  }
  const fields = clean(req.body);
  if (emailTaken(fields.email, null)) {
    return res.status(409).json({ error: "Email is already used by another student" });
  }
  const student = { id: nextId++, ...fields };
  students.push(student);
  res.status(201).json(student);
});

app.put("/students/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Id must be a whole number greater than 0" });
  }
  const student = students.find((s) => s.id === id);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }
  const message = validateStudent(req.body);
  if (message) {
    return res.status(400).json({ error: message });
  }
  const fields = clean(req.body);
  if (emailTaken(fields.email, id)) {
    return res.status(409).json({ error: "Email is already used by another student" });
  }
  Object.assign(student, fields);
  res.json(student);
});

app.patch("/students/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Id must be a whole number greater than 0" });
  }
  const student = students.find((s) => s.id === id);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }
  const body = req.body ?? {};
  const keys = Object.keys(body);
  if (keys.length === 0) {
    return res.status(400).json({ error: "Send at least one field to change" });
  }
  const badField = keys.find((key) => !ALLOWED_FIELDS.includes(key));
  if (badField) {
    return res.status(400).json({ error: `Field not allowed: ${badField}` });
  }
  const merged = { ...student, ...body };
  const message = validateStudent(merged);
  if (message) {
    return res.status(400).json({ error: message });
  }
  const fields = clean(merged);
  if (emailTaken(fields.email, id)) {
    return res.status(409).json({ error: "Email is already used by another student" });
  }
  Object.assign(student, fields);
  res.json(student);
});

// Bulk delete: only DELETE /students?enrolled=false is allowed
app.delete("/students", (req, res) => {
  const keys = Object.keys(req.query);
  if (keys.length !== 1 || req.query.enrolled !== "false") {
    return res.status(400).json({ error: "Only ?enrolled=false is allowed for a bulk delete" });
  }
  let deleted = 0;
  for (let i = students.length - 1; i >= 0; i--) {
    if (students[i].enrolled === false) {
      students.splice(i, 1);
      deleted++;
    }
  }
  res.json({ deleted });
});

app.delete("/students/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Id must be a whole number greater than 0" });
  }
  const index = students.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Student not found" });
  }
  students.splice(index, 1);
  res.status(204).send();
});

// Last: anything that did not match a route above
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler: Express knows it by the four parameters
app.use((err, req, res, next) => {
  const status = err.status || 500;
  console.error(err.message);
  res.status(status).json({ error: status === 500 ? "Server error" : err.message });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
