"use client"

import { useState, useEffect } from "react"
import { collection, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { BarChart3, Trophy, Medal, AlertCircle } from "lucide-react"

export function MatchAnalyticsViewer() {
  const [analytics, setAnalytics] = useState<any[]>([])
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const unsubscribe = onSnapshot(collection(db, "match_analytics"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setAnalytics(data)
    })

    return () => unsubscribe()
  }, [])

  if (!isMounted) return null

  if (analytics.length === 0) return null

  return (
    <section className="py-6" id="match-analytics-viewer">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Post-Match Analytics</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analytics.map((match) => (
            <div key={match.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors shadow-sm">
              <h3 className="font-bold text-foreground text-lg mb-1 truncate" title={match.title}>{match.title}</h3>
              <p className="text-sm font-medium text-primary mb-4">{match.result}</p>

              {/* Scorecard */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-muted/30 border border-border/50 p-3 rounded-lg text-center">
                  <span className="block text-xs text-muted-foreground font-medium mb-1 truncate">{match.team1Name}</span>
                  <span className="block text-lg font-bold text-foreground">{match.team1Score}</span>
                </div>
                <div className="bg-muted/30 border border-border/50 p-3 rounded-lg text-center">
                  <span className="block text-xs text-muted-foreground font-medium mb-1 truncate">{match.team2Name}</span>
                  <span className="block text-lg font-bold text-foreground">{match.team2Score}</span>
                </div>
              </div>

              {/* Highlights */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-3 bg-muted/20 p-2 rounded-lg text-sm">
                  <Trophy className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                  <span className="text-muted-foreground min-w-[80px]">MoM:</span>
                  <span className="text-foreground font-medium truncate">{match.manOfTheMatch}</span>
                </div>
                <div className="flex items-center gap-3 bg-muted/20 p-2 rounded-lg text-sm">
                  <Medal className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  <span className="text-muted-foreground min-w-[80px]">Top Scorer:</span>
                  <span className="text-foreground font-medium truncate">{match.topScorer}</span>
                </div>
                <div className="flex items-center gap-3 bg-muted/20 p-2 rounded-lg text-sm">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <span className="text-muted-foreground min-w-[80px]">Top Bowler:</span>
                  <span className="text-foreground font-medium truncate">{match.topBowler}</span>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-muted/10 p-3 rounded-lg border border-border/30">
                <p className="text-xs text-muted-foreground leading-relaxed italic line-clamp-3">
                  "{match.summary}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
