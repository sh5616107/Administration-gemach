import { describe, it, expect, vi } from 'vitest'
import { buildDepositorReportHtml } from '../services/documents'
import { buildSequentialNumbers } from '../utils/formatId'

vi.mock('html2canvas', () => ({ default: vi.fn() }))
vi.mock('jspdf', () => ({ default: vi.fn() }))

const UUID_A = '550e8400-e29b-41d4-a716-446655440000'
const UUID_B = '9b2f1c3d-1111-4222-8333-944455556666'

const baseDeposit = {
  amount: 1000,
  period_type: 'flexible',
  status: 'active',
  is_recurring: 0,
}

describe('דוח מפקיד - ללא UUID בעמודת המספר', () => {
  it('מציג מספר רץ ולא את ה-UUID הפנימי', () => {
    const html = buildDepositorReportHtml({
      gemachName: 'גמ"ח',
      depositorName: 'בדיקה',
      // מסודר מהחדשה לישנה, כמו שהמסכים שולחים
      deposits: [
        { ...baseDeposit, id: UUID_B, deposit_date: '2026-03-01' },
        { ...baseDeposit, id: UUID_A, deposit_date: '2026-01-01' },
      ],
      totalActive: 2000,
      totalWithdrawn: 0,
    })
    expect(html).not.toContain(UUID_A)
    expect(html).not.toContain(UUID_B)
    expect(html).toContain('<td>1</td>')
    expect(html).toContain('<td>2</td>')
  })
})

describe('buildSequentialNumbers', () => {
  it('ממספר לפי תאריך, הישנה ראשונה, בלי תלות בסדר הקלט', () => {
    const map = buildSequentialNumbers(
      [
        { id: 'c', d: '2026-05-01' },
        { id: 'a', d: '2026-01-01' },
        { id: 'b', d: '2026-03-01' },
      ],
      x => x.d
    )
    expect(map.get('a')).toBe(1)
    expect(map.get('b')).toBe(2)
    expect(map.get('c')).toBe(3)
  })
})
