function StudentFilters({ filters, setFilters }) {
  return (
    <div className="filters">
      <input
        placeholder="Search name or age..."
        value={filters.query}
        onChange={(e) => setFilters({ ...filters, query: e.target.value })}
      />
      <label>
        <input
          type="checkbox"
          checked={filters.enrolledOnly}
          onChange={(e) => setFilters({ ...filters, enrolledOnly: e.target.checked })}
        />
        Enrolled only
      </label>
      <label>
        Min grade
        <input
          type="number"
          value={filters.minGrade}
          onChange={(e) => setFilters({ ...filters, minGrade: e.target.value })}
        />
      </label>
      <label>
        Sort by
        <select
          value={filters.sortBy}
          onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
        >
          <option value="none">Original order</option>
          <option value="name">Name (A-Z)</option>
          <option value="grade">Grade (high to low)</option>
          <option value="age">Age (young to old)</option>
        </select>
      </label>
    </div>
  );
}

export default StudentFilters;
