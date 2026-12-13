import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";

function Nav() {
  const { user, logout } = useAuth();
  return (
    <nav className="bg-white shadow p-3 flex gap-4 items-center">
      <Link to="/" className="font-bold">TicketBooking</Link>
      <Link to="/">Events</Link>
      {user && <Link to="/bookings">My Bookings</Link>}
      {user?.role === "admin" && <Link to="/admin">Admin</Link>}
      <div className="ml-auto flex gap-3 items-center">
        {user ? (<><span className="text-sm">{user.email} ({user.role})</span><button onClick={logout} className="text-red-600 text-sm">Logout</button></>) : (<><Link to="/login" className="text-blue-600">Login</Link><Link to="/register" className="text-blue-600">Register</Link></>)}
      </div>
    </nav>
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
