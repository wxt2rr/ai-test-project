import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Button from './Button';

const HeroSection: React.FC = () => {
  return (
    <section className="bg-gradient-hero pt-16 pb-24 md:pt-24 md:pb-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center">
          {/* Text Content */}
          <div className="w-full lg:w-1/2 lg:pr-12 mb-10 lg:mb-0">
            <h1 className="heading-xl mb-6 text-gray-900">
              打造您梦想中的<br />数字视觉艺术创作
            </h1>
            <p className="paragraph mb-8 text-gray-600 max-w-lg">
              无论您是刚刚起步的数字创作者，还是经验丰富的设计师，我们的AI图像生成平台都能帮助您轻松实现创意并拓展创作边界。
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <Link href="/generate">
                <Button size="lg">开始免费创作</Button>
              </Link>
              <Button variant="secondary" size="lg">
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  观看演示
                </span>
              </Button>
            </div>
          </div>
          
          {/* Image/Visual Content */}
          <div className="w-full lg:w-1/2 relative">
            <div className="w-full max-w-lg mx-auto lg:mx-0 relative z-10">
              {/* 主图片 - 示例UI */}
              <div className="rounded-2xl shadow-xl overflow-hidden bg-white">
                <div className="p-4 border-b border-gray-100 flex items-center space-x-4">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="flex-1 bg-gray-100 rounded-full h-6"></div>
                </div>
                <div className="aspect-[4/3] bg-gray-50 relative">
                  {/* 这里放图像生成界面的一个预览，如果有具体图片使用Image组件 */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-gray-400">AI生成图片预览区域</p>
                  </div>
                </div>
                <div className="p-4 bg-white border-t border-gray-100 flex justify-between">
                  <div className="w-24 h-6 bg-gray-100 rounded-md"></div>
                  <div className="w-24 h-6 bg-green-100 rounded-md"></div>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-4 -right-4 md:-top-6 md:-right-8 bg-white rounded-lg shadow-md p-2 transform rotate-3">
                <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              
              <div className="absolute -bottom-4 -left-4 md:-bottom-6 md:-left-8 bg-white rounded-lg shadow-md p-2 transform -rotate-3">
                <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </div>
              </div>
            </div>
            
            {/* Background decoration */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-3xl max-h-3xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-green-50 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-50 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
              <div className="absolute bottom-24 right-24 w-64 h-64 bg-pink-50 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
            </div>
          </div>
        </div>
        
        {/* Trusted by section */}
        <div className="mt-16 md:mt-24 text-center">
          <p className="text-sm font-medium text-gray-500 mb-6">受到众多创意人士和企业的信赖</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            {['Adobe', 'Figma', 'Canva', 'Shopify', 'Dribbble'].map((brand, index) => (
              <div key={index} className="h-8 text-gray-400 flex items-center">
                <span className="text-lg font-bold">{brand}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection; 