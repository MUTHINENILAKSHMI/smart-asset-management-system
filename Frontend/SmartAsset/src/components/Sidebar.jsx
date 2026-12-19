
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Laptop, ClipboardList,
  Wrench, MessageCircle, LogOut, Boxes
} from "lucide-react";
import "../styles/Global.css";

function Sidebar() {
  const navigate = useNavigate();

  const links = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Employees", path: "/employees", icon: Users },
    { name: "Assets", path: "/assets", icon: Laptop },
    { name: "Assignments", path: "/assignments", icon: ClipboardList },
    { name: "Maintenance", path: "/maintenance", icon: Wrench },
    { name: "AI Assistant", path: "/chatbot", icon: MessageCircle }
  ];

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon"><Boxes size={24} /></div>
        <span>SmartAsset</span>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav className="sidebar-menu">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={19} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <button className="logout-button" onClick={logout}>
        <LogOut size={19} />
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
