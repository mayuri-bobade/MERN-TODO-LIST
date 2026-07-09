import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch tasks from backend on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/tasks`);
      setTasks(res.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load tasks. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Task cannot be empty!");
      return;
    }

    try {
      setSubmitting(true);
      const res = await axios.post(`${API_URL}/add`, { text });
      setTasks((prev) => [res.data, ...prev]);
      setText("");
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to add task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTask = async (id) => {
    try {
      const res = await axios.patch(`${API_URL}/tasks/${id}`);
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
    } catch (err) {
      console.error(err);
      setError("Failed to update task.");
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete task.");
    }
  };

  return (
    <div className="app">
      <div className="card">
        <h1>📝 MERN To-Do App</h1>
        <p className="subtitle">Add tasks, fetch them from MongoDB, and manage your list.</p>

        <form className="task-form" onSubmit={addTask}>
          <input
            type="text"
            placeholder="What do you need to do?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? "Adding..." : "Add Task"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="status">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="status">No tasks yet. Add your first one above!</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task._id} className={task.completed ? "completed" : ""}>
                <span onClick={() => toggleTask(task._id)}>{task.text}</span>
                <button className="delete-btn" onClick={() => deleteTask(task._id)}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="count">{tasks.length} task(s) total</p>
      </div>
    </div>
  );
}

export default App;
