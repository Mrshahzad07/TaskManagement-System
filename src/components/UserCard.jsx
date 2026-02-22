import { HiOutlineMail, HiOutlineTrash } from "react-icons/hi";

function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function UserCard({
  user,
  gradient,
  showControls,
  onRoleChange,
  onDelete,
}) {
  return (
    <div className="item-card" style={{ cursor: "default" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            background: gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.9rem",
            fontWeight: 600,
            color: "white",
            flexShrink: 0,
          }}
        >
          {getInitials(user.name)}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontWeight: 600,
              color: "var(--text-heading)",
              fontSize: "0.9rem",
            }}
          >
            {user.name}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.3rem",
              color: "var(--text-muted)",
              fontSize: "0.78rem",
            }}
          >
            <HiOutlineMail /> {user.email}
          </div>
        </div>

        {showControls ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              flexShrink: 0,
            }}
          >
            <select
              className="status-select"
              value={user.role}
              onChange={(e) => onRoleChange(user.id, e.target.value)}
              style={{ fontSize: "0.75rem", padding: "0.3rem 0.5rem" }}
            >
              <option value="member">Member</option>
              <option value="manager">Manager</option>
            </select>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(user.id, user.name)}
              style={{ padding: "0.35rem 0.5rem" }}
            >
              <HiOutlineTrash />
            </button>
          </div>
        ) : (
          <span
            className={`badge ${user.role === "manager" ? "badge-role" : "badge-pending"}`}
          >
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </span>
        )}
      </div>
    </div>
  );
}
