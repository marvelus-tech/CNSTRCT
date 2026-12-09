import { LandingPhoneNotificationStage } from "@/components/landing-phone-notification-stage";
import {
  LANDING_PHONE_NOTIFICATIONS,
  LANDING_PHONE_NOTIFICATIONS_COPY,
} from "@/lib/landing-phone-notifications";
import { cn } from "@/lib/utils";

export function LandingPhoneNotifications() {
  const { eyebrow, title, lead } = LANDING_PHONE_NOTIFICATIONS_COPY;

  return (
    <section
      id="phone-updates"
      aria-labelledby="phone-updates-title"
      className={cn("landing-section-shell bg-card px-4 sm:px-5 md:px-10")}
    >
      <div className="mx-auto max-w-6xl">
        <div className="landing-phone-band">
          <div className="landing-phone-band__backdrop" aria-hidden>
            <div className="landing-phone-band__color-field" />
          </div>

          <div className="landing-phone-band__panel">
            <div className="landing-phone-band__layout">
              <div className="landing-phone-band__copy rise">
                <p className="landing-phone-band__eyebrow landing-eyebrow">{eyebrow}</p>
                <h2 id="phone-updates-title" className="landing-phone-band__title landing-section-title mt-2">
                  {title}
                </h2>
                <p className="landing-phone-band__lead landing-section-lead mt-3 max-w-md text-pretty">
                  {lead}
                </p>
              </div>

              <LandingPhoneNotificationStage notifications={LANDING_PHONE_NOTIFICATIONS} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}