import { useEffect, useState } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import * as actions from "../../actions";
import copy from "../../common/data/copy.json";

const layerIds = (layer) => layer.ids || (layer.id ? [layer.id] : []);

/**
 * Layers box, docked at the top left below the top bar, while a selected
 * event has views or optional layers to offer. No tab: it stays while the
 * event is selected. Two sections, each with its own header:
 *
 * - Vistas (events.json `vistas_opcionais`: { nome, nome_en, lat, lng, zoom }):
 *   one at a time; choosing one flies the map there. The first one is
 *   checked when the event is selected.
 * - Camadas (events.json `camadas_opcionais`: { id, nome, nome_en }, or
 *   { ids: [...], nome, nome_en } for a group of layers): each square turns
 *   its layers off and back on; all start on.
 */
function LayersBox({ selected, hiddenLayers, language, actions }) {
  const isEnglish = String(language).startsWith("en");
  const text = copy[language].layers_box;
  const nameOf = (item) =>
    (isEnglish && item.nome_en) || item.nome || layerIds(item).join(", ");

  const views = selected.flatMap((event) => event.vistas_opcionais || []);
  const seen = new Set();
  const layers = selected
    .flatMap((event) => event.camadas_opcionais || [])
    .filter((layer) => {
      const key = layerIds(layer).join(",");
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  // the view chosen; back to the first one whenever the selection changes
  const selectionKey = selected.map((event) => event.id).join(",");
  const [viewIdx, setViewIdx] = useState(0);
  useEffect(() => setViewIdx(0), [selectionKey]);

  if (views.length === 0 && layers.length === 0) return null;

  const chooseView = (view, idx) => {
    setViewIdx(idx);
    actions.flyToView(view.lat, view.lng, view.zoom);
  };

  return (
    <div className="layers-box">
      {views.length > 0 && (
        <section>
          <div className="layers-box-header">{text.views}</div>
          <ul className="layers-box-list">
            {views.map((view, idx) => (
              <li key={idx}>
                <label className={idx === viewIdx ? "on" : ""}>
                  <input
                    type="radio"
                    name="layers-box-view"
                    checked={idx === viewIdx}
                    onChange={() => chooseView(view, idx)}
                  />
                  <span className="layers-box-square" aria-hidden="true" />
                  {nameOf(view)}
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}
      {layers.length > 0 && (
        <section>
          <div className="layers-box-header">{text.title}</div>
          <ul className="layers-box-list">
            {layers.map((layer) => {
              const ids = layerIds(layer);
              const isOn = !ids.every((id) => hiddenLayers.includes(id));
              return (
                <li key={ids.join(",")}>
                  <label className={isOn ? "on" : ""}>
                    <input
                      type="checkbox"
                      checked={isOn}
                      onChange={() => actions.setLayersHidden(ids, isOn)}
                    />
                    <span className="layers-box-square" aria-hidden="true" />
                    {nameOf(layer)}
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

export default connect(
  (state) => ({
    selected: state.app.selected,
    hiddenLayers: state.app.hiddenLayers || [],
    language: state.app.language,
  }),
  (dispatch) => ({ actions: bindActionCreators(actions, dispatch) })
)(LayersBox);
