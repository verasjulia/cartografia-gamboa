/**
 * Square toolbar button with a tooltip (`label`). Shows a Material icon
 * (`iconKey`), or a short `text` instead (e.g. "PT", "ENG").
 */
export function ToolbarButton({ isActive, iconKey, text, onClick, label }) {
  return (
    <div
      className={isActive ? "toolbar-tab active" : "toolbar-tab"}
      key={iconKey || text}
      onClick={onClick}
    >
      {text ? (
        <span className="tab-text">{text}</span>
      ) : (
        <i className="material-icons">{iconKey}</i>
      )}
      <div className="tab-caption">{label}</div>
    </div>
  );
}

// https://github.com/reactjs/react-tabs#set-tabsrole
ToolbarButton.tabsRole = "Tab";
