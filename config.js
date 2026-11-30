const one_day = 1440;

const config = {
  title: "Gamboa Ocean",
  // Password screen before the platform: the SHA-256 of the password (not
  // the password itself). Empty: the site opens directly. It only keeps
  // casual visitors out; the site files stay public.
  SENHA_HASH: "87c19d8c92075b21e7763db88db09ffa2730629823da1839f6057160d38c05a3",
  // Data served from public/data
  SERVER_ROOT: ".",
  EVENTS_EXT: "/data/events.json",
  SOURCES_EXT: "/data/sources.json",
  ASSOCIATIONS_EXT: "/data/associations.json",
  // texts shown when clicking map features (see README, "Popups")
  POPUPS_EXT: "/data/popups.json",
  DATE_FMT: "M/D/YYYY",
  TIME_FMT: "HH:mm",

  store: {
    app: {
      debug: true,
      // interface language: "pt-BR" or "en-US" (buttons PT / ENG)
      language: "pt-BR",
      map: {
        // Default view (on load and with Centralizar): Gamboa, Salvador (BA)
        // [lat, lng]
        anchor: [-12.986, -38.523],
        // closest zoom allowed (the events' vista must not go beyond it)
        maxZoom: 20,
        // furthest zoom out allowed (Visão do Litoral Norte, in Áreas de Pesca,
        // is at 8.5)
        minZoom: 8.2,
        startZoom: 16.2,
        // Screen covered by the bars, in px: the map centres its views (on load,
        // Centralizar, the events' vista) on the free area between them.
        // top: top bar ($topbar-height), bottom: timeline's band
        // ($timeline-band-height), in src/scss/_variables.scss
        padding: { top: 38, bottom: 78, left: 0, right: 0 },
        // Mapbox style layers always on, even when an event also lists them
        // (events.json `camadas`): base map of Gamboa
        camadasBase: [
          "edificacoes-gamboa",
          "vegetacao",
          "forte-gamboa",
          "linha-gamboa",
          "mar-gamboa",
          "logradouros-gamboa",
        ],
        // Area the map can show: room for the Visão do Litoral Norte (zoom 8.5,
        // centred on lat -12.626, lng -38.184) on a 1920x1080 screen.
        // [[lat, lng] SW, [lat, lng] NE]
        maxBounds: [
          [-14.2, -40.6],
          [-11.1, -35.8],
        ],
      },
      timeline: {
        dimensions: {
          // same as $timeline-height (scss/_variables.scss)
          height: 140,
          contentHeight: 140,
        },
        /**
         * Years shown on the timeline, each one taking an equal slice of it.
         * Years not listed take no space. Each event is drawn as a box with
         * its code (the event "id") under its year, 2 boxes per column.
         * Remove to use a continuous time scale instead.
         */
        years: [2016, 2019, 2020, 2021, 2022, 2024, 2025, 2026],
        range: {
          /**
           * Initial date range shown on map load.
           * Use [start, end] (strings in ISO 8601 format) for a fixed range.
           * Use undefined for a dynamic initial range based on the browser time.
           * Without "Z", dates are read in the browser's local time.
           */
          initial: ["2016-01-01T00:00:00", "2026-12-31T23:59:59"],
          /** The number of days to show when using a dynamic initial range */
          initialDaysShown: 31*12,
          limits: {
            /** Required. The lower bound of the range that can be accessed on the map. (ISO 8601) */
            lower: "2016-01-01T00:00:00",
            /**
             * The upper bound of the range that can be accessed on the map.
             * Defaults to current browser time if undefined.
             */
            upper: "2026-12-31T23:59:59",
          },
        },
      },
      flags: { isInfopoup: false, isCover: false },
      toolbar: {
        panels: {
          categories: {
            // TRUE: {
            //   icon: "public",
            //   label: "Verified",
            //   description: "todo",
            // },
            // FALSE: {
            //   icon: "public",
            //   label: "Unverified",
            //   description: "todo",
            // }
          },
        },
      },
      spotlights: {},
    },
    ui: {
      coloring: {
        mode: "STATIC",
        maxNumOfColors: 9,
        defaultColor: "#dfdfdf",
        colors: [
          "#7E57C2",
          "#F57C00",
          "#FFEB3B",
          "#D34F73",
          "#08B2E3",
          "#A1887F",
          "#90A4AE",
          "#E57373",
          "#80CBC4",
        ],
      },
      card: {
        layout: {
          template: "sourced",
        },
      },
      carto: {
        eventRadius: 8,
      },
      timeline: {
        eventRadius: 9,
      },
      // Mapbox style URLs. "satellite" is only used by the satellite toggle
      // (USE_SATELLITE_OVERLAY_TOGGLE), which would replace the whole style.
      tiles: {
        current: "mapbox://styles/verasjulia/cmvv6xs5r009q01s2fzdt9fo8",
        default: "mapbox://styles/verasjulia/cmvv6xs5r009q01s2fzdt9fo8",
        satellite: "mapbox://styles/mapbox/satellite-streets-v12"
      },
    },
    features: {
      USE_CATEGORIES: false,
      CATEGORIES_AS_FILTERS: false,
      COLOR_BY_CATEGORY: false,
      COLOR_BY_ASSOCIATION: true,
      // true: shows the filters button
      USE_ASSOCIATIONS: false,
      USE_CLUSTERS: false,
      USE_FULLSCREEN: true,
      USE_DOWNLOAD: false,
      USE_SOURCES: true,
      USE_SPOTLIGHTS: false,
      USE_SHAPES: false,
      USE_COVER: false,
      USE_INTRO: false,
      USE_SATELLITE_OVERLAY_TOGGLE: false,
      USE_SEARCH: false,
      USE_SITES: false,
      ZOOM_TO_TIMEFRAME_ON_TIMELINE_CLICK: false,
      // true: selecting an event moves the map to its "vista" (events.json)
      MOVE_MAP_ON_EVENT_SELECT: true,
      FETCH_EXTERNAL_MEDIA: false,
      USE_MEDIA_CACHE: false,
      GRAPH_NONLOCATED: false,
      NARRATIVE_STEP_STYLES: false,
      CUSTOM_EVENT_FIELDS: [],
    },
  },
};

export default config;
