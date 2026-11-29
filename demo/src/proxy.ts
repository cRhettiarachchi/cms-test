import { NextResponse, type NextRequest } from 'next/server'
import { respondentLocale, surveyLocaleHeader } from './survey-locale'

// Layouts cannot read query parameters. Forward the choice to both the HTML
// document and the Payload query so they agree on the first response.
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers)
  headers.set(surveyLocaleHeader, respondentLocale(request.nextUrl.searchParams.get('locale'), headers.get('accept-language')))
  return NextResponse.next({ request: { headers } })
}

export const config = { matcher: '/forms/:id' }
