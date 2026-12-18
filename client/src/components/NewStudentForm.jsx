import { useState } from "react";

const emptyForm = { name: "", age: "", email: "", city: "" };

function NewStudentForm({ onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const body = { name: form.name, age: Number(form.age) };
      if (form.email) body.email = form.email;
      if (form.city) body.city = form.city;
      const res = await fetch("http://localhost:3000/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error);
        return;
      }
      setForm(emptyForm);
      onCreated();
    } catch (err) {
      setFormError(err instanceof TypeError ? "Cannot reach the server. Is it running?" : err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>New student</h3>
      <label>
        Name: <input name="name" value={form.name} onChange={handleChange} />
      </label>
      <label>
        Age: <input name="age" type="number" value={form.age} onChange={handleChange} />
      </label>
      <label>
        Email: <input name="email" value={form.email} onChange={handleChange} />
      </label>
      <label>
        City: <input name="city" value={form.city} onChange={handleChange} />
      </label>
      <button type="submit" className="form-btn" disabled={saving}>
        {saving ? "Saving..." : "Add"}
      </button>
      {formError && <p className="error">{formError}</p>}
    </form>
  );
}

export default NewStudentForm;
