"use client"

import { useState, useEffect, useRef } from "react"
import { Menu, X, Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Firebase imports for global search
import { collection, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"

// Mock data imports for global search
import { LiveTodayMatchesCarousel } from "@/components/cricket/live-today-carousel"
import { UpcomingMatches } from "@/components/cricket/upcoming-matches"

const navLinks = [
  { label: "Live Scores", href: "#home" },
  { label: "Matches", href: "#matches" },
  { label: "Videos", href: "#videos" },
  { label: "News", href: "#news" },
  { label: "Rankings", href: "#" },
  { label: "Stats", href: "#match-data-stats" },
]

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [logoUrl, setLogoUrl] = useState("")

  // --- Global Search State ---
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const searchRef = useRef<HTMLDivElement>(null)

  const [newsList, setNewsList] = useState<any[]>([])
  const [statsList, setStatsList] = useState<any[]>([])
  const [videoHighlights, setVideoHighlights] = useState<any[]>([])
  const [youtubeVideos, setYoutubeVideos] = useState<any[]>([])

  useEffect(() => {
    const handleStorageChange = () => {
      const savedLogo = localStorage.getItem("dashboard_logo")
      if (savedLogo) setLogoUrl(savedLogo)
    }
    
    // Initial load
    handleStorageChange()
    
    // Listen for changes from admin dashboard
    window.addEventListener("storage", handleStorageChange)
    
    // Custom event for same-tab updates if needed
    const interval = setInterval(handleStorageChange, 2000)

    // Close search dropdown on click outside
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)

    // Escape key to close search
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSearchOpen(false)
    }
    document.addEventListener("keydown", handleKeyDown)

    // Global Search: Fetch Firebase Collections
    const unsubNews = onSnapshot(collection(db, "news"), (snapshot) => {
      setNewsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    })
    const unsubStats = onSnapshot(collection(db, "match_data_stats"), (snapshot) => {
      setStatsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    })
    const unsubVh = onSnapshot(collection(db, "video_highlights"), (snapshot) => {
      setVideoHighlights(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    })
    const unsubYt = onSnapshot(collection(db, "youtube_videos"), (snapshot) => {
      setYoutubeVideos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    })

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
      clearInterval(interval)
      unsubNews()
      unsubStats()
      unsubVh()
      unsubYt()
    }
  }, [])

  // --- Filtering Logic ---
  const lowerQuery = searchQuery.toLowerCase().trim()
  const searchTokens = lowerQuery
    .replace(/\b(vs|v|versus)\b/g, "")
    .split(/\s+/)
    .filter(Boolean)

  const filteredMatches = searchTokens.length > 0 ? [].filter((m: any) => {
    return searchTokens.every((token) =>
      m.team1.name.toLowerCase().includes(token) ||
      m.team2.name.toLowerCase().includes(token) ||
      m.team1.shortName.toLowerCase().includes(token) ||
      m.team2.shortName.toLowerCase().includes(token) ||
      m.matchType.toLowerCase().includes(token) ||
      (m.venue && m.venue.toLowerCase().includes(token)) ||
      (m.city && m.city.toLowerCase().includes(token))
    )
  }) : []

  const filteredNews = searchTokens.length > 0 ? newsList.filter((n: any) => {
    return searchTokens.every((token) =>
      (n.title && n.title.toLowerCase().includes(token)) ||
      (n.content && n.content.toLowerCase().includes(token))
    )
  }) : []

  const filteredStats = searchTokens.length > 0 ? statsList.filter((s: any) => {
    return searchTokens.every((token) =>
      (s.title && s.title.toLowerCase().includes(token)) ||
      (s.content && s.content.toLowerCase().includes(token)) ||
      (s.matchType && s.matchType.toLowerCase().includes(token)) ||
      (s.statTitle && s.statTitle.toLowerCase().includes(token))
    )
  }) : []

  const filteredVideos = searchTokens.length > 0 ? [...videoHighlights, ...youtubeVideos].filter((v: any) => {
    return searchTokens.every((token) =>
      v.title && v.title.toLowerCase().includes(token)
    )
  }) : []

  const hasResults = filteredMatches.length > 0 || filteredNews.length > 0 || filteredStats.length > 0 || filteredVideos.length > 0

  const handleResultClick = () => {
    setIsSearchOpen(false)
    setSearchQuery("")
  }

  return (
    <header className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt="Dashboard Logo" className="w-8 h-8 rounded-lg object-contain bg-accent flex items-center justify-center" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-5 h-5 text-accent-foreground"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10" strokeDasharray="4 2" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                </svg>
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-bold text-lg leading-none">Cricket Analysts</span>
              <span className="text-[10px] text-white/60 leading-tight">Live • News • Videos</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-3 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            
            {/* Global Search Container */}
            <div className="relative" ref={searchRef}>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/80 hover:text-white hover:bg-white/10 hidden sm:flex"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
              >
                <Search className="w-5 h-5" />
              </Button>
              
              {/* Dropdown Overlay */}
              {isSearchOpen && (
                <div className="absolute top-[120%] right-0 w-[300px] sm:w-[380px] bg-card border border-border shadow-2xl rounded-xl overflow-hidden z-50 text-foreground transform origin-top-right transition-all">
                  <div className="p-3 border-b border-border bg-muted/20">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="text"
                        autoFocus
                        placeholder="Search matches, news, stats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                    </div>
                  </div>
                  
                  <div className="max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
                    {!lowerQuery ? (
                      <div className="p-8 text-center text-muted-foreground text-sm">
                        Start typing to search across the dashboard.
                      </div>
                    ) : !hasResults ? (
                      <div className="p-8 text-center text-muted-foreground text-sm">
                        No results found for your search.
                      </div>
                    ) : (
                      <div className="p-2 space-y-3">
                        {/* Matches Results */}
                        {filteredMatches.length > 0 && (
                          <div>
                            <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-muted/30 rounded-md mb-1">
                              Matches Found
                            </div>
                            <div className="space-y-0.5">
                              {filteredMatches.map((m: any, i: number) => (
                                <a 
                                  key={i} 
                                  href={m.status === 'live' ? "#home" : "#matches"} 
                                  onClick={handleResultClick} 
                                  className="block px-3 py-2.5 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
                                >
                                  <div className="text-sm font-semibold flex items-center gap-2">
                                    <span className="text-base">{m.team1.flag}</span> {m.team1.name} <span className="text-muted-foreground text-xs font-medium">vs</span> {m.team2.name} <span className="text-base">{m.team2.flag}</span>
                                  </div>
                                  <div className="text-xs text-muted-foreground mt-0.5">
                                    {m.matchType} • {m.date || m.time} • {m.venue || m.city}
                                  </div>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* News Results */}
                        {filteredNews.length > 0 && (
                          <div>
                            <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-muted/30 rounded-md mb-1">
                              News Found
                            </div>
                            <div className="space-y-0.5">
                              {filteredNews.map((n: any, i: number) => (
                                <a 
                                  key={i} 
                                  href="#news" 
                                  onClick={handleResultClick} 
                                  className="block px-3 py-2.5 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
                                >
                                  <div className="text-sm font-medium line-clamp-1">{n.title}</div>
                                  {n.content && <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{n.content}</div>}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Stats Results */}
                        {filteredStats.length > 0 && (
                          <div>
                            <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-muted/30 rounded-md mb-1">
                              Match Data Stats Found
                            </div>
                            <div className="space-y-0.5">
                              {filteredStats.map((s: any, i: number) => (
                                <a 
                                  key={i} 
                                  href="#match-data-stats" 
                                  onClick={handleResultClick} 
                                  className="block px-3 py-2.5 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
                                >
                                  <div className="text-sm font-medium line-clamp-1 flex justify-between gap-2">
                                    <span className="truncate">{s.title || s.statTitle}</span>
                                    <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded flex-shrink-0">{s.matchType}</span>
                                  </div>
                                  <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{s.content || s.data}</div>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Videos Results */}
                        {filteredVideos.length > 0 && (
                          <div>
                            <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-muted/30 rounded-md mb-1">
                              Videos Found
                            </div>
                            <div className="space-y-0.5">
                              {filteredVideos.map((v: any, i: number) => (
                                <a 
                                  key={i} 
                                  href="#videos" 
                                  onClick={handleResultClick} 
                                  className="block px-3 py-2.5 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
                                >
                                  <div className="text-sm font-medium line-clamp-1">{v.title}</div>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="text-white/80 hover:text-white hover:bg-white/10 relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-live" />
            </Button>
            
            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-white/80 hover:text-white hover:bg-white/10"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          "lg:hidden overflow-hidden transition-all duration-300",
          mobileMenuOpen ? "max-h-64" : "max-h-0"
        )}
      >
        <nav className="px-4 py-3 border-t border-white/10 bg-primary/95 backdrop-blur-sm">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="block px-3 py-2.5 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
