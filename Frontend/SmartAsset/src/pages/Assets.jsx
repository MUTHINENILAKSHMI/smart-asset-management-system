
import { useEffect, useState } from "react";
import { Plus, Trash2, RefreshCw } from "lucide-react";
import API from "../services/api";
import Layout from "../components/Layout";

const emptyForm = {
  asset_name: "",
  asset_type: "",
  brand: "",
  serial_number: ""
};

function Assets() {
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAssets = async () => {
    try {
      const res = await API.get("/assets/");
      setAssets(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load assets");
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addAsset = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await API.post("/assets/", form);
      setForm(emptyForm);
      setShowForm(false);
      setMessage("Asset added successfully");
      loadAssets();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to add asset");
    }
  };

  const deleteAsset = async (id) => {
    if (!window.confirm("Delete this asset?")) return;

    try {
      await API.delete(`/assets/${id}`);
      setMessage("Asset deleted successfully");
      loadAssets();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete asset");
    }
  };

  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>Assets</h1>
          <p>Manage and monitor your organization assets.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> Add Asset
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <form className="form-card" onSubmit={addAsset}>
          <h3>Add New Asset</h3>
          <div className="form-grid">
            <input name="asset_name" placeholder="Asset Name" value={form.asset_name} onChange={handleChange} required />
            <input name="asset_type" placeholder="Asset Type" value={form.asset_type} onChange={handleChange} required />
            <input name="brand" placeholder="Brand" value={form.brand} onChange={handleChange} />
            <input name="serial_number" placeholder="Serial Number" value={form.serial_number} onChange={handleChange} required />
          </div>
          <button className="primary-button" type="submit">Save Asset</button>
        </form>
      )}

      <div className="table-card">
        <div className="table-title">
          <h3>Asset List</h3>
          <button className="icon-button" onClick={loadAssets}><RefreshCw size={17} /></button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Asset Name</th><th>Type</th>
                <th>Brand</th><th>Serial Number</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td>{asset.id}</td>
                  <td>{asset.asset_name}</td>
                  <td>{asset.asset_type}</td>
                  <td>{asset.brand || "—"}</td>
                  <td>{asset.serial_number}</td>
                  <td><span className={`status ${asset.status?.toLowerCase().replaceAll(" ", "-")}`}>{asset.status}</span></td>
                  <td>
                    <button className="delete-button" onClick={() => deleteAsset(asset.id)}>
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
              {assets.length === 0 && <tr><td colSpan="7">No assets found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

export default Assets;
