import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { getRoleDashboardPath, roleLoginLinks } from "./roles";
import { BrandLogo } from "../components/BrandLogo";

function AuthLayout({ title, description, children }) {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link className="auth-brand" to="/" aria-label="SAFEHER home">
          <BrandLogo variant="login" alt="SAFEHER" />
        </Link>
        <div className="auth-intro">
          <p className="eyebrow">SAFEHER DEMO</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {children}
      </section>
      <aside className="auth-aside">
        <BrandLogo variant="symbol" alt="" />
        <p className="eyebrow">TOGETHER WE RISE</p>
        <h2>Learning, opportunity and support in one safe workspace.</h2>
        <p>This demonstration uses browser LocalStorage. It is not production authentication.</p>
      </aside>
    </main>
  );
}

export function LoginPage({ loginRole }) {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", rememberMe: false });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const selectedRole = roleLoginLinks.find((item) => item.role === loginRole);
  const title = selectedRole ? `${selectedRole.label.replace(" Login", "")} sign in` : "Welcome back";
  const description = selectedRole
    ? `Sign in with the demo account assigned to ${selectedRole.label.replace(" Login", "")}.`
    : "Sign in to a SAFEHER demo workspace.";

  async function submitLogin(event) {
    event.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Enter both your demo email and password.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const user = await login(form.email, form.password, form.rememberMe);
      if (loginRole && user.role?.toUpperCase() !== loginRole) {
        logout();
        setError("This account is not assigned to this workspace. Use the login link for its assigned role.");
        return;
      }
      navigate(getRoleDashboardPath(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={title} description={description}>
      <form className="auth-form" onSubmit={submitLogin} noValidate>
        {error && <p className="form-alert" role="alert">{error}</p>}
        <div className="form-field">
          <label htmlFor="login-email">Email</label>
          <input id="login-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </div>
        <div className="form-field">
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </div>
        <label className="check-label">
          <input type="checkbox" checked={form.rememberMe} onChange={(event) => setForm({ ...form, rememberMe: event.target.checked })} />
          <span>Keep this demo session</span>
        </label>
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
        <p className="auth-switch">New to SAFEHER? <Link to="/register">Create a demo account</Link></p>
      </form>
      <nav className="auth-role-links" aria-label="Role-specific login">
        <strong>Choose your workspace</strong>
        <div>
          {roleLoginLinks.map((item) => (
            <Link
              key={item.role}
              to={item.path}
              aria-current={item.role === loginRole ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <details className="demo-account-list">
        <summary>View demo accounts</summary>
        <div>
          <button type="button" onClick={() => setForm({ email: "superadmin@safeher.demo", password: "SafeHer123!", rememberMe: true })}>Super Admin</button>
          <button type="button" onClick={() => setForm({ email: "admin@safeher.demo", password: "SafeHer123!", rememberMe: true })}>Admin</button>
          <button type="button" onClick={() => setForm({ email: "mentor@safeher.demo", password: "SafeHer123!", rememberMe: true })}>Mentor</button>
          <button type="button" onClick={() => setForm({ email: "student@safeher.demo", password: "SafeHer123!", rememberMe: true })}>Student</button>
          <button type="button" onClick={() => setForm({ email: "admin.bahir@safeher.demo", password: "SafeHer123!", rememberMe: true })}>Bahir Dar Admin</button>
          <button type="button" onClick={() => setForm({ email: "mentor.bahir@safeher.demo", password: "SafeHer123!", rememberMe: true })}>Bahir Dar Mentor</button>
          <button type="button" onClick={() => setForm({ email: "student.bahir@safeher.demo", password: "SafeHer123!", rememberMe: true })}>Bahir Dar Student</button>
        </div>
      </details>
    </AuthLayout>
  );
}

const departments = [
  "Computer Science",
  "Engineering",
  "Health Sciences",
  "Business",
  "Law",
  "Education",
  "Social Sciences",
  "Arts and Humanities",
];

export function RegistrationPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    university: "",
    department: departments[0],
    role: "STUDENT",
    acceptTerms: false,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.fullName.trim() || !form.email.trim() || !form.phoneNumber.trim() || !form.university.trim()) {
      setError("Complete all profile fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (form.password.length < 12) {
      setError("Use at least 12 characters for the demo password.");
      return;
    }
    if (!/[a-z]/.test(form.password) || !/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password) || !/[^A-Za-z0-9]/.test(form.password)) {
      setError("Use uppercase and lowercase letters, a number, and a symbol.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!form.acceptTerms) {
      setError("Accept the terms and privacy policy to continue.");
      return;
    }

    setBusy(true);
    try {
      const user = await register({
        fullName: form.fullName,
        email: form.email,
        phoneNumber: form.phoneNumber,
        password: form.password,
        university: form.university,
        department: form.department,
        role: form.role === "MENTOR" ? "MENTOR" : "STUDENT",
      });
      setSuccess("Demo account created successfully.");
      window.setTimeout(() => {
        navigate(getRoleDashboardPath(user.role), { replace: true });
      }, 300);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not create the demo account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" description="Create a persistent local Student or Mentor demo account.">
      <form className="auth-form registration-form" onSubmit={submit} noValidate>
        {error && <p className="form-alert" role="alert">{error}</p>}
        {success && <p className="form-success" role="status">{success}</p>}
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="register-name">Full name</label>
            <input id="register-name" autoComplete="name" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="register-email">Email</label>
            <input id="register-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="register-phone">Phone</label>
            <input id="register-phone" type="tel" autoComplete="tel" value={form.phoneNumber} onChange={(event) => setForm({ ...form, phoneNumber: event.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="register-role">Role</label>
            <select id="register-role" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
              <option value="STUDENT">Student</option>
              <option value="MENTOR">Mentor</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="register-university">University</label>
            <input id="register-university" autoComplete="organization" value={form.university} onChange={(event) => setForm({ ...form, university: event.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="register-department">Department</label>
            <select id="register-department" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
              {departments.map((department) => <option value={department} key={department}>{department}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="register-password">Password</label>
            <input id="register-password" type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </div>
          <div className="form-field">
            <label htmlFor="register-confirm">Confirm password</label>
            <input id="register-confirm" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} />
          </div>
        </div>
        <label className="check-label">
          <input type="checkbox" checked={form.acceptTerms} onChange={(event) => setForm({ ...form, acceptTerms: event.target.checked })} />
          <span>I agree to the terms and privacy policy.</span>
        </label>
        <p className="password-hint">Use at least 12 characters with uppercase and lowercase letters, a number and a symbol.</p>
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>
          {busy ? "Creating account..." : "Create demo account"}
        </button>
        <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </AuthLayout>
  );
}

export function VerifyEmailPage() {
  return (
    <AuthLayout title="Demo account ready" description="Registration in this frontend demo verifies accounts locally.">
      <div className="form-success" role="status">
        <p>No email service is connected. Your account is active in this browser.</p>
        <Link className="button button-primary" to="/login">Continue to sign in</Link>
      </div>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <AuthLayout title="Reset demo password" description="Local demonstration only.">
      {sent ? (
        <div className="form-success" role="status">
          <p>No reset email was sent. For demo access, use the account password or create a new account.</p>
          <Link className="button button-primary" to="/login">Back to sign in</Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
          <div className="form-field">
            <label htmlFor="forgot-email">Email</label>
            <input id="forgot-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <button className="button button-primary auth-submit" type="submit">Continue</button>
        </form>
      )}
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  return (
    <AuthLayout title="Password reset unavailable" description="This frontend-only demo does not send or store production reset tokens.">
      <Link className="button button-primary" to="/login">Use a demo account</Link>
    </AuthLayout>
  );
}
