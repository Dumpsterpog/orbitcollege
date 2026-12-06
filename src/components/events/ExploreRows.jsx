import { useEffect, useMemo, useRef, useState } from "react";
import { CaretLeft, CaretRight, Star as StarIcon, Ticket } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";
import { useImageSrc } from "../ui/Img.jsx";
import { isRegistrationClosed } from "./eventNotice.js";
import "./explore.css";
import { Stars } from "./ExploreHero.jsx";
import { useStarredEvents } from "../../utils/starredEvents.js";

// The rows under the explore hero, laid out like partiful.com/explore: one row
// of wide "trending" cards, then rows of tall poster cards, each under a big
// lowercase heading with arrows. Every card is a real event from Firestore; a
// row with no events is left out. Nothing here touches how events are loaded or registered:
// it only reads the `events` it is given and calls the handlers it is given.

const FALLBACK_POSTER = "/techideate_51.jpg";

const SECTIONS = [
  {
    key: "trending",
    title: "trending at muj",
    layout: "wide",
    stars: true,
    // Soonest first, whatever the category.
    match: () => true,
  },
  {
    key: "tech",
    title: "tech",
    layout: "tall",
    match: (e) => e.category === "Coding & Projects" || e.category === "Workshop",
  },
  {
    key: "cultural",
    title: "cultural",
    layout: "tall",
    match: (e) => e.category === "Music" || e.category === "Art & Design" || e.category === "Movies & TV" || e.category === "Photography",
  },
  {
    key: "sports",
    title: "sports",
    layout: "tall",
    match: (e) => e.category === "Sports" || e.category === "Fitness",
  },
  {
    key: "meetups",
    title: "meetups",
    layout: "tall",
    match: (e) => e.category === "Networking & Social" || e.category === "Gaming",
  },
];

// Everything the named rows above don't cover, so no event is only reachable
// through the trending row.
const MORE = {
  key: "more",
  title: "more at muj",
  layout: "tall",
  match: (e) => !SECTIONS.slice(1).some((section) => section.match(e)),
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "Wed at 7pm", the way the reference words it.
export function whenLabel(event) {
  const d = event.startsAt;
  if (!d) return event.when || "Date to be announced";
  const hour = d.getHours() % 12 || 12;
  const minutes = d.getMinutes() ? `:${String(d.getMinutes()).padStart(2, "0")}` : "";
  return `${DAYS[d.getDay()]} at ${hour}${minutes}${d.getHours() >= 12 ? "pm" : "am"}`;
}

function cleanDescription(event) {
  return String(event.desc || "").replace(/#[a-zA-Z][\w-]{1,20}/g, "").trim();
}

function rowCards(section, events) {
  return events.filter(section.match).slice(0, 12);
}

const SIZES = [195, 198, 196, 197, 195, 198];
const TILTS = [-0.8, 1.79, -1.3, 1.62, -0.92, 1.87];

export function Poster({ event }) {
  const src = useImageSrc(event.image || event.imageUrl || FALLBACK_POSTER);
  return src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} /> : null;
}

// The round star that saves an event to Home.
function StarButton({ event, className }) {
  const { isStarred, toggleStar } = useStarredEvents();
  const on = isStarred(event.id);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={on}
      aria-label={on ? `Remove ${event.title} from your starred events` : `Star ${event.title}`}
      onClick={(e) => { e.stopPropagation(); toggleStar(event); }}
    >
      <StarIcon size={20} weight={on ? "fill" : "regular"} aria-hidden="true" />
    </button>
  );
}

// The white pill on a tall card's poster: the star and the register action.
function PosterPill({ event, registered, onRegister }) {
  const closed = isRegistrationClosed(event);
  return (
    <span className="xp-pill-group">
      <StarButton event={event} className="xp-pill xp-pill-star" />
      <button type="button" className="xp-pill" disabled={registered || closed} onClick={() => onRegister?.(event)}>
        <Ticket size={20} aria-hidden="true" />
        {registered ? "Registered" : closed ? "Closed" : "Register"}
      </button>
    </span>
  );
}

function TallCard({ event, registered, onRegister, onOpen }) {
  const description = cleanDescription(event);
  return (
    <article className="xp-tall">
      <button type="button" className="xp-tall-open xp-tall-content" onClick={() => onOpen?.(event)} aria-label={event.title}>
        <span className="xp-tall-image"><Poster event={event} /></span>
        <span className="xp-event">
          <span className="xp-title-line">{event.title}</span>
          <span className="xp-where">
            <b>{whenLabel(event)}</b>{event.where && <span> · {event.where}</span>}
          </span>
          {description && <span className="xp-desc">{description}</span>}
        </span>
      </button>
      <div className="xp-pill-wrap">
        <PosterPill event={event} registered={registered} onRegister={onRegister} />
      </div>
    </article>
  );
}

// The wide trending card: a slightly tilted poster that straightens on hover,
// then the title, "Fri at 9pm · place", and the interest count with a round button.
function WideCard({ event, index, registered, onRegister, onOpen }) {
  const closed = isRegistrationClosed(event);
  return (
    <article className="xp-wide">
      <span
        className="xp-wide-image"
        style={{ "--size": `${SIZES[index % SIZES.length]}px`, "--tilt": `${TILTS[index % TILTS.length]}deg` }}
      >
        <Poster event={event} />
      </span>
      <div className="xp-wide-content">
        <div className="xp-slot" />
        <button
          type="button"
          onClick={() => onOpen?.(event)}
          aria-label={event.title}
          className="xp-info"
          style={{ padding: 0, border: 0, background: "none", color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer" }}
        >
          <span className="xp-title-line">{event.title}</span>
          <span className="xp-when">
            <span>{whenLabel(event)}</span>{event.where && <span>· {event.where}</span>}
          </span>
        </button>
        <div className="xp-actions">
          <span className="xp-count">
            {registered ? "You are going" : closed ? "Registration closed" : "Open for registration"}
          </span>
          <span className="xp-star-group">
            <StarButton event={event} className="xp-star-btn" />
            <button
              type="button"
              className="xp-star-btn"
              disabled={registered || closed}
              onClick={() => onRegister?.(event)}
              aria-label={registered ? "Registered" : closed ? "Closed" : `Register for ${event.title}`}
            >
              <Ticket size={20} weight={registered ? "fill" : "regular"} aria-hidden="true" />
            </button>
          </span>
        </div>
      </div>
    </article>
  );
}

// On phones the reference swaps the wide trending cards for the tall ones.
function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return phone;
}

export function Row({ section, cards, registeredEventIds, onRegister, onOpenEvent, className, arrowsFrom = 0 }) {
  const phone = usePhone();
  const scroller = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false, scrolls: false });

  const measure = () => {
    const el = scroller.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      scrolls: el.scrollWidth > el.clientWidth + 1,
    });
  };

  useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cards.length]);

  const page = (direction) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8 });
  };

  const Card = section.layout === "wide" && !phone ? WideCard : TallCard;

  return (
    <section className={cx("xp-section", className)} aria-labelledby={`explore-${section.key}`}>
      <div className="xp-head">
        <div className="xp-heading">
          <h2 className="xp-heading-text" id={`explore-${section.key}`}>{section.title}</h2>
          {section.stars && <Stars />}
        </div>
        {(edge.scrolls || (arrowsFrom > 0 && cards.length >= arrowsFrom)) && (
          <div className="xp-arrows">
            <button type="button" className="xp-arrow" disabled={edge.start || !edge.scrolls} onClick={() => page(-1)} aria-label={`Previous ${section.title}`}>
              <CaretLeft size={24} aria-hidden="true" />
            </button>
            <button type="button" className="xp-arrow" disabled={edge.end || !edge.scrolls} onClick={() => page(1)} aria-label={`Next ${section.title}`}>
              <CaretRight size={24} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="xp-scroll" ref={scroller} onScroll={measure}>
        <div className="xp-items">
          {cards.map((event, index) => section.render ? section.render(event, index) : (
            <Card
              key={event.id}
              event={event}
              index={index}
              registered={registeredEventIds.includes(event.id)}
              onRegister={onRegister}
              onOpen={onOpenEvent}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// The trending row sits on its own, the rest share a column with 96px between
// them, as on the reference. Both are children of the page column in Events.jsx.
export function ExploreRows({ events, registeredEventIds = [], onRegister, onOpenEvent }) {
  const sorted = useMemo(
    () => [...events].sort((a, b) => (a.startsAt?.getTime() || 0) - (b.startsAt?.getTime() || 0)),
    [events],
  );
  const [trending, ...others] = SECTIONS;
  const props = { registeredEventIds, onRegister, onOpenEvent };
  const rows = [...others, MORE]
    .map((section) => ({ section, cards: rowCards(section, sorted) }))
    .filter(({ cards }) => cards.length > 0);

  if (sorted.length === 0) {
    return (
      <section className="xp-section xp-trending" aria-labelledby="explore-empty">
        <div className="xp-head">
          <div className="xp-heading"><h2 className="xp-heading-text" id="explore-empty">{trending.title}</h2></div>
        </div>
        <p className="xp-home-new" style={{ aspectRatio: "auto", maxWidth: 420 }}>No events have been posted yet. Check back soon.</p>
      </section>
    );
  }

  return (
    <>
      <Row section={trending} cards={rowCards(trending, sorted)} className="xp-trending" {...props} />
      {rows.length > 0 && (
        <div className="xp-sections">
          {rows.map(({ section, cards }) => (
            <Row key={section.key} section={section} cards={cards} {...props} />
          ))}
        </div>
      )}
    </>
  );
}
