"use client"

import { useRef, useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, MapPin, Clock, Radio } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/firebase"
import { collection, onSnapshot } from "firebase/firestore"

export function LiveTodayMatchesCarousel() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [matches, setMatches] = useState<any[]>([])

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "live_today_matches"), (snapshot) => {
      const data = snapshot.docs.map(doc => {
        const d = doc.data();
        
        // Basic split for "Format Stage" field -> e.g. "T20I Final"
        const fsParts = d.formatStage ? d.formatStage.split(" ") : ["Match", ""];
        const matchType = fsParts[0] || "Match";
        const matchNumber = fsParts.slice(1).join(" ") || "";
        
        // Determine status purely for visual indicator (Pulse LIVE badge)
        const ts = (d.timeStatus || "").toLowerCase();
        let status = "upcoming";
        if (ts.includes("live")) status = "live";
        else if (ts.includes("won") || ts.includes("lost") || ts.includes("draw") || ts.includes("completed")) status = "completed";

        return {
          id: doc.id,
          team1: { name: d.team1Name || "Team A", shortName: d.team1Abbr || "TMA", flag: "🏏", score: d.team1Score || "" },
          team2: { name: d.team2Name || "Team B", shortName: d.team2Abbr || "TMB", flag: "🏏", score: d.team2Score || "" },
          matchType: matchType,
          matchNumber: matchNumber,
          status: status,
          time: d.timeStatus || "TBD",
          venue: d.venue || "TBA",
          overs: d.overs || ""
        };
      });
      setMatches(data);
    });
    return () => unsubscribe();
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 340
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      })
    }
  }

  return (
    <section className="py-4 bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-foreground">Live & Today&apos;s Matches</h2>
            <Badge className="bg-live/10 text-live border-live/20 text-xs font-medium">
              <Radio className="w-3 h-3 mr-1 animate-pulse-live" />
              {matches.filter(m => m.status === "live").length} Live
            </Badge>
          </div>
          
          {/* Navigation Arrows */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-border hover:bg-muted"
              onClick={() => scroll("left")}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-border hover:bg-muted"
              onClick={() => scroll("right")}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Horizontal Scroll Container */}
        {matches.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground font-medium border border-border rounded-xl bg-card/50">
            No Live Matches at the Moment.
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
            style={{ scrollSnapType: "x mandatory" }}
          >
            {matches.map((match) => (
              <div
                key={match.id}
                className="flex-shrink-0 w-[320px] bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-all"
                style={{ scrollSnapAlign: "start" }}
              >
                {/* Card Header */}
              <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="outline" 
                    className="bg-primary/5 border-primary/20 text-primary font-semibold text-xs"
                  >
                    {match.matchType}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{match.matchNumber}</span>
                </div>
                {match.status === "live" ? (
                  <Badge className="bg-live text-white text-xs font-medium px-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-white mr-1.5 animate-pulse-live" />
                    LIVE
                  </Badge>
                ) : (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {match.time}
                  </div>
                )}
              </div>

              {/* Teams Section */}
              <div className="p-4 space-y-3">
                {/* Team 1 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{match.team1.flag}</span>
                    <div>
                      <p className="font-semibold text-foreground">{match.team1.shortName}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[100px]">{match.team1.name}</p>
                    </div>
                  </div>
                  {match.team1.score && (
                    <p className="font-bold text-lg text-foreground">{match.team1.score}</p>
                  )}
                </div>

                {/* VS Divider */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground font-medium px-2">vs</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                {/* Team 2 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{match.team2.flag}</span>
                    <div>
                      <p className="font-semibold text-foreground">{match.team2.shortName}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[100px]">{match.team2.name}</p>
                    </div>
                  </div>
                  {match.team2.score && (
                    <p className="font-bold text-lg text-foreground">{match.team2.score}</p>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-4 py-3 bg-muted/30 rounded-b-xl border-t border-border/50">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[140px]">{match.venue}</span>
                  </div>
                  {match.overs && (
                    <span className="font-medium text-foreground">{match.overs}</span>
                  )}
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
