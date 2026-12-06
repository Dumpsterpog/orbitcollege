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
// lowercase heading with arrows. Real events fill a row first; rows with fewer
// than MIN_CARDS are topped up with clearly marked sample cards (placeholder
// artwork for now). Nothing here touches how events are loaded or registered:
// it only reads the `events` it is given and calls the handlers it is given.

const MIN_CARDS = 5;
const FALLBACK_POSTER = "/techideate_51.jpg";

const SECTIONS = [
  {
    key: "trending",
    title: "trending at muj",
    layout: "wide",
    stars: true,
    // Soonest first, whatever the category.
    match: () => true,
    samples: [
      { title: "TechIdeate Night", when: "Fri at 6pm", where: "Main Auditorium", image: "/poster.jpg", interested: "1,204" },
      { title: "Campus Fest After Dark", when: "Sat at 8pm", where: "Open Air Theatre", image: "/landing/culture/campus-fests.webp", interested: "3,062" },
      { title: "Build Night", when: "Sun at 7pm", where: "Innovation Lab", image: "/seed/hackathon.jpg", interested: "689" },
      { title: "Weekend Ride", when: "Sun at 6am", where: "Main Gate", image: "/seed/cycling.jpg", interested: "412" },
      { title: "Open Mic Evening", when: "Mon at 7pm", where: "Student Plaza", image: "/landing/culture/live-music.webp", interested: "958" },
    ],
  },
  {
    key: "tech",
    title: "tech",
    layout: "tall",
    match: (e) => e.category === "Coding & Projects" || e.category === "Workshop",
    samples: [
      { title: "Hack the Campus", when: "Sat at 10am", where: "CS Block", desc: "24 hours, one problem statement, and a lot of coffee.", image: "/seed/hackathon.jpg" },
      { title: "Intro to Design Sprints", when: "Wed at 4pm", where: "Seminar Hall 2", desc: "Learn the five-day sprint in a single afternoon.", image: "/landing/culture/tech-and-design.webp" },
      { title: "Robotics Showcase", when: "Thu at 5pm", where: "Innovation Lab", desc: "Student builds, live demos, and the people behind them.", image: "/landing/culture/creative-workshops.webp" },
      { title: "Open Source Evening", when: "Fri at 6pm", where: "Library Annex", desc: "Ship your first pull request with mentors beside you.", image: "/seed/brand.jpg" },
      { title: "AI Study Jam", when: "Sat at 3pm", where: "Room 204", desc: "Bring a laptop and a question.", image: "/techideate_51.jpg" },
    ],
  },
  {
    key: "cultural",
    title: "cultural",
    layout: "tall",
    match: (e) => e.category === "Music",
    samples: [
      { title: "Battle of the Bands", when: "Sat at 7pm", where: "Open Air Theatre", desc: "Six bands, one stage, one trophy.", image: "/landing/culture/live-music.webp" },
      { title: "Rangmanch Drama Night", when: "Fri at 6pm", where: "Main Auditorium", desc: "The drama society's annual production.", image: "/landing/culture/student-life.webp" },
      { title: "Fest After Dark", when: "Sun at 8pm", where: "Quad", desc: "Lights, music, and the whole campus.", image: "/landing/culture/campus-fests.webp" },
      { title: "Poetry & Chai", when: "Wed at 5pm", where: "Café Lawn", desc: "Open mic for verse, stories and stand-up.", image: "/seed/coffee.jpg" },
      { title: "Dance Showdown", when: "Thu at 7pm", where: "Student Plaza", desc: "Crews from every hostel go head to head.", image: "/mujsideview.png" },
    ],
  },
  {
    key: "sports",
    title: "sports",
    layout: "tall",
    match: (e) => e.category === "Sports",
    samples: [
      { title: "Inter-Hostel Football", when: "Sat at 5pm", where: "Main Ground", desc: "Quarter-finals, loud stands, no excuses.", image: "/landing/culture/campus-sports.webp" },
      { title: "Sunday Cycling Club", when: "Sun at 6am", where: "Main Gate", desc: "Easy 20km loop, all paces welcome.", image: "/seed/cycling.jpg" },
      { title: "3v3 Basketball", when: "Fri at 6pm", where: "Court 2", desc: "Pick a team of three and sign up.", image: "/muj.jpg" },
      { title: "Morning Run", when: "Wed at 6am", where: "Track", desc: "A casual 5k to start the day.", image: "/muj.png" },
      { title: "Badminton Open", when: "Thu at 4pm", where: "Indoor Hall", desc: "Singles and doubles brackets.", image: "/poster.jpg" },
    ],
  },
  {
    key: "meetups",
    title: "meetups",
    layout: "tall",
    match: (e) => e.category === "Networking & Social",
    samples: [
      { title: "Club Fair", when: "Mon at 11am", where: "Student Plaza", desc: "Every club on campus, one afternoon.", image: "/landing/culture/student-clubs.webp" },
      { title: "Board Game Night", when: "Fri at 8pm", where: "Common Room", desc: "Bring a game or borrow one.", image: "/landing/culture/game-nights.webp" },
      { title: "Coffee Club Social", when: "Tue at 5pm", where: "Café Lawn", desc: "Meet someone new over a cup.", image: "/seed/coffee.jpg" },
      { title: "New Students Mixer", when: "Wed at 6pm", where: "Seminar Hall 1", desc: "Find your people in your first month.", image: "/landing/footer/explore.webp" },
      { title: "Alumni Evening", when: "Sat at 5pm", where: "Main Auditorium", desc: "Stories and advice from the graduating class.", image: "/landing/footer/host.webp" },
    ],
  },
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "Wed at 7pm", the way the reference words it.
export function whenLabel(event) {
  if (event.sample) return event.when;
  const d = event.startsAt;
  if (!d) return event.when || "Date to be announced";
  const hour = d.getHours() % 12 || 12;
  const minutes = d.getMinutes() ? `:${String(d.getMinutes()).padStart(2, "0")}` : "";
  return `${DAYS[d.getDay()]} at ${hour}${minutes}${d.getHours() >= 12 ? "pm" : "am"}`;
}

function cleanDescription(event) {
  return String(event.desc || "").replace(/#[a-zA-Z][\w-]{1,20}/g, "").trim();
}

// Real events first, then samples to reach a full-looking row.
function rowCards(section, events) {
  const real = events.filter(section.match).slice(0, 12);
  const samples = section.samples
    .slice(0, Math.max(0, MIN_CARDS - real.length))
    .map((sample, index) => ({ ...sample, id: `${section.key}-sample-${index}`, sample: true }));
  return [...real, ...samples];
}

const SIZES = [195, 198, 196, 197, 195, 198];
const TILTS = [-0.8, 1.79, -1.3, 1.62, -0.92, 1.87];

export function Poster({ event }) {
  const src = useImageSrc(event.image || event.imageUrl || FALLBACK_POSTER);
  return src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} /> : null;
}

// The round star that saves an event to Home. Works on sample cards too.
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

// The white pill on a tall card's poster. Samples show just the star; real events get the register action in its place.
function PosterPill({ event, registered, onRegister }) {
  if (event.sample) {
    return <StarButton event={event} className="xp-pill xp-pill-star" />;
  }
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
  const description = event.sample ? event.desc : cleanDescription(event);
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
      {event.sample && <span className="xp-sample">Sample</span>}
      <div className="xp-pill-wrap">
        <PosterPill event={event} registered={registered} onRegister={onRegister} />
      </div>
    </article>
  );
}

// The wide trending card: a slightly tilted poster that straightens on hover,
// then the title, "Fri at 9pm · place", and the interest count with a round button.
function WideCard({ event, index, registered, onRegister, onOpen }) {
  const closed = !event.sample && isRegistrationClosed(event);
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
            {event.sample ? "" : registered ? "You are going" : closed ? "Registration closed" : "Open for registration"}
          </span>
          {event.sample ? (
            <StarButton event={event} className="xp-star-btn" />
          ) : (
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
          )}
        </div>
      </div>
      {event.sample && <span className="xp-sample">Sample</span>}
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

  return (
    <>
      <Row section={trending} cards={rowCards(trending, sorted)} className="xp-trending" {...props} />
      <div className="xp-sections">
        {others.map((section) => (
          <Row key={section.key} section={section} cards={rowCards(section, sorted)} {...props} />
        ))}
      </div>
    </>
  );
}
