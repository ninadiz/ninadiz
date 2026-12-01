import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import { localizedHref } from "../i18n/index.js";
import { getHome, getHero, getIndustries } from "../lib/home.js";
import { usePage } from "../lib/page.js";
import CaseLink from "../components/CaseLink.jsx";
import { getCase } from "../lib/cases.js";
import "./Home.css";

gsap.registerPlugin(ScrollTrigger);

const icons = import.meta.glob("../../content/home/src/*.svg", { eager: true, import: "default" });

function HomeButton({ to, children }) {
  const face = useRef(null);
  const animation = useRef(null);
  useEffect(() => () => animation.current?.kill(), []);

  function animate(kind) {
    animation.current?.kill();
    const element = face.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(element, { clearProps: "transform" });
      return;
    }
    const timeline = gsap.timeline();
    animation.current = timeline;
    if (kind === "enter") {
      timeline.to(element, { scaleX: 1.06, scaleY: .92, duration: .28, ease: "power3.out" })
        .to(element, { scaleX: 1, scaleY: 1, duration: .55, ease: "elastic.out(1, .45)" });
    } else if (kind === "press") {
      timeline.to(element, { scale: .96, duration: .15, ease: "power2.out" });
    } else {
      const released = kind === "release";
      timeline.to(element, { scale: 1, duration: released ? .5 : .4,
        ease: released ? "elastic.out(1, .5)" : "power3.out" });
    }
  }

  return (
    <Link className="home-button" to={localizedHref(to)}
      onPointerEnter={event => { if (event.pointerType === "mouse") animate("enter"); }}
      onPointerLeave={() => animate("leave")} onPointerCancel={() => animate("leave")}
      onPointerDown={event => { if (event.button === 0) animate("press"); }}
      onPointerUp={() => animate("release")}>
      <span className="home-button-face" ref={face}><span>{children}</span></span>
    </Link>
  );
}

function HeroHeading({ hero }) {
  const industries = getIndustries();
  const heading = useRef(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function schedule() {
      window.clearInterval(timer);
      if (motion.matches) setStep(0);
      else timer = window.setInterval(() => setStep(value => value + 1), 1600);
    }
    schedule();
    motion.addEventListener("change", schedule);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  const active = step % industries.length;
  const previous = step ? (step - 1) % industries.length : active;
  useLayoutEffect(() => {
    if (!step || active === previous || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const labels = heading.current.querySelectorAll(".home-industries > span");
    const image = heading.current.querySelector(".home-capsule > img:last-child");
    const animation = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { duration: .32, ease: "power2.out" } });
      timeline.fromTo(labels[previous], { opacity: 1, y: 0 }, { opacity: 0, y: ".1em" }, 0)
        .fromTo(labels[active], { opacity: 0, y: ".1em" }, { opacity: 1, y: 0 }, 0)
        .fromTo(image, { opacity: 0 }, { opacity: 1 }, 0);
    }, heading);
    return () => animation.revert();
  }, [step, active, previous]);

  return (
    <h1 ref={heading}>{hero[0]}<br />
      <span className="home-capsule" aria-hidden="true">
        <img src={industries[previous].image} alt="" />
        <img key={active} src={industries[active].image} alt="" />
      </span>{hero[1]}<br />
      <IndustryLine industries={industries} prefix={hero[2]} active={active} />
    </h1>
  );
}

function IndustryLine({ industries, prefix, active }) {
  return (
    <span className="home-industry-line">
      <span>{prefix}</span>{" "}
      <span className="home-industries home-muted">
        {industries.map(({ id, label }, index) => (
          <span key={id} className={index === active ? "is-current" : undefined}
            aria-hidden={index !== 0}>{label}</span>
        ))}
      </span>
    </span>
  );
}

const refillingScreens = Object.values(import.meta.glob(
  "../../content/home/src/refilling-ftue/phone-*.png", { eager: true, import: "default" }
));

function RefillingCard() {
  const item = getCase("refilling-ftue");
  return (
    <CaseLink className="home-refilling" data-case-hover="light" to={localizedHref(`/cases/${item.slug}`)}>
      <span className="home-refilling-copy">
        <span className="home-refilling-meta">{item.client} · {item.date}</span>
        {getHome().refillingTitle}
      </span>
      <span className="home-refilling-media" aria-hidden="true">
        {refillingScreens.map((src, index) => (
          <span className="home-refilling-lane" key={src}
            style={{ "--start-frame": ((2 - index + 5) % 5) * 128 }}>
            {[-1, 0, 1].map(copy => <img src={src} key={copy} alt="" draggable="false" />)}
          </span>
        ))}
      </span>
    </CaseLink>
  );
}

export default function Home() {
  usePage();
  useLayoutEffect(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const blocks = document.querySelectorAll(
        ".new-home :is(.home-work-heading, .home-previews, .home-work > .home-button, .home-about > div), " +
        ".new-home ~ .site-footer > .home-columns"
      );
      for (const block of blocks) {
        gsap.from(block, {
          opacity: 0,
          duration: 1,
          scrollTrigger: { trigger: block, start: "top bottom+=10%", once: true },
        });
      }
    });
    return () => motion.revert();
  }, []);
  const home = getHome();
  const { about, social } = home;
  return (
    <div className="new-home" id="home-top">
      <main className="home-wrap">
        <section className="home-hero">
          <HeroHeading hero={getHero()} />
        </section>
        <section className="home-work">
          <div className="home-work-heading">
            <h2>{home.work}</h2>
            <div className="home-social">
              {social.map(({ icon, href, label }) => (
                <a href={href} key={icon}><img src={icons[`../../content/home/src/${icon}.svg`]} alt={label} /></a>
              ))}
            </div>
          </div>
          <div className="home-previews">
            <RefillingCard />
            <div aria-hidden="true" />
          </div>
          <HomeButton to="/cases">{home.allCases}</HomeButton>
        </section>
        <section className="home-about home-columns">
          <div>
            <p><span className="home-muted">{about.intro}</span> {about.body}</p>
            <HomeButton to="/skills">{about.action}</HomeButton>
          </div>
        </section>
      </main>
    </div>
  );
}
