/**
 * Format UUID for display
 * ממיר UUID למספר קצר וקריא יותר
 */

/**
 * המרת UUID למספר קצר וקריא
 * מציג את 8 התווים הראשונים בלבד
 * דוגמה: 550e8400-e29b-41d4-a716-446655440000 → 550E8400
 */
export function formatShortId(id: string): string {
  if (!id) return ''
  return id.substring(0, 8).toUpperCase()
}

/**
 * המרת UUID לפורמט קריא עם מקפים
 * מציג רק את החלק הראשון והאחרון
 * דוגמה: 550e8400-e29b-41d4-a716-446655440000 → 550E-4000
 */
export function formatCompactId(id: string): string {
  if (!id) return ''
  const parts = id.split('-')
  if (parts.length < 2) return id.substring(0, 8).toUpperCase()
  
  const first = parts[0].substring(0, 4).toUpperCase()
  const last = parts[parts.length - 1].substring(-4).toUpperCase()
  return `${first}-${last}`
}

/**
 * המרת UUID לפורמט עם אייקון
 * מציג את 6 התווים הראשונים עם סימן #
 * דוגמה: 550e8400-e29b-41d4-a716-446655440000 → #550E84
 */
export function formatHashId(id: string): string {
  if (!id) return ''
  return '#' + id.substring(0, 6).toUpperCase()
}

/**
 * מספור רץ ידידותי למשתמש (1, 2, 3...) לרשומות שאין להן מספר משלהן
 * (למשל הפקדות), במקום להציג את ה-UUID הפנימי.
 * המספור לפי סדר כרונולוגי (הישנה = 1), כך שאותה הפקדה מקבלת אותו מספר
 * בלי קשר לסדר שבו הרשימה מוצגת (דוח מפקיד, היסטוריית איש קשר וכו').
 */
export function buildSequentialNumbers<T extends { id: string | number; created_at?: string }>(
  items: T[],
  getDate: (item: T) => string | undefined
): Map<string, number> {
  const time = (s?: string) => {
    const t = s ? new Date(s).getTime() : NaN
    return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t
  }
  const sorted = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) =>
      time(getDate(a.item)) - time(getDate(b.item)) ||
      time(a.item.created_at) - time(b.item.created_at) ||
      a.index - b.index
    )
  const map = new Map<string, number>()
  sorted.forEach(({ item }, i) => map.set(String(item.id), i + 1))
  return map
}
