import { useEffect, useState } from "react";
import Badge from "./Badge";
import NewStudentForm from "./NewStudentForm";

const API = "http://localhost:3000";
const LIMIT = 3;

function StudentDirectory() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [city, setCity] = useState("");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ sort, page, limit: LIMIT });
        if (city) params.set("city", city);
        const res = await fetch(`${API}/students?${params}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error);
          return;
        }
        setRows(data);
        setTotal(Number(res.headers.get("X-Total-Count")));
      } catch (err) {
        setError(err instanceof TypeError ? "Cannot reach the server. Is it running?" : err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [city, sort, page, attempt]);

  function handleCity(e) {
    setCity(e.target.value);
    setPage(1);
  }

  async function toggleEnrolled(student) {
    setPendingId(student.id);
    setError(null);
    try {
      const res = await fetch(`${API}/students/${student.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrolled: !student.enrolled }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setRows((prev) => prev.map((s) => (s.id === data.id ? data : s)));
    } catch (err) {
      setError(err instanceof TypeError ? "Cannot reach the server. Is it running?" : err.message);
    } finally {
      setPendingId(null);
    }
  }

  const first = (page - 1) * LIMIT + 1;
  const last = Math.min(page * LIMIT, total);

  return (
    <section className="panel">
      <h2>Student directory</h2>

      <div className="pager">
        <label>
          City:{" "}
          <select value={city} onChange={handleCity}>
            <option value="">All cities</option>
            <option value="Limassol">Limassol</option>
            <option value="Nicosia">Nicosia</option>
            <option value="Larnaca">Larnaca</option>
          </select>
        </label>
        <label>
          Sort:{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">name</option>
            <option value="age">age</option>
            <option value="grade">grade</option>
          </select>
        </label>
        {loading && <span className="muted">Updating...</span>}
      </div>

      {error && (
        <p className="error">
          {error} <button onClick={() => setAttempt((n) => n + 1)}>Retry</button>
        </p>
      )}

      <ul className="rows">
        {rows.map((s) => (
          <li key={s.id} className="row">
            <span>
              {s.name}, {s.age}, {s.city}, grade {s.grade}
            </span>
            <span>
              {s.enrolled ? <Badge>Enrolled</Badge> : <Badge variant="warning">Not enrolled</Badge>}{" "}
              <button disabled={pendingId === s.id} onClick={() => toggleEnrolled(s)}>
                {pendingId === s.id ? "Saving..." : s.enrolled ? "Unenrol" : "Enrol"}
              </button>
            </span>
          </li>
        ))}
      </ul>

      {!loading && !error && rows.length === 0 && <p>No students match these filters.</p>}

      <div className="pager">
        <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <span>{total === 0 ? "0 students" : `${first} to ${last} of ${total}`}</span>
        <button disabled={page * LIMIT >= total} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>

      <NewStudentForm onCreated={() => setAttempt((n) => n + 1)} />
    </section>
  );
}

export default StudentDirectory;
