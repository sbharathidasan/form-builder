import "./App.css";
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import FormWorkspace from "./components/FormWorkspace";
import ProtectedRoute from "./components/ProtectedRoute";
import { Login } from "./components/Login";
import Submissions from "./components/Submissions";
import PublishedForms from "./components/PublishedForms";
import PublicForm from "./components/PublicForm";
import { AuthProvider, useAuth } from "./context/AuthContext";

const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    isActive
      ? "rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
      : "rounded px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white px-6 py-3">
        <nav className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <NavLink to="/builder" className={linkClass}>
              Builder
            </NavLink>
            <NavLink to="/published" className={linkClass}>
              Published
            </NavLink>
            <NavLink to="/submissions" className={linkClass}>
              Submissions
            </NavLink>
          </div>

          <div className="flex items-center gap-3">
            {user?.email && (
              <span className="text-sm text-slate-600">{user.email}</span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/f/:formId" element={<PublicForm />} />
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/builder" element={<FormWorkspace />} />
          <Route path="/published" element={<PublishedForms />} />
          <Route path="/submissions" element={<Submissions />} />
        </Route>

        <Route path="*" element={<Navigate to="/builder" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;