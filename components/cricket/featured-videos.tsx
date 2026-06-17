"use client"

import { useState, useEffect } from "react"
import { Play, Clock, Eye, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { collection, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"
const videoCategories = ["Analysis", "Highlights", "Post-Match", "Preview", "Interviews"]

interface Video {
  id: string;
  videoId: string;
  url: string;
  title: string;
  category?: string;
}

const initialVideos = [
  {
    id: 1,
    title: "Virat Kohli&apos;s Century Breakdown - Tactical Analysis",
    thumbnail: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&h=340&fit=crop",
    duration: "12:45",
    views: "2.4M",
    category: "Analysis",
    author: "Cricket Experts",
    date: "2 hours ago",
    featured: true,
  },
  {
    id: 2,
    title: "IPL 2024: CSK vs MI - Match Highlights",
    thumbnail: "https://images.unsplash.com/photo-1624526267942-ab0ff8a3e972?w=600&h=340&fit=crop",
    duration: "8:32",
    views: "5.1M",
    category: "Highlights",
    author: "IPL Official",
    date: "5 hours ago",
    featured: true,
  },
  {
    id: 3,
    title: "Post Match: Captain Speaks After Historic Win",
    thumbnail: "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=600&h=340&fit=crop",
    duration: "15:20",
    views: "890K",
    category: "Post-Match",
    author: "Sports Network",
    date: "1 day ago",
    featured: false,
  },
  {
    id: 4,
    title: "India vs Australia Preview - Key Battles to Watch",
    thumbnail: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=600&h=340&fit=crop",
    duration: "6:15",
    views: "1.2M",
    category: "Preview",
    author: "Match Center",
    date: "3 hours ago",
    featured: true,
  },
  {
    id: 5,
    title: "Exclusive: MS Dhoni Interview on Leadership",
    thumbnail: "https://images.unsplash.com/photo-1593766788306-28561086694e?w=600&h=340&fit=crop",
    duration: "22:10",
    views: "3.8M",
    category: "Interviews",
    author: "Cricket Talks",
    date: "6 hours ago",
    featured: false,
  },
  {
    id: 6,
    title: "Top 10 Catches of the Tournament",
    thumbnail: "https://images.unsplash.com/photo-1629285483773-6b5cde2171d7?w=600&h=340&fit=crop",
    duration: "7:45",
    views: "4.2M",
    category: "Highlights",
    author: "Best of Cricket",
    date: "12 hours ago",
    featured: false,
  },
]

export function FeaturedVideos() {
  const [dbFeatured, setDbFeatured] = useState<any[]>([])
  const [dbRegular, setDbRegular] = useState<any[]>([])

  useEffect(() => {
    let isMounted = true;
    
    const unsubVh = onSnapshot(collection(db, "video_highlights"), 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any))
        // Order by createdAt desc
        data.sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
        
        const mappedFeatured = data.map((video: Video) => {
          const resolvedVideoId = video.videoId || getYoutubeVideoIdFromUrl(video.url);
          return {
            id: video.id,
            title: video.title || "",
            videoId: resolvedVideoId,
            thumbnail: resolvedVideoId ? `https://img.youtube.com/vi/${resolvedVideoId}/maxresdefault.jpg` : "",
            url: video.url || "",
            duration: "10:00",
            views: "1M",
            category: "Highlights",
            author: "Admin",
            date: "Just now",
            featured: true
          }
        })
        console.log("Fetched video_highlights from Firestore:", mappedFeatured);
        setDbFeatured(mappedFeatured)
      },
      (error) => {
        console.error("Error fetching video_highlights:", error);
      }
    )

    const unsubYt = onSnapshot(collection(db, "youtube_videos"), 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any))
        // Order by createdAt desc
        data.sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
        
        const mappedRegular = data.map((video: Video) => {
          const resolvedVideoId = video.videoId || getYoutubeVideoIdFromUrl(video.url);
          return {
            id: video.id,
            title: video.title || "",
            videoId: resolvedVideoId,
            thumbnail: resolvedVideoId ? `https://img.youtube.com/vi/${resolvedVideoId}/maxresdefault.jpg` : "",
            url: video.url || "",
            duration: "8:00",
            views: "500K",
            category: video.category || "Analysis",
            author: "Admin",
            date: "Just now",
            featured: false
          }
        })
        console.log("Fetched youtube_videos from Firestore:", mappedRegular);
        setDbRegular(mappedRegular)
      },
      (error) => {
        console.error("Error fetching youtube_videos:", error);
      }
    )

    return () => {
      isMounted = false;
      unsubVh()
      unsubYt()
    }
  }, [])

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  
  const fallbackVideos = initialVideos;
  
  const allFeatured = dbFeatured.length > 0 ? dbFeatured : fallbackVideos.filter(v => v.featured);
  const allRegular = dbRegular.length > 0 ? dbRegular : fallbackVideos.filter(v => !v.featured);

  const featuredVideos = selectedCategory 
    ? allFeatured.filter((v) => v.category === selectedCategory) 
    : allFeatured

  const regularVideos = selectedCategory 
    ? allRegular.filter((v) => v.category === selectedCategory) 
    : allRegular

  const [activeVideoId, setActiveVideoId] = useState<string | null>(null)

  return (
    <section className="py-8 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">Featured Videos</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Analysis, highlights, and exclusive cricket content
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Category Filter */}
            <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
              <button
                onClick={() => setSelectedCategory(null)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all",
                  !selectedCategory
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                All
              </button>
              {videoCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all",
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>


          </div>
        </div>

        {/* Featured Videos - Bento Grid */}
        {featuredVideos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {featuredVideos[0] && (
              <div onClick={() => setActiveVideoId(featuredVideos[0].videoId)} className="md:col-span-2 lg:row-span-2 group relative rounded-xl overflow-hidden bg-card border border-border cursor-pointer block">
                <div className="aspect-video md:aspect-auto md:h-full">
                  <img
                    src={featuredVideos[0].thumbnail}
                    alt={featuredVideos[0].title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    crossOrigin="anonymous"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = featuredVideos[0].thumbnail.replace("maxresdefault", "hqdefault");
                    }}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center">
                    <Play className="w-8 h-8 text-accent-foreground fill-current ml-1" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
                  <Badge className="bg-accent text-accent-foreground mb-2">
                    {featuredVideos[0].category}
                  </Badge>
                  <h3 className="text-lg md:text-xl font-bold text-white mb-2 line-clamp-2">
                    {featuredVideos[0].title.replace("&apos;", "'")}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-white/80">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {featuredVideos[0].duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {featuredVideos[0].views}
                    </span>
                    <span>{featuredVideos[0].author}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Side Featured Videos */}
            {featuredVideos.slice(1, 3).map((video) => (
              <div
                key={video.id}
                onClick={() => setActiveVideoId(video.videoId)}
                className="group relative rounded-xl overflow-hidden bg-card border border-border cursor-pointer block"
              >
                <div className="aspect-video">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    crossOrigin="anonymous"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = video.thumbnail.replace("maxresdefault", "hqdefault");
                    }}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                    <Play className="w-6 h-6 text-accent-foreground fill-current ml-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <Badge className="bg-accent text-accent-foreground mb-2 text-xs">
                    {video.category}
                  </Badge>
                  <h3 className="text-sm font-semibold text-white mb-1 line-clamp-2">
                    {video.title.replace("&apos;", "'")}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-white/80">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {video.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {video.views}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Regular Videos Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {regularVideos.map((video) => (
            <div
              key={video.id}
              onClick={() => setActiveVideoId(video.videoId)}
              className="group bg-card rounded-xl border border-border overflow-hidden cursor-pointer hover:shadow-md transition-shadow block"
            >
              <div className="relative aspect-video">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = video.thumbnail.replace("maxresdefault", "hqdefault");
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                  <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                    <Play className="w-6 h-6 text-accent-foreground fill-current ml-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/70 rounded text-xs text-white font-mono">
                  {video.duration}
                </div>
                <Badge className="absolute top-2 left-2 bg-primary/90 text-primary-foreground text-xs">
                  {video.category}
                </Badge>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm text-foreground line-clamp-2 mb-2">
                  {video.title.replace("&apos;", "'")}
                </h3>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{video.author}</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {video.views}
                    </span>
                    <span>{video.date}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Video Player Modal */}
        {activeVideoId && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" 
            onClick={() => setActiveVideoId(null)}
          >
            <div 
              className="relative w-full max-w-4xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10" 
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveVideoId(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <iframe
                src={activeVideoId.startsWith('http') ? activeVideoId : `https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                title="YouTube video player"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

// Utility function to fallback extract videoId if not present directly
function getYoutubeVideoIdFromUrl(url: string) {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)
  return match ? match[1] : null
}
