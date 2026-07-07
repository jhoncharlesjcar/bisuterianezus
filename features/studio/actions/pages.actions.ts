'use server'
// features/studio/actions/pages.actions.ts

import { createClient } from '@/lib/supabase/server'

export interface StudioPage {
  id: string
  slug: string
  title: string
  template: 'collection' | 'campaign' | 'editorial' | 'informational'
  status: 'draft' | 'published'
  config: Record<string, any> // Stores the sections for this specific page
  created_at: string
  updated_at: string
}

export async function listPages(): Promise<{ success: boolean; data?: StudioPage[]; error?: string }> {
  const supabase = await createClient()
  try {
    const { data, error } = await supabase
      .from('studio_pages')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      if (error.code === '42P01') {
        // Table doesn't exist yet, return empty list gracefully
        return { success: true, data: [] }
      }
      throw error
    }

    return { success: true, data: data as StudioPage[] }
  } catch (err: any) {
    console.error('[pages.actions] listPages error:', err)
    return { success: false, error: err.message }
  }
}

export async function createPage(params: {
  title: string
  slug: string
  template: StudioPage['template']
}): Promise<{ success: boolean; data?: StudioPage; error?: string }> {
  const supabase = await createClient()
  try {
    // Generate an initial config based on the template
    const initialConfig = getTemplateConfig(params.template)
    
    const { data, error } = await supabase
      .from('studio_pages')
      .insert({
        title: params.title,
        slug: params.slug,
        template: params.template,
        status: 'draft',
        config: initialConfig
      })
      .select()
      .single()

    if (error) throw error

    return { success: true, data: data as StudioPage }
  } catch (err: any) {
    console.error('[pages.actions] createPage error:', err)
    return { success: false, error: err.message }
  }
}

export async function getPageBySlug(slug: string): Promise<{ success: boolean; data?: StudioPage; error?: string }> {
  const supabase = await createClient()
  try {
    const { data, error } = await supabase
      .from('studio_pages')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published') // Only serve published pages to the public router
      .single()

    if (error) {
      if (error.code === 'PGRST116') return { success: true, data: undefined } // Not found
      if (error.code === '42P01') return { success: true, data: undefined } // Table doesn't exist
      throw error
    }

    return { success: true, data: data as StudioPage }
  } catch (err: any) {
    console.error('[pages.actions] getPageBySlug error:', err)
    return { success: false, error: err.message }
  }
}

export async function deletePage(id: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  try {
    const { error } = await supabase
      .from('studio_pages')
      .delete()
      .eq('id', id)

    if (error) throw error
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function togglePageStatus(id: string, currentStatus: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  try {
    const nextStatus = currentStatus === 'draft' ? 'published' : 'draft'
    const { error } = await supabase
      .from('studio_pages')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) throw error
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}


function getTemplateConfig(template: StudioPage['template']) {
  // Return a base JSON structure of sections depending on the template.
  // This would match the structure that Experience Studio expects.
  switch (template) {
    case 'collection':
      return { sections: [{ type: 'hero' }, { type: 'products' }, { type: 'newsletter' }] }
    case 'campaign':
      return { sections: [{ type: 'promotions' }, { type: 'products' }] }
    case 'editorial':
      return { sections: [{ type: 'hero' }, { type: 'lookbook' }, { type: 'about' }] }
    case 'informational':
      return { sections: [{ type: 'about' }, { type: 'testimonials' }] }
    default:
      return { sections: [] }
  }
}
