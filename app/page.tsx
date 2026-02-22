"use client";

import { useState, useEffect } from "react";
import IntroScreen from "@/components/IntroScreen";
import ConnectionLostScreen from "@/components/ConnectionLostScreen";
import FlowerVideoPlayer from "@/components/FlowerVideoPlayer";
import { useTouchMeConnection } from "@/hooks/useTouchMeConnection";

type Phase = "intro" | "playing" | "connection_lost";

export default function Home() {
  const { connectionCount, midiReady, midiError, requestAccess } = useTouchMeConnection();
  const [phase, setPhase] = useState<Phase>("intro");
  const [hasEverConnected, setHasEverConnected] = useState(false);

  useEffect(() => {
    if (connectionCount >= 1) {
      setHasEverConnected(true);
      setPhase("playing");
    } else if (hasEverConnected && connectionCount < 1) {
      setPhase("connection_lost");
    } else if (!hasEverConnected) {
      setPhase("intro");
    }
  }, [connectionCount, hasEverConnected]);

  return (
    <main className="min-h-screen bg-black overflow-hidden">
      <FlowerVideoPlayer
        active={phase !== "intro"}
        forward={phase === "playing"}
      />
      {phase === "intro" && (
        <IntroScreen
          onConnect={requestAccess}
          midiReady={midiReady}
          midiError={midiError}
          connectionCount={connectionCount}
        />
      )}
      {phase === "connection_lost" && <ConnectionLostScreen />}
    </main>
  );
}
