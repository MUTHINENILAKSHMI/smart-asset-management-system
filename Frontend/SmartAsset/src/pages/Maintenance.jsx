
import { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";

function Maintenance() {
  const [records, setRecords] = useState([]);
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState({ asset_id: "", issue_description: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [m, a] = await Promise.all([
        API.get("/maintenance/"),
        API.get("/assets/")
      ]);
      setRecords(m.data);
      setAssets(a.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load maintenance data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createRequest = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await API.post("/maintenance/", {
        asset_id: Number(form.asset_id),
        issue_description: form.issue_description
      });
      setMessage("Maintenance request created");
      setForm({ asset_id: "", issue_description: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to create request");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/maintenance/${id}`, { status });
      setMessage("Maintenance status updated");
      loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to update status");
    }
  };

  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>Maintenance</h1>
          <p>Create and track asset maintenance requests.</p>
        </div>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <form className="form-card" onSubmit={createRequest}>
        <h3>Create Maintenance Request</h3>
        <div className="form-grid">
          <select value={form.asset_id} onChange={(e) => setForm({ ...form, asset_id: e.target.value })} required>
            <option value="">Select Asset</option>
            {assets.filter((a) => a.status !== "Under Maintenance").map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.asset_name} (ID: {asset.id})
              </option>
            ))}
          </select>
          <input
            placeholder="Describe the issue"
            value={form.issue_description}
            onChange={(e) => setForm({ ...form, issue_description: e.target.value })}
            required
          />
        </div>
        <button className="primary-button" type="submit">Create Request</button>
      </form>

      <div className="table-card">
        <div className="table-title"><h3>Maintenance Records</h3></div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>ID</th><th>Asset ID</th><th>Issue</th><th>Date</th><th>Status</th><th>Update Status</th></tr>
            </thead>
            <tbody>
              {records.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.asset_id}</td>
                  <td>{item.issue_description}</td>
                  <td>{item.maintenance_date ? new Date(item.maintenance_date).toLocaleDateString() : "—"}</td>
                  <td><span className="status">{item.status}</span></td>
                  <td>
                    <select
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
              {records.length === 0 && <tr><td colSpan="6">No maintenance records found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

export default Maintenance;
