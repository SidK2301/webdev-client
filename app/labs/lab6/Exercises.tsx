"use client";

import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { HTTP_SERVER, errorMessage } from "../lab5/client";
import { kambazApi } from "../../(kambaz)/api";

const server = HTTP_SERVER.replace(/\/$/, "");
const lab = axios.create({ baseURL: server ? server + "/lab6" : undefined });
const buttonStyle = "rounded border border-slate-400 px-2 py-1 disabled:opacity-50";
const inputStyle = "rounded border border-slate-400 px-2 py-1";

type Status = { mongo: boolean; configured: boolean; note: string };
type Todo = { _id: string; title: string; completed: boolean; description: string };
type User = { _id: string; username: string; firstName: string; lastName: string; email: string; role: string };

function useRequest() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  return { error, busy, run };
}

function requireServer() {
  if (!server) throw new Error("The Express server URL is missing.");
}

export function Connection() {
  const [status, setStatus] = useState<Status>();
  const { error, busy, run } = useRequest();
  return (
    <section className="my-5 space-y-2">
      <h2>MongoDB connection</h2>
      {server && <p><a href={server + "/lab6/status"}>Express status endpoint</a></p>}
      <button className={buttonStyle} disabled={busy} onClick={() => void run(async () => {
        requireServer();
        setStatus(undefined);
        setStatus((await lab.get<Status>("/status")).data);
      })}>Read connection status</button>
      {status && <p role="status">{status.mongo ? "Connected." : "Disconnected."} {status.note}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

export function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [completedOnly, setCompletedOnly] = useState(false);
  const { error, busy, run } = useRequest();

  async function load(completed = completedOnly) {
    requireServer();
    setTodos((await lab.get<Todo[]>("/todos", { params: completed ? { completed: true } : {} })).data);
    setCompletedOnly(completed);
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      requireServer();
      await lab.post("/todos", { title: title.trim() });
      setTitle("");
      await load(false);
    });
  }

  return (
    <section className="my-5 space-y-2">
      <h2>Lab 6 todos (Mongoose CRUD)</h2>
      <div className="flex flex-wrap gap-2">
        <button className={buttonStyle} disabled={busy} onClick={() => void run(() => load(false))}>Find all</button>
        <button className={buttonStyle} disabled={busy} onClick={() => void run(() => load(true))}>Find completed</button>
      </div>
      <form onSubmit={create} className="flex flex-wrap items-center gap-2">
        <label htmlFor="lab6-todo-title">Todo title</label>
        <input className={inputStyle} id="lab6-todo-title" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <button className={buttonStyle} disabled={busy || !title.trim()}>Create</button>
      </form>
      <ul className="space-y-2">
        {todos.map((todo) => (
          <li key={todo._id} className="flex flex-wrap items-center gap-2">
            <label>
              <input type="checkbox" checked={todo.completed} disabled={busy} onChange={(event) => {
                const completed = event.target.checked;
                void run(async () => {
                  await lab.put("/todos/" + encodeURIComponent(todo._id), { completed });
                  await load();
                });
              }} /> {todo.title}
            </label>
            <button className={buttonStyle} disabled={busy} aria-label={"Delete " + todo.title} onClick={() => void run(async () => {
              await lab.delete("/todos/" + encodeURIComponent(todo._id));
              await load();
            })}>Delete</button>
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

export function Users({ manage = false }: { manage?: boolean }) {
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<User>();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { error, busy, run } = useRequest();

  const [initialError, setInitialError] = useState("");
  useEffect(() => {
    if (!server) return;
    const controller = new AbortController();
    kambazApi.get<User[]>("/users", { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setUsers(data); })
      .catch((failure) => { if (!controller.signal.aborted) setInitialError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  async function load() {
    requireServer();
    setInitialError("");
    setUsers((await kambazApi.get<User[]>("/users", { params: { name, role } })).data);
  }

  return (
    <section className="my-5 space-y-2">
      <h2>Users</h2>
      <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => {
        event.preventDefault();
        void run(load);
      }}>
        <label htmlFor="lab6-name">Search people</label>
        <input className={inputStyle} id="lab6-name" value={name} onChange={(event) => setName(event.target.value)} />
        <label htmlFor="lab6-role">Role</label>
        <select className={inputStyle} id="lab6-role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">All roles</option>
          {["STUDENT", "FACULTY", "ADMIN", "USER", "TA"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <button className={buttonStyle} disabled={busy}>Find users</button>
      </form>
      {manage && (
        <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            await kambazApi.post("/users", { username, password });
            setUsername("");
            setPassword("");
            await load();
          });
        }}>
          <label htmlFor="lab6-new-username">Username</label>
          <input className={inputStyle} id="lab6-new-username" value={username} onChange={(event) => setUsername(event.target.value)} required />
          <label htmlFor="lab6-new-password">Password</label>
          <input className={inputStyle} id="lab6-new-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button className={buttonStyle} disabled={busy}>Create user</button>
        </form>
      )}
      <ul className="space-y-1">
        {users.map((user) => <li key={user._id}>
          <button className={buttonStyle} disabled={busy} onClick={() => void run(async () => {
            setSelected((await kambazApi.get<User>("/users/" + encodeURIComponent(user._id))).data);
          })}>{[user.firstName, user.lastName].filter(Boolean).join(" ") || user.username}</button> {user.role}
        </li>)}
      </ul>
      {selected && (
        <div className="space-y-2">
          <p role="status">{selected.username} ({selected.role}) {selected.email}</p>
          {manage && (
            <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                const { _id, firstName, lastName, email } = selected;
                setSelected((await kambazApi.put<User>("/users/" + encodeURIComponent(_id), { firstName, lastName, email })).data);
                await load();
              });
            }}>
              <label htmlFor="lab6-first-name">First name</label>
              <input className={inputStyle} id="lab6-first-name" value={selected.firstName} onChange={(event) => setSelected({ ...selected, firstName: event.target.value })} />
              <label htmlFor="lab6-last-name">Last name</label>
              <input className={inputStyle} id="lab6-last-name" value={selected.lastName} onChange={(event) => setSelected({ ...selected, lastName: event.target.value })} />
              <button className={buttonStyle} disabled={busy}>Save user</button>
              <button className={buttonStyle} type="button" disabled={busy} onClick={() => {
                if (!window.confirm("Delete this user?")) return;
                void run(async () => {
                  await kambazApi.delete("/users/" + encodeURIComponent(selected._id));
                  setSelected(undefined);
                  await load();
                });
              }}>Delete user</button>
            </form>
          )}
        </div>
      )}
      {(error || initialError) && <p role="alert">{error || initialError}</p>}
    </section>
  );
}
