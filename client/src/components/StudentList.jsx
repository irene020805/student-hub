import StudentCard from "./StudentCard";

function StudentList({ students, onDelete, onToggle }) {
  if (students.length === 0) {
    return <p className="empty">No students match your filters.</p>;
  }

  const bestGrade = Math.max(...students.map((s) => s.grade));

  return (
    <div className="list">
      {students.map((student) => (
        <StudentCard
          key={student.id}
          student={student}
          isTop={bestGrade > 0 && student.grade === bestGrade}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}

export default StudentList;
