import { useTheme } from "../context/ThemeContext";
import { HiOutlineSun, HiOutlineMoon } from "react-icons/hi";

export default function ThemeToggleButton({ variant = "sidebar" }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const Icon = isDark ? HiOutlineSun : HiOutlineMoon;
  const tooltip = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";

  if (variant === "floating") {
    return (
      <button
        onClick={toggleTheme}
        title={tooltip}
        style={{
          position: "absolute",
          top: "1.25rem",
          right: "1.25rem",
          zIndex: 10,
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: "50%",
          width: 40,
          height: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: "var(--text-primary)",
          fontSize: "1.15rem",
          boxShadow: "var(--shadow-md)",
          transition: "var(--transition-normal)",
        }}
      >
        <Icon />
      </button>
    );
  }

  return (
    <button
      className="theme-toggle-btn"
      onClick={toggleTheme}
      title={tooltip}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.6rem",
        width: "100%",
        padding: "0.65rem 1rem",
        background: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        borderRadius: "var(--radius-sm)",
        color: "var(--text-primary)",
        cursor: "pointer",
        fontSize: "0.85rem",
        fontWeight: 500,
        marginBottom: "0.75rem",
        transition: "var(--transition-normal)",
      }}
    >
      <Icon
        style={{
          fontSize: "1.1rem",
          color: isDark ? "var(--status-pending)" : "var(--accent-primary)",
        }}
      />
      {isDark ? "Light Mode" : "Dark Mode"}
    </button>
  );
}
