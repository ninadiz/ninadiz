import { Link, useLocation, useNavigate } from "react-router-dom";

export default function CaseLink({ to, filter, target, ...props }) {
  const location = useLocation();
  const navigate = useNavigate();

  function openCase(event) {
    if (target === "_blank" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const caseOrigin = {
      url: location.pathname + location.search + location.hash,
      scrollY: window.scrollY,
      filter,
    };
    navigate(to, { state: { caseOrigin } });
  }

  return <Link {...props} to={to} target={target} onClick={openCase} />;
}
