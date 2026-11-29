export type SurveyLocale = 'en' | 'ja'

export const surveyLocaleHeader = 'x-survey-locale'

export function surveyHref(id: number | string, locale: SurveyLocale) {
  return '/forms/' + id + '?locale=' + locale
}

export function respondentLocale(choice: string | null, acceptLanguage: string | null): SurveyLocale {
  if (choice === 'ja' || choice === 'en') return choice
  let preferred: SurveyLocale = 'en'
  let highest = 0
  for (const entry of (acceptLanguage || '').split(',')) {
    const match = /^\s*(en|ja)(?:-[a-z0-9-]+)?\s*(?:;\s*q=([01](?:\.\d{0,3})?))?\s*$/i.exec(entry)
    if (!match) continue
    const weight = Number(match[2] ?? 1)
    if (weight > highest && weight <= 1) {
      preferred = match[1].toLowerCase() === 'ja' ? 'ja' : 'en'
      highest = weight
    }
  }
  return preferred
}
