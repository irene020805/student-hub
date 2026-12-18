function StatsBar({ total, enrolled }) {
  return (
    <div className="stats">
      <div className="stat">
        <strong>{total}</strong>
        <span>Students</span>
      </div>
      <div className="stat">
        <strong>{enrolled}</strong>
        <span>Enrolled</span>
      </div>
    </div>
  );
}

export default StatsBar;
