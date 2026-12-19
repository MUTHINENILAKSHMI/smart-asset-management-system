
import { useEffect, useState } from "react";
import { Users, Laptop, CheckCircle, Wrench } from "lucide-react";
import API from "../services/api";
import Layout from "../components/Layout";

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/dashboard/")
      .then((res) => setData(res.data))
      .catch((err) => {
        setError(err.response?.data?.detail || "Unable to load dashboard");
      });
  }, []);

  const cards = data ? [
    { title: "Total Assets", value: data.total_assets, icon: Laptop },
    { title: "Available Assets", value: data.available_assets, icon: CheckCircle },
    { title: "Assigned Assets", value: data.assigned_assets, icon: Users },
    { title: "Under Maintenance", value: data.maintenance_assets, icon: Wrench },
    { title: "Total Employees", value: data.total_employees, icon: Users }
  ] : [];

  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your asset management overview.</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {!data && !error && <p>Loading dashboard...</p>}

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div className="stat-card" key={card.title}>
              <div className="stat-icon"><Icon size={24} /></div>
              <p>{card.title}</p>
              <h2>{card.value ?? 0}</h2>
            </div>
          );
        })}
      </div>

      <section className="welcome-card">
        <h2>Smart Asset Management System</h2>
        <p>
          Manage employees, track organizational assets, monitor assignments,
          and handle maintenance activities from one place.
        </p>
      </section>
    </Layout>
  );
}

export default Dashboard;
