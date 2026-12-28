/**
 * IsleTale: header.
 *
 * The brand, the switch between playing and creating, day or night, the starting view, and the
 * field guide.
 */

import { CircleQuestionMark, Compass, PencilRuler } from "lucide-react";
import { Link, NavLink } from "react-router";
import { useStudio } from "../app/StudioProvider";
import { useMode } from "../app/use-mode";
import { loadWorld } from "../app/world-loader";
import { WorldControls } from "./WorldControls";

/** The brand, the play and create switch, and the world controls. */
export function Header() {
  const { dispatch } = useStudio();
  const mode = useMode();
  // Pointing at a mode starts loading the 3D world.
  const preload = () => void loadWorld();
  return (
    <header className="studio-header">
      <Link className="brand" to="/" aria-label="IsleTale">
        {/* The full logo, or only the mark on phones, where the world controls need its room.
            Above 540 pixels the whole logo fits beside them. The night sky gets the
            version with light lettering. */}
        <picture className="brand-day">
          <source
            media="(max-width: 540px)"
            srcSet={`${import.meta.env.BASE_URL}brand/mark.svg`}
            width="38"
            height="38"
          />
          <img
            src={`${import.meta.env.BASE_URL}brand/logo.svg`}
            width="138"
            height="40"
            alt=""
          />
        </picture>
        <picture className="brand-night">
          <source
            media="(max-width: 540px)"
            srcSet={`${import.meta.env.BASE_URL}brand/mark.svg`}
            width="38"
            height="38"
          />
          <img
            src={`${import.meta.env.BASE_URL}brand/logo-dark.svg`}
            width="138"
            height="40"
            alt=""
          />
        </picture>
        <span className="brand-tagline">Build a world. Tell your story.</span>
      </Link>

      <nav className="mode-switch" aria-label="Mode">
        <NavLink to="/play" onPointerEnter={preload} onFocus={preload}>
          <Compass size={16} aria-hidden="true" />
          Play
        </NavLink>
        <NavLink to="/create" onPointerEnter={preload} onFocus={preload}>
          <PencilRuler size={16} aria-hidden="true" />
          Create
        </NavLink>
      </nav>

      <div className="header-actions">
        {mode !== "welcome" && <WorldControls />}
        <button
          type="button"
          className="round-button"
          aria-label="Field guide"
          title="Field guide"
          onClick={() => dispatch({ type: "dialog", dialog: "help" })}
        >
          <CircleQuestionMark size={19} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
