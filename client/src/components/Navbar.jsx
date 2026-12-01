import { NavLink } from "react-router-dom";

const links = {
  ADMIN: [
    { to: "/admin", label: "Dashboard" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/stores", label: "Stores" },
  ],
  USER: [
    { to: "/stores", label: "Stores" },
    { to: "/password", label: "Change Password" },
  ],
  OWNER: [
    { to: "/owner", label: "Dashboard" },
    { to: "/password", label: "Change Password" },
  ],
};

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <span className="brand">Store Ratings</span>
      <div className="nav-links">
        {links[user.role].map((link) => (
          <NavLink key={link.to} to={link.to} end>
            {link.label}
          </NavLink>
        ))}
      </div>
      <div className="nav-user">
        <span>
          {user.name.split(" ")[0]} <small>({user.role})</small>
        </span>
        <button className="btn-outline" onClick={onLogout}>
          Log out
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
