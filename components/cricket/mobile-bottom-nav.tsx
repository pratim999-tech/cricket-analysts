"use client"

import { useState } from "react"
import { Home, Calendar, Play, Newspaper } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { id: "home", label: "Home", icon: Home },
  { id: "matches", label: "Matches", icon: Calendar },
  { id: "videos", label: "Videos", icon: Play },
  { id: "news", label: "News", icon: Newspaper },
]

interface MobileBottomNavProps {
  activeSection?: string
  onNavigate?: (sectionId: string) => void
}

export function MobileBottomNav({ activeSection = "home", onNavigate }: MobileBottomNavProps) {
  const [active, setActive] = useState(activeSection)

  const handleNavClick = (id: string) => {
    setActive(id)
    onNavigate?.(id)
    
    // Scroll to section
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors",
                isActive ? "text-accent" : "text-muted-foreground"
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-xl transition-all",
                  isActive && "bg-accent/10"
                )}
              >
                <Icon
                  className={cn(
                    "w-5 h-5 transition-all",
                    isActive && "scale-110"
                  )}
                />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-all",
                isActive && "font-semibold"
              )}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
