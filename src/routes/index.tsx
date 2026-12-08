import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SMASHDOWN - Voxel Demolition" },
      { name: "description", content: "Voxel demolition sandbox with ragdolls, vehicles and PVP." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" },
    ],
  }),
  component: Index,
});

// The game is browser-only, so it loads on the client (same boot as the original main.tsx).
function Index() {
  const [Game, setGame] = useState<ComponentType | null>(null);
  useEffect(() => {
    Promise.all([import("../lib/localMp"), import("../game/GameApp")]).then(([mp, g]) => {
      mp.installLocalMultiplayer();
      setGame(() => g.default);
    });
  }, []);
  return Game ? <Game /> : null;
}
