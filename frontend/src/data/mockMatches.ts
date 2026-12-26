import type { MatchMiniCardProps } from "../components/MatchMiniCard";

export const mockMatches: MatchMiniCardProps[] = [
  {
    matchTitle: "India vs England",
    team1: "India",
    team2: "England",
    status: "upcoming",
    date: "December 27, 2026 · 7:00 PM",
    venue: "Mumbai",
  },
  {
    matchTitle: "Australia vs Pakistan",
    team1: "Australia",
    team2: "Pakistan",
    status: "finished",
    team1Score: "245/8",
    team2Score: "220/10",
    result: "Australia won by 25 runs",
    venue: "Melbourne",
  },
];