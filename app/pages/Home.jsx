import { Link } from "react-router-dom";
import { home } from "../lib/home.js";
import { locale } from "../i18n/index.js";
import { usePage } from "../lib/page.js";
import cvEn from "../../content/CV/Antonina CV (EN).pdf?url";
import cvRu from "../../content/CV/Antonina CV (RU).pdf?url";
import "./Home.css";

const icons = import.meta.glob("../../content/home/src/*.svg", { eager: true, import: "default" });

export default function Home() {
  usePage();
  const { hero, about, contact, social } = home;
  const mail = "mailto:" + contact.email;
  return (
    <div className="new-home" id="home-top">
      <main className="home-wrap">
        <section className="home-hero">
          <h1>{hero[0]}<br />
            <span className="home-capsule" aria-hidden="true" />{hero[1]}<br />
            {hero[2]} <span className="home-muted">{hero[3]}</span>
          </h1>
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
          <div className="home-previews" aria-hidden="true"><div /><div /></div>
          <Link className="home-button" to="/cases">{home.allCases}</Link>
        </section>
        <section className="home-about home-columns">
          <div>
            <p><span className="home-muted">{about.intro}</span> {about.body}</p>
            <Link className="home-button" to="/skills">{about.action}</Link>
          </div>
        </section>
      </main>
      <footer className="home-footer">
        <div className="home-wrap home-columns">
          <h2 className="home-muted">{contact.title}</h2>
          <div>
            <p><span className="home-muted">{contact.intro}</span> {contact.body}</p>
            <div className="home-footer-links">
              <div>
                {["linkedin", "telegram"].map(icon => {
                  const link = social.find(item => item.icon === icon);
                  return <a key={icon} href={link.href}>{link.label}</a>;
                })}
                <a href={locale === "ru" ? cvRu : cvEn} download>CV</a>
              </div>
              <div>
                <a href={mail + "?subject=" + encodeURIComponent(contact.subject)}>{contact.call}</a>
                <a href={mail}>{contact.emailLabel}</a>
              </div>
            </div>
          </div>
        </div>
        <div className="home-colophon"><div className="home-wrap">
          <span>© 2026 {contact.author}</span>
          <a href="#home-top">{contact.top}</a>
        </div></div>
      </footer>
    </div>
  );
}
