import { useEffect, useState } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import DOMPurify from "dompurify";
import { marked } from "marked";
import * as actions from "../actions";
import BarHeader from "./controls/BarHeader";
import copy from "../common/data/copy.json";

// interface languages (copy.json); `titleKey` is the button's tooltip
const LANGUAGES = [
  { code: "pt-BR", label: "PT", titleKey: "language_pt" },
  { code: "en-US", label: "EN", titleKey: "language_en" },
];

// panels opened from the bar; `key` is their title in copy.json's `topbar`,
// and `<key>_content` their text (markdown, by language), if written
const PANELS = ["about", "sociogram", "howto"];
// panels that open already expanded (long text, the Sociograma image)
const OPEN_EXPANDED = ["about", "sociogram"];

/**
 * Team section of a panel (copy.json `about_team`): groups (Realizadores,
 * Colaboração, Equipe), each a list with one line per member: the name in
 * bold, its description, and the role after a dash, in grey.
 */
function Team({ team }) {
  return (
    <div className="top-bar-panel-team">
      {team.groups.map((group) => (
        <section key={group.title} className="team-group">
          <h4>{group.title}</h4>
          <ul>
            {group.members.map((member, idx) => (
              <li key={idx}>
                <strong>{member.name}</strong>
                {member.desc?.length > 0 && <>, {member.desc.join(", ")}</>}
                {member.role && (
                  <span className="team-role"> — {member.role}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * Top bar: the site's title on the left, then the buttons that open the
 * "Sobre o projeto", "Sociograma" and "Como usar a plataforma" panels, then
 * the language buttons.
 *
 * Each panel opens in the left drawer, below the bar; only one is open at a
 * time. Clicking its button again, or the drawer's header, closes it.
 *
 * Like the barra multimídia on the right, the drawer has a tab in the middle
 * of the page that cycles: closed -> a quarter of the screen (the last panel
 * opened, "Sobre o projeto" at first) -> about three quarters -> closed.
 * While the other drawer is expanded (`canExpand` false), it only toggles:
 * closed <-> a quarter.
 */
function TopBar({ language, actions, canExpand = true, onExpandedChange }) {
  const [openPanel, setOpenPanel] = useState(null);
  const [lastPanel, setLastPanel] = useState(PANELS[0]);
  const [isExpanded, setExpanded] = useState(false);
  const text = copy[language].topbar;
  const toolbarText = copy[language].toolbar;

  const expanded = !!openPanel && isExpanded;
  useEffect(() => {
    onExpandedChange?.(expanded);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  // closing always resets the width: the drawer reopens at a quarter, or
  // expanded for the OPEN_EXPANDED panels (unless the right drawer is
  // expanded: only one at a time)
  const openTo = (key) => {
    setOpenPanel(key);
    if (key) {
      setLastPanel(key);
      setExpanded(OPEN_EXPANDED.includes(key) && canExpand);
    } else setExpanded(false);
  };
  const togglePanel = (key) => openTo(openPanel === key ? null : key);

  const willClose = !!openPanel && (expanded || !canExpand);
  const onTab = () => {
    if (!openPanel) openTo(lastPanel);
    else if (willClose) openTo(null);
    else setExpanded(true);
  };
  const tabLabel = !openPanel
    ? "Open panel"
    : willClose
    ? "Close panel"
    : "Expand panel";
  // panel shown in the drawer (kept while it slides closed)
  const shownPanel = openPanel || lastPanel;
  const shownContent = text[`${shownPanel}_content`];
  // image shown at the top of the panel (`<key>_image`: { src, alt }), e.g.
  // the Sociograma; the file goes in public/midia/
  const shownImage = text[`${shownPanel}_image`];
  // after the text, each below a thin line: the team (`<key>_team`, cards)
  // and the list of sources (`<key>_sources`, markdown, smaller)
  const shownTeam = text[`${shownPanel}_team`];
  const shownSources = text[`${shownPanel}_sources`];
  const toHtml = (markdown) => ({
    __html: DOMPurify.sanitize(marked.parse(markdown)),
  });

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
      <aside
        className={`top-bar-panel${openPanel ? " open" : ""}${
          expanded ? " expanded" : ""
        }`}
      >
        <button
          className="top-bar-panel-tab"
          onClick={onTab}
          aria-label={tabLabel}
        >
          <i className="material-icons">
            {willClose ? "chevron_left" : "chevron_right"}
          </i>
        </button>
        <BarHeader title={text[shownPanel]} onClose={() => openTo(null)} />
        <div className="top-bar-panel-content scrollbar-black">
          {shownContent ? (
            <div
              className="top-bar-panel-text"
              dangerouslySetInnerHTML={toHtml(shownContent)}
            />
          ) : (
            !shownImage && <p>{text.placeholder}</p>
          )}
          {/* the image comes after the text, which introduces it */}
          {shownImage && (
            <figure className="top-bar-panel-image">
              <a
                href={shownImage.src}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={shownImage.src} alt={shownImage.alt || ""} />
              </a>
            </figure>
          )}
          {shownTeam && <Team team={shownTeam} />}
          {shownSources && (
            <div
              className="top-bar-panel-text top-bar-panel-sources"
              dangerouslySetInnerHTML={toHtml(shownSources)}
            />
          )}
        </div>
      </aside>
    </>
  );
}

export default connect(
  (state) => ({ language: state.app.language }),
  (dispatch) => ({ actions: bindActionCreators(actions, dispatch) })
)(TopBar);
