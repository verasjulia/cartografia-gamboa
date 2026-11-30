import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import * as actions from "../../actions";
import copy from "../../common/data/copy.json";

/**
 * Layers box, docked at the top left below the top bar: shown while a
 * selected event has optional layers (events.json `camadas_opcionais`:
 * { id, nome, nome_en }). Each one has a small square to turn it off and
 * back on; all start on. No tab: it stays while the event is selected.
 */
function LayersBox({ selected, hiddenLayers, language, actions }) {
  const seen = new Set();
  const layers = selected
    .flatMap((event) => event.camadas_opcionais || [])
    .filter((layer) => layer?.id && !seen.has(layer.id) && seen.add(layer.id));
  if (layers.length === 0) return null;

  const isEnglish = String(language).startsWith("en");
  const text = copy[language].layers_box;

  return (
    <div className="layers-box">
      <div className="layers-box-header">{text.title}</div>
      <ul className="layers-box-list">
        {layers.map((layer) => {
          const isOn = !hiddenLayers.includes(layer.id);
          const name = (isEnglish && layer.nome_en) || layer.nome || layer.id;
          return (
            <li key={layer.id}>
              <label className={isOn ? "on" : ""}>
                <input
                  type="checkbox"
                  checked={isOn}
                  onChange={() => actions.toggleHiddenLayer(layer.id)}
                />
                <span className="layers-box-square" aria-hidden="true" />
                {name}
              </label>
            </li>
          );
        })}
      </ul>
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
