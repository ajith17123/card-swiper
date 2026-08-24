import React, { useState, useRef, useEffect, useCallback } from "react";
import "../assets/style/Home.css";

import imgRahim from "../assets/images/rahim_ceo.jpg";
import imgMei from "../assets/images/mei_chen.jpg";
import imgMarcus from "../assets/images/marcus_boateng.jpg";
import imgSofia from "../assets/images/sofia_martin.jpg";
import imgAnna from "../assets/images/anna_lindqvist.jpg";
import imgKarim from "../assets/images/karim_haddad.jpg";
import imgElena from "../assets/images/elena_rostova.jpg";

const TEAM = [
  {
    name: "Rahim Chowdhury",
    role: "CEO & Founder",
    img: imgRahim,
  },
  {
    name: "Mei Chen",
    role: "Design Lead",
    img: imgMei,
  },
  {
    name: "Marcus Boateng",
    role: "Frontend Engineer",
    img: imgMarcus,
  },
  {
    name: "Sofia Martin",
    role: "Motion Designer",
    img: imgSofia,
  },
  {
    name: "Anna Lindqvist",
    role: "Engineering Lead",
    img: imgAnna,
  },
  {
    name: "Karim Haddad",
    role: "Art Director",
    img: imgKarim,
  },
  {
    name: "Elena Rostova",
    role: "Product Lead",
    img: imgElena,
  },
];

const PAD = (n) => String(n + 1).padStart(2, "0");
const WHEEL_COOLDOWN = 550;
const DRAG_THRESHOLD = 70;

export default function Home() {
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef(null);
  const wheelLock = useRef(false);
  const pointerStart = useRef(null);
  const lastDragX = useRef(0);

  const count = TEAM.length;

  const goTo = useCallback(
    (i) => {
      const next = ((i % count) + count) % count;
      setIndex(next);
    },
    [count]
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  // Wheel navigation
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e) => {
      e.preventDefault();
      if (wheelLock.current) return;

      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 12) return;

      wheelLock.current = true;
      if (delta > 0) next();
      else prev();

      setTimeout(() => {
        wheelLock.current = false;
      }, WHEEL_COOLDOWN);
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [next, prev]);

  // Pointer / drag / swipe support
  const onPointerDown = (e) => {
    pointerStart.current = e.clientX;
    lastDragX.current = 0;
    setIsDragging(true);
    stageRef.current?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (pointerStart.current === null) return;
    const delta = e.clientX - pointerStart.current;
    lastDragX.current = delta;
    setDragX(delta);
  };

  const endDrag = () => {
    if (pointerStart.current === null) return;
    const delta = lastDragX.current;
    if (delta <= -DRAG_THRESHOLD) next();
    else if (delta >= DRAG_THRESHOLD) prev();
    pointerStart.current = null;
    lastDragX.current = 0;
    setDragX(0);
    setIsDragging(false);
  };

  const dragNudge = isDragging ? dragX * 0.28 : 0;

  return (
    <div className="team-page">
      <div className="team-page__grain" aria-hidden="true" />

      <header className="team-header">
        <h1 className="team-title">Our Team</h1>
      </header>

      <div
        className={`carousel-stage${isDragging ? " is-dragging" : ""}`}
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        role="region"
        aria-roledescription="carousel"
        aria-label="Team members"
        tabIndex={0}
      >
        <div className="carousel-track">
          {TEAM.map((person, i) => {
            let offset = i - index;
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;

            const absOffset = Math.abs(offset);
            const isActive = offset === 0;
            const hidden = absOffset > 3;

            const translateX = offset * 232 + dragNudge;
            const rotateY = Math.max(-26, Math.min(26, offset * -22));
            const translateZ = -absOffset * 120;
            const scale = isActive ? 1.05 : 0.82;
            const opacity = isActive
              ? 1
              : Math.max(0, 0.4 - (absOffset - 1) * 0.16);

            const style = {
              transform: `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
              zIndex: isActive ? 10 : 5 - absOffset,
              opacity: hidden ? 0 : opacity,
              pointerEvents: hidden ? "none" : "auto",
            };

            return (
              <button
                type="button"
                key={person.name}
                className={`team-card${isActive ? " is-active" : ""}`}
                style={style}
                onClick={() => !isActive && goTo(i)}
                aria-current={isActive}
                aria-label={`${person.name}, ${person.role}`}
                tabIndex={isActive ? 0 : -1}
              >
                <span className="team-card__frame">
                  <img
                    className="team-card__img"
                    src={person.img}
                    alt={person.name}
                    draggable={false}
                  />
                  <span className="team-card__shade" />
                  <span className="team-card__info">
                    <span className="team-card__name">{person.name}</span>
                    <span className="team-card__role">{person.role}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <nav className="carousel-nav" aria-label="Carousel controls">
        <button
          type="button"
          className="nav-arrow"
          onClick={prev}
          aria-label="Previous team member"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M15 5l-7 7 7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="nav-middle">
          <div className="nav-dots">
            {TEAM.map((person, i) => (
              <button
                type="button"
                key={person.name}
                className={`nav-dot${i === index ? " is-active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Go to ${person.name}`}
              />
            ))}
          </div>
          <p className="nav-counter">
            <span className="nav-counter__current">{PAD(index)}</span>
            <span className="nav-counter__sep"> / </span>
            <span className="nav-counter__total">{PAD(count - 1)}</span>
          </p>
        </div>

        <button
          type="button"
          className="nav-arrow"
          onClick={next}
          aria-label="Next team member"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M9 5l7 7-7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </nav>

      <p className="carousel-caption">
        <span className="carousel-caption__arrow">&larr;</span>
        Drag &bull; Scroll &bull; Arrows
        <span className="carousel-caption__arrow">&rarr;</span>
      </p>
    </div>
  );
}
