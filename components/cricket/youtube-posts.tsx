"use client"

import { useState, useEffect } from "react"
import { Play, Link as LinkIcon, Youtube, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { collection, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"

export function YoutubePosts() {
  const [posts, setPosts] = useState<any[]>([])
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null)

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "youtube_posts"), 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        
        // Order by createdAt desc
        data.sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
        
        const mappedData = data.map((d: any) => {
          const resolvedVideoId = d.videoId || getYoutubeVideoIdFromUrl(d.url);
          return {
            id: d.id,
            title: d.title || "",
            videoId: resolvedVideoId,
            thumbnail: resolvedVideoId ? `https://img.youtube.com/vi/${resolvedVideoId}/maxresdefault.jpg` : "",
            url: d.url,
            description: d.description || "",
            date: "Recently"
          }
        })
        console.log("Fetched youtube_posts from Firestore:", mappedData);
        setPosts(mappedData)
      },
      (error) => {
        console.error("Error fetching youtube_posts:", error);
      }
    )

    return () => unsub()
  }, [])

  if (posts.length === 0) return null

  return (
    <section className="py-8 bg-muted/10 border-t border-border/50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Youtube className="w-6 h-6 text-[#FF0000]" />
            <div>
              <h2 className="text-xl font-bold text-foreground">YouTube Posts</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Latest updates and content from our channel
              </p>
            </div>
          </div>
        </div>

        {/* Regular Posts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <div
              key={post.id}
              onClick={() => setActiveVideoId(post.videoId || getYoutubeVideoIdFromUrl(post.url))}
              className="group bg-card rounded-xl border border-border overflow-hidden cursor-pointer hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={post.thumbnail}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = post.thumbnail.replace("maxresdefault", "hqdefault");
                  }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center shadow-lg">
                    <Play className="w-6 h-6 text-accent-foreground fill-current ml-1" />
                  </div>
                </div>
                <Badge className="absolute top-3 left-3 bg-[#FF0000]/90 text-white border-none backdrop-blur-sm shadow-sm">
                  YouTube
                </Badge>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-base text-foreground line-clamp-2 mb-2 group-hover:text-accent transition-colors">
                  {post.title}
                </h3>
                {post.description && (
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                    {post.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-4 border-t border-border/50">
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <LinkIcon className="w-3.5 h-3.5" /> Watch Video
                  </span>
                  <span>{post.date}</span>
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
                src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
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
