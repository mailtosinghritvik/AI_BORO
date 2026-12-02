import { Stack } from './Stack'

export function Loop() {
  return (
    <Stack
      id="loop"
      kicker="The loop"
      cards={[
        {
          n: '01',
          total: '04',
          pill: 'The field',
          title: 'Read the field',
          line: 'Search, the chat models, the ads, and the tools already running.',
          tone: '#d6adf2',
          icon: 'radar',
        },
        {
          n: '02',
          total: '04',
          pill: 'The join',
          title: 'Connect them',
          line: 'If a system has a door, we use it. If it does not, we build one.',
          tone: '#61c985',
          icon: 'join',
        },
        {
          n: '03',
          total: '04',
          pill: 'The lesson',
          title: 'Learn',
          line: 'What worked stays in the loop. A person decides what it may do.',
          tone: '#e3b866',
          icon: 'learn',
        },
        {
          n: '04',
          total: '04',
          pill: 'The return',
          title: 'Come back further on',
          line: 'The next month starts higher. Something new joins as a service.',
          tone: '#74b9ff',
          icon: 'rise',
        },
      ]}
    />
  )
}
