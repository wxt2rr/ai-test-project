import React from 'react';
import FeatureCard from './FeatureCard';

const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: 'brush',
      title: "海量风格选择",
      description: "从写实派到抽象艺术，从动漫风到科幻风，提供数百种风格供您选择和混合。"
    },
    {
      icon: 'cloud',
      title: "云端高效渲染",
      description: "利用云端强大的GPU集群，即使是复杂的图像也能在数秒内生成，无需等待。"
    },
    {
      icon: 'rocket',
      title: "跨平台创作",
      description: "通过Web、iOS和Android应用随时随地创作，所有创意都会自动同步到您的账户。"
    },
    {
      icon: 'bulb',
      title: "智能提示优化",
      description: "AI助手会分析您的描述，提供改进建议，让您的创意表达更加准确和丰富。"
    },
    {
      icon: 'sparkles',
      title: "一键编辑与优化",
      description: "生成图像后，您可以进行无损编辑，调整颜色、构图和细节，无需重新生成。"
    },
    {
      icon: 'lock',
      title: "创作者社区",
      description: "加入全球创作者社区，分享您的作品，获取灵感，并参与各种创意挑战和活动。"
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="heading-lg mb-4 text-gray-900">
            智能创作工具，让创意无限可能
          </h2>
          <p className="paragraph text-gray-600">
            我们的平台融合了最先进的AI技术，为您提供专业级的图像创作体验
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection; 