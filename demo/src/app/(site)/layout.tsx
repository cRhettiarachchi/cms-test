import type { ReactNode } from 'react'
import { headers } from 'next/headers'
import { surveyLocaleHeader } from '../../survey-locale'

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const locale = (await headers()).get(surveyLocaleHeader) === 'ja' ? 'ja' : 'en'
  return <html lang={locale}><body style={{ margin: 0 }}>{children}</body></html>
}
