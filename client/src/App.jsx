import { useEffect, useState } from "react";
import Layout from "./components/Layout";
import Header from "./components/Header";
import StatsBar from "./components/StatsBar";
import AddStudentForm from "./components/AddStudentForm";
import StudentList from "./components/StudentList";
import StudentDirectory from "./components/StudentDirectory";
import Footer from "./components/Footer";
import "./App.css";

const API = "http://localhost:3000";

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const enrolledCount = students.filter((s) => s.enrolled).length;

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
  const handleSort = () => setStudents((prev) => [...prev].sort((a, b) => b.grade - a.grade));

  return (
    <Layout>
      <Header title="Student Hub" subtitle="My own Student Hub 2026" />
      <StatsBar total={students.length} enrolled={enrolledCount} />
      <AddStudentForm onAdd={handleAdd} />
      <button className="sort-btn" onClick={handleSort}>Sort by grade</button>
      {loading && <p className="muted">Loading students...</p>}
      {error && <p className="error">{error}</p>}
      <StudentList students={students} onDelete={handleDelete} onToggle={handleToggle} />
      <StudentDirectory />
      <Footer />
    </Layout>
  );
}

export default App;
