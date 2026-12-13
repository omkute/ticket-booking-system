import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { message } from "../ui";

// Accounts created by `npm run seed`; public by design for the demo site.
const demoAccounts = [
  { label: "demo admin", email: "admin@example.com", password: "admin123", Icon: ShieldCheck },
  { label: "demo user", email: "user@example.com", password: "user123", Icon: UserRound }
];

export default function Account({ register = false }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function runAuth(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
      navigate("/", { replace: true });
    } catch (err) {
      setError(message(err, "Could not connect. Please try again."));
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const email = String(fields.get("email"));
    const password = String(fields.get("password"));
    if (!register) return runAuth(() => auth.login(email, password));
    return runAuth(() => auth.register(email, password, String(fields.get("name")).trim()));
  }

  return <section className="account">
    <div className="collage" aria-hidden="true" />
    <form onSubmit={submit} className="grid gap-5">
      <div><p className="kicker">TicketBooking</p>
        <h1>{register ? "Create account" : "Welcome back"}</h1>
        <p className="muted mt-2">{register ? "Register to discover events and book tickets." : "Log in to browse events and manage your tickets."}</p>
      </div>
      {register && <label>Name<input required name="name" autoComplete="name" /></label>}
      <label>Email<input required name="email" type="email" autoComplete="email" placeholder="you@example.com" /></label>
      <label>Password<input required name="password" type="password" minLength={register ? 6 : 1}
        autoComplete={register ? "new-password" : "current-password"} placeholder={register ? "At least 6 characters" : "Enter password"} /></label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Please wait…" : register ? "Register" : "Login"}<ArrowRight/></button>
      {!register && <div className="demo">
        <p className="demo-title">Demo access <span>— one click, or type the details</span></p>
        <ul>
          {demoAccounts.map(({ label, email, password, Icon }) => <li key={email}>
            <button type="button" className="outline-btn" disabled={busy} onClick={() => runAuth(() => auth.login(email, password))}>
              <Icon/>Log in as {label}
            </button>
            <span><code>{email}</code> <code>{password}</code></span>
          </li>)}
        </ul>
      </div>}
      <p>{register ? "Already registered? " : "New here? "}
        <Link className="underline font-bold" to={register ? "/login" : "/register"}>{register ? "Log in here" : "Create an account"}</Link>
      </p>
    </form>
  </section>;
}
