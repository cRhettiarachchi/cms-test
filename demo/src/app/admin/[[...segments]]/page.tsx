import config from '@payload-config'
import { generatePageMetadata, RootPage } from '@payloadcms/next/views'
import { importMap } from '../importMap.js'

type PageProps = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[]>>
}

export const generateMetadata = (props: PageProps) => generatePageMetadata({ ...props, config })
export default function Admin(props: PageProps) {
  return RootPage({ ...props, config, importMap })
}
