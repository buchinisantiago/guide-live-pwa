import { supabase } from './supabase'

export const api = {
  async createTour(guide_name, expires_at) {
    // Generate a random ID (matching the previous PHP short ID logic)
    const id = Math.random().toString(36).substring(2, 8).toUpperCase()
    
    const { data, error } = await supabase
      .from('tours')
      .insert([
        { id, guide_name, expires_at }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  },

  async getTour(id) {
    const { data, error } = await supabase
      .from('tours')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async endTour(id) {
    const { data, error } = await supabase
      .from('tours')
      .update({ status: 'ended' })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async upsertLocation(tour_id, lat, lng) {
    const { data, error } = await supabase
      .from('locations')
      .upsert({ 
        tour_id, 
        lat, 
        lng, 
        updated_at: new Date().toISOString() 
      }, { onConflict: 'tour_id' })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async getLocation(tour_id) {
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .eq('tour_id', tour_id)
      .single()

    if (error) throw error
    return data
  }
}
