import { useState } from "react";
import Layout from "./components/Layout";
import Header from "./components/Header";
import StatsBar from "./components/StatsBar";
import AddStudentForm from "./components/AddStudentForm";
import StudentList from "./components/StudentList";
import Footer from "./components/Footer";
import initialStudents from "./data/students";
import "./App.css";

function App() {
  const [students, setStudents] = useState(initialStudents);
  const enrolledCount = students.filter((s) => s.enrolled).length;

  const handleAdd = (data) =>
    setStudents((prev) => [...prev, { id: Date.now(), enrolled: false, grade: 0, ...data }]);
  const handleDelete = (id) => setStudents((prev) => prev.filter((s) => s.id !== id));
  const handleToggle = (id) =>
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, enrolled: !s.enrolled } : s)));
  const handleSort = () => setStudents((prev) => [...prev].sort((a, b) => b.grade - a.grade));

  return (
    <Layout>
      <Header title="Student Hub" subtitle="My own Student Hub 2026" />
      <StatsBar total={students.length} enrolled={enrolledCount} />
      <AddStudentForm onAdd={handleAdd} />
      <button className="sort-btn" onClick={handleSort}>Sort by grade</button>
      <StudentList students={students} onDelete={handleDelete} onToggle={handleToggle} />
      <Footer />
    </Layout>
  );
}

export default App;
