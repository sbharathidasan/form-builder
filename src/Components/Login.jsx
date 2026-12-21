import { Link } from "react-router-dom";

const Login = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow">
        <h1 className="text-lg font-semibold text-slate-900">Login</h1>
        <p className="mt-1 text-sm text-slate-600">
          Login form goes here once auth is wired.
        </p>
        <Link
          to="/builder"
          className="mt-4 inline-block rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Go to Builder
        </Link>
      </div>
    </div>
  );
};

export default Login;