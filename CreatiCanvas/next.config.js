/** @type {import('next').NextConfig} */
const nextConfig = {
  // 暂时禁用 Turbopack 避免兼容性问题
  // experimental: {
  //   turbo: {},
  // },
  typescript: {
    // 在开发阶段忽略类型错误
    ignoreBuildErrors: true,
  },
  eslint: {
    // 在开发阶段忽略 ESLint 错误
    ignoreDuringBuilds: true,
  },
}

module.exports = nextConfig