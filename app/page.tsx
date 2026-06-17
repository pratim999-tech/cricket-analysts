"use client"

import { Header } from "@/components/cricket/header"
import { LiveScoreTicker } from "@/components/cricket/live-score-ticker"
import { LiveTodayMatchesCarousel } from "@/components/cricket/live-today-carousel"
import { UpcomingMatches } from "@/components/cricket/upcoming-matches"
import { MatchDataStats } from "@/components/cricket/match-data-stats"
import { MatchAnalyticsViewer } from "@/components/cricket/match-analytics-viewer"
import { FeaturedVideos } from "@/components/cricket/featured-videos"
import { TrendingNews } from "@/components/cricket/trending-news"
import { Footer } from "@/components/cricket/footer"
import { MobileBottomNav } from "@/components/cricket/mobile-bottom-nav"

export default function CricketDashboard() {
  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      {/* Header */}
      <Header />

      {/* Live Score Ticker - Premium Horizontal Scrolling */}
      <div id="home">
        <LiveScoreTicker />
      </div>

      {/* Live & Today's Matches Carousel */}
      <LiveTodayMatchesCarousel />

      {/* Main Content */}
      <main>
        {/* Upcoming Matches Section */}
        <div id="matches">
          <UpcomingMatches />
        </div>

        {/* Match Data Stats Section */}
        <MatchDataStats id="match-data-stats" />

        {/* Match Analytics Section */}
        <MatchAnalyticsViewer />

        {/* Featured Videos Section */}
        <div id="videos">
          <FeaturedVideos />
        </div>

        {/* Trending News Section */}
        <div id="news">
          <TrendingNews />
        </div>
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  )
}
