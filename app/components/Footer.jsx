import { Link, useLocation } from "react-router-dom";
import { getLocale } from "../i18n/index.js";
import cvEn from "../../content/CV/Antonina CV (EN).pdf?url";
import cvRu from "../../content/CV/Antonina CV (RU).pdf?url";
import { getHome } from "../lib/home.js";
import "./Footer.css";

export default function Footer() {
  const { pathname, search } = useLocation();
  const { contact, social } = getHome();
  const mail = "mailto:" + contact.email;
  return (
    <footer className="site-footer">
      <div className="home-wrap home-columns">
        <h2 className="home-muted">{contact.title}</h2>
        <div>
          <p>{contact.intro} <span className="home-muted">{contact.body}</span></p>
          <div className="site-footer-links">
            <div>
              {["linkedin", "telegram"].map(icon => {
                const link = social.find(item => item.icon === icon);
                return <a key={icon} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>;
              })}
              <a href={getLocale() === "ru" ? cvRu : cvEn} target="_blank" rel="noopener noreferrer">CV</a>
            </div>
            <div>
              <a href={mail + "?subject=" + encodeURIComponent(contact.subject)} target="_blank" rel="noopener noreferrer">{contact.call}</a>
              <a href={mail} target="_blank" rel="noopener noreferrer">{contact.emailLabel}</a>
            </div>
          </div>
        </div>
      </div>
      <div className="site-footer-colophon"><div className="home-wrap">
        <span>© 2026 {contact.author}</span>
        <Link to={{ pathname, search, hash: "#root" }} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          document.getElementById("root").focus({ preventScroll: true });
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
        }}>{contact.top}</Link>
      </div></div>
    </footer>
  );
}
