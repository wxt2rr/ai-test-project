'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import FeaturesSection from '../components/FeaturesSection';
import TestimonialSection from '../components/TestimonialSection';
import CTASection from '../components/CTASection';
import Footer from '../components/Footer';

export default function Home() {
  // 淡入动画变体
  const fadeInVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        duration: 0.5,
        staggerChildren: 0.3
      }
    }
  };

  // 每个部分的初始动画状态
  const sectionVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.215, 0.61, 0.355, 1] // 缓动函数
      }
    }
  };

  return (
    <motion.div 
      className="min-h-screen flex flex-col"
      initial="hidden"
      animate="visible"
      variants={fadeInVariants}
    >
      <Navbar />
      <motion.main className="flex-grow">
        <motion.div variants={sectionVariants}>
          <HeroSection />
        </motion.div>
        
        <motion.div 
          variants={sectionVariants}
          viewport={{ once: true, amount: 0.2 }}
          initial="hidden"
          whileInView="visible"
        >
          <FeaturesSection />
        </motion.div>
        
        <motion.div 
          variants={sectionVariants}
          viewport={{ once: true, amount: 0.2 }}
          initial="hidden"
          whileInView="visible"
        >
          <TestimonialSection />
        </motion.div>
        
        <motion.div 
          variants={sectionVariants}
          viewport={{ once: true, amount: 0.2 }}
          initial="hidden"
          whileInView="visible"
        >
          <CTASection />
        </motion.div>
      </motion.main>
      <Footer />
    </motion.div>
  );
} 