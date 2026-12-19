
import { Bell, UserCircle } from "lucide-react";

function Navbar() {
  const name = localStorage.getItem("userName") || "User";

  return (
    <header className="top-navbar">
      <div>
        <h3>Smart Asset Management</h3>
        <p>Manage and track your organization assets</p>
      </div>

      <div className="navbar-user">
        <Bell size={20} />
        <UserCircle size={27} />
        <span>{name}</span>
      </div>
    </header>
  );
}

export default Navbar;
