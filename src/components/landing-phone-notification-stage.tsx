"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLandingPhoneNotificationStack } from "@/hooks/use-landing-phone-notification-stack";
import type { LandingPhoneNotification } from "@/lib/landing-phone-notifications";
import { cn } from "@/lib/utils";

const HERO_COMPUTER_SRC = "/brand/hero-computer.webp";

type LandingPhoneNotificationStageProps = {
  notifications: readonly LandingPhoneNotification[];
};

function NotificationCard({
  item,
  slotIndex,
  motion,
  staticStack,
}: {
  item: LandingPhoneNotification;
  slotIndex: number;
  motion: string;
  staticStack: boolean;
}) {
  return (
    <li
      className={cn(
        "landing-phone-band__notification",
        staticStack && "landing-phone-band__notification--stacked",
        !staticStack && `landing-phone-band__notification--${motion}`,
      )}
      style={
        staticStack
          ? undefined
          : ({
              "--phone-slot": slotIndex,
            } as CSSProperties)
      }
      aria-hidden={staticStack ? undefined : motion === "hidden"}
    >
      <div className="landing-phone-band__notification-inner">
        {item.status ? (
          <span
            className={cn(
              "landing-phone-band__status-dot",
              item.status === "amber" && "landing-phone-band__status-dot--amber",
            )}
            aria-hidden
          />
        ) : null}

        <div className="landing-phone-band__notification-grid">
          <span className="landing-phone-band__notification-icon" aria-hidden>
            <Image
              src={HERO_COMPUTER_SRC}
              alt=""
              width={32}
              height={32}
              className="landing-phone-band__notification-icon-img"
            />
          </span>

          <div className="landing-phone-band__notification-top">
            <span className="landing-phone-band__app-label">bizOS</span>
            <time className="landing-phone-band__notification-time">{item.time}</time>
          </div>

          <p className="landing-phone-band__notification-title">{item.title}</p>
          <p className="landing-phone-band__notification-text">{item.body}</p>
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

  const { staticStack, slots } = useLandingPhoneNotificationStack({
    notifications,
    inView,
  });

  const visibleSlots = staticStack
    ? slots.filter((s) => s.item)
    : slots.filter((s) => s.item && s.motion !== "hidden");

  return (
    <div
      ref={rootRef}
      className="landing-phone-band__stage-wrap"
      data-testid="phone-notification-stage"
    >
      <div className="landing-phone-band__phone-device">
        <svg
          className="landing-phone-band__phone"
          viewBox="0 0 220 220"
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
        <div className="landing-phone-band__phone-device-mask" aria-hidden />

        <div className="landing-phone-band__phone-screen">
          <ul
            className={cn(
              "landing-phone-band__stack",
              staticStack ? "landing-phone-band__stack--static" : "landing-phone-band__stack--live",
            )}
            aria-label="Example bizOS phone alerts"
          >
            {visibleSlots.map((slot) =>
              slot.item ? (
                <NotificationCard
                  key={slot.key}
                  item={slot.item}
                  slotIndex={slot.slot}
                  motion={slot.motion}
                  staticStack={staticStack}
                />
              ) : null,
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}