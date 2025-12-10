import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  loginCustomer,
  getCurrentUserInfo,
  createThirdparty,
  createContact,
  createUserFromContact,
  addUserToGroup,
  setUserPassword
} from "../DolibarrApi";

export default function AuthPage({ onLogin }) {
  const navigate = useNavigate();

  // Login state
  const [username, setUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register state
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    company: "",
    email: "",
    password: "",
    confirmPassword: "",
    address: ""
  });
  const [error, setError] = useState(null);

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await loginCustomer(username, loginPassword); // ✅ utilise username
      const currentUser = await getCurrentUserInfo();
      onLogin(currentUser);
      navigate("/");
    } catch {
      alert("❌ Erreur de connexion");
    }
  };

  // Handle register
  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    try {
      const thirdparty = await createThirdparty({
        name: form.company || `${form.lastname} ${form.firstname}`,
        email: form.email,
        address: form.address
      });

      const contact = await createContact({
        firstname: form.firstname,
        lastname: form.lastname,
        email: form.email,
        socid: thirdparty.id,
        address: form.address
      });

      // ✅ login basé sur prénom/nom
      const login = `${form.firstname[0].toLowerCase()}${form.lastname.toLowerCase()}`;
      const user = await createUserFromContact(contact.id, {
        login,
        password: form.password
      });

      await setUserPassword(user.id, form.password);
      await addUserToGroup(user.id, 1);

      navigate("/register-success", {
        state: { username: login, password: form.password }
      });
    } catch (err) {
      setError("Registration failed: " + err.message);
    }
  };

  return (
    <main className="auth-container">
      <div className="card shadow-lg auth-card">
        <div className="card-header bg-white pt-4 pb-0 border-bottom-0">
          <h2 className="text-center fw-bolder text-dark-charcoal mb-3">
            Welcome to TechFix Pro
          </h2>
          <ul className="nav nav-tabs card-header-tabs" id="authTabs" role="tablist">
            <li className="nav-item" role="presentation">
              <button className="nav-link active fw-bold" id="login-tab" data-bs-toggle="tab" data-bs-target="#login" type="button" role="tab">
                <i className="bi bi-box-arrow-in-right me-1"></i> Login
              </button>
            </li>
            <li className="nav-item" role="presentation">
              <button className="nav-link fw-bold" id="register-tab" data-bs-toggle="tab" data-bs-target="#register" type="button" role="tab">
                <i className="bi bi-person-plus-fill me-1"></i> Register
              </button>
            </li>
          </ul>
        </div>

        <div className="card-body p-4">
          <div className="tab-content" id="authTabsContent">

            {/* Login Tab */}
            <div className="tab-pane fade show active" id="login" role="tabpanel">
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <input type="text" className="form-control"
                    value={username} onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username" required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control"
                    value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password" required />
                </div>
                <button type="submit" className="btn btn-lg btn-accent-cyan w-100 shadow">Log In</button>
              </form>
            </div>

            {/* Register Tab */}
            <div className="tab-pane fade" id="register" role="tabpanel">
              <form onSubmit={handleRegister}>
                {error && <div className="alert alert-danger">{error}</div>}
                <div className="mb-3">
                  <label className="form-label">First Name</label>
                  <input type="text" className="form-control"
                    name="firstname" value={form.firstname}
                    onChange={(e) => setForm({ ...form, firstname: e.target.value })}
                    required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Last Name</label>
                  <input type="text" className="form-control"
                    name="lastname" value={form.lastname}
                    onChange={(e) => setForm({ ...form, lastname: e.target.value })}
                    required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Company (optional)</label>
                  <input type="text" className="form-control"
                    name="company" value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email address</label>
                  <input type="email" className="form-control"
                    name="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control"
                    name="password" value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" className="form-control"
                    name="confirmPassword" value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Address</label>
                  <textarea className="form-control"
                    name="address" value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    required />
                </div>
                <button type="submit" className="btn btn-lg btn-accent-cyan w-100 shadow">Create Account</button>
              </form>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
