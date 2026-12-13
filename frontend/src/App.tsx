import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";

function Nav() {
  const { user, logout } = useAuth();
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-2 z-40 mx-2 mt-2 flex flex-wrap items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 text-sm shadow-lg backdrop-blur sm:text-base"
    >
      <Link to="/" className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1 font-bold text-white shadow-sm">
        TicketBooking
      </Link>
      <Link to="/" className="rounded-full px-3 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600">Events</Link>
      {user && <Link to="/bookings" className="rounded-full px-3 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600">My Bookings</Link>}
      {user?.role === "admin" && <Link to="/admin" className="rounded-full px-3 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600">Admin</Link>}
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {user ? (
          <>
            <span className="max-w-[160px] truncate rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-700 sm:max-w-none">
              {user.email} ({user.role})
            </span>
            <button onClick={logout} className="rounded-full border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="rounded-full border border-indigo-200 px-3 py-1.5 text-sm text-indigo-600 transition hover:bg-indigo-50">Login</Link>
            <Link to="/register" className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:from-indigo-700 hover:to-purple-700">Register</Link>
          </>
        )}
      </div>
    </motion.nav>
  );
}

function Protected({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <Routes>
          <Route path="/" element={<Events />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/bookings" element={<Protected><MyBookings /></Protected>} />
          <Route path="/admin" element={<Protected><Admin /></Protected>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}