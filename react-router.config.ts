import type { Config } from '@react-router/dev/config';

export default {
  buildDirectory: 'build',
  serverBuildFile: 'index.js',
  appDirectory: './src/app',
  ssr: true,
  presets: [require('@vercel/react-router')],
} satisfies Config;