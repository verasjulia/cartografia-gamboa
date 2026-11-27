/**
 * Black header band of the event bar (barra multimídia, on the right), with
 * the bar title and a close (X) button on the left. Clicking anywhere on the
 * band closes the bar.
 */
const BarHeader = ({ title, onClose }) => (
  <div className="bar-header" onClick={onClose}>
    <button className="side-menu-burg is-active" aria-label="Fechar">
      <span />
    </button>
    <h2 className="bar-title">{title}</h2>
  </div>
);

export default BarHeader;
