import { useEffect, useMemo, useState } from "react";
const API = "/api/tasks";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API).then(r => { if (!r.ok) throw Error(); return r.json(); })
      .then(setTasks).catch(() => setError("Cannot connect to backend. Start the Node.js server."))
      .finally(() => setLoading(false));
  }, []);

  async function addTask(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (!r.ok) throw Error();
      const task = await r.json();
      setTasks(old => [...old, task]); setInput(""); setError("");
    } catch { setError("Could not add task. Please try again."); }
  }

  async function toggleTask(task) {
    try {
      const r = await fetch(`${API}/${task.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed: !task.completed }) });
      if (!r.ok) throw Error();
      const updated = await r.json();
      setTasks(old => old.map(t => t.id === updated.id ? updated : t)); setError("");
    } catch { setError("Could not update task."); }
  }

  async function deleteTask(id) {
    try {
      const r = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!r.ok && r.status !== 204) throw Error();
      setTasks(old => old.filter(t => t.id !== id)); setError("");
    } catch { setError("Could not delete task."); }
  }

  const shown = useMemo(() => tasks.filter(t => filter === "all" || (filter === "active" ? !t.completed : t.completed)), [tasks, filter]);
  const done = tasks.filter(t => t.completed).length;
  const left = tasks.length - done;

  return <main className="page">
    <nav className="nav"><a className="logo" href="#"><span>✓</span> taskflow</a><small>A little progress every day.</small></nav>
    <section className="card">
      <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
      <div className="heading"><div><h1>My tasks<span>.</span></h1><p>Plan your day, one task at a time.</p></div><div className="date">{new Date().toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })}</div></div>
      <div className="stats">
        <div><b>{tasks.length}</b><small>Total tasks</small></div>
        <div><b>{left}</b><small>To do</small></div>
        <div><b>{done}</b><small>Completed</small></div>
      </div>
      <form className="add" onSubmit={addTask}>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="What needs to get done?" aria-label="New task"/>
        <button disabled={!input.trim()}>+ Add task</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="list-head"><h2>Task list</h2><div className="filters">{["all","active","completed"].map(f => <button type="button" key={f} className={filter === f ? "selected" : ""} onClick={() => setFilter(f)}>{f[0].toUpperCase()+f.slice(1)}</button>)}</div></div>
      {loading ? <p className="empty">Loading tasks...</p> : shown.length === 0 ? <div className="empty"><strong>{tasks.length ? "No tasks in this view" : "Your list is clear"}</strong><span>Add a task above to get started.</span></div> :
        <ul className="tasks">{shown.map(t => <li key={t.id} className={t.completed ? "task done" : "task"}><button className="check" type="button" onClick={() => toggleTask(t)} aria-label="Toggle completion">{t.completed ? "✓" : ""}</button><span>{t.text}</span><button className="delete" type="button" onClick={() => deleteTask(t.id)} aria-label="Delete task">×</button></li>)}</ul>}
      <footer><span><i/> API connected through Node.js</span><span>React + Express</span></footer>
    </section>
    <p className="bottom">KEEP FOCUSED · KEEP MOVING FORWARD</p>
  </main>;
}
