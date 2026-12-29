import { PLATOS, type Grupo } from './data/platos'
import type { Ajuste, DiaPlan, GrupoDia, Registro } from './types'

export const iso = (d: Date) => d.toISOString().slice(0, 10)
export function lunesDe(fecha: Date): Date {
  const d = new Date(fecha); const dia = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - dia); d.setHours(12, 0, 0, 0); return d
}
function semanaISO(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dia = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - dia + 3)
  const primero = new Date(Date.UTC(t.getUTCFullYear(), 0, 4))
  return 1 + Math.round(((t.getTime() - primero.getTime()) / 86400000 - 3 + ((primero.getUTCDay() + 6) % 7)) / 7)
}
/** Esquema por grupos. Sábado alterna por semana ISO: par rápido, impar carne;
 *  cada 3 semanas (semana % 3 === 0) el sábado es legumbre, para llegar a 3 esa semana. */
export function grupoBase(lunes: Date, diaSemana: number): GrupoDia {
  const sem = semanaISO(lunes)
  switch (diaSemana) {
    case 0: return 'legumbre'
    case 1: return 'carne'
    case 2: return 'vegetal'
    case 3: return 'pescado'
    case 4: return 'legumbre'
    case 5: return sem % 3 === 0 ? 'legumbre' : sem % 2 === 0 ? 'rapido' : 'carne'
    default: return 'libre'
  }
}
function candidatos(grupo: GrupoDia) {
  if (grupo === 'legumbre') return PLATOS.filter(x => x.legumbre)
  if (grupo === 'vegetal') return PLATOS.filter(x => x.grupo === 'vegetal' && !x.legumbre)
  if (grupo === 'libre') return []
  return PLATOS.filter(x => x.grupo === grupo)
}
/** Propuesta de la semana reajustada con el registro:
 *  - platos comidos en los últimos 21 días no se reproponen si hay alternativa;
 *  - si ya se registraron legumbres esta semana fuera de plan, los días de legumbre
 *    restantes pasan a vegetal cuando ya se alcanzó el máximo de 3, y si un día de
 *    legumbre se registró sin legumbre, el sábado se convierte en legumbre para
 *    no bajar de 2. */
export function planSemana(lunes: Date, registros: Registro[], ajustes: Ajuste[]): DiaPlan[] {
  const fechas = Array.from({ length: 7 }, (_, i) => { const d = new Date(lunes); d.setDate(d.getDate() + i); return iso(d) })
  const regSemana = registros.filter(r => r.tipo === 'comida' && fechas.includes(r.fecha))
  const legumbresHechas = regSemana.filter(r => r.legumbre).length
  const diasLegumbrePerdidos = fechas.slice(0, 5).filter((f, i) =>
    grupoBase(lunes, i) === 'legumbre' && regSemana.some(r => r.fecha === f && !r.legumbre)).length
  const recientes = new Set(registros.filter(r => {
    const diff = (new Date(fechas[0]).getTime() - new Date(r.fecha).getTime()) / 86400000
    return diff >= -6 && diff <= 21
  }).map(r => r.plato.toLowerCase()))
  const usados = new Set<string>()
  let legumbresPlan = legumbresHechas
  return fechas.map((fecha, i) => {
    const ajuste = ajustes.find(a => a.fecha === fecha)
    const registrado = regSemana.find(r => r.fecha === fecha)
    let grupo = grupoBase(lunes, i)
    // Reequilibrio de legumbres
    if (!registrado && !ajuste) {
      if (grupo === 'legumbre' && legumbresPlan >= 3) grupo = 'vegetal'
      if (i === 5 && grupo !== 'legumbre' && legumbresPlan + diasLegumbrePerdidos < 2) grupo = 'legumbre'
    }
    if (ajuste) {
      if (ajuste.legumbre && !registrado) legumbresPlan++
      return { fecha, diaSemana: i, grupo: ajuste.legumbre ? 'legumbre' : ajuste.grupo === 'libre' ? 'libre' : ajuste.grupo, plato: ajuste.plato, legumbre: ajuste.legumbre, ajustado: true }
    }
    if (grupo === 'libre') return { fecha, diaSemana: i, grupo, plato: null, legumbre: false, ajustado: false }
    const pool = candidatos(grupo)
    const libre = pool.filter(x => !recientes.has(x.nombre.toLowerCase()) && !usados.has(x.nombre))
    const elegido = (libre[0] ?? pool.find(x => !usados.has(x.nombre)) ?? pool[0])
    if (elegido) usados.add(elegido.nombre)
    const leg = grupo === 'legumbre' || (elegido?.legumbre ?? false)
    if (leg && !registrado) legumbresPlan++
    return { fecha, diaSemana: i, grupo, plato: elegido?.nombre ?? null, legumbre: leg, ajustado: false }
  })
}
export const GRUPO_DIA_LABEL: Record<GrupoDia, string> = {
  legumbre: 'Legumbre', carne: 'Carne', vegetal: 'Vegetal', pescado: 'Pescado', rapido: 'Rápido', libre: 'Libre', postres: 'Postres y pan',
}
export type { Grupo }
