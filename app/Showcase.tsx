"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { repo } from "./registry";

// Not part of the case record: resetting a bid must not reopen the welcome.
const seenKey = "clausebridge:showcase:welcome:v1";
const NoticeContext = createContext<() => void>(() => {});

function Trophy() {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3h12v5a6 6 0 0 1-12 0zM6 5H2v1a6 6 0 0 0 5 6m11-7h4v1a6 6 0 0 1-5 6m-5 2v4m-4 3h8m-7 0v-2h6v2" />
    </svg>
  );
}

export function Showcase({ children }: { children: ReactNode }) {
  const modal = useRef<HTMLDialogElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const open = useCallback(() => {
    const el = modal.current;
    if (!el || el.open) return;
    el.showModal();
    primary.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    try {
      if (sessionStorage.getItem(seenKey)) return;
    } catch {
      /* The notice still works without storage. */
    }
    // Give the auto-opened dialog a real focus return target, even on a direct link.
    document
      .querySelector<HTMLElement>("header .brand")
      ?.focus({ preventScroll: true });
    open();
    // A native close event can arrive after a fast reload. Record the impression now.
    try {
      sessionStorage.setItem(seenKey, "1");
    } catch {
      /* No persistence if storage is unavailable. */
    }
  }, [open]);
  const close = () => modal.current?.close();
  return (
    <NoticeContext.Provider value={open}>
      {children}
      <dialog
        ref={modal}
        className="showcase-modal"
        aria-labelledby="showcase-title"
        aria-describedby="showcase-info showcase-local"
      >
        <div className="showcase-top">
          <span className="award-icon">
            <Trophy />
          </span>
          <small>
            Zero to Launch
            <br />
            Winner · 2026
          </small>
          <button
            type="button"
            aria-label="Close showcase notice"
            className="notice-close"
            onClick={close}
          >
            ×
          </button>
        </div>
        <div className="showcase-body">
          <h2 id="showcase-title">Welcome to ClauseBridge</h2>
          <p id="showcase-info">
            ClauseBridge won Zero to Launch at the International AI Builders
            Congress. The competition has ended, so{" "}
            <strong>live AI extraction and drafting are turned off.</strong>
          </p>
          <p id="showcase-local">
            You can still check requirements, edit a cited draft and try the
            review workflow. The showcase uses local rules and templates.
            Nothing is sent to an AI provider or an issuer.
          </p>
          <div className="buttons">
            <button ref={primary} type="button" onClick={close}>
              Explore the showcase <span aria-hidden="true">→</span>
            </button>
            <a
              className="btn light"
              href={repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              View GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </dialog>
    </NoticeContext.Provider>
  );
}

export function WinnerBadge() {
  const open = useContext(NoticeContext);
  return (
    <button
      className="winner-badge"
      type="button"
      aria-haspopup="dialog"
      onClick={open}
    >
      <Trophy />
      Zero to Launch winner · 2026
    </button>
  );
}

export function RetiredAI() {
  const open = useContext(NoticeContext);
  return (
    <section
      className="assistant retired-ai"
      aria-label="Competition AI features"
    >
      <div>
        <strong>Live AI is off</strong>
        <div className="tiny">
          The showcase uses local rules and editable templates.
        </div>
      </div>
      <div className="buttons">
        {["AI extract", "AI draft"].map((label) => (
          <button
            key={label}
            className="light"
            type="button"
            aria-haspopup="dialog"
            onClick={open}
          >
            {label}
            <span aria-hidden="true">ⓘ</span>
          </button>
        ))}
      </div>
    </section>
  );
}
