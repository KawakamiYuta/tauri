import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import WorkTimer from "./WorkTimer";
import WorkSummary from "./WorkSummary";
import "./App.css";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  // ...existing code...

    // プロジェクト管理
    const [projects, setProjects] = useState([]);
    const [newProject, setNewProject] = useState("");
    const [selectedProject, setSelectedProject] = useState("");

    // ...existing code...

    // ToDo管理
    const [todos, setTodos] = useState([]);
    const [todoInput, setTodoInput] = useState("");

    // プロジェクト追加
    const handleAddProject = () => {
      const name = newProject.trim();
      if (!name || projects.includes(name)) return;
      setProjects([...projects, name]);
      setNewProject("");
    };

    // プロジェクト選択時にToDo取得
    useEffect(() => {
      if (!selectedProject) return;
      (async () => {
        const todos = await invoke("get_todos", { project: selectedProject });
        setTodos(todos);
      })();
    }, [selectedProject]);

    // ...existing code...

    // ToDo追加
    const handleAddTodo = async () => {
      if (!selectedProject || !todoInput.trim()) return;
      await invoke("add_todo", { project: selectedProject, title: todoInput.trim() });
      const todos = await invoke("get_todos", { project: selectedProject });
      setTodos(todos);
      setTodoInput("");
    };

    return (
      <main className="container">
        <WorkSummary projects={projects} />
        <h2>プロジェクト管理</h2>
        <div style={{ marginBottom: '1rem' }}>
          <input
            type="text"
            value={newProject}
            onChange={e => setNewProject(e.target.value)}
            placeholder="新しいプロジェクト名"
            style={{ fontSize: '1rem', padding: '0.5rem', width: '200px' }}
          />
          <button onClick={handleAddProject}>追加</button>
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <select
            value={selectedProject}
            onChange={e => setSelectedProject(e.target.value)}
            style={{ fontSize: '1rem', padding: '0.5rem', width: '220px' }}
          >
            <option value="">プロジェクトを選択</option>
            {projects.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* 作業時間計測UI（分離コンポーネント） */}
        {selectedProject && <WorkTimer project={selectedProject} />}

        {/* ToDo管理UI */}
        {selectedProject && (
          <div style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid #bbb', borderRadius: '8px', background: '#f9f9f9' }}>
            <h3>ToDo管理</h3>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
              <input
                type="text"
                value={todoInput}
                onChange={e => setTodoInput(e.target.value)}
                placeholder="新しいToDoを入力"
                style={{ fontSize: '1rem', padding: '0.5rem', width: '220px' }}
              />
              <button onClick={handleAddTodo}>追加</button>
            </div>
            <ul style={{ paddingLeft: '1rem' }}>
              {todos.length === 0 && <li>ToDoはありません</li>}
              {todos.map((todo, idx) => (
                <li key={idx} style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input type="checkbox" checked={todo.done} readOnly />
                  <span style={{ textDecoration: todo.done ? 'line-through' : 'none' }}>{todo.title}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    );
}

export default App;
