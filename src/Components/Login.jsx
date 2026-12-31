import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

export const Login=()=> {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({});
  const [error, setError] = useState(""); 

  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || "/builder";

  const validate = () => {
    const errs = {};
    const cleanEmail = email.trim().toLowerCase();

    if (mode === "signup" && !name.trim()) {
      errs.name = "Name is required.";
    }

    if (!cleanEmail) {
      errs.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      errs.email = "Enter a valid email with a domain (e.g. you@example.com).";
    }

    if (!password) {
      errs.password = "Password is required.";
    } else if (mode === "signup" && password.length < 6) {
      errs.password = "Password must be at least 6 characters.";
    }

    if (mode === "signup") {
      if (!confirmPassword) {
        errs.confirmPassword = "Please confirm your password.";
      } else if (confirmPassword !== password) {
        errs.confirmPassword = "Passwords do not match.";
      }
    }

    return errs;
  };

  const fieldErrors = validate();

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none ${
      touched[field] && fieldErrors[field]
        ? "border-red-500 focus:border-red-500"
        : "border-slate-300 focus:border-slate-900"
    }`;

const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (Object.keys(fieldErrors).length > 0) return;

    const cleanEmail = email.trim().toLowerCase();

    try {
      if (mode === "login") {
        await login({ email: cleanEmail, password });
      } else {
        await signup({ name: name.trim(), email: cleanEmail, password });
      }

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || "Authentication failed.");
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setTouched({});
    setError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`flex-1 rounded-md py-2 text-sm font-medium ${
              mode === "login"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`flex-1 rounded-md py-2 text-sm font-medium ${
              mode === "signup"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Sign up
          </button>
        </div>

        <h1 className="mb-1 text-xl font-semibold text-slate-900">
          {mode === "login" ? "Welcome back" : "Create an account"}
        </h1>
        <p className="mb-5 text-sm text-slate-500">
          {mode === "login"
            ? "Sign in to access your builder and submissions."
            : "Register to store your session and submissions locally."}
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => handleBlur("name")}
                placeholder="Your full name"
                className={inputClass("name")}
              />
              {touched.name && fieldErrors.name && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur("email")}
              placeholder="you@example.com"
              className={inputClass("email")}
            />
            {touched.email && fieldErrors.email && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur("password")}
              placeholder="••••••••"
              className={inputClass("password")}
            />
            {touched.password && fieldErrors.password && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => handleBlur("confirmPassword")}
                placeholder="••••••••"
                className={inputClass("confirmPassword")}
              />
              {touched.confirmPassword && fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            {mode === "login" ? "Login" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
  
}