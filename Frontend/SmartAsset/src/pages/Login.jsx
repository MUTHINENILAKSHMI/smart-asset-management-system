
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Boxes } from "lucide-react";
import API from "../services/api";
import "../styles/Auth.css";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            localStorage.setItem("token", response.data.access_token);
            localStorage.setItem("userRole", response.data.role);
            localStorage.setItem("userName", response.data.name);
            localStorage.setItem("userId", response.data.user_id);

            navigate("/dashboard");
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to login. Please check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            <div className="auth-left">
                <div className="brand">
                    <div className="brand-icon">
                        <Boxes size={30} />
                    </div>
                    <span>SmartAsset</span>
                </div>

                <div className="auth-left-content">
                    <h1>Manage Your Assets Smarter.</h1>

                    <p>
                        A centralized platform to manage employees,
                        track assets, handle assignments and monitor
                        maintenance activities.
                    </p>

                    <div className="feature-list">
                        <p>✓ Efficient Asset Tracking</p>
                        <p>✓ Employee Management</p>
                        <p>✓ Smart AI Assistant</p>
                    </div>
                </div>

                <div className="auth-footer">
                    © 2026 Smart Asset Management System
                </div>
            </div>

            <div className="auth-right">
                <div className="login-card">

                    <h2>Welcome Back!</h2>

                    <p className="login-subtitle">
                        Please login to your account
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <label>Email Address</label>

                        <div className="input-box">
                            <Mail size={19} />
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <label>Password</label>

                        <div className="input-box">
                            <Lock size={19} />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ?
                                    <EyeOff size={19} /> :
                                    <Eye size={19} />
                                }
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Login"}
                        </button>

                    </form>

                    <p className="register-text">
                        Don't have an account?
                        {" "}
                        <Link to="/register">Create Account</Link>
                    </p>

                </div>
            </div>

        </div>
    );
}

export default Login;