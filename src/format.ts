// Strip a list conjunction without removing the initial letter of words such as وقت or وصول.
const standalone = new Set(
  'وقت وضع وصول وجود وثائق وثيقة وظائف وظيفة وضوح وسائل وحدة وقوع وفور وتيرة وعي واجبات وزارة وجهات وكالة ورديات وفاء وعود وزن وسيلة وجهة وضعية واقع وقود وساطة'.split(
    ' ',
  ),
)
export function listHeading(text: string, index: number) {
  const part = text.trim()
  const word = part.match(/^[\u0621-\u064a]+/u)?.[0]
  if (!index || !word || standalone.has(word)) return part
  return part.replace(/^و\s*(?=[\u0621-\u064a])/u, '')
}
export function cleanPercents(text: string) {
  return text.replace(/[%٪]*([0-9]+(?:[.٫][0-9]+)?)\s*[%٪]+/gu, '$1%')
}
// Unify the list punctuation used in free-text summaries and the corresponding headings.
export function summaryCopy(text: string) {
  return cleanPercents(text).replace(/([،,]\s*)و\s*(?=تكرار|تفاوت)/gu, '$1')
}
export const percent = (value: number) => String(value) + '%'
