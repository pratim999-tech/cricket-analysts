"use client"

import { useState, useEffect } from "react"
import { Clock, ArrowRight, TrendingUp, Bookmark, Share2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { collection, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"

const newsCategories = ["All", "IPL", "International", "T20 World Cup", "Analysis", "Transfers"]

const newsArticles = [
  {
    id: 1,
    title: "India Clinches Historic Series Win Against Australia at MCG",
    excerpt: "In a thrilling finale, Team India secured a memorable victory against Australia, with key contributions from Virat Kohli and Jasprit Bumrah that sealed the series 3-1.",
    image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&h=400&fit=crop",
    category: "International",
    author: "Rajesh Kumar",
    readTime: "5 min read",
    date: "2 hours ago",
    trending: true,
    featured: true,
  },
  {
    id: 2,
    title: "IPL 2024: Chennai Super Kings Secure Playoff Spot",
    excerpt: "MS Dhoni&apos;s tactical brilliance guides CSK to a crucial victory, ensuring their place in the playoffs for the 12th consecutive season.",
    image: "https://images.unsplash.com/photo-1624526267942-ab0ff8a3e972?w=600&h=400&fit=crop",
    category: "IPL",
    author: "Priya Sharma",
    readTime: "4 min read",
    date: "4 hours ago",
    trending: true,
    featured: false,
  },
  {
    id: 3,
    title: "Breaking: Ben Stokes Announces Return to ODI Cricket",
    excerpt: "England&apos;s star all-rounder Ben Stokes has reversed his ODI retirement decision, citing renewed enthusiasm and fitness levels ahead of the Champions Trophy.",
    image: "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=600&h=400&fit=crop",
    category: "International",
    author: "James Wilson",
    readTime: "3 min read",
    date: "6 hours ago",
    trending: true,
    featured: false,
  },
  {
    id: 4,
    title: "T20 World Cup 2024: Complete Schedule and Venue Details Released",
    excerpt: "The ICC has announced the complete fixture list for the upcoming T20 World Cup, with the tournament set to begin in June across multiple venues in the Caribbean and USA.",
    image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=600&h=400&fit=crop",
    category: "T20 World Cup",
    author: "Sarah Johnson",
    readTime: "6 min read",
    date: "8 hours ago",
    trending: false,
    featured: false,
  },
  {
    id: 5,
    title: "Tactical Analysis: How India Mastered the Australian Conditions",
    excerpt: "A deep dive into India&apos;s strategic approach that helped them dominate in Australia, including bowling plans and batting techniques adapted for bouncy pitches.",
    image: "https://images.unsplash.com/photo-1593766788306-28561086694e?w=600&h=400&fit=crop",
    category: "Analysis",
    author: "Michael Clarke",
    readTime: "8 min read",
    date: "12 hours ago",
    trending: false,
    featured: false,
  },
  {
    id: 6,
    title: "Mega Auction: Star Players Available for IPL 2025",
    excerpt: "Several high-profile players including international stars are set to enter the mega auction pool, creating excitement among franchise owners.",
    image: "https://images.unsplash.com/photo-1629285483773-6b5cde2171d7?w=600&h=400&fit=crop",
    category: "Transfers",
    author: "Arun Deshpande",
    readTime: "5 min read",
    date: "1 day ago",
    trending: false,
    featured: false,
  },
]

export function TrendingNews() {
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [savedArticles, setSavedArticles] = useState<number[]>([])
  const [dbNews, setDbNews] = useState<any[]>([])
  const [activeArticle, setActiveArticle] = useState<any>(null)

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "news"), 
      (snapshot) => {
        const data = snapshot.docs.map(doc => {
          const d = doc.data();
          const dateObj = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
          const timeAgo = Math.floor((new Date().getTime() - dateObj.getTime()) / 3600000);
          
          // Use user-provided image if available, else use fallback
          const finalImage = (d.imageUrl && d.imageUrl.trim() !== "") 
            ? d.imageUrl 
            : "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&h=400&fit=crop";

          return {
            id: doc.id,
            title: d.title,
            excerpt: d.content || "",
            image: finalImage,
            category: "Analysis",
            author: "Admin",
            readTime: "3 min read",
            date: timeAgo > 0 ? `${timeAgo} hours ago` : "Just now",
            trending: true,
            featured: false,
            createdAt: d.createdAt
          }
        });
        
        // Sort by createdAt descending
        data.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        
        if (data.length > 0) data[0].featured = true;
        
        setDbNews(data);
      },
      (error) => {
        console.error("Error fetching news:", error);
      }
    );
    return () => unsubscribe();
  }, []);

  const displayArticles = dbNews.length > 0 ? dbNews : newsArticles;

  const filteredArticles = selectedCategory === "All"
    ? displayArticles
    : displayArticles.filter((article) => article.category === selectedCategory)

  // Initialize activeArticle to the first item when articles are loaded or category changes
  useEffect(() => {
    if (filteredArticles.length > 0 && !activeArticle) {
      setActiveArticle(filteredArticles[0]);
    }
  }, [filteredArticles, activeArticle]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    // Setting to null will trigger the useEffect to grab the first item of the new category
    setActiveArticle(null);
  };

  const toggleSave = (id: number) => {
    setSavedArticles((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  // Fallback if activeArticle is still null for some reason during render
  const currentShowcase = activeArticle || filteredArticles[0];

  return (
    <section className="py-8 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-accent" />
            <div>
              <h2 className="text-xl font-bold text-foreground">Trending News</h2>
              <p className="text-sm text-muted-foreground">Latest cricket stories and updates</p>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
            {newsCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all",
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:bg-muted border border-border"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Split News Layout */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          
          {/* Left Column: Showcase Card */}
          <div className="lg:w-5/12 xl:w-1/2">
            <div className="lg:sticky lg:top-24">
              {currentShowcase && (
                <article className="group bg-card rounded-xl border border-border overflow-hidden shadow-lg h-full transition-all">
                  <div className="relative aspect-video lg:aspect-[4/3] xl:aspect-video bg-muted/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentShowcase.image}
                      alt={currentShowcase.title}
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    {currentShowcase.trending && (
                      <Badge className="absolute top-4 left-4 bg-live text-white border-none">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Trending
                      </Badge>
                    )}
                    <Badge className="absolute top-4 right-4 bg-primary/90 text-primary-foreground border-none">
                      {currentShowcase.category}
                    </Badge>
                    <div className="absolute bottom-0 left-0 right-0 p-5 lg:p-6 text-white">
                      <h3 className="text-xl lg:text-2xl font-bold mb-3 leading-snug drop-shadow-md">
                        {currentShowcase.title}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-white/90 font-medium drop-shadow">
                        <span>{currentShowcase.author}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {currentShowcase.readTime}
                        </span>
                        <span>{currentShowcase.date}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 lg:p-6 bg-card flex flex-col h-full">
                    <p className="text-sm lg:text-base text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {currentShowcase.excerpt.replace(/&apos;/g, "'")}
                    </p>
                    <div className="mt-6 pt-6 border-t border-border/50 flex items-center justify-between mt-auto">
                      <Button variant="default" className="gap-2 font-semibold">
                        Read Full Article <ArrowRight className="w-4 h-4" />
                      </Button>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleSave(currentShowcase.id)
                          }}
                          className={cn(
                            "p-2 rounded-lg transition-colors",
                            savedArticles.includes(currentShowcase.id)
                              ? "text-accent bg-accent/10"
                              : "text-muted-foreground hover:bg-muted"
                          )}
                        >
                          <Bookmark
                            className={cn(
                              "w-5 h-5",
                              savedArticles.includes(currentShowcase.id) && "fill-current"
                            )}
                          />
                        </button>
                        <button className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors">
                          <Share2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )}
            </div>
          </div>

          {/* Right Column: Scrollable List */}
          <div className="lg:w-7/12 xl:w-1/2 flex flex-col">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="text-lg font-semibold text-foreground">Latest Updates</h3>
            </div>
            
            <div className="lg:max-h-[80vh] lg:overflow-y-auto pr-1 lg:pr-3 space-y-3 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
              {filteredArticles.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground border border-border rounded-xl bg-card/50">
                  No articles found for this category.
                </div>
              ) : (
                filteredArticles.map((article) => {
                  const isActive = currentShowcase?.id === article.id;
                  return (
                    <article
                      key={article.id}
                      onClick={() => setActiveArticle(article)}
                      className={cn(
                        "group flex flex-col sm:flex-row gap-4 p-3 sm:p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md",
                        isActive 
                          ? "bg-muted/50 border-primary/40 shadow-sm" 
                          : "bg-card border-border hover:border-primary/20"
                      )}
                    >
                      <div className="relative w-full sm:w-32 h-40 sm:h-28 flex-shrink-0 rounded-lg overflow-hidden bg-muted/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={article.image}
                          alt={article.title}
                          className={cn(
                            "w-full h-full object-cover transition-transform duration-500",
                            isActive ? "scale-105" : "group-hover:scale-105"
                          )}
                          crossOrigin="anonymous"
                        />
                        {article.trending && (
                          <div className="absolute top-2 left-2 sm:top-1 sm:left-1 w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-live flex items-center justify-center shadow-md">
                            <TrendingUp className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className={cn(
                            "text-[10px] sm:text-xs",
                            isActive ? "border-primary text-primary bg-primary/5" : "border-primary/30 text-primary"
                          )}>
                            {article.category}
                          </Badge>
                          <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap ml-2">
                            {article.date}
                          </span>
                        </div>
                        <h4 className={cn(
                          "font-semibold text-sm sm:text-base line-clamp-2 mb-2 transition-colors",
                          isActive ? "text-primary" : "text-foreground group-hover:text-accent"
                        )}>
                          {article.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 sm:line-clamp-1">
                          {article.excerpt.replace(/&apos;/g, "'")}
                        </p>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
            
            <div className="mt-6">
              <Button variant="outline" className="w-full group font-medium">
                View All News
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  )
}
