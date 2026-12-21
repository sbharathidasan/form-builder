import "./App.css";
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import FormWorkspace from "./components/FormWorkspace";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
import Submissions from "./components/Submissions";

const AppLayout = () => {
  const linkClass = ({ isActive }) =>
    isActive
      ? "rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
      : "rounded px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900";

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-6 py-3">
        <nav className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <NavLink to="/builder" className={linkClass}>
              Builder
            </NavLink>
            <NavLink to="/submissions" className={linkClass}>
              Submissions
            </NavLink>
          </div>
          <NavLink to="/login" className="text-sm text-slate-500 hover:text-slate-900">
            Login
          </NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/builder" element={<FormWorkspace />} />
          <Route path="/submissions" element={<Submissions />} />
        </Route>

        <Route path="*" element={<Navigate to="/builder" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;