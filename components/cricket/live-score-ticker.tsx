"use client"

import { useState, useEffect } from "react"
import Fuse from "fuse.js"
import { Search, Radio } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface Match {
  id: number | string;
  team1: { name: string; flag: string; score: string; overs: string };
  team2: { name: string; flag: string; score: string; overs: string };
  status: string;
  statusText: string;
  venue: string;
  tournament: string;
}

const PLACEHOLDER_LIVE_MATCHES: Match[] = [
  {
    id: "m1",
    team1: { name: "India", flag: "🇮🇳", score: "185/4", overs: "19.2" },
    team2: { name: "Australia", flag: "🇦🇺", score: "182/7", overs: "20.0" },
    status: "live",
    statusText: "India need 3 runs from 4 balls",
    venue: "Wankhede Stadium",
    tournament: "T20 World Cup"
  },
  {
    id: "m2",
    team1: { name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", score: "220/3", overs: "20.0" },
    team2: { name: "Pakistan", flag: "🇵🇰", score: "198/9", overs: "20.0" },
    status: "completed",
    statusText: "England won by 22 runs",
    venue: "Lord's",
    tournament: "T20 World Cup"
  },
  {
    id: "m3",
    team1: { name: "South Africa", flag: "🇿🇦", score: "", overs: "" },
    team2: { name: "New Zealand", flag: "🇳🇿", score: "", overs: "" },
    status: "upcoming",
    statusText: "Match starts in 2 hours",
    venue: "Centurion",
    tournament: "Test Series"
  }
];

export function LiveScoreTicker() {
  const [activeCategory, setActiveCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [liveMatches, setLiveMatches] = useState<Match[]>(PLACEHOLDER_LIVE_MATCHES)

  const dynamicTournaments = Array.from(new Set(liveMatches.map(m => m.tournament))).filter(Boolean)
  const categories = [
    { id: "all", label: "All Matches" },
    { id: "live", label: "Live" },
    ...dynamicTournaments.map(t => ({ id: t, label: t }))
  ]

  const fuse = new Fuse(liveMatches, {
    keys: ['team1.name', 'team2.name', 'venue', 'tournament', 'statusText', 'title', 'teams.home', 'teams.away', 'category'],
    threshold: 0.4,
    ignoreLocation: true,
    findAllMatches: true
  })

  const baseMatches = searchQuery
    ? fuse.search(searchQuery).map(result => result.item)
    : liveMatches

  const filteredMatches = baseMatches.filter((match) => {
    return activeCategory === "all" ||
      (activeCategory === "live" && match.status === "live") ||
      (activeCategory !== "all" && activeCategory !== "live" && match.tournament === activeCategory)
  })

  return (
    <div className="bg-primary text-primary-foreground">
      {/* Category Tabs and Search */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Category Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all",
                    activeCategory === cat.id
                      ? "bg-accent text-accent-foreground"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  )}
                >
                  {cat.id === "live" && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-live mr-1.5 animate-pulse-live" />
                  )}
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              <Input
                type="text"
                placeholder="Search live scores..."
                value={searchQuery}
                onChange={(e) => {
                  const sanitizeInput = (val: string) => val.replace(/[<>&"']/g, "");
                  setSearchQuery(sanitizeInput(e.target.value));
                }}
                className="pl-9 h-8 text-sm bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:bg-white/15"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Ticker */}
      <div className="relative overflow-hidden py-3">
        <div className="flex items-center">
          {/* Live indicator */}
          <div className="flex-shrink-0 px-4 flex items-center gap-2 border-r border-white/20">
            <Radio className="w-4 h-4 text-live animate-pulse-live" />
            <span className="text-xs font-semibold uppercase tracking-wider">Live</span>
          </div>

          {/* Scrolling ticker */}
          <div className="overflow-hidden flex-1">
            <div className="animate-ticker flex gap-6 pr-6" style={{ width: "max-content" }}>
              {[...filteredMatches, ...filteredMatches].map((match, idx) => (
                <div
                  key={`${match.id}-${idx}`}
                  className="flex items-center gap-3 px-4 py-1.5 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {/* Team 1 */}
                  <div className="flex items-center gap-2">
                    <span className="text-base">{match.team1.flag}</span>
                    <span className="font-semibold text-sm">{match.team1.name}</span>
                    <span className="text-xs text-white/80 font-mono">
                      {match.team1.score}
                      {match.team1.overs && <span className="text-white/50"> ({match.team1.overs})</span>}
                    </span>
                  </div>

                  <span className="text-white/40 text-xs">vs</span>

                  {/* Team 2 */}
                  <div className="flex items-center gap-2">
                    <span className="text-base">{match.team2.flag}</span>
                    <span className="font-semibold text-sm">{match.team2.name}</span>
                    <span className="text-xs text-white/80 font-mono">
                      {match.team2.score}
                      {match.team2.overs && <span className="text-white/50"> ({match.team2.overs})</span>}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-2">
                    {match.status === "live" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-live animate-pulse-live" />
                    )}
                    <span className={cn(
                      "text-xs",
                      match.status === "live" ? "text-live font-medium" : "text-white/60"
                    )}>
                      {match.statusText}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
