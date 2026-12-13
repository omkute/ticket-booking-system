import { BrowserRouter, Routes, Route, Link, NavLink, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Compass, LayoutDashboard, LogOut, Ticket, Tickets } from "lucide-react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import Account from "./pages/Account";
import Events from "./pages/Events";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";

function Workspace() {
  const { user, token, logout } = useAuth();
  const { pathname } = useLocation();
  useEffect(() => { document.documentElement.scrollTop = 0; }, [pathname]);
  const signedIn = user && token;
  return <>
    <header>
      <div className="wrap flex items-center justify-between gap-3">
        <Link className="brand" to="/"><Ticket className="-rotate-12" size={30}/>TicketBooking</Link>
        {signedIn ? <>
          <nav aria-label="Main">
            <NavLink to="/"><Compass/>Events</NavLink>
            <NavLink to="/bookings"><Tickets/>My Bookings</NavLink>
            {user.role === "admin" && <NavLink to="/admin"><LayoutDashboard/>Admin</NavLink>}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-36 truncate sm:block">{user.name}</span>
            <button className="outline-btn" aria-label="Logout" title="Logout" onClick={logout}><LogOut/></button>
          </div>
        </> : <Link className="outline-btn" to={pathname === "/register" ? "/login" : "/register"}>
          {pathname === "/register" ? "Login" : "Register"}
        </Link>}
      </div>
    </header>
    <main className="wrap enter" key={pathname}>
      <Routes>
        {signedIn ? <>
          <Route path="/" element={<Events />} />
          <Route path="/bookings" element={<MyBookings />} />
          {user.role === "admin" && <Route path="/admin" element={<Admin />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </> : <>
          <Route path="/register" element={<Account register />} />
          <Route path="*" element={<Account />} />
        </>}
      </Routes>
    </main>
  </>;
}

export default function App() {
  return <AuthProvider><BrowserRouter><Workspace /></BrowserRouter></AuthProvider>;
}
