// app/admin/studio/page.tsx
// Default Studio page — shows the live canvas

import { StudioCanvas } from '@/features/studio/components/shell/studio-canvas'

export const metadata = {
  title: 'Nezus Experience Studio',
}

export default function StudioPage() {
  return <StudioCanvas />
}
