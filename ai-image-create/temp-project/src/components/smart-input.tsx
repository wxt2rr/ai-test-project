"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"

interface SmartInputProps {
  onSubmit: (value: string) => void
  placeholder?: string
  className?: string
}

const SUGGESTED_TAGS = [
  "photorealistic", "3D render", "hyperrealistic", 
  "cinematic lighting", "product photography", "vibrant colors",
  "studio lighting", "art deco", "minimalist", "futuristic",
  "sci-fi", "fantasy", "conceptual", "abstract",
  "retro", "vintage", "cyberpunk", "neon"
]

export function SmartInput({ 
  onSubmit, 
  placeholder = "Describe your image...", 
  className = "" 
}: SmartInputProps) {
  const [inputValue, setInputValue] = useState("")
  const [suggestedTags, setSuggestedTags] = useState<string[]>([])
  const [showTags, setShowTags] = useState(false)
  
  // Filter tags based on input
  useEffect(() => {
    if (inputValue.length > 2) {
      const filteredTags = SUGGESTED_TAGS.filter(tag => 
        tag.toLowerCase().includes(inputValue.toLowerCase())
      ).slice(0, 6)
      
      setSuggestedTags(filteredTags)
      setShowTags(filteredTags.length > 0)
    } else {
      setShowTags(false)
    }
  }, [inputValue])
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) {
      onSubmit(inputValue)
      setInputValue("")
    }
  }
  
  const addTag = (tag: string) => {
    setInputValue(prev => {
      const newValue = `${prev} ${tag}`
      return newValue.trim()
    })
    setShowTags(false)
  }
  
  return (
    <div className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit} className={`relative ${className}`}>
        <Input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          className="pr-14 transition-all duration-300 ease-in-out border-opacity-50 hover:border-glacier focus:border-nebula hover-glow"
        />
        <Button 
          type="submit" 
          size="icon" 
          className="absolute right-1 top-1 hover:bg-gradient-primary transition-all duration-300"
        >
          <Sparkles className="h-4 w-4" />
        </Button>
      </form>
      
      <AnimatePresence>
        {showTags && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute z-10 mt-1 w-full bg-card rounded-md shadow-lg border border-border"
          >
            <div className="p-2">
              <div className="text-xs text-muted-foreground mb-2">Suggested tags:</div>
              <div className="flex flex-wrap gap-2">
                {suggestedTags.map(tag => (
                  <motion.button
                    key={tag}
                    onClick={() => addTag(tag)}
                    whileHover={{ scale: 1.05 }}
                    className="px-2 py-1 text-xs rounded-full bg-muted hover:bg-gradient-primary hover:text-white transition-all duration-300 hover-glow"
                  >
                    {tag}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
} 