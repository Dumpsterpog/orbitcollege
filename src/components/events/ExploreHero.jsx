import "./explore.css";

// The events page opener, built the way partiful.com/explore/nyc builds its own:
// a 560px photo that fades into the page, a blur across the top for the header,
// and a tilted white label with the lettering punched out (see explore.css).
// The header itself (breadcrumb and buttons) is the app's top bar, which floats
// over this on the events page.

const HERO_IMAGE = "/events/explore-muj.webp";

// Two outlined stars, drawn small and large, that sit after a section heading.
export function Stars() {
  const star = "M0 -1 L.24 -.31 L.95 -.31 L.38 .12 L.59 .81 L0 .39 L-.59 .81 L-.38 .12 L-.95 -.31 L-.24 -.31 Z";
  return (
    <svg className="xp-stars" viewBox="0 0 72 58" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
      <g transform="translate(25 26) rotate(-12) scale(21)"><path d={star} vectorEffect="non-scaling-stroke" /></g>
      <g transform="translate(56 40) rotate(14) scale(14)"><path d={star} vectorEffect="non-scaling-stroke" /></g>
    </svg>
  );
}

export function ExploreHero({ place = "MUJ" }) {
  return (
    <section className="xp-hero" aria-label={`Explore ${place}`}>
      <div className="xp-hero-bg">
        <img src={HERO_IMAGE} alt="" fetchPriority="high" decoding="async" draggable={false} />
      </div>
      <div className="xp-hero-blur" />
      <div className="xp-title">
        <h1 className="xp-title-text">{`explore ${place.toLowerCase()}`}</h1>
      </div>
    </section>
  );
}
