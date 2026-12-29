import { createFileRoute } from "@tanstack/react-router";
import { StrikeApp } from "@/game/StrikeApp";

export const Route = createFileRoute("/")({
  component: StrikeApp,
});
