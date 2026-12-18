import Card from "./Card";
import Badge from "./Badge";
import LikeButton from "./LikeButton";

function StudentCard({ student, onDelete, onToggle }) {
  return (
    <Card title={student.name}>
      {student.grade < 50 && <Badge variant="danger">At risk</Badge>}
      <p>Age: {student.age}</p>
      <p>Grade: {student.grade}</p>
      <div className="row">
        <button onClick={() => onToggle(student.id)}>Toggle enrolled</button>
        {student.enrolled ? (
          <Badge>Enrolled</Badge>
        ) : (
          <Badge variant="warning">Not enrolled</Badge>
        )}
      </div>
      <LikeButton />
      <button className="delete-btn" onClick={() => onDelete(student.id)}>
        Delete student
      </button>
    </Card>
  );
}

export default StudentCard;
