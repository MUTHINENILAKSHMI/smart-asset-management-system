
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, Boxes } from "lucide-react";
import API from "../services/api";
import "../styles/Auth.css";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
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
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post("/auth/register", {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            setSuccess("Registration successful! Please login.");

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Registration failed. Please try again."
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
                    <h1>Start Managing Your Assets Today.</h1>

                    <p>
                        Join our Smart Asset Management System
                        and manage employees, assets, assignments
                        and maintenance in one place.
                    </p>

                    <div className="feature-list">
                        <p>✓ Easy Asset Management</p>
                        <p>✓ Employee Tracking</p>
                        <p>✓ AI Powered Assistance</p>
                    </div>
                </div>

                <div className="auth-footer">
                    © 2026 Smart Asset Management System
                </div>
            </div>

            <div className="auth-right">

                <div className="login-card">

                    <h2>Create Account</h2>

                    <p className="login-subtitle">
                        Register to get started
                    </p>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="success-message">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <label>Full Name</label>

                        <div className="input-box">
                            <User size={19} />

                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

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
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={6}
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

                        <label>Confirm Password</label>

                        <div className="input-box">
                            <Lock size={19} />

                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Register"}
                        </button>

                    </form>

                    <p className="register-text">
                        Already have an account?
                        {" "}
                        <Link to="/login">Login</Link>
                    </p>

                </div>
            </div>

        </div>
    );
}

export default Register;
