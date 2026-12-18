import { useEffect, useState } from "react";
import Layout from "./components/Layout";
import Header from "./components/Header";
import StatsBar from "./components/StatsBar";
import AddStudentForm from "./components/AddStudentForm";
import StudentFilters from "./components/StudentFilters";
import StudentList from "./components/StudentList";
import StudentDirectory from "./components/StudentDirectory";
import Footer from "./components/Footer";
import "./App.css";

const API = "http://localhost:3000";

const initialFilters = {
  query: "",
  enrolledOnly: false,
  minGrade: "",
  sortBy: "none",
};

const sorters = {
  name: (a, b) => a.name.localeCompare(b.name),
  grade: (a, b) => b.grade - a.grade,
  age: (a, b) => a.age - b.age,
};

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API}/students`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setStudents(data);
      } catch (err) {
        setError(err instanceof TypeError ? "Cannot reach the server. Is it running?" : err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleAdd(data) {
    setError(null);
    try {
      const res = await fetch(`${API}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error);
      setStudents((prev) => [...prev, created]);
    } catch (err) {
      setError(err instanceof TypeError ? "Cannot reach the server. Is it running?" : err.message);
    }
  }

  async function handleDelete(id) {
    setError(null);
    try {
      const res = await fetch(`${API}/students/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error);
      }
      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err instanceof TypeError ? "Cannot reach the server. Is it running?" : err.message);
    }
  }

  const handleToggle = (id) =>
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, enrolled: !s.enrolled } : s)));

  // derived: the list that is shown, computed on every render
  const query = filters.query.trim().toLowerCase();
  let visible = students.filter(
    (s) => s.name.toLowerCase().includes(query) || String(s.age) === query
  );
  if (filters.enrolledOnly) {
    visible = visible.filter((s) => s.enrolled);
  }
  visible = visible.filter((s) => s.grade >= Number(filters.minGrade));
  if (filters.sortBy !== "none") {
    visible = [...visible].sort(sorters[filters.sortBy]);
  }

  function renderStudents() {
    if (loading) return <p className="muted">Loading students...</p>;
    if (error) return <p className="error">{error}</p>;
    if (students.length === 0) return <p className="empty">No students yet. Add the first one above!</p>;
    return (
      <>
        <StudentFilters filters={filters} setFilters={setFilters} />
        <StudentList students={visible} onDelete={handleDelete} onToggle={handleToggle} />
      </>
    );
  }

  return (
    <Layout>
      <Header title="Student Hub" subtitle="My own Student Hub 2026" />
      <StatsBar students={visible} />
      <AddStudentForm onAdd={handleAdd} />
      {renderStudents()}
      <StudentDirectory />
      <Footer />
    </Layout>
  );
}

export default App;
