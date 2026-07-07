// app/admin/home/page.tsx
// This route was consolidated into /admin/studio.
// Redirect legacy /admin/home → /admin/studio to preserve any bookmarks.

import { redirect } from 'next/navigation'

export default function AdminHomeLegacy() {
  redirect('/admin/studio')
}
