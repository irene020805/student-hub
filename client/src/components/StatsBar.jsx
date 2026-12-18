function StatsBar({ students }) {
  const graded = students.filter((s) => s.grade > 0);
  const best = students.length === 0 ? "-" : Math.max(...students.map((s) => s.grade));
  const passed = graded.filter((s) => s.grade >= 50).length;
  const passRate = graded.length === 0 ? 0 : Math.round((passed / graded.length) * 100);
  const oldest = students.reduce(
    (found, s) => (found === null || s.age > found.age ? s : found),
    null
  );

  return (
    <div className="stats">
      <div className="stat">
        <strong>{best}</strong>
        <span>Best grade</span>
      </div>
      <div className="stat">
        <strong>{graded.length}</strong>
        <span>Graded</span>
      </div>
      <div className="stat">
        <strong>{passRate}%</strong>
        <span>Pass rate</span>
      </div>
      <div className="stat">
        <strong>{oldest ? oldest.name : "-"}</strong>
        <span>Oldest</span>
      </div>
    </div>
  );
}

export default StatsBar;
