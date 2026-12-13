import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try { await register(email, password, name); nav("/"); } catch (e: unknown) { setErr((e as Error).message || "Failed"); }
  }

  const inputCls = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200";

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-100">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Register</h2>
        {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
        <form onSubmit={submit} className="mt-4 space-y-3">
          <input className={inputCls} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className={inputCls} placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className={inputCls} placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="w-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 text-sm font-medium text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700" type="submit">Register</button>
        </form>
        <p className="mt-4 text-sm text-slate-500">Have account? <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700">Login</Link></p>
      </div>
    </div>
  );
}