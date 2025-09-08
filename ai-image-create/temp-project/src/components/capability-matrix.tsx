"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { 
  MessageSquareText, 
  Image, 
  Maximize2, 
  Scissors, 
  Sparkles, 
  ShoppingBag 
} from "lucide-react"
import { Card } from "@/components/ui/card"

interface CapabilityProps {
  title: string
  description: string
  icon: React.ReactNode
  delay: number
}

const capabilities = [
  {
    title: "Text-to-Image",
    description: "Generate stunning visuals from text descriptions",
    icon: <MessageSquareText className="h-8 w-8" />,
    delay: 0.1
  },
  {
    title: "Image-to-Image",
    description: "Transform existing images with AI magic",
    icon: <Image className="h-8 w-8" />,
    delay: 0.2
  },
  {
    title: "Smart Expansion",
    description: "Intelligently expand images beyond their borders",
    icon: <Maximize2 className="h-8 w-8" />,
    delay: 0.3
  },
  {
    title: "Precision Cutout",
    description: "Remove backgrounds with pixel-perfect precision",
    icon: <Scissors className="h-8 w-8" />,
    delay: 0.4
  },
  {
    title: "Quality Enhancement",
    description: "Upscale and enhance images to perfect quality",
    icon: <Sparkles className="h-8 w-8" />,
    delay: 0.5
  },
  {
    title: "E-commerce Optimization",
    description: "Create perfect product shots for your store",
    icon: <ShoppingBag className="h-8 w-8" />,
    delay: 0.6
  }
]

function CapabilityCard({ title, description, icon, delay }: CapabilityProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
    >
      <Card className="p-6 h-full hover:bg-gradient-primary hover-glow transition-all duration-300 group border-opacity-50">
        <div className="space-y-4">
          <div className="p-2 w-fit rounded-full bg-muted group-hover:bg-white/20 transition-all duration-300">
            {icon}
          </div>
          <h3 className="text-lg font-spaceGrotesk font-bold">{title}</h3>
          <p className="text-sm text-muted-foreground group-hover:text-white/80 transition-all duration-300">
            {description}
          </p>
        </div>
      </Card>
    </motion.div>
  )
}

export function CapabilityMatrix() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {capabilities.map((capability) => (
        <CapabilityCard
          key={capability.title}
          title={capability.title}
          description={capability.description}
          icon={capability.icon}
          delay={capability.delay}
        />
      ))}
    </div>
  )
} 