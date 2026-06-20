import { TasksIcon, WeatherIcon, LogoutIcon } from "./icons";

const NAV = [
  { key: "tasks", label: "Tasks", Icon: TasksIcon },
  { key: "weather", label: "Weather", Icon: WeatherIcon },
];

export default function Sidebar({ page, onNavigate, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">✓ Tasks</div>

      <nav className="sidebar-nav">
        {NAV.map(({ key, label, Icon }) => (
          <button
            key={key}
            className={`nav-link ${page === key ? "active" : ""}`}
            onClick={() => onNavigate(key)}
            aria-current={page === key ? "page" : undefined}
          >
            <Icon className="nav-icon" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <button className="nav-link logout" onClick={onLogout}>
        <LogoutIcon className="nav-icon" />
        <span>Log out</span>
      </button>
    </aside>
  );
}
