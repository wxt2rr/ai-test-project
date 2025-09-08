import React from 'react';
import Image from 'next/image';

const TestimonialSection: React.FC = () => {
  return (
    <section className="py-16 md:py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="heading-lg mb-4 text-gray-900">
            创作者们的真实评价
          </h2>
          <p className="paragraph text-gray-600">
            来自全球各地数字创作者、设计师和艺术爱好者的真实反馈
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Testimonial 1 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg 
                  key={star}
                  className="w-5 h-5 text-yellow-400" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            
            <blockquote className="mb-6">
              <p className="text-gray-700 italic">
                "作为一名自由插画师，AI图像生成器让我的工作效率提高了300%。我可以快速生成概念草图，然后在上面进行创作，节省了大量时间。"
              </p>
            </blockquote>
            
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden mr-4">
                {/* 用户头像 */}
                <div className="w-full h-full flex items-center justify-center bg-green-100 text-green-600 font-bold">
                  LM
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">林梦洁</h4>
                <p className="text-sm text-gray-500">自由插画师</p>
              </div>
            </div>
          </div>
          
          {/* Testimonial 2 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg 
                  key={star}
                  className="w-5 h-5 text-yellow-400" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            
            <blockquote className="mb-6">
              <p className="text-gray-700 italic">
                "这个平台的风格选择非常丰富，我可以根据不同电商场景生成完美的产品配图。客户反馈非常好，转化率提高了25%！"
              </p>
            </blockquote>
            
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden mr-4">
                {/* 用户头像 */}
                <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-600 font-bold">
                  ZH
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">张宏远</h4>
                <p className="text-sm text-gray-500">电商设计主管</p>
              </div>
            </div>
          </div>
          
          {/* Testimonial 3 */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg 
                  key={star}
                  className="w-5 h-5 text-yellow-400" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            
            <blockquote className="mb-6">
              <p className="text-gray-700 italic">
                "作为AI艺术爱好者，我尝试过市面上几乎所有的图像生成工具，这个平台的易用性和创意可能性远超其他。社区也非常活跃！"
              </p>
            </blockquote>
            
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden mr-4">
                {/* 用户头像 */}
                <div className="w-full h-full flex items-center justify-center bg-purple-100 text-purple-600 font-bold">
                  WY
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">王艺</h4>
                <p className="text-sm text-gray-500">数字艺术爱好者</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection; 