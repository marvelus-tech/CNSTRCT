"use client";

import { GrokBotFace } from "@/components/grok-bot-face";
import { LandingComputerMark } from "@/components/landing-computer-mark";

/** Sized to cluster stage; hub mark uses --landing-hub-hex-size. */
const BOT_SIZE = 54;

export function FoundingTeamCluster() {
  return (
    <div className="founding-team-cluster" aria-hidden="true">
      <div className="founding-team-cluster__hex-wrap">
        <LandingComputerMark className="landing-hub-hex-mark founding-team-cluster__hex" />
      </div>
      <div className="founding-team-cluster__bot founding-team-cluster__bot--left">
        <GrokBotFace seed={0} lookBias="right" size={BOT_SIZE} tone="gray-mid" />
      </div>
      <div className="founding-team-cluster__bot founding-team-cluster__bot--right">
        <GrokBotFace seed={1} lookBias="left" size={BOT_SIZE} tone="gray-dark" />
      </div>
      <div className="founding-team-cluster__bot founding-team-cluster__bot--bottom">
        <GrokBotFace seed={2} lookBias="up" size={BOT_SIZE} tone="green" />
      </div>
    </div>
  );
}