"use client"

import { useEffect, useState } from "react"
import { Cookie, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"

const COOKIE_CONSENT_KEY = "cricket-analysts-cookie-consent"

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const hasConsented = localStorage.getItem(COOKIE_CONSENT_KEY)
    if (!hasConsented) {
      setIsVisible(true)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "true")
    setIsVisible(false)
  }

  if (!isMounted || !isVisible) return null

  return (
    <div 
      className="fixed bottom-0 left-0 w-full z-[9999] p-4 md:p-6"
      style={{ pointerEvents: "none" }}
    >
      <div 
        className="mx-auto max-w-4xl rounded-xl bg-navy shadow-2xl border border-white/10 overflow-hidden"
        style={{ pointerEvents: "auto" }}
      >
        <div className="p-4 md:p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            {/* Icon and Text */}
            <div className="flex items-start gap-3 flex-1">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-sports-green/20 flex items-center justify-center">
                <Cookie className="w-5 h-5 text-sports-green" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-4 h-4 text-sports-green" />
                  <h3 className="font-semibold text-white text-sm">Privacy Policy Consent</h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  We use cookies and basic data to ensure you get the best experience on our website.
                </p>
              </div>
            </div>

            {/* Links and Buttons */}
            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
              <div className="flex items-center gap-3 mr-2">
                <a 
                  href="#" 
                  className="text-xs text-gray-400 hover:text-white transition-colors underline underline-offset-2"
                >
                  Privacy Policy
                </a>
                <a 
                  href="#" 
                  className="text-xs text-gray-400 hover:text-white transition-colors underline underline-offset-2"
                >
                  Terms of Service
                </a>
                <a 
                  href="#" 
                  className="text-xs text-gray-400 hover:text-white transition-colors underline underline-offset-2"
                >
                  Contact
                </a>
              </div>
              <Button
                onClick={handleAccept}
                className="flex-1 md:flex-none bg-sports-green hover:bg-sports-green/90 text-white font-semibold px-6 py-2 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-sports-green/25"
              >
                Accept
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
