"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { LandingPhoneNotification } from "@/lib/landing-phone-notifications";
import { cn } from "@/lib/utils";

const HERO_COMPUTER_SRC = "/brand/hero-computer.webp";
const CYCLE_MS = 5_500;

type LandingPhoneNotificationStageProps = {
  notifications: readonly LandingPhoneNotification[];
};

function NotificationCard({
  item,
  className,
  entering,
}: {
  item: LandingPhoneNotification;
  className?: string;
  entering?: boolean;
}) {
  return (
    <li
      className={cn(
        "landing-phone-band__notification",
        entering && "landing-phone-band__notification--enter",
        className,
      )}
    >
      {item.status ? (
        <span
          className={cn(
            "landing-phone-band__status-dot",
            item.status === "amber" && "landing-phone-band__status-dot--amber",
          )}
          aria-hidden
        />
      ) : null}
      <div className="landing-phone-band__notification-inner">
        <div className="landing-phone-band__notification-meta">
          <span className="landing-phone-band__app-label">bizOS</span>
          <time className="landing-phone-band__notification-time">{item.time}</time>
        </div>
        <div className="landing-phone-band__notification-body">
          <span className="landing-phone-band__notification-icon" aria-hidden>
            <Image
              src={HERO_COMPUTER_SRC}
              alt=""
              width={40}
              height={40}
              className="landing-phone-band__notification-icon-img"
            />
          </span>
          <div className="landing-phone-band__notification-copy">
            <p className="landing-phone-band__notification-title">{item.title}</p>
            <p className="landing-phone-band__notification-text">{item.body}</p>
          </div>
        </div>
      </div>
    </li>
  );
}

export function LandingPhoneNotificationStage({
  notifications,
}: LandingPhoneNotificationStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [rotateIndex, setRotateIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [entering, setEntering] = useState(false);

  const [first, second] = notifications;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry?.isIntersecting ?? false);
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reducedMotion || notifications.length < 3) return undefined;

    const tick = () => {
      setEntering(true);
      setRotateIndex((i) => (i + 1) % notifications.length);
      window.setTimeout(() => setEntering(false), 520);
    };

    const id = window.setInterval(tick, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [inView, reducedMotion, notifications.length]);

  const activeThird = notifications[rotateIndex] ?? notifications[0]!;

  return (
    <div
      ref={rootRef}
      className="landing-phone-band__stage-wrap"
      data-testid="phone-notification-stage"
    >
      <svg
        className="landing-phone-band__phone"
        viewBox="0 0 220 440"
        aria-hidden
        data-testid="phone-notification-outline"
      >
        <rect
          x="4"
          y="4"
          width="212"
          height="432"
          rx="32"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <line
          x1="88"
          y1="28"
          x2="132"
          y2="28"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>

      <ul className="landing-phone-band__stack" aria-label="Example bizOS phone alerts">
        {reducedMotion ? (
          notifications.map((item, index) => (
            <NotificationCard key={item.id} item={item} className={`landing-phone-band__notification--slot-${index}`} />
          ))
        ) : (
          <>
            {first ? (
              <NotificationCard
                item={first}
                className="landing-phone-band__notification--slot-0"
              />
            ) : null}
            {second ? (
              <NotificationCard
                item={second}
                className="landing-phone-band__notification--slot-1"
              />
            ) : null}
            <NotificationCard
              key={activeThird.id}
              item={activeThird}
              className="landing-phone-band__notification--slot-2"
              entering={entering}
            />
          </>
        )}
      </ul>
    </div>
  );
}