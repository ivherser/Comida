import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Ajuste, Registro } from '../types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const modoOnline = !!supabase

const LS_REG = 'comidas-registros'; const LS_AJU = 'comidas-ajustes'
const leerLS = <T,>(k: string): T[] => { try { return JSON.parse(localStorage.getItem(k) ?? '[]') } catch { return [] } }

export async function cargar(): Promise<{ registros: Registro[]; ajustes: Ajuste[] }> {
  if (!supabase) return { registros: leerLS(LS_REG), ajustes: leerLS(LS_AJU) }
  const [r, a] = await Promise.all([
    supabase.from('meal_log').select('fecha,tipo,plato,grupo,legumbre').order('fecha'),
    supabase.from('meal_plan_overrides').select('fecha,plato,grupo,legumbre').order('fecha'),
  ])
  if (r.error) throw new Error(r.error.message)
  if (a.error) throw new Error(a.error.message)
  return { registros: (r.data ?? []) as Registro[], ajustes: (a.data ?? []) as Ajuste[] }
}
export async function guardarRegistro(reg: Registro): Promise<void> {
  if (!supabase) {
    const todos = leerLS<Registro>(LS_REG).filter(x => !(x.fecha === reg.fecha && x.tipo === reg.tipo))
    localStorage.setItem(LS_REG, JSON.stringify([...todos, reg])); return
  }
  const { error } = await supabase.from('meal_log').upsert(reg, { onConflict: 'fecha,tipo' })
  if (error) throw new Error(error.message)
}
export async function guardarAjuste(aju: Ajuste | null, fecha: string): Promise<void> {
  if (!supabase) {
    const todos = leerLS<Ajuste>(LS_AJU).filter(x => x.fecha !== fecha)
    localStorage.setItem(LS_AJU, JSON.stringify(aju ? [...todos, aju] : todos)); return
  }
  if (!aju) { const { error } = await supabase.from('meal_plan_overrides').delete().eq('fecha', fecha); if (error) throw new Error(error.message); return }
  const { error } = await supabase.from('meal_plan_overrides').upsert(aju, { onConflict: 'fecha' })
  if (error) throw new Error(error.message)
}
