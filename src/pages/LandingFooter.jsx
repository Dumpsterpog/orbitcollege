import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./landing-footer.css";

const panels = [
  { label: "Host an event", title: "Bring campus together", image: "/landing/footer/host.webp" },
  { label: "Explore events", title: "Find your people", image: "/landing/footer/explore.webp" },
];

const legalLinks = {
  "Terms of service": "/terms",
  "Privacy policy": "/privacy",
};

const footerGroups = [
  ["Explore", "Clubs", "Communities", "Campus events", "LocaliTea"],
  ["Legal", "Terms of service", "Privacy policy"],
  ["Get involved", "Find a club", "Join a community", "Register for an event"],
  ["About and support", "OrbitCollege", "Manipal University Jaipur", "Contact"],
];

export default function LandingFooter() {
  const wordmark = useRef(null);
  const [wordmarkVisible, setWordmarkVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setWordmarkVisible(entry.isIntersecting);
    });
    observer.observe(wordmark.current);
    return () => observer.disconnect();
  }, []);

  return (
    <footer className="orbit-closing">
      <h2 className="orbit-closing-intro">Campus comes together</h2>
      <div className="orbit-closing-panels" aria-label="Host and explore events">
        {panels.map(({ label, title, image }) => (
          <figure className="orbit-closing-panel" key={label} tabIndex={0}>
            <div className="orbit-closing-image">
              <img src={image} alt="" loading="lazy" decoding="async" />
            </div>
            <figcaption>
              <span>{label}</span>
              <strong>{title}</strong>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="orbit-closing-bottom">
        <div className="orbit-closing-actions">
          <button type="button" disabled>Get the app</button>
          <button type="button" disabled>Explore events</button>
        </div>
        <nav className="orbit-closing-links" aria-label="Footer">
          {footerGroups.map(([heading, ...items]) => (
            <section key={heading}>
              <h3>{heading}</h3>
              <ul aria-label={heading}>
                {items.map((item) => (
                  <li key={item}>
                    {legalLinks[item] ? <Link to={legalLinks[item]}>{item}</Link> : item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <div className="orbit-closing-wordmark" ref={wordmark} data-playing={wordmarkVisible || undefined}>
          <p className="orbit-closing-lettering">
            orbit
            <span className="orbit-closing-wordmark-photo" data-photo="smoke" aria-hidden="true">orbit</span>
            <span className="orbit-closing-wordmark-photo" data-photo="pink" aria-hidden="true">orbit</span>
            <span className="orbit-closing-wordmark-photo" data-photo="blue" aria-hidden="true">orbit</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
