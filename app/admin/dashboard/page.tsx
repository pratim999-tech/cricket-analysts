"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { auth, db } from "@/lib/firebase"
import { LogOut, Newspaper, BarChart3, Image as ImageIcon, Plus, Trash2, Zap, Video, Copy, Link as LinkIcon, Edit2, X, Calendar, Radio } from "lucide-react"
import { collection, addDoc, onSnapshot, serverTimestamp, deleteDoc, doc, updateDoc } from "firebase/firestore"
import { triggerMockMatchCompletion } from "@/lib/match-analytics-sync"

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("news")
  const [isMounted, setIsMounted] = useState(false)
  const router = useRouter()

  // Logo Upload State
  const [logoUrl, setLogoUrl] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Manage News State
  const [newsTitle, setNewsTitle] = useState("")
  const [newsImageUrl, setNewsImageUrl] = useState("")
  const [newsContent, setNewsContent] = useState("")
  const [newsList, setNewsList] = useState<any[]>([])

  // Feature 1: Quick Status State
  const [qsTitle, setQsTitle] = useState("")
  const [qsContent, setQsContent] = useState("")
  const [quickStatuses, setQuickStatuses] = useState<any[]>([])

  // Feature 2: Video Highlights State
  const [vhTitle, setVhTitle] = useState("")
  const [vhUrl, setVhUrl] = useState("")
  const [videoHighlights, setVideoHighlights] = useState<any[]>([])

  // Feature 3: YouTube Videos State
  const [ytTitle, setYtTitle] = useState("")
  const [ytUrl, setYtUrl] = useState("")
  const [youtubeVideos, setYoutubeVideos] = useState<any[]>([])

  // Match Analytics State
  const [matchAnalytics, setMatchAnalytics] = useState<any[]>([])
  const [editingMatch, setEditingMatch] = useState<any | null>(null)

  // Upcoming Matches State
  const [umTeam1Name, setUmTeam1Name] = useState("")
  const [umTeam1XI, setUmTeam1XI] = useState("")
  const [umTeam2Name, setUmTeam2Name] = useState("")
  const [umTeam2XI, setUmTeam2XI] = useState("")
  const [umFormat, setUmFormat] = useState("")
  const [umVenue, setUmVenue] = useState("")
  const [umTime, setUmTime] = useState("")
  const [umBroadcast, setUmBroadcast] = useState("")
  const [upcomingMatches, setUpcomingMatches] = useState<any[]>([])

  // Live Matches State
  const [ltFormatStage, setLtFormatStage] = useState("")
  const [ltTimeStatus, setLtTimeStatus] = useState("")
  const [ltTeam1Name, setLtTeam1Name] = useState("")
  const [ltTeam1Abbr, setLtTeam1Abbr] = useState("")
  const [ltTeam1Score, setLtTeam1Score] = useState("")
  const [ltTeam2Name, setLtTeam2Name] = useState("")
  const [ltTeam2Abbr, setLtTeam2Abbr] = useState("")
  const [ltTeam2Score, setLtTeam2Score] = useState("")
  const [ltVenue, setLtVenue] = useState("")
  const [ltOvers, setLtOvers] = useState("")
  const [liveTodayMatches, setLiveTodayMatches] = useState<any[]>([])
  useEffect(() => {
    setIsMounted(true)
    const isBypassed = localStorage.getItem("admin_bypass") === "true"

    const savedLogo = localStorage.getItem("dashboard_logo")
    if (savedLogo) setLogoUrl(savedLogo)

    // If not using the mock bypass, check real auth state here
    let unsubscribeAuth: any
    if (auth.app.options.apiKey && !isBypassed) {
      unsubscribeAuth = auth.onAuthStateChanged((user) => {
        if (!user) router.push("/admin/login")
      })
    }

    // Fetch news
    const unsubscribeNews = onSnapshot(collection(db, "news"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setNewsList(data)
    })

    // Fetch match data stats
    const unsubscribeQs = onSnapshot(collection(db, "match_data_stats"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setQuickStatuses(data)
    })

    // Fetch video highlights
    const unsubscribeVh = onSnapshot(collection(db, "video_highlights"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setVideoHighlights(data)
    })

    // Fetch youtube videos
    const unsubscribeYt = onSnapshot(collection(db, "youtube_videos"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setYoutubeVideos(data)
    })

    // Fetch match analytics
    const unsubscribeAnalytics = onSnapshot(collection(db, "match_analytics"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setMatchAnalytics(data)
    })

    // Fetch upcoming matches
    const unsubscribeUpcoming = onSnapshot(collection(db, "upcoming_matches"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setUpcomingMatches(data)
    })

    // Fetch live matches
    const unsubscribeLiveMatches = onSnapshot(collection(db, "live_today_matches"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      setLiveTodayMatches(data)
    })

    return () => {
      if (unsubscribeAuth) unsubscribeAuth()
      unsubscribeNews()
      unsubscribeQs()
      unsubscribeVh()
      unsubscribeYt()
      unsubscribeAnalytics()
      unsubscribeUpcoming()
      unsubscribeLiveMatches()
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("admin_bypass")
    if (auth.app.options.apiKey) {
      auth.signOut()
    }
    router.push("/admin/login")
  }

  // --- Handlers for Logos ---
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setLogoUrl(result)
        localStorage.setItem("dashboard_logo", result)
      }
      reader.readAsDataURL(file)
    }
  }

  // --- Handlers for News ---
  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsTitle || !newsContent) return
    try {
      await addDoc(collection(db, "news"), {
        title: newsTitle,
        imageUrl: newsImageUrl.trim() || "",
        content: newsContent,
        createdAt: serverTimestamp()
      })
      // Reset input states
      setNewsTitle("")
      setNewsImageUrl("")
      setNewsContent("")
    } catch (error) {
      console.error("Error adding news: ", error)
    }
  }

  const handleDeleteNews = async (id: string) => {
    if (confirm("Are you sure you want to delete this article?")) {
      try {
        await deleteDoc(doc(db, "news", id))
      } catch (error) {
        console.error("Error deleting news: ", error)
      }
    }
  }

  // --- Handlers for Match Data Stats ---
  const handleAddQuickStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!qsTitle || !qsContent) return
    try {
      await addDoc(collection(db, "match_data_stats"), {
        title: qsTitle,
        content: qsContent,
        createdAt: serverTimestamp()
      })
      // FIX: Reset input states to empty strings as requested
      setQsTitle("")
      setQsContent("")
    } catch (error) {
      console.error("Error adding match data stats: ", error)
    }
  }

  const handleDeleteQuickStatus = async (id: string) => {
    if (confirm("Are you sure you want to delete this status?")) {
      try {
        await deleteDoc(doc(db, "match_data_stats", id))
      } catch (error) {
        console.error("Error deleting match data stats: ", error)
      }
    }
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      alert("Copied to clipboard!")
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  // --- Utility for Videos ---
  const getYoutubeVideoId = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)
    return match ? match[1] : null
  }

  // --- Handlers for Video Highlights ---
  const vhPreviewId = getYoutubeVideoId(vhUrl)

  const handleAddVideoHighlight = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!vhTitle || !vhUrl) return
    try {
      const videoId = getYoutubeVideoId(vhUrl)
      await addDoc(collection(db, "video_highlights"), {
        title: vhTitle,
        url: vhUrl,
        videoId: videoId,
        createdAt: serverTimestamp()
      })
      console.log("Successfully saved!")
      setVhTitle("")
      setVhUrl("")
    } catch (error) {
      console.error("Error adding video highlight: ", error)
      alert("Error saving")
    }
  }

  const handleDeleteVideoHighlight = async (id: string) => {
    if (confirm("Are you sure you want to delete this video highlight?")) {
      try {
        await deleteDoc(doc(db, "video_highlights", id))
      } catch (error) {
        console.error("Error deleting video highlight: ", error)
      }
    }
  }

  // --- Handlers for YouTube Videos ---
  const ytPreviewId = getYoutubeVideoId(ytUrl)

  const handleAddYoutubeVideo = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addDoc(collection(db, "youtube_videos"), {
        title: ytTitle,
        url: ytUrl,
        videoId: ytPreviewId || getYoutubeVideoId(ytUrl),
        createdAt: serverTimestamp(),
      })
      setYtTitle("")
      setYtUrl("")
    } catch (error) {
      console.error("Error adding youtube video:", error)
    }
  }

  const handleDeleteYoutubeVideo = async (id: string) => {
    if (confirm("Are you sure you want to delete this YouTube video?")) {
      await deleteDoc(doc(db, "youtube_videos", id))
    }
  }

  // Match Analytics Handlers
  const handleDeleteMatchAnalytics = async (id: string) => {
    if (confirm("Are you sure you want to delete this match analytics?")) {
      await deleteDoc(doc(db, "match_analytics", id))
    }
  }

  const handleUpdateMatchAnalytics = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingMatch) return

    try {
      const matchRef = doc(db, "match_analytics", editingMatch.id)
      await updateDoc(matchRef, {
        title: editingMatch.title,
        team1Name: editingMatch.team1Name,
        team1Score: editingMatch.team1Score,
        team2Name: editingMatch.team2Name,
        team2Score: editingMatch.team2Score,
        result: editingMatch.result,
        manOfTheMatch: editingMatch.manOfTheMatch,
        topScorer: editingMatch.topScorer,
        topBowler: editingMatch.topBowler,
        summary: editingMatch.summary,
      })
      setEditingMatch(null)
    } catch (error) {
      console.error("Error updating match analytics:", error)
    }
  }

  // --- Handlers for Upcoming Matches ---
  const handleAddUpcomingMatch = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addDoc(collection(db, "upcoming_matches"), {
        team1Name: umTeam1Name,
        team1XI: umTeam1XI,
        team2Name: umTeam2Name,
        team2XI: umTeam2XI,
        matchType: umFormat,
        venue: umVenue,
        time: umTime,
        broadcast: umBroadcast,
        createdAt: serverTimestamp()
      })
      setUmTeam1Name("")
      setUmTeam1XI("")
      setUmTeam2Name("")
      setUmTeam2XI("")
      setUmFormat("")
      setUmVenue("")
      setUmTime("")
      setUmBroadcast("")
    } catch (error) {
      console.error("Error adding upcoming match: ", error)
    }
  }

  const handleDeleteUpcomingMatch = async (id: string) => {
    if (confirm("Are you sure you want to delete this upcoming match?")) {
      await deleteDoc(doc(db, "upcoming_matches", id))
    }
  }

  // --- Handlers for Live Matches ---
  const handleAddLiveMatch = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addDoc(collection(db, "live_today_matches"), {
        formatStage: ltFormatStage,
        timeStatus: ltTimeStatus,
        team1Name: ltTeam1Name,
        team1Abbr: ltTeam1Abbr,
        team1Score: ltTeam1Score,
        team2Name: ltTeam2Name,
        team2Abbr: ltTeam2Abbr,
        team2Score: ltTeam2Score,
        venue: ltVenue,
        overs: ltOvers,
        createdAt: serverTimestamp()
      })
      setLtFormatStage("")
      setLtTimeStatus("")
      setLtTeam1Name("")
      setLtTeam1Abbr("")
      setLtTeam1Score("")
      setLtTeam2Name("")
      setLtTeam2Abbr("")
      setLtTeam2Score("")
      setLtVenue("")
      setLtOvers("")
    } catch (error) {
      console.error("Error adding live match: ", error)
    }
  }

  const handleDeleteLiveMatch = async (id: string) => {
    if (confirm("Are you sure you want to delete this live match?")) {
      await deleteDoc(doc(db, "live_today_matches", id))
    }
  }

  const handleTriggerMockSync = async () => {
    await triggerMockMatchCompletion()
    alert("Mock match synced successfully!")
  }

  if (!isMounted) return null

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-card border-r border-border md:min-h-screen p-4 flex flex-col">
        <div className="mb-8 px-2 flex items-center gap-3">
          {logoUrl ? (
            <img src={logoUrl} alt="Dashboard Logo" className="w-8 h-8 rounded-md object-contain" />
          ) : (
            <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
              <ImageIcon className="w-4 h-4 text-white" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-foreground">CMS Dashboard</h1>
            <p className="text-xs text-muted-foreground mt-1">v1.0 Content Manager</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveTab("news")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "news" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Newspaper className="w-4 h-4" />
            Manage News
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "analytics" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Match Analytics
          </button>
          <button
            onClick={() => setActiveTab("logos")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "logos" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Upload Logos
          </button>
          
          {/* New Tabs */}
          <button
            onClick={() => setActiveTab("match-data-stats")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "match-data-stats" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Zap className="w-4 h-4" />
            Match Data Stats
          </button>
          <button
            onClick={() => setActiveTab("video-highlights")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "video-highlights" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Video className="w-4 h-4" />
            Video Highlights
          </button>
          <button
            onClick={() => setActiveTab("youtube-video")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "youtube-video" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Video className="w-4 h-4" />
            YouTube Video
          </button>
          <button
            onClick={() => setActiveTab("upcoming-matches")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "upcoming-matches" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Calendar className="w-4 h-4" />
            Upcoming Matches
          </button>
          <button
            onClick={() => setActiveTab("live-matches")}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === "live-matches" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <Radio className="w-4 h-4" />
            Live & Today's Matches
          </button>
        </nav>

        <button
          onClick={handleLogout}
          className="mt-auto w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="mb-8">
          <h2 className="text-2xl font-bold text-foreground capitalize">
            {activeTab.replace("-", " ")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your {activeTab.replace("-", " ")} data stored in Firebase.
          </p>
        </header>

        {/* Tab Content Panels */}
        <div className="bg-card border border-border rounded-xl p-6">
          
          {activeTab === "news" && (
            <div className="space-y-6">
              <form onSubmit={handleAddNews} className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Add News Article</h3>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Title</label>
                  <input
                    type="text"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="E.g., Final Match Summary"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Image URL</label>
                  <input
                    type="text"
                    value={newsImageUrl}
                    onChange={(e) => setNewsImageUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Paste image direct URL (optional, e.g., .jpg, .png)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">News Content</label>
                  <textarea
                    value={newsContent}
                    onChange={(e) => setNewsContent(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
                    placeholder="Enter the full article text..."
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add Article
                  </button>
                </div>
              </form>

              <div className="border border-border rounded-lg divide-y divide-border">
                {newsList.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">No news articles saved yet.</div>
                ) : (
                  newsList.map((article) => (
                    <div key={article.id} className="p-4 flex items-start justify-between group hover:bg-muted/30 transition-colors">
                      <div className="flex-1 pr-4">
                        <h4 className="font-medium text-foreground text-sm">{article.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap line-clamp-2">{article.content}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteNews(article.id)}
                        className="p-2 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-red-400/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-muted/30 p-4 rounded-xl border border-border">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Match Analytics</h3>
                  <p className="text-xs text-muted-foreground">Auto-saved scorecards and match data</p>
                </div>
                <button 
                  onClick={handleTriggerMockSync}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Trigger Mock Auto-Save
                </button>
              </div>

              {editingMatch && (
                <form onSubmit={handleUpdateMatchAnalytics} className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                  <h3 className="text-md font-semibold text-foreground flex justify-between">
                    Edit Match Analytics
                    <button type="button" onClick={() => setEditingMatch(null)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5"/></button>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Title</label>
                      <input type="text" value={editingMatch.title} onChange={e => setEditingMatch({...editingMatch, title: e.target.value})} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Result</label>
                      <input type="text" value={editingMatch.result} onChange={e => setEditingMatch({...editingMatch, result: e.target.value})} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Team 1 Name & Score</label>
                      <div className="flex gap-2">
                        <input type="text" value={editingMatch.team1Name} onChange={e => setEditingMatch({...editingMatch, team1Name: e.target.value})} className="w-1/2 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                        <input type="text" value={editingMatch.team1Score} onChange={e => setEditingMatch({...editingMatch, team1Score: e.target.value})} className="w-1/2 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Team 2 Name & Score</label>
                      <div className="flex gap-2">
                        <input type="text" value={editingMatch.team2Name} onChange={e => setEditingMatch({...editingMatch, team2Name: e.target.value})} className="w-1/2 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                        <input type="text" value={editingMatch.team2Score} onChange={e => setEditingMatch({...editingMatch, team2Score: e.target.value})} className="w-1/2 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Man of the Match</label>
                      <input type="text" value={editingMatch.manOfTheMatch} onChange={e => setEditingMatch({...editingMatch, manOfTheMatch: e.target.value})} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Top Scorer</label>
                      <input type="text" value={editingMatch.topScorer} onChange={e => setEditingMatch({...editingMatch, topScorer: e.target.value})} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Top Bowler</label>
                      <input type="text" value={editingMatch.topBowler} onChange={e => setEditingMatch({...editingMatch, topBowler: e.target.value})} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground" required />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-foreground mb-1">Summary</label>
                      <textarea value={editingMatch.summary} onChange={e => setEditingMatch({...editingMatch, summary: e.target.value})} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground min-h-[80px]" required />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium">
                      Update Match
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchAnalytics.length === 0 ? (
                  <div className="col-span-full p-8 text-center text-muted-foreground text-sm border border-border rounded-lg">No match analytics saved yet.</div>
                ) : (
                  matchAnalytics.map((match) => (
                    <div key={match.id} className="border border-border rounded-lg bg-background p-4 relative group">
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setEditingMatch(match)} className="p-1.5 bg-muted text-foreground hover:bg-primary/20 hover:text-primary rounded" title="Edit">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteMatchAnalytics(match.id)} className="p-1.5 bg-muted text-foreground hover:bg-red-500/20 hover:text-red-500 rounded" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="pr-16">
                        <h4 className="font-bold text-foreground text-sm line-clamp-1" title={match.title}>{match.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{match.result}</p>
                        
                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-muted/30 p-2 rounded border border-border">
                            <span className="font-semibold block truncate">{match.team1Name}</span>
                            <span className="text-primary font-medium">{match.team1Score}</span>
                          </div>
                          <div className="bg-muted/30 p-2 rounded border border-border">
                            <span className="font-semibold block truncate">{match.team2Name}</span>
                            <span className="text-primary font-medium">{match.team2Score}</span>
                          </div>
                        </div>
                        
                        <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                          <p className="truncate" title={match.manOfTheMatch}><span className="font-medium text-foreground">MoM:</span> {match.manOfTheMatch}</p>
                          <p className="truncate" title={match.topScorer}><span className="font-medium text-foreground">Top Scorer:</span> {match.topScorer}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "logos" && (
            <div className="space-y-6">
              <div 
                className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:bg-muted/10 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
                <h3 className="text-sm font-medium text-foreground mb-1">Upload New Logo</h3>
                <p className="text-xs text-muted-foreground">Click here to select an image</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleLogoUpload} 
                />
              </div>
              <p className="text-xs text-muted-foreground text-center pt-4">Data bound to local storage. Instantly updates the green dashboard logo.</p>
            </div>
          )}

          {/* New Panel: Match Data Stats */}
          {activeTab === "match-data-stats" && (
            <div className="space-y-6">
              <form onSubmit={handleAddQuickStatus} className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Match Data Stats</h3>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Title</label>
                  <input
                    type="text"
                    value={qsTitle}
                    onChange={(e) => setQsTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="E.g., Match Delayed"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">News Content</label>
                  <textarea
                    value={qsContent}
                    onChange={(e) => setQsContent(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
                    placeholder="Enter full news content to copy easily later..."
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Save Status
                  </button>
                </div>
              </form>

              <div className="border border-border rounded-lg divide-y divide-border">
                {quickStatuses.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">No match data stats saved yet.</div>
                ) : (
                  quickStatuses.map((status) => (
                    <div key={status.id} className="p-4 flex items-start justify-between group hover:bg-muted/30 transition-colors">
                      <div className="flex-1 pr-4">
                        <h4 className="font-medium text-foreground text-sm">{status.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">{status.content}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopy(status.content)}
                          className="p-2 text-muted-foreground hover:text-primary transition-all rounded-md hover:bg-primary/10"
                          title="Quick Copy"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuickStatus(status.id)}
                          className="p-2 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-red-400/10"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* New Panel: Video Highlights */}
          {activeTab === "video-highlights" && (
            <div className="space-y-6">
              <form onSubmit={handleAddVideoHighlight} className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Add Video Highlight</h3>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Video Title</label>
                  <input
                    type="text"
                    value={vhTitle}
                    onChange={(e) => setVhTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="E.g., Incredible Catch in the Final"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">YouTube Video URL</label>
                  <input
                    type="url"
                    value={vhUrl}
                    onChange={(e) => setVhUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="https://www.youtube.com/watch?v=..."
                    required
                  />
                </div>
                
                {vhPreviewId && (
                  <div className="mt-4 border border-border rounded-lg overflow-hidden bg-background">
                    <div className="p-2 bg-muted/50 text-xs text-muted-foreground border-b border-border">Thumbnail Preview</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://img.youtube.com/vi/${vhPreviewId}/maxresdefault.jpg`}
                      alt="Thumbnail Preview"
                      className="w-full h-auto max-h-[300px] object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${vhPreviewId}/hqdefault.jpg`;
                      }}
                    />
                  </div>
                )}

                <div className="flex justify-end">
                  <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Save Video
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videoHighlights.length === 0 ? (
                  <div className="col-span-full p-8 text-center text-muted-foreground text-sm border border-border rounded-lg">No video highlights saved yet.</div>
                ) : (
                  videoHighlights.map((video) => (
                    <div key={video.id} className="border border-border rounded-lg overflow-hidden group bg-background">
                      <div className="relative aspect-video">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={video.videoId ? `https://img.youtube.com/vi/${video.videoId}/maxresdefault.jpg` : `https://img.youtube.com/vi/${getYoutubeVideoId(video.url)}/maxresdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${video.videoId || getYoutubeVideoId(video.url)}/hqdefault.jpg`;
                          }}
                        />
                        <button
                          onClick={() => handleDeleteVideoHighlight(video.id)}
                          className="absolute top-2 right-2 p-1.5 bg-black/50 text-white hover:text-red-400 hover:bg-black/70 rounded opacity-0 group-hover:opacity-100 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="p-3">
                        <h4 className="font-medium text-foreground text-sm line-clamp-1" title={video.title}>{video.title}</h4>
                        <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-1 flex items-center gap-1 w-max">
                          <LinkIcon className="w-3 h-3" /> Watch on YouTube
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* New Panel: YouTube Video */}
          {activeTab === "youtube-video" && (
            <div className="space-y-6">
              <form onSubmit={handleAddYoutubeVideo} className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Add YouTube Video</h3>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Video Title</label>
                  <input
                    type="text"
                    value={ytTitle}
                    onChange={(e) => setYtTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="E.g., Incredible Catch in the Final"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">YouTube Video URL</label>
                  <input
                    type="url"
                    value={ytUrl}
                    onChange={(e) => setYtUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="https://www.youtube.com/watch?v=..."
                    required
                  />
                </div>
                
                {ytPreviewId && (
                  <div className="mt-4 border border-border rounded-lg overflow-hidden bg-background">
                    <div className="p-2 bg-muted/50 text-xs text-muted-foreground border-b border-border">Thumbnail Preview</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://img.youtube.com/vi/${ytPreviewId}/maxresdefault.jpg`}
                      alt="Thumbnail Preview"
                      className="w-full h-auto max-h-[300px] object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${ytPreviewId}/hqdefault.jpg`;
                      }}
                    />
                  </div>
                )}

                <div className="flex justify-end">
                  <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Save Video
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {youtubeVideos.length === 0 ? (
                  <div className="col-span-full p-8 text-center text-muted-foreground text-sm border border-border rounded-lg">No YouTube videos saved yet.</div>
                ) : (
                  youtubeVideos.map((video) => (
                    <div key={video.id} className="border border-border rounded-lg overflow-hidden group bg-background">
                      <div className="relative aspect-video">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={video.videoId ? `https://img.youtube.com/vi/${video.videoId}/maxresdefault.jpg` : `https://img.youtube.com/vi/${getYoutubeVideoId(video.url)}/maxresdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${video.videoId || getYoutubeVideoId(video.url)}/hqdefault.jpg`;
                          }}
                        />
                        <button
                          onClick={() => handleDeleteYoutubeVideo(video.id)}
                          className="absolute top-2 right-2 p-1.5 bg-black/50 text-white hover:text-red-400 hover:bg-black/70 rounded opacity-0 group-hover:opacity-100 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="p-3">
                        <h4 className="font-medium text-foreground text-sm line-clamp-1" title={video.title}>{video.title}</h4>
                        <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-1 flex items-center gap-1 w-max">
                          <LinkIcon className="w-3 h-3" /> Watch on YouTube
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* New Panel: Upcoming Matches */}
          {activeTab === "upcoming-matches" && (
            <div className="space-y-6">
              <form onSubmit={handleAddUpcomingMatch} className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Add Upcoming Match</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Match Format</label>
                    <input type="text" value={umFormat} onChange={(e) => setUmFormat(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., T20, TEST, ODI" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Date/Time Status</label>
                    <input type="text" value={umTime} onChange={(e) => setUmTime(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., Tomorrow, 10:30 AM" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Venue Location</label>
                    <input type="text" value={umVenue} onChange={(e) => setUmVenue(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., Eden Gardens, Kolkata" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Broadcast Channels</label>
                    <input type="text" value={umBroadcast} onChange={(e) => setUmBroadcast(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., Star Sports, Disney+ Hotstar" required />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground mb-1">Team A Name</label>
                    <input type="text" value={umTeam1Name} onChange={(e) => setUmTeam1Name(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., India" required />
                    <label className="block text-sm font-medium text-foreground mb-1">Team A Players (Comma separated)</label>
                    <textarea value={umTeam1XI} onChange={(e) => setUmTeam1XI(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[60px]" placeholder="E.g., Rohit, Kohli, Bumrah" required />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground mb-1">Team B Name</label>
                    <input type="text" value={umTeam2Name} onChange={(e) => setUmTeam2Name(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., Australia" required />
                    <label className="block text-sm font-medium text-foreground mb-1">Team B Players (Comma separated)</label>
                    <textarea value={umTeam2XI} onChange={(e) => setUmTeam2XI(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[60px]" placeholder="E.g., Warner, Smith, Cummins" required />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Save Match
                  </button>
                </div>
              </form>

              <div className="border border-border rounded-lg divide-y divide-border">
                {upcomingMatches.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">No upcoming matches saved yet.</div>
                ) : (
                  upcomingMatches.map((match) => (
                    <div key={match.id} className="p-4 flex items-start justify-between group hover:bg-muted/30 transition-colors">
                      <div className="flex-1 pr-4">
                        <h4 className="font-medium text-foreground text-sm">{match.team1Name} vs {match.team2Name}</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {match.matchType} • {match.venue} • {match.time}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteUpcomingMatch(match.id)}
                        className="p-2 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-red-400/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* New Panel: Live Matches */}
          {activeTab === "live-matches" && (
            <div className="space-y-6">
              <form onSubmit={handleAddLiveMatch} className="bg-muted/30 p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Add Live/Today's Match</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Match Format & Stage</label>
                    <input type="text" value={ltFormatStage} onChange={(e) => setLtFormatStage(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., T20I Final, ODI Match 12" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Time / Status</label>
                    <input type="text" value={ltTimeStatus} onChange={(e) => setLtTimeStatus(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., 2:00 PM, LIVE, Upcoming" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Venue Location</label>
                    <input type="text" value={ltVenue} onChange={(e) => setLtVenue(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., MCG, Eden Gardens" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1">Current Overs</label>
                    <input type="text" value={ltOvers} onChange={(e) => setLtOvers(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., 20.0, 15.4, or blank" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-4 border border-border p-3 rounded-lg bg-background/50">
                    <h4 className="font-semibold text-sm text-foreground">Team A Details</h4>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Team A Name & Abbreviation</label>
                      <div className="flex gap-2">
                        <input type="text" value={ltTeam1Name} onChange={(e) => setLtTeam1Name(e.target.value)} className="w-2/3 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., India" required />
                        <input type="text" value={ltTeam1Abbr} onChange={(e) => setLtTeam1Abbr(e.target.value)} className="w-1/3 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="IND" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Team A Score</label>
                      <input type="text" value={ltTeam1Score} onChange={(e) => setLtTeam1Score(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., 245/5 or blank" />
                    </div>
                  </div>

                  <div className="space-y-4 border border-border p-3 rounded-lg bg-background/50">
                    <h4 className="font-semibold text-sm text-foreground">Team B Details</h4>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Team B Name & Abbreviation</label>
                      <div className="flex gap-2">
                        <input type="text" value={ltTeam2Name} onChange={(e) => setLtTeam2Name(e.target.value)} className="w-2/3 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., Australia" required />
                        <input type="text" value={ltTeam2Abbr} onChange={(e) => setLtTeam2Abbr(e.target.value)} className="w-1/3 px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="AUS" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1">Team B Score</label>
                      <input type="text" value={ltTeam2Score} onChange={(e) => setLtTeam2Score(e.target.value)} className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="E.g., 240/10 or blank" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end mt-4">
                  <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Save Live Match
                  </button>
                </div>
              </form>

              <div className="border border-border rounded-lg divide-y divide-border">
                {liveTodayMatches.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">No live/today's matches saved yet.</div>
                ) : (
                  liveTodayMatches.map((match) => (
                    <div key={match.id} className="p-4 flex items-start justify-between group hover:bg-muted/30 transition-colors">
                      <div className="flex-1 pr-4">
                        <h4 className="font-medium text-foreground text-sm">
                          {match.team1Name} ({match.team1Score || "-"}) vs {match.team2Name} ({match.team2Score || "-"})
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {match.formatStage} • {match.venue} • {match.timeStatus} • Overs: {match.overs || "N/A"}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteLiveMatch(match.id)}
                        className="p-2 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-red-400/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
