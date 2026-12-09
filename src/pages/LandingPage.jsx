import { useCallback, useEffect, useRef, useState } from "react";
import { useCarouselWheel } from "./useCarouselWheel.js";
import CampusEventsPreview from "./CampusEventsPreview.jsx";
import LandingFooter from "./LandingFooter.jsx";
import CampusCulture from "./CampusCulture.jsx";
import CampusCommunities from "./CampusCommunities.jsx";
import OccasionsDeck from "./OccasionsDeck.jsx";
import FeatureShowcase from "./FeatureShowcase.jsx";
import LandingHeader from "./LandingHeader.jsx";
import LandingPaperBurn from "./LandingPaperBurn.jsx";
import useClosingPalette from "./useClosingPalette.js";
import "./landing.css";

const campusHighlights = [
  { label: "MUJ", description: "Campus life at Manipal University Jaipur.", style: "university" },
  { label: "Student Clubs", description: "Find the clubs that share your interests.", style: "clubs" },
  { label: "Communities", description: "Find your people and join the conversation.", style: "communities" },
  { label: "Campus Events", description: "See what’s happening and make a plan.", style: "events" },
  { label: "LocaliTea", description: "Catch up on what students are talking about.", style: "tea" },
];

const marqueeSlides = [...campusHighlights, ...campusHighlights];
const marqueeSideSlots = Math.floor((marqueeSlides.length - 1) / 2);

function marqueeSlot(index, center) {
  return (index - center + marqueeSideSlots + marqueeSlides.length) % marqueeSlides.length - marqueeSideSlots;
}

const posters = [
  { name: "Campus After Hours", type: "CAMPUS LIFE", image: "/muj.jpg", color: "#dba7fa" },
  { name: "TechIdeate", type: "TECH & DESIGN", image: "/techideate_51.jpg", color: "#ccf661" },
  { name: "The Coffee Club", type: "HANGOUTS", image: "/seed/coffee.jpg", color: "#ffbfbc" },
  { name: "Build Night", type: "HACKATHONS", image: "/seed/hackathon.jpg", color: "#b4d3ff" },
  { name: "Weekend Ride", type: "SPORTS", image: "/seed/cycling.jpg", color: "#ffbd73" },
  { name: "Meet on Campus", type: "COMMUNITIES", image: "/mujsideview.png", color: "#d0c6ff" },
];

function CampusMarquee() {
  const region = useRef(null);
  const [visible, setVisible] = useState(false);
  const [selection, setSelection] = useState({ active: 2, previous: 2 });
  const touchStart = useRef(null);
  const move = useCallback((direction) => {
    setSelection(({ active }) => ({
      active: (active + direction + marqueeSlides.length) % marqueeSlides.length,
      previous: active,
    }));
  }, []);
  useCarouselWheel(region, move);

  function endSwipe(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - start.clientX;
    const y = touch.clientY - start.clientY;
    if (Math.abs(x) >= 40 && Math.abs(x) > Math.abs(y)) move(x < 0 ? 1 : -1);
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });
    observer.observe(region.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const element = region.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (document.hidden || reducedMotion.matches || element.matches(":has(:focus-visible)")) return;
      move(1);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [visible, selection, move]);

  return (
    <section
      className="orbit-landing-marquee"
      aria-label="Explore campus life"
      ref={region}
      onTouchStart={(event) => { touchStart.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={endSwipe}
      onTouchCancel={() => { touchStart.current = null; }}
    >
      <div className="orbit-landing-marquee-card" aria-hidden="true" />
      <div className="orbit-landing-marquee-track">
        {marqueeSlides.map(({ label, description, style }, index) => {
          const slot = marqueeSlot(index, selection.active);
          const previousSlot = marqueeSlot(index, selection.previous);
          const centered = slot === 0;
          const descriptionId = `orbit-marquee-description-${index}`;
          return (
            <div
              className="orbit-landing-marquee-slide"
              data-active={centered || undefined}
              data-wrapped={Math.abs(slot - previousSlot) > marqueeSideSlots || undefined}
              inert={Math.abs(slot) > 2 ? "" : undefined}
              style={{ "--marquee-slot": slot }}
              key={index}
            >
              <button
                className="orbit-landing-marquee-wordmark"
                data-style={style}
                type="button"
                aria-pressed={centered}
                aria-describedby={centered ? descriptionId : undefined}
                tabIndex={Math.abs(slot) <= 1 ? 0 : -1}
                onClick={() => setSelection(({ active }) => ({ active: index, previous: active }))}
              >
                {label}
              </button>
              <p id={descriptionId} aria-hidden={!centered}>{description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function LandingPage() {
  const landing = useRef(null);
  const heroImageRef = useRef(null);
  useClosingPalette(landing);

  return (
    <div className="orbit-landing" ref={landing}>
      <LandingPaperBurn />
      <LandingHeader heroImageRef={heroImageRef} />
      <main>
        <section className="orbit-landing-hero" aria-labelledby="orbit-landing-title">
          <h1 id="orbit-landing-title" className="orbit-landing-sr">Orbit: discover events and find your people</h1>
          <img ref={heroImageRef} src="/landing/hero-orbit.webp" alt="" fetchPriority="high" decoding="async" draggable={false} />
        </section>

        <CampusMarquee />

        <OccasionsDeck />

        <CampusEventsPreview posters={posters} />

        <FeatureShowcase />

        <CampusCulture />

        <CampusCommunities />
      </main>

      <LandingFooter />
    </div>
  );
}
