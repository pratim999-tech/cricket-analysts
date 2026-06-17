"use client"

import { useState, useEffect } from "react"

import { Search, MapPin, Clock, ChevronDown, ChevronUp, Users, Tv } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { db } from "@/lib/firebase"
import { collection, onSnapshot } from "firebase/firestore"

export function UpcomingMatches() {
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedMatch, setExpandedMatch] = useState<string | null>(null)
  const [matches, setMatches] = useState<any[]>([])
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true);
    const unsubscribe = onSnapshot(collection(db, "upcoming_matches"), (snapshot) => {
      const data = snapshot.docs.map(doc => {
        const d = doc.data();
        return {
          id: doc.id,
          team1: { name: d.team1Name || "Team 1", shortName: d.team1Name?.substring(0, 3).toUpperCase() || "T1", flag: "🏏" },
          team2: { name: d.team2Name || "Team 2", shortName: d.team2Name?.substring(0, 3).toUpperCase() || "T2", flag: "🏏" },
          matchType: d.matchType || "Match",
          time: d.time || "TBD",
          venue: d.venue || "TBA",
          city: "",
          broadcast: d.broadcast ? d.broadcast.split(",").map((s: string) => s.trim()) : [],
          tossTime: "TBD",
          playingXI: {
            team1: d.team1XI ? d.team1XI.split(",").map((s: string) => s.trim()) : [],
            team2: d.team2XI ? d.team2XI.split(",").map((s: string) => s.trim()) : []
          }
        };
      });
      setMatches(data);
    });
    return () => unsubscribe();
  }, []);

  const filteredMatches = searchQuery 
    ? matches.filter((match) => {
        const tokens = searchQuery
          .toLowerCase()
          .replace(/\b(vs|v|versus)\b/g, "")
          .split(/\s+/)
          .filter(Boolean)

        return tokens.every((token) =>
          match.team1.name.toLowerCase().includes(token) ||
          match.team2.name.toLowerCase().includes(token) ||
          match.team1.shortName.toLowerCase().includes(token) ||
          match.team2.shortName.toLowerCase().includes(token) ||
          match.venue.toLowerCase().includes(token) ||
          match.city.toLowerCase().includes(token) ||
          match.matchType.toLowerCase().includes(token)
        )
      })
    : matches

  if (!isMounted) {
    return (
      <section className="py-6 bg-muted/30 min-h-[600px]">
        {/* Placeholder reserving space during SSR to prevent layout shift */}
      </section>
    )
  }

  return (
    <section className="py-6 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">Upcoming Matches & Schedule</h2>
            <p className="text-sm text-muted-foreground mt-1">Tomorrow&apos;s major matches with detailed information</p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search matches, venues..."
              value={searchQuery}
              onChange={(e) => {
                const sanitizeInput = (val: string) => val.replace(/[<>&"']/g, "");
                setSearchQuery(sanitizeInput(e.target.value));
              }}
              className="pl-9 h-10 bg-card border-border"
            />
          </div>
        </div>

        {/* Matches Grid */}
        {matches.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground font-medium border border-border rounded-xl bg-card/50">
            No Live Matches at the Moment.
          </div>
        ) : (
        <div className="grid gap-4">
          {filteredMatches.map((match) => (
            <div
              key={match.id}
              className="bg-card rounded-xl border border-border shadow-sm overflow-hidden transition-all hover:shadow-md"
            >
              {/* Main Match Info */}
              <div
                className="p-4 cursor-pointer"
                onClick={() => setExpandedMatch(expandedMatch === match.id ? null : match.id)}
              >
                <div className="flex items-center justify-between gap-4">
                  {/* Teams */}
                  <div className="flex items-center gap-4 sm:gap-8 flex-1">
                    {/* Team 1 */}
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <span className="text-2xl sm:text-3xl flex-shrink-0">{match.team1.flag}</span>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate hidden sm:block">{match.team1.name}</p>
                        <p className="font-semibold text-foreground sm:hidden">{match.team1.shortName}</p>
                      </div>
                    </div>

                    {/* VS Badge */}
                    <div className="flex flex-col items-center gap-1 flex-shrink-0">
                      <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary font-semibold text-xs">
                        {match.matchType}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-medium">vs</span>
                    </div>

                    {/* Team 2 */}
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <span className="text-2xl sm:text-3xl flex-shrink-0">{match.team2.flag}</span>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate hidden sm:block">{match.team2.name}</p>
                        <p className="font-semibold text-foreground sm:hidden">{match.team2.shortName}</p>
                      </div>
                    </div>
                  </div>

                  {/* Match Details */}
                  <div className="hidden md:flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{match.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span className="truncate max-w-[150px]">{match.city}</span>
                    </div>
                  </div>

                  {/* Expand Button */}
                  <button className="flex-shrink-0 p-2 rounded-lg hover:bg-muted transition-colors">
                    {expandedMatch === match.id ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                </div>

                {/* Mobile Details */}
                <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground md:hidden">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{match.time}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{match.city}</span>
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              <div
                className={cn(
                  "overflow-hidden transition-all duration-300",
                  expandedMatch === match.id ? "max-h-[600px]" : "max-h-0"
                )}
              >
                <div className="px-4 pb-4 border-t border-border pt-4 space-y-4">
                  {/* Venue & Broadcast */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-1">
                        <MapPin className="w-4 h-4 text-accent" />
                        Venue
                      </div>
                      <p className="text-sm text-muted-foreground">{match.venue}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Toss: {match.tossTime}</p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-1">
                        <Tv className="w-4 h-4 text-accent" />
                        Broadcast
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {match.broadcast.map((channel: string) => (
                          <Badge key={channel} variant="secondary" className="text-xs">
                            {channel}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Playing XI */}
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-3">
                      <Users className="w-4 h-4 text-accent" />
                      Probable Playing XI
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {/* Team 1 XI */}
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="font-medium text-sm text-foreground mb-2 flex items-center gap-2">
                          <span>{match.team1.flag}</span>
                          {match.team1.name}
                        </p>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                          {match.playingXI.team1.map((player: string, idx: number) => (
                            <p key={idx} className="text-xs text-muted-foreground">
                              {idx + 1}. {player}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Team 2 XI */}
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="font-medium text-sm text-foreground mb-2 flex items-center gap-2">
                          <span>{match.team2.flag}</span>
                          {match.team2.name}
                        </p>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                          {match.playingXI.team2.map((player: string, idx: number) => (
                            <p key={idx} className="text-xs text-muted-foreground">
                              {idx + 1}. {player}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </section>
  )
}
