import { useState } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import * as actions from "../actions";
import BarHeader from "./controls/BarHeader";
import copy from "../common/data/copy.json";

// interface languages (copy.json); `titleKey` is the button's tooltip
const LANGUAGES = [
  { code: "pt-BR", label: "PT", titleKey: "language_pt" },
  { code: "en-US", label: "EN", titleKey: "language_en" },
];

// panels opened from the bar; `key` is their title in copy.json's `topbar`
const PANELS = ["about", "sociogram", "howto"];

/**
 * Top bar: the site's title on the left, then the buttons that open the
 * "Sobre o Projeto", "Sociograma" and "Como usar a plataforma" panels, then the language buttons.
 *
 * Each panel opens docked on the left, below the bar; only one is open at a
 * time. Clicking its button again, or its header, closes it.
 */
function TopBar({ language, actions }) {
  const [openPanel, setOpenPanel] = useState(null);
  const text = copy[language].topbar;
  const toolbarText = copy[language].toolbar;

  const togglePanel = (key) => setOpenPanel(openPanel === key ? null : key);

  return (
    <>
      <header className="top-bar">
        {/* every language's title in the same cell, only the current one
            visible: the cell keeps the longest one's width, so the buttons
            stay put when the language changes */}
        <h1 className="top-bar-title">
          {LANGUAGES.map(({ code }) => (
            <span
              key={code}
              className={code === language ? "" : "hidden"}
              aria-hidden={code !== language}
            >
              {copy[code].topbar.title}
            </span>
          ))}
        </h1>
        <div className="top-bar-main">
          <nav className="top-bar-buttons">
            {PANELS.map((key) => (
              <button
                key={key}
                className={`top-bar-button${
                  openPanel === key ? " active" : ""
                }`}
                onClick={() => togglePanel(key)}
              >
                {text[key]}
              </button>
            ))}
          </nav>
          <div className="top-bar-languages">
            {LANGUAGES.map(({ code, label, titleKey }) => (
              <button
                key={code}
                className={`top-bar-button language${
                  language === code ? " active" : ""
                }`}
                title={toolbarText[titleKey]}
                onClick={() => actions.toggleLanguage(code)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>
      <aside className={`top-bar-panel${openPanel ? " open" : ""}`}>
        {openPanel && (
          <>
            <BarHeader
              title={text[openPanel]}
              onClose={() => setOpenPanel(null)}
            />
            <div className="top-bar-panel-content scrollbar-black">
              <p>{text.placeholder}</p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export default connect(
  (state) => ({ language: state.app.language }),
  (dispatch) => ({ actions: bindActionCreators(actions, dispatch) })
)(TopBar);
