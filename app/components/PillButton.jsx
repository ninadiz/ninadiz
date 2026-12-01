import CaseLink from "./CaseLink.jsx";
import { Link } from "react-router-dom";
import { localizedHref } from "../i18n/index.js";
import "./PillButton.css";

export default function PillButton({
  href,
  children,
  variant = "fill",
  showArrow = variant === "fill",
  newTab = false,
  download = false,
}) {
  const className = `pill-button pill-button--${variant}`;
  const content = (
    <>
      <p>{children}</p>
      {showArrow && <p aria-hidden="true">→</p>}
    </>
  );
  const newTabProps = newTab ? { target: "_blank", rel: "noopener noreferrer" } : {};

  if (!download && href?.startsWith("/")) {
    const InternalLink = href.startsWith("/cases/") ? CaseLink : Link;
    return (
      <InternalLink className={className} to={localizedHref(href)} {...newTabProps}>
        {content}
      </InternalLink>
    );
  }

  return (
    <a className={className} href={href} download={download || undefined} {...newTabProps}>
      {content}
    </a>
  );
}
