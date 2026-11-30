import { useState } from "react";
import copy from "../../common/data/copy.json";
import { localized } from "../controls/MediaItems";

/**
 * Timeline made of a fixed list of years, each taking an equal slice of the
 * width, drawn over a light band at the bottom of the screen. Each year is a
 * small square on a line, with its label below.
 *
 * Clicking a year's square opens it (the square changes colour) and shows its
 * events as boxes above it, over the map; clicking again closes it. Boxes are
 * labelled "Evento 1", "Evento 4.1"... from the event code (`id`, stored as
 * `civId`). Boxes form columns of 2 from the line up; a column with a single
 * box keeps it next to the line. Clicking a box adds the event to the
 * selection or removes it; selected boxes get a coloured outline.
 *
 * Events with `"fixo": true` are grouped in a column before the timeline
 * ("Áreas de Pesca"), with the same behaviour; their boxes show their `id`.
 */
// Sizes in px. The svg is 140 high ($timeline-height) and the band takes its
// bottom 78 ($timeline-band-height), so the band starts at y = 62.
const LINE_Y = 83;
const MARKER_SIZE = 18;
const MARKER_HIT = 34; // invisible clickable area around the square
const LABEL_Y = 112;
const BOX_HEIGHT = 26;
const BOX_MAX_WIDTH = 70;
const BOX_GAP = 6; // between columns
const ROW_GAP = 13; // between the two rows
const STEM = 18; // between the line and the row next to it
const BOTTOM_ROW_Y = LINE_Y - STEM - BOX_HEIGHT;
const TOP_ROW_Y = BOTTOM_ROW_Y - ROW_GAP - BOX_HEIGHT;
// box text: this size, smaller only if the screen is too narrow to fit it
const BOX_FONT_SIZE = 11;
// space kept free before the next year's boxes
const SLICE_END_PADDING = 8;
// fixed group ("Áreas de Pesca"): column width and gap to the timeline
const FIXED_COLUMN_WIDTH = 78;
const FIXED_GAP = 39;
const FIXED_KEY = "fixo";
// the box labels' word in every language ("Evento", "Event"...): the
// layout is measured with the longest, so nothing moves when the language
// changes
const LONGEST_EVENT_WORD = Object.values(copy)
  .map((texts) => texts.cardstack?.event_label || "")
  .reduce((a, b) => (b.length > a.length ? b : a), "");

const compareCodes = (a, b) =>
  a.datetime - b.datetime ||
  String(a.civId).localeCompare(String(b.civId), undefined, { numeric: true });

// "E4.1" -> "Evento 4.1"; other codes are shown as they are
const eventLabel = (civId, word) => {
  const match = String(civId).match(/^E(\d.*)$/i);
  return match ? `${word} ${match[1]}` : String(civId);
};

// Positions of a group's boxes: columns of 2 from the line up, the first
// column starting at `left`. A column with one box keeps it in the bottom row.
function layoutBoxes(events, left, width) {
  return events.map((event, idx) => {
    const column = Math.floor(idx / 2);
    const inColumn = Math.min(2, events.length - column * 2);
    const isTop = inColumn === 2 && idx % 2 === 0;
    return {
      event,
      x: left + column * (width + BOX_GAP),
      y: isTop ? TOP_ROW_Y : BOTTOM_ROW_Y,
    };
  });
}

const YearBoxes = ({
  years,
  events,
  selected,
  dims,
  onToggle,
  eventWord,
  fixedLabel,
  language,
}) => {
  const [openGroups, setOpenGroups] = useState([]);
  const toggleGroup = (key) =>
    setOpenGroups((open) =>
      open.includes(key) ? open.filter((k) => k !== key) : [...open, key]
    );

  const sortedYears = [...years].sort((a, b) => a - b);
  // fixed events keep the order of events.json
  const fixedEvents = events.filter((event) => event && event.fixo);
  const timelineEvents = events.filter((event) => event && !event.fixo);

  const hasFixed = fixedEvents.length > 0;
  const fixedX = dims.marginLeft + FIXED_COLUMN_WIDTH / 2;
  const start = hasFixed
    ? dims.marginLeft + FIXED_COLUMN_WIDTH + FIXED_GAP
    : dims.marginLeft;
  const end = dims.width - dims.marginLeft;
  // width is 0 until the timeline is measured
  if (!(end > start) || sortedYears.length === 0) return null;

  const eventsByYear = sortedYears.reduce((acc, year) => {
    acc[year] = [];
    return acc;
  }, {});
  timelineEvents.forEach((event) => {
    if (!event.datetime) return;
    const year = event.datetime.getFullYear();
    if (year in eventsByYear) eventsByYear[year].push(event);
  });

  // Box width: wide enough for the longest label at BOX_FONT_SIZE (a
  // character is about half the font size wide), the same for every box.
  // Measured with the longest word of all the languages, so the boxes and
  // years keep their place when the language changes
  const layoutWord =
    LONGEST_EVENT_WORD.length > String(eventWord).length
      ? LONGEST_EVENT_WORD
      : eventWord;
  const longestLabel = Math.max(
    1,
    ...fixedEvents.map((event) => String(event.civId).length),
    ...timelineEvents.map((event) => eventLabel(event.civId, layoutWord).length)
  );
  const columnsOf = (year) =>
    Math.max(1, Math.ceil(eventsByYear[year].length / 2));
  const groupWidth = (year, width) =>
    columnsOf(year) * width + (columnsOf(year) - 1) * BOX_GAP;
  const lastYear = sortedYears[sortedYears.length - 1];

  // Years are evenly spaced; the first column of boxes is centred on the
  // year's square. Every year's boxes must end before the next year's start,
  // and the last year's boxes before the end of the line. If the screen is
  // too narrow for that, the boxes (and their text) get narrower.
  const layoutFor = (width) => {
    const step =
      sortedYears.length > 1
        ? (end - start - groupWidth(lastYear, width)) / (sortedYears.length - 1)
        : end - start;
    const fits = sortedYears
      .slice(0, -1)
      .every((year) => groupWidth(year, width) + SLICE_END_PADDING <= step);
    return { step, fits };
  };
  let boxWidth = Math.min(
    BOX_MAX_WIDTH,
    longestLabel * 0.5 * BOX_FONT_SIZE + 8
  );
  let { step, fits } = layoutFor(boxWidth);
  while (!fits && boxWidth > 20) {
    boxWidth -= 1;
    ({ step, fits } = layoutFor(boxWidth));
  }
  const boxFontSize = Math.min(
    BOX_FONT_SIZE,
    (boxWidth - 4) / (longestLabel * 0.5)
  );

  const selectedIds = selected.map((ev) => ev.id);

  const renderBox = ({ event, x, y }, label) => (
    <g
      key={event.id}
      className={`event-box${
        selectedIds.includes(event.id) ? " selected" : ""
      }`}
      transform={`translate(${x}, ${y})`}
      onClick={() => onToggle(event)}
    >
      <title>{localized(event, "titulo", language) || label}</title>
      <rect width={boxWidth} height={BOX_HEIGHT} />
      <text x={boxWidth / 2} y={BOX_HEIGHT / 2} fontSize={boxFontSize}>
        {label}
      </text>
    </g>
  );

  // A year (or the fixed group): square on the line, label below, and its
  // boxes above while open
  const renderGroup = (key, x, groupEvents, labelLines, getLabel) => {
    // fixed group with a single event (Áreas de Pesca): its square selects
    // the event directly, with no boxes
    const single = key === FIXED_KEY && groupEvents.length === 1;
    const isOpen = !single && openGroups.includes(key);
    const boxes = isOpen
      ? layoutBoxes(groupEvents, x - boxWidth / 2, boxWidth)
      : [];
    const firstColumnRows = Math.min(2, groupEvents.length);
    const hasSelected = groupEvents.some((ev) => selectedIds.includes(ev.id));

    return (
      <g key={key} className={`year${isOpen ? " open" : ""}`}>
        {boxes.length > 0 && (
          <line
            className="box-stem"
            x1={x}
            x2={x}
            y1={LINE_Y - MARKER_SIZE / 2}
            y2={firstColumnRows === 2 ? TOP_ROW_Y + BOX_HEIGHT : BOTTOM_ROW_Y}
          />
        )}
        {boxes.map((box) => renderBox(box, getLabel(box.event)))}
        <g
          className={`year-marker${hasSelected ? " has-selected" : ""}`}
          onClick={() =>
            single
              ? onToggle(groupEvents[0])
              : groupEvents.length > 0 && toggleGroup(key)
          }
        >
          <title>{labelLines.join(" ")}</title>
          {/* larger invisible area, easier to click */}
          <rect
            className="hit"
            x={x - MARKER_HIT / 2}
            y={LINE_Y - MARKER_HIT / 2}
            width={MARKER_HIT}
            height={MARKER_HIT}
          />
          <rect
            className="square"
            x={x - MARKER_SIZE / 2}
            y={LINE_Y - MARKER_SIZE / 2}
            width={MARKER_SIZE}
            height={MARKER_SIZE}
          />
        </g>
        {/* labels on 2 lines start higher to stay inside the band */}
        <text
          className="year-label"
          x={x}
          y={labelLines.length > 1 ? LABEL_Y - 7 : LABEL_Y}
        >
          {labelLines.map((line, idx) => (
            <tspan key={idx} x={x} dy={idx === 0 ? 0 : "1.1em"}>
              {line}
            </tspan>
          ))}
        </text>
      </g>
    );
  };

  // "Áreas de Pesca" -> ["Áreas", "de Pesca"]
  const fixedLines = String(fixedLabel || "").split(" ");
  const fixedLabelLines =
    fixedLines.length > 1
      ? [fixedLines[0], fixedLines.slice(1).join(" ")]
      : fixedLines;

  return (
    <g className="year-boxes">
      {hasFixed &&
        renderGroup(
          FIXED_KEY,
          fixedX,
          fixedEvents,
          fixedLabelLines,
          (event) => String(event.civId)
        )}
      <line className="year-line" x1={start} x2={end} y1={LINE_Y} y2={LINE_Y} />
      {sortedYears.map((year, yearIdx) =>
        renderGroup(
          year,
          start + yearIdx * step + boxWidth / 2,
          eventsByYear[year].sort(compareCodes),
          [String(year)],
          (event) => eventLabel(event.civId, eventWord)
        )
      )}
    </g>
  );
};

export default YearBoxes;
