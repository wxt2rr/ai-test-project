"use client"

import * as React from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { ParticleBackground } from "@/components/particle-background"
import { SmartInput } from "@/components/smart-input"
import { CapabilityMatrix } from "@/components/capability-matrix"
import { Button } from "@/components/ui/button"
import { Upload, Zap } from "lucide-react"

export default function Home() {
  const handleInputSubmit = (value: string) => {
    console.log("Input submitted:", value)
    // In production, this would trigger the AI image generation
  }
  
  const handleFileUpload = () => {
    // In production, this would open a file picker
    console.log("File upload clicked")
  }
  
  return (
    <main className="flex min-h-screen flex-col">
      {/* Hero section with particle background */}
      <div className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden">
        {/* Particle background */}
        <ParticleBackground />
        
        {/* Hero content */}
        <div className="z-10 max-w-5xl w-full text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-spaceGrotesk font-bold bg-clip-text text-transparent bg-gradient-primary">
              AI 创想发射台
            </h1>
            <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
              释放你的创造力，将想象转化为惊艳视觉
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex flex-col items-center justify-center space-y-4"
          >
            {/* Smart input with suggestions */}
            <SmartInput 
              onSubmit={handleInputSubmit} 
              placeholder="输入你的创意..."
              className="w-full"
            />
            
            {/* Upload zone */}
            <div 
              onClick={handleFileUpload}
              className="mt-4 w-full max-w-2xl p-8 border-2 border-dashed rounded-lg border-border flex flex-col items-center justify-center cursor-pointer hover:border-nebula hover:bg-background/5 transition-all duration-300 hover-glow"
            >
              <motion.div whileHover={{ scale: 1.05 }} className="text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-muted-foreground">
                  拖拽上传图片或点击选择
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="absolute bottom-6 left-0 right-0 flex justify-center"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              document.getElementById('capabilities')?.scrollIntoView({ 
                behavior: 'smooth' 
              })
            }}
          >
            <Zap className="h-4 w-4 mr-2" />
            探索能力矩阵
          </Button>
        </motion.div>
      </div>
      
      {/* Capabilities section */}
      <section id="capabilities" className="py-16 px-6 bg-gradient-to-b from-background to-background/80">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-4 mb-8">
            <h2 className="text-3xl font-spaceGrotesk font-bold">
              能力矩阵墙
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              解锁AI视觉创作的六大核心能力，帮助你将创意转化为精美视觉内容
            </p>
          </div>
          
          <CapabilityMatrix />
        </div>
      </section>
      
      {/* Creative Flow section */}
      <section className="py-16 px-6 bg-gradient-to-b from-background/80 to-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-8">
            <h2 className="text-3xl font-spaceGrotesk font-bold">
              实时创作流
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              来自社区的最新创作，激发你的灵感
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {/* In a real application, this would be populated from an API */}
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <motion.div
                key={item}
                whileHover={{ y: -5 }}
                className="overflow-hidden rounded-lg bg-card border border-border hover-glow"
              >
                <div className="aspect-square bg-muted animate-pulse" />
                <div className="p-4">
                  <p className="font-medium">创作作品 #{item}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    by Creator #{item} • 刚刚
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="flex justify-center mt-12">
            <Button className="bg-gradient-primary hover:opacity-90 transition-opacity duration-300">
              查看更多作品
            </Button>
          </div>
        </div>
      </section>
      
      <footer className="py-8 px-6 border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center">
          <p className="text-muted-foreground">© 2023 AI视觉创作平台</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              关于我们
            </Link>
            <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              使用条款
            </Link>
            <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              隐私政策
            </Link>
          </div>
        </div>
      </footer>
    </main>
  )
} 