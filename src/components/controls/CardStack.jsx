import { createRef, Component } from "react";
import { connect } from "react-redux";
import { generateCardLayout, Card } from "./Card";
import MediaItems, { hasItems, EventName, localized } from "./MediaItems";
import BarHeader from "./BarHeader";

import * as selectors from "../../selectors";
import { getFilterIdxFromColorSet } from "../../common/utilities";
import copy from "../../common/data/copy.json";

const eventHasContent = (event) =>
  !!event.titulo || hasItems(event.multimidia);

const selectionKey = (selected) => selected.map((event) => event.id).join(",");

class CardStack extends Component {
  constructor() {
    super();
    this.refs = {};
    this.refCardStack = createRef();
    this.refCardStackContent = createRef();
    // isManuallyOpen: drawer opened from its tab when no event is selected
    // isExpanded: drawer widened from a quarter to about three quarters of the screen
    // isDismissed: drawer collapsed with its close button; it stays collapsed
    // until the selection changes or its tab is clicked
    this.state = {
      isManuallyOpen: false,
      isExpanded: false,
      isDismissed: false,
    };
    this.onClose = this.onClose.bind(this);
    this.onToggleTab = this.onToggleTab.bind(this);
  }

  // The event shown in the bar: the last one selected that has content
  // (titulo or multimídia), so that selecting Áreas de Pesca, with no text,
  // keeps the previous event in the bar. With several events selected, it
  // shows the most recent; deselecting it brings back the previous one.
  shownEvent() {
    const { selected } = this.props;
    const withContent = [...selected].reverse().find(eventHasContent);
    return withContent || selected[selected.length - 1] || null;
  }

  // Opens by itself when the event shown has content
  hasContent() {
    const event = this.shownEvent();
    return !!event && eventHasContent(event);
  }

  isOpen() {
    if (this.state.isDismissed) return false;
    return this.hasContent() || this.state.isManuallyOpen;
  }

  // Only collapses the bar: the selected events (and their map layers) stay
  onClose() {
    this.setState({
      isManuallyOpen: false,
      isExpanded: false,
      isDismissed: true,
    });
  }

  // Tab cycles: closed -> quarter width -> about three quarters -> closed
  // While the other drawer is expanded, this one only opens at a quarter
  // width: its tab toggles closed <-> quarter
  canExpand() {
    return this.props.canExpand !== false;
  }

  onToggleTab() {
    if (!this.isOpen()) {
      this.setState({ isManuallyOpen: true, isDismissed: false });
    } else if (!this.state.isExpanded && this.canExpand()) {
      this.setState({ isExpanded: true });
    } else {
      this.onClose();
    }
  }

  componentDidUpdate(prevProps, prevState) {
    const isNarrative = !!this.props.narrative;

    if (isNarrative) {
      this.scrollToCard();
    }

    // A new selection opens the bar again (if it has content)
    if (
      this.state.isDismissed &&
      selectionKey(prevProps.selected) !== selectionKey(this.props.selected)
    ) {
      this.setState({ isDismissed: false });
    }

    // Always reopen at a quarter width, whatever closed the drawer
    if (!this.isOpen() && this.state.isExpanded) {
      this.setState({ isExpanded: false });
    }

    if (prevState.isExpanded !== this.state.isExpanded) {
      this.props.onExpandedChange?.(this.state.isExpanded);
    }
  }

  scrollToCard() {
    const duration = 500;
    const element = this.refCardStack.current;
    const cardScroll =
      this.refs[this.props.narrative.current].current.offsetTop;

    const start = element.scrollTop;
    const change = cardScroll - start;
    let currentTime = 0;
    const increment = 20;

    // t = current time
    // b = start value
    // c = change in value
    // d = duration
    Math.easeInOutQuad = function (t, b, c, d) {
      t /= d / 2;
      if (t < 1) return (c / 2) * t * t + b;
      t -= 1;
      return (-c / 2) * (t * (t - 2) - 1) + b;
    };

    const animateScroll = function () {
      currentTime += increment;
      const val = Math.easeInOutQuad(currentTime, start, change, duration);
      element.scrollTop = val;
      if (currentTime < duration) setTimeout(animateScroll, increment);
    };
    animateScroll();
  }

  renderCards(events, selections) {
    // if no selections provided, select all
    if (!selections) {
      selections = events.map((e) => true);
    }
    this.refs = [];

    const generateTemplate =
      generateCardLayout[this.props.cardUI.layout.template];

    return events.map((event, idx) => {
      const thisRef = createRef();
      this.refs[idx] = thisRef;

      const content = generateTemplate({
        event,
        colors: this.props.colors,
        coloringSet: this.props.coloringSet,
        getFilterIdxFromColorSet,
      });

      return (
        <Card
          key={idx}
          cardIdx={idx}
          content={content}
          language={this.props.language}
          isLoading={this.props.isLoading}
          isSelected={selections[idx]}
        />
      );
    });
  }

  renderSelectedContent() {
    const event = this.shownEvent();
    const { language } = this.props;
    // in the interface language: multimidia_en in English, when written
    const items = localized(event, "multimidia", language);
    // events with multimídia content bring their own titles in it
    return (
      <>
        {!hasItems(items) && (
          <EventName
            event={event}
            label={copy[language].cardstack.event_label}
            language={language}
          />
        )}
        <MediaItems items={items} />
      </>
    );
  }

  renderNarrativeCards() {
    const { narrative } = this.props;
    const showing = narrative.steps;

    const selections = showing.map((_, idx) => idx === narrative.current);

    return this.renderCards(showing, selections);
  }

  renderCardStackHeader() {
    return (
      <BarHeader
        title={copy[this.props.language].cardstack.title}
        onClose={this.onClose}
      />
    );
  }

  renderCardStackContent() {
    // the bar shows the last event selected (none: a message)
    const event = this.shownEvent();
    if (!event) {
      return (
        <div className="card-stack-content card-stack-empty">
          <p>{copy[this.props.language].cardstack.empty}</p>
        </div>
      );
    }
    // keyed by the event: another event starts at the top of the bar
    return (
      <div
        key={event.id}
        id="card-stack-content"
        className="card-stack-content scrollbar-black"
      >
        {this.renderSelectedContent()}
      </div>
    );
  }

  renderDrawerTab(isOpen) {
    const willClose = isOpen && (this.state.isExpanded || !this.canExpand());
    const label = !isOpen
      ? "Open panel"
      : willClose
      ? "Close panel"
      : "Expand panel";
    return (
      <button
        className="card-stack-tab"
        onClick={this.onToggleTab}
        aria-label={label}
      >
        <i className="material-icons">
          {willClose ? "chevron_right" : "chevron_left"}
        </i>
      </button>
    );
  }

  renderNarrativeContent() {
    return (
      <div
        id="card-stack-content"
        className="card-stack-content"
        ref={this.refCardStackContent}
      >
        <ul>{this.renderNarrativeCards()}</ul>
      </div>
    );
  }

  render() {
    const { isCardstack, selected, narrative } = this.props;

    if (narrative) {
      if (selected.length === 0) return <div />;
      return (
        <div
          id="card-stack"
          ref={this.refCardStack}
          className={`card-stack narrative-mode
          ${isCardstack ? "" : " folded"}`}
        >
          {this.renderNarrativeContent()}
        </div>
      );
    }

    // Barra multimídia, docked on the right: collapsed by default, slides out
    // when the selected event has multimídia content (or when its tab is
    // clicked)
    const isOpen = this.isOpen();
    const isExpanded = isOpen && this.state.isExpanded;
    return (
      <div
        id="card-stack"
        className={`card-stack drawer ${isOpen ? "open" : ""} ${
          isExpanded ? "expanded" : ""
        }`}
      >
        {this.renderDrawerTab(isOpen)}
        {this.renderCardStackHeader()}
        {this.renderCardStackContent()}
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    narrative: selectors.selectActiveNarrative(state),
    selected: selectors.selectSelected(state),
    sourceError: state.app.errors.source,
    language: state.app.language,
    isCardstack: state.app.flags.isCardstack,
    isLoading: state.app.flags.isFetchingSources,
    cardUI: state.ui.card,
    colors: state.ui.coloring.colors,
    coloringSet: state.app.associations.coloringSet,
    features: state.features,
  };
}

export default connect(mapStateToProps)(CardStack);
