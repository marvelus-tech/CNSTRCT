"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CONTACT_SCENES } from "@/lib/contact-scenes";
import { formspreeContactEndpoint } from "@/lib/contact-formspree";

const TOPICS = ["Feedback", "Question", "Partnership", "Other"] as const;
const CROSSFADE_MS = 10_000;

type Step = "form" | "success";

export function ContactFeedbackScreen() {
  const [activeScene, setActiveScene] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [step, setStep] = useState<Step>("form");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || CONTACT_SCENES.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveScene((index) => (index + 1) % CONTACT_SCENES.length);
    }, CROSSFADE_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(event.currentTarget);
    const honeypot = String(form.get("company_fax") ?? "").trim();
    if (honeypot) {
      setStep("success");
      setStatus("idle");
      return;
    }
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      topic: form.get("topic"),
      message: form.get("message") || "",
      _subject: "BizOS contact",
    };
    const response = await fetch(formspreeContactEndpoint(), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setStatus("error");
      const json = (await response.json().catch(() => ({}))) as { error?: string };
      setError(json.error || "Could not send your message. Try again in a moment.");
      return;
    }
    setStep("success");
    setStatus("idle");
  }

  const nowLabel = new Intl.DateTimeFormat("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

  return (
    <div className="contact-page">
      <div className="contact-stage">
        <div className="contact-stage__scenes">
          {CONTACT_SCENES.map((scene, index) => (
            <div
              key={scene.id}
              className="contact-stage__scene"
              data-active={index === activeScene ? "true" : "false"}
            >
              <Image
                src={scene.src}
                alt={scene.alt}
                fill
                sizes="(max-width: 768px) 100vw, 960px"
                priority={index === 0}
              />
            </div>
          ))}
        </div>

        <div className="contact-stage__chrome" aria-hidden>
          <div className="contact-stage__menu">
            <span>BizOS</span>
            <span>File</span>
            <span>Edit</span>
            <span>View</span>
            <span>Window</span>
          </div>
          <div className="contact-stage__status">
            <span aria-hidden>|||</span>
            <span>{nowLabel}</span>
          </div>
        </div>

        <article className="contact-glass-card" aria-labelledby="contact-form-heading">
          <header className="contact-glass-card__titlebar">
            <div className="contact-glass-card__dots" aria-hidden>
              <span className="contact-glass-card__dot contact-glass-card__dot--red" />
              <span className="contact-glass-card__dot contact-glass-card__dot--amber" />
              <span className="contact-glass-card__dot contact-glass-card__dot--green" />
            </div>
          </header>

          <h2 id="contact-form-heading" className="sr-only">
            Message BizOS
          </h2>

                    {step === "success" ? (
            <div className="contact-glass-card__success" role="status">
              <p className="contact-glass-card__success-title">Message sent</p>
              <p className="contact-glass-card__trust">
                Thanks for writing. We read every note and reply when we can.
              </p>
            </div>
          ) : (
            <form className="contact-glass-form" onSubmit={onSubmit} noValidate>
              <input
                type="text"
                name="company_fax"
                tabIndex={-1}
                autoComplete="off"
                className="sr-only"
                aria-hidden
              />
              <p className="contact-field contact-field--static">
                <span className="contact-field__label">To</span>
                <span className="contact-field__value">team@bizos.app</span>
              </p>
              <label className="contact-field">
                <span className="contact-field__label">Name</span>
                <input
                  className="contact-field__control"
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                />
              </label>
              <label className="contact-field">
                <span className="contact-field__label">Email</span>
                <input
                  className="contact-field__control"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                />
              </label>
              <label className="contact-field contact-field--select">
                <span className="contact-field__label">Topic</span>
                <select className="contact-field__control" name="topic" required defaultValue="">
                  <option value="" disabled>
                    Choose one
                  </option>
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </label>
              <label className="contact-field contact-field--textarea">
                <span className="contact-field__label">
                  Message <span className="contact-field__optional">(optional)</span>
                </span>
                <textarea
                  className="contact-field__control contact-field__control--textarea"
                  name="message"
                  rows={3}
                  maxLength={2000}
                />
              </label>
              <button type="submit" className="contact-submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Send message"}
              </button>
              <p className="contact-glass-card__trust">No spam. No data shared beyond this note.</p>
              {error ? (
                <p className="contact-form-error" role="alert">
                  {error}
                </p>
              ) : null}
            </form>
          )}
        </article>
      </div>
    </div>
  );
}
