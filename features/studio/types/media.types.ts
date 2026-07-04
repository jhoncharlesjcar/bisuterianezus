// features/studio/types/media.types.ts

export type MediaType = 'image' | 'video' | 'svg' | 'font'

export interface MediaAsset {
  id: string
  filename: string
  originalName?: string
  url: string
  type: MediaType
  mimeType?: string
  sizeBytes?: number
  width?: number
  height?: number
  altText?: string
  tags: string[]
  uploadedBy?: string
  createdAt: string
}
