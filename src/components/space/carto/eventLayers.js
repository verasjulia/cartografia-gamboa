/**
 * Event layers: Mapbox style layers listed in the `camadas` field of the
 * events. Any layer listed by at least one event is hidden, except the ones
 * listed by the selected events. Layers not listed by any event (base map,
 * bens-tombados...) are left as they are in the Mapbox style.
 *
 * Base layers (config.js `camadasBase`) are always visible, even when an
 * event also lists them. Hidden layers (optional layers turned off in the
 * layers box) stay hidden while their event is selected.
 */

function collectLayerIds(events) {
  const ids = new Set();
  events.forEach((event) => {
    if (event && Array.isArray(event.camadas)) {
      event.camadas.forEach((id) => ids.add(id));
    }
  });
  return ids;
}

export function getEventLayerIds(events) {
  return collectLayerIds(events);
}

export function getActiveLayerIds(selected) {
  return collectLayerIds(selected);
}

/**
 * Sets the visibility of every event layer on a Mapbox map, and returns the
 * ids not found in the style (e.g. typos in events.json).
 */
export function applyEventLayers(
  map,
  events,
  selected,
  baseIds = [],
  hiddenIds = []
) {
  const active = new Set([...getActiveLayerIds(selected), ...baseIds]);
  hiddenIds.forEach((id) => active.delete(id));
  const ids = new Set([...getEventLayerIds(events), ...baseIds]);
  const missing = [];
  ids.forEach((id) => {
    if (!map.getLayer(id)) {
      missing.push(id);
      return;
    }
    map.setLayoutProperty(
      id,
      "visibility",
      active.has(id) ? "visible" : "none"
    );
  });
  return missing;
}
