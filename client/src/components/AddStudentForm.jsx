import { useState } from "react";

const emptyForm = { name: "", age: "" };

function AddStudentForm({ onAdd }) {
  const [form, setForm] = useState(emptyForm);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const age = Number(form.age);
    if (name === "" || !age || age <= 0) return;

    onAdd({ name, age });
    setForm(emptyForm);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Name:
        <input name="name" value={form.name} onChange={handleChange} />
      </label>
      <label>
        Age:
        <input name="age" type="number" value={form.age} onChange={handleChange} />
      </label>
      <button type="submit" className="form-btn">submit</button>
      <button type="button" className="form-btn" onClick={() => setForm(emptyForm)}>
        clear
      </button>
    </form>
  );
}

export default AddStudentForm;
