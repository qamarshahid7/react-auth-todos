import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from "react-router-dom";

// ==========================================
// 1. AUTHENTICATION CONTEXT / STATE MANAGER
// ==========================================
function useAuth() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("currentUser");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const foundUser = users.find(
      (u) => u.email === email && u.password === password,
    );
    if (foundUser) {
      localStorage.setItem("currentUser", JSON.stringify(foundUser));
      setUser(foundUser);
      return { success: true };
    }
    return { success: false, message: "Invalid email or password!" };
  };

  const register = (fullName, email, password) => {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    if (users.some((u) => u.email === email)) {
      return { success: false, message: "Email already registered!" };
    }
    const newUser = { fullName, email, password };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem("currentUser");
    setUser(null);
  };

  return { user, login, register, logout };
}

// ==========================================
// 2. ROUTE GUARD (PROTECTED ROUTE)
// ==========================================
const ProtectedRoute = ({ user, children }) => {
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// ==========================================
// 3. PAGES & COMPONENTS
// ==========================================

// --- YOUR SIMPLE HOME PAGE ---
const Home = () => {
  const [todos, setTodos] = useState([]);
  useEffect(() => {
    const allTodos = JSON.parse(localStorage.getItem("todos") || "[]");
    setTodos(allTodos.filter((t) => t.visibility === "public"));
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-10">
      <h1 className="text-2xl font-bold mb-6 text-center">
        Home Page (Public Todos Here)
      </h1>
      {todos.length === 0 ? (
        <p className="text-gray-500 text-center bg-white p-8 rounded-xl shadow-sm border">
          No public todos available right now.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {todos.map((todo, idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-xl shadow-sm border-l-4 border-emerald-500 border"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-gray-800">
                  {todo.title}
                </h3>
                <span className="text-xs font-semibold px-2 py-1 rounded bg-emerald-50 text-emerald-700 capitalize">
                  {todo.status}
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-3">{todo.description}</p>
              <div className="text-xs text-gray-400 space-y-1">
                <div>📍 {todo.location || "Remote"}</div>
                <div>📅 Due: {todo.dueDate || "No Date"}</div>
                <div>👤 Creator: {todo.createdBy}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- REGISTER PAGE ---
const Register = ({ registerUser }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName || !form.email || !form.password)
      return setError("All fields are required!");
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match!");

    const res = registerUser(form.fullName, form.email, form.password);
    if (res.success) {
      alert("Registration successful! Please login.");
      navigate("/login");
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-md border mt-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
        Create an Account
      </h2>
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg font-medium">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Confirm Password
          </label>
          <input
            type="password"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onChange={(e) =>
              setForm({ ...form, confirmPassword: e.target.value })
            }
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-sm"
        >
          Sign Up
        </button>
      </form>
    </div>
  );
};

// --- LOGIN PAGE ---
const Login = ({ loginUser }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    const res = loginUser(form.email, form.password);
    if (res.success) {
      navigate("/dashboard");
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-md border mt-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
        Welcome Back
      </h2>
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg font-medium">
          {error}
        </div>
      )}
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-sm font-semibold text-gray-700">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-blue-600 hover:underline"
            >
              Forgot?
            </Link>
          </div>
          <input
            type="password"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-sm"
        >
          Sign In
        </button>
      </form>
    </div>
  );
};

// --- FORGOT PASSWORD PAGE ---
const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const handleReset = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const userFound = users.find((u) => u.email === email);
    if (userFound) {
      alert(`Your password is: ${userFound.password}`);
    } else {
      alert("No account found with this email!");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-md border mt-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">
        Reset Password
      </h2>
      <p className="text-sm text-gray-500 text-center mb-6">
        Enter your email address to retrieve your current password.
      </p>
      <form onSubmit={handleReset} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-lg transition-colors shadow-sm"
        >
          Get Password
        </button>
      </form>
    </div>
  );
};

// --- SECURE DASHBOARD PAGE ---
const Dashboard = ({ user }) => {
  const [todos, setTodos] = useState([]);
  const [form, setForm] = useState({
    title: "",
    location: "",
    description: "",
    dueDate: "",
    visibility: "private",
    status: "incompleted",
  });

  const loadTodos = () => {
    const allTodos = JSON.parse(localStorage.getItem("todos") || "[]");
    const filtered = allTodos.filter(
      (t) => t.visibility === "public" || t.createdBy === user.email,
    );
    setTodos(filtered);
  };

  useEffect(() => {
    loadTodos();
  }, [user]);

  const handleCreateTodo = (e) => {
    e.preventDefault();
    if (!form.title) return alert("Title is required!");

    const newTodo = {
      ...form,
      createdAt: new Date().toISOString(),
      createdBy: user.email,
    };

    const allTodos = JSON.parse(localStorage.getItem("todos") || "[]");
    allTodos.push(newTodo);
    localStorage.setItem("todos", JSON.stringify(allTodos));

    setForm({
      title: "",
      location: "",
      description: "",
      dueDate: "",
      visibility: "private",
      status: "incompleted",
    });
    loadTodos();
  };

  return (
    <div className="max-w-6xl mx-auto p-4 grid gap-8 lg:grid-cols-3">
      <div className="bg-white p-6 rounded-2xl shadow-sm border h-fit">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Create Assignment Item
        </h2>
        <form onSubmit={handleCreateTodo} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
              Task Title
            </label>
            <input
              type="text"
              value={form.title}
              required
              className="w-full p-2 border rounded-md text-sm"
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
              Location Context
            </label>
            <input
              type="text"
              value={form.location}
              className="w-full p-2 border rounded-md text-sm"
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
              Target Date
            </label>
            <input
              type="date"
              value={form.dueDate}
              className="w-full p-2 border rounded-md text-sm"
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
              Scope Visibility
            </label>
            <select
              value={form.visibility}
              className="w-full p-2 border rounded-md text-sm bg-white"
              onChange={(e) => setForm({ ...form, visibility: e.target.value })}
            >
              <option value="private">Private (Only Me)</option>
              <option value="public">Public (Visible Globally)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
              Task Status
            </label>
            <select
              value={form.status}
              className="w-full p-2 border rounded-md text-sm bg-white"
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="incompleted">Incompleted</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
              Detailed Description
            </label>
            <textarea
              value={form.description}
              rows="3"
              className="w-full p-2 border rounded-md text-sm"
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            ></textarea>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition-colors text-sm shadow-sm"
          >
            Save Record
          </button>
        </form>
      </div>

      <div className="lg:col-span-2">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Workspace Board
        </h2>
        {todos.length === 0 ? (
          <p className="text-gray-500 bg-white p-8 rounded-2xl border text-center">
            Your board is empty. Add a task to initialize tracking.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {todos.map((todo, idx) => {
              const isOwner = todo.createdBy === user.email;
              return (
                <div
                  key={idx}
                  className={`bg-white p-5 rounded-xl shadow-sm border-t-4 ${todo.visibility === "public" ? "border-indigo-500" : "border-amber-500"}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-800 truncate pr-2">
                      {todo.title}
                    </h4>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${todo.status === "completed" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
                    >
                      {todo.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-xs line-clamp-2 mb-3">
                    {todo.description || "No description added."}
                  </p>
                  <div className="text-[11px] text-gray-400 space-y-0.5 bg-gray-50 p-2 rounded-md">
                    <div>📍 Context: {todo.location || "Not Specified"}</div>
                    <div>📅 Target: {todo.dueDate || "No Date Specified"}</div>
                    <div className="pt-1 flex justify-between items-center border-t border-gray-100 mt-1">
                      <span
                        className={`font-medium ${isOwner ? "text-amber-600" : "text-indigo-600"}`}
                      >
                        {todo.visibility === "public"
                          ? "🌍 Public log"
                          : "🔒 Personal log"}
                      </span>
                      <span className="text-[10px] text-gray-400 italic">
                        By: {todo.createdBy.split("@")[0]}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 4. MAIN LAYOUT ENGINE SETUP
// ==========================================
function App() {
  const auth = useAuth();

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
        {/* Dynamic Nav link structure that changes depending on auth state */}
        <nav className="p-4 bg-white shadow-md flex justify-between items-center max-w-6xl mx-auto mt-4 rounded-xl">
          <Link to="/" className="font-bold text-xl text-blue-600">
            AppName
          </Link>
          <div className="space-x-4 flex items-center">
            <Link to="/" className="text-gray-600 hover:text-blue-600">
              Home View
            </Link>
            {auth.user ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-gray-600 hover:text-blue-600"
                >
                  Workspace
                </Link>
                <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded-full">
                  👤 {auth.user.fullName}
                </span>
                <button
                  onClick={auth.logout}
                  className="bg-red-500 text-white px-3 py-1 rounded-md text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-blue-600">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>

        <main className="container mx-auto mt-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login loginUser={auth.login} />} />
            <Route
              path="/register"
              element={<Register registerUser={auth.register} />}
            />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute user={auth.user}>
                  <Dashboard user={auth.user} />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
