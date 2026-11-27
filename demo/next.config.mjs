import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload({
  output: process.env.BUILD_CONTAINER === '1' ? 'standalone' : undefined,
  outputFileTracingIncludes: {
    '/*': ['./node_modules/@libsql/linux-*-gnu/**/*'],
  },
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  webpack(config) {
    config.resolve.extensionAlias = {
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
      '.cjs': ['.cts', '.cjs'],
    }
    return config
  },
}, { devBundleServerPackages: false })
