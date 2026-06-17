"use client"

import { useState, useEffect } from "react"
import { BarChart3 } from "lucide-react"
import { collection, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Badge } from "@/components/ui/badge"

export function MatchDataStats({ id }: { id?: string }) {
  const [stats, setStats] = useState<any[]>([])
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const unsubscribe = onSnapshot(collection(db, "match_data_stats"), (snapshot) => {
      const data = snapshot.docs.map(doc => {
        const d = doc.data();
        return {
          id: doc.id,
          title: d.title || d.statTitle || "Untitled Stat",
          content: d.content || d.data || d.statContent || "No data provided",
          matchType: d.matchType || "General",
          createdAt: d.createdAt
        }
      });
      data.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setStats(data);
    }, (error) => {
      console.error("Error fetching match data stats:", error);
    });

    return () => unsubscribe();
  }, [])

  if (!isMounted) {
    return (
      <section id={id} className="py-6 bg-muted/30 min-h-[300px]">
        {/* Placeholder reserving space during SSR to prevent layout shift */}
      </section>
    )
  }

  return (
    <section id={id} className="py-6 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-6 h-6 text-accent" />
          <div>
            <h2 className="text-xl font-bold text-foreground">Match Data Stats</h2>
            <p className="text-sm text-muted-foreground mt-1">In-depth statistical analysis and records</p>
          </div>
        </div>

        {/* Stats Grid */}
        {stats.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground font-medium border border-border rounded-xl bg-card/50">
            No Match Data Stats available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.map((stat) => (
              <div 
                key={stat.id} 
                className="bg-card rounded-xl border border-border shadow-sm overflow-hidden flex flex-col hover:border-primary/30 transition-colors"
              >
                <div className="p-4 border-b border-border/50 bg-muted/10 flex items-start justify-between gap-4">
                  <h3 className="font-semibold text-foreground line-clamp-2 flex-1">{stat.title}</h3>
                  <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary font-semibold text-[10px] whitespace-nowrap mt-0.5">
                    {stat.matchType}
                  </Badge>
                </div>
                <div className="p-4 flex-1 bg-card">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">
                    {stat.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
