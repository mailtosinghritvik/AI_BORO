import { Stack } from './Stack'

export function Proof() {
  return (
    <Stack
      id="proof"
      kicker="Already running"
      cards={[
        {
          n: '01',
          total: '03',
          pill: 'The inbox',
          title: 'From the inbox into the books',
          line: 'Invoices arrive as PDFs. A person accepts the match before it becomes a bill.',
          tone: '#ff8fab',
          icon: 'inbox',
        },
        {
          n: '02',
          total: '03',
          pill: 'The fleet',
          title: 'A tracker with no door',
          line: 'No interface to call. The reports are pulled the way a dispatcher would.',
          tone: '#ffb347',
          icon: 'truck',
        },
        {
          n: '03',
          total: '03',
          pill: 'The schedule',
          title: 'Eleven hundred tasks',
          line: 'Links, crews, and calendars intact. The critical path solves as someone types.',
          tone: '#7dcea0',
          icon: 'schedule',
        },
      ]}
    />
  )
}
