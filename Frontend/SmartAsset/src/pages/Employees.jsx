
import { useEffect, useState } from "react";
import { Plus, Trash2, RefreshCw } from "lucide-react";
import API from "../services/api";
import Layout from "../components/Layout";

const emptyForm = {
  name: "", email: "", department: "", designation: "", phone: ""
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadEmployees = async () => {
    try {
      const res = await API.get("/employees/");
      setEmployees(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load employees");
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addEmployee = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await API.post("/employees/", form);
      setForm(emptyForm);
      setShowForm(false);
      setMessage("Employee added successfully");
      loadEmployees();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to add employee");
    }
  };

  const deleteEmployee = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;

    try {
      await API.delete(`/employees/${id}`);
      setMessage("Employee deleted successfully");
      loadEmployees();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete employee");
    }
  };

  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>Employees</h1>
          <p>Manage employee information.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> Add Employee
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <form className="form-card" onSubmit={addEmployee}>
          <h3>Add New Employee</h3>
          <div className="form-grid">
            {[
              ["name", "Employee Name"],
              ["email", "Email Address"],
              ["department", "Department"],
              ["designation", "Designation"],
              ["phone", "Phone Number"]
            ].map(([name, placeholder]) => (
              <input
                key={name}
                name={name}
                placeholder={placeholder}
                value={form[name]}
                onChange={handleChange}
                required={name !== "phone"}
                type={name === "email" ? "email" : "text"}
              />
            ))}
          </div>
          <button className="primary-button" type="submit">Save Employee</button>
        </form>
      )}

      <div className="table-card">
        <div className="table-title">
          <h3>Employee List</h3>
          <button className="icon-button" onClick={loadEmployees}>
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Email</th>
                <th>Department</th><th>Designation</th><th>Phone</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>{emp.id}</td>
                  <td>{emp.name}</td>
                  <td>{emp.email}</td>
                  <td>{emp.department}</td>
                  <td>{emp.designation}</td>
                  <td>{emp.phone || "—"}</td>
                  <td>
                    <button className="delete-button" onClick={() => deleteEmployee(emp.id)}>
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr><td colSpan="7">No employees found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

export default Employees;
