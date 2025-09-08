import React, { useState } from 'react';

interface AdvancedSettingsProps {
  onChange: (settings: AdvancedSettingsType) => void;
  defaultSettings?: Partial<AdvancedSettingsType>;
}

export interface AdvancedSettingsType {
  steps: number;
  guidance: number;
  seed: number | null;
  useSeed: boolean;
  enhanceDetail: boolean;
  reduceNoise: boolean;
}

const defaultValues: AdvancedSettingsType = {
  steps: 30,
  guidance: 7.5,
  seed: null,
  useSeed: false,
  enhanceDetail: false,
  reduceNoise: false,
};

const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({ 
  onChange, 
  defaultSettings = {} 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<AdvancedSettingsType>({
    ...defaultValues,
    ...defaultSettings,
  });

  const handleChange = (key: keyof AdvancedSettingsType, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onChange(newSettings);
  };

  const handleToggleSeed = (checked: boolean) => {
    const seed = checked ? Math.floor(Math.random() * 1000000) : null;
    handleChange('useSeed', checked);
    handleChange('seed', seed);
  };

  return (
    <div className="w-full">
      <button
        type="button"
        className="flex w-full items-center justify-between py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>高级设置</span>
        <svg
          className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="mt-3 space-y-4 rounded-xl border border-gray-200 p-4 bg-gray-50">
          {/* 步数 */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="steps" className="block text-sm font-medium text-gray-700">
                采样步数
              </label>
              <span className="text-sm text-gray-500">{settings.steps}</span>
            </div>
            <input
              type="range"
              id="steps"
              min="10"
              max="50"
              step="1"
              value={settings.steps}
              onChange={(e) => handleChange('steps', parseInt(e.target.value))}
              className="mt-1 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>10</span>
              <span>30</span>
              <span>50</span>
            </div>
          </div>

          {/* 引导系数 */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="guidance" className="block text-sm font-medium text-gray-700">
                引导系数
              </label>
              <span className="text-sm text-gray-500">{settings.guidance}</span>
            </div>
            <input
              type="range"
              id="guidance"
              min="1"
              max="20"
              step="0.5"
              value={settings.guidance}
              onChange={(e) => handleChange('guidance', parseFloat(e.target.value))}
              className="mt-1 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1</span>
              <span>7.5</span>
              <span>20</span>
            </div>
          </div>

          {/* 种子 */}
          <div className="flex items-center justify-between">
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                  checked={settings.useSeed}
                  onChange={(e) => handleToggleSeed(e.target.checked)}
                />
                <span className="ml-2 text-sm font-medium text-gray-700">使用随机种子</span>
              </label>
              <p className="text-xs text-gray-500 mt-1">使用相同种子可以生成相似的图像</p>
            </div>
            {settings.useSeed && (
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={settings.seed || 0}
                  onChange={(e) => handleChange('seed', parseInt(e.target.value))}
                  className="w-24 h-8 px-2 py-1 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => handleChange('seed', Math.floor(Math.random() * 1000000))}
                  className="p-1 text-gray-500 hover:text-gray-700"
                >
                  <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* 增强选项 */}
          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                checked={settings.enhanceDetail}
                onChange={(e) => handleChange('enhanceDetail', e.target.checked)}
              />
              <span className="ml-2 text-sm font-medium text-gray-700">增强细节</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                checked={settings.reduceNoise}
                onChange={(e) => handleChange('reduceNoise', e.target.checked)}
              />
              <span className="ml-2 text-sm font-medium text-gray-700">降噪处理</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedSettings; 