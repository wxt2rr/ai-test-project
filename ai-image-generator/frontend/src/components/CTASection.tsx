import React from 'react';
import Link from 'next/link';
import Button from './Button';

const CTASection: React.FC = () => {
  return (
    <section className="py-16 md:py-24 bg-gradient-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="heading-lg mb-6 text-gray-900">
            今天就开启您的AI创意之旅
          </h2>
          <p className="paragraph mb-8 text-gray-600 max-w-2xl mx-auto">
            无论您是想提升设计效率，探索新的艺术形式，还是为您的产品找到完美的视觉表达，我们的AI图像生成平台都能助您一臂之力。
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/generate">
              <Button size="lg">免费开始创作</Button>
            </Link>
            <Link href="/pricing">
              <Button variant="secondary" size="lg">了解价格方案</Button>
            </Link>
          </div>
          
          <div className="mt-10 pt-10 border-t border-gray-200 max-w-2xl mx-auto">
            <p className="text-sm text-gray-500 mb-4">我们受到全球创作者的信赖</p>
            <div className="flex flex-wrap justify-center gap-8">
              <div className="text-lg font-bold text-gray-400">20,000+</div>
              <div className="text-lg font-bold text-gray-400">活跃用户</div>
              <div className="text-lg font-bold text-gray-400">100+</div>
              <div className="text-lg font-bold text-gray-400">国家和地区</div>
              <div className="text-lg font-bold text-gray-400">100万+</div>
              <div className="text-lg font-bold text-gray-400">生成作品</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection; 