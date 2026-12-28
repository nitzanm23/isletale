/**
 * IsleTale: bottom bar.
 *
 * The open story's title on the left and the portfolio credit on the right.
 */

import { CodeXml, Compass } from "lucide-react";
import { useMode } from "../app/use-mode";
import { useStudio } from "../app/StudioProvider";

/** The open story's title and the portfolio credit. */
export function BottomBar() {
  const { story } = useStudio();
  const mode = useMode();
  return (
    <footer className="bottom-bar">
      <p className="story-location">
        <Compass size={17} aria-hidden="true" />
        <span>
          {story.title}
          <small>
            {mode === "create" ? "Building the story" : "A IsleTale adventure"}
          </small>
        </span>
      </p>
      <div className="credit">
        {/* A small logo before the credit, swapped for the night sky like the header's. */}
        <img
          className="credit-logo credit-logo-day"
          src={`${import.meta.env.BASE_URL}brand/logo.svg`}
          width="138"
          height="40"
          alt=""
        />
        <img
          className="credit-logo credit-logo-night"
          src={`${import.meta.env.BASE_URL}brand/logo-dark.svg`}
          width="138"
          height="40"
          alt=""
        />
        <p>Story workshop · Portfolio demonstration</p>
        <p>
          &copy; {new Date().getFullYear()} IsleTale. Built by{" "}
          <a
            className="credit-link"
            href="https://nm-dev.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <CodeXml size={14} aria-hidden="true" />
            &nbsp;NM Dev.
          </a>
        </p>
      </div>
    </footer>
  );
}
