
import { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";

function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState({ employee_id: "", asset_id: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [a, e, s] = await Promise.all([
        API.get("/assignments/"),
        API.get("/employees/"),
        API.get("/assets/")
      ]);
      setAssignments(a.data);
      setEmployees(e.data);
      setAssets(s.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load assignment data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await API.post("/assignments/", {
        employee_id: Number(form.employee_id),
        asset_id: Number(form.asset_id)
      });
      setMessage("Asset assigned successfully");
      setForm({ employee_id: "", asset_id: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to assign asset");
    }
  };

  const returnAsset = async (id) => {
    try {
      await API.put(`/assignments/${id}/return`);
      setMessage("Asset returned successfully");
      loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to return asset");
    }
  };

  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>Assignments</h1>
          <p>Assign available assets to employees and track returns.</p>
        </div>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <form className="form-card assignment-form" onSubmit={handleSubmit}>
        <h3>Assign an Asset</h3>
        <div className="form-grid">
          <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} required>
            <option value="">Select Employee</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.name} (ID: {emp.id})</option>
            ))}
          </select>

          <select value={form.asset_id} onChange={(e) => setForm({ ...form, asset_id: e.target.value })} required>
            <option value="">Select Available Asset</option>
            {assets.filter((asset) => asset.status === "Available").map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.asset_name} (ID: {asset.id})
              </option>
            ))}
          </select>
        </div>
        <button className="primary-button" type="submit">Assign Asset</button>
      </form>

      <div className="table-card">
        <div className="table-title"><h3>Assignment History</h3></div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Employee ID</th><th>Asset ID</th>
                <th>Assigned Date</th><th>Returned Date</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.employee_id}</td>
                  <td>{item.asset_id}</td>
                  <td>{item.assigned_at ? new Date(item.assigned_at).toLocaleDateString() : "—"}</td>
                  <td>{item.returned_at ? new Date(item.returned_at).toLocaleDateString() : "—"}</td>
                  <td><span className="status">{item.status}</span></td>
                  <td>
                    {item.status === "Assigned" && (
                      <button className="small-button" onClick={() => returnAsset(item.id)}>Return</button>
                    )}
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && <tr><td colSpan="7">No assignments found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

export default Assignments;
