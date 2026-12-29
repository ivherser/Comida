import { useEffect, useMemo, useState } from 'react'
import { GRUPO_LABEL, PLATOS, type Grupo } from './data/platos'
import { GRUPO_DIA_LABEL, iso, lunesDe, planSemana } from './plan'
import { cargar, guardarAjuste, guardarRegistro, modoOnline } from './services/storage'
import type { Ajuste, Registro } from './types'

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const fmt = (f: string) => new Date(f + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

export default function App() {
  const [lunes, setLunes] = useState(() => lunesDe(new Date()))
  const [registros, setRegistros] = useState<Registro[]>([])
  const [ajustes, setAjustes] = useState<Ajuste[]>([])
  const [error, setError] = useState('')
  const [editando, setEditando] = useState<string | null>(null)
  const [textoLibre, setTextoLibre] = useState('')
  const [cenas, setCenas] = useState<Record<string, string>>({})
  const hoy = iso(new Date())

  useEffect(() => { cargar().then(d => { setRegistros(d.registros); setAjustes(d.ajustes) }).catch(e => setError(String(e.message ?? e))) }, [])
  const plan = useMemo(() => planSemana(lunes, registros, ajustes), [lunes, registros, ajustes])
  const legSemana = plan.filter(d => d.legumbre).length

  const registrar = async (fecha: string, plato: string, grupo: Registro['grupo'], legumbre: boolean) => {
    const reg: Registro = { fecha, tipo: 'comida', plato, grupo, legumbre }
    try { await guardarRegistro(reg); setRegistros(rs => [...rs.filter(r => !(r.fecha === fecha && r.tipo === 'comida')), reg]); setEditando(null) }
    catch (e) { setError(String((e as Error).message)) }
  }
  const registrarCena = async (fecha: string) => {
    const plato = (cenas[fecha] ?? '').trim() || 'Ensalada'
    const reg: Registro = { fecha, tipo: 'cena', plato, grupo: plato.toLowerCase() === 'ensalada' ? 'ensalada' : 'libre', legumbre: false }
    try { await guardarRegistro(reg); setRegistros(rs => [...rs.filter(r => !(r.fecha === fecha && r.tipo === 'cena')), reg]) }
    catch (e) { setError(String((e as Error).message)) }
  }
  const ajustar = async (fecha: string, plato: string, grupo: Grupo | 'libre', legumbre: boolean) => {
    const aju: Ajuste = { fecha, plato, grupo, legumbre }
    try { await guardarAjuste(aju, fecha); setAjustes(as => [...as.filter(a => a.fecha !== fecha), aju]); setEditando(null); setTextoLibre('') }
    catch (e) { setError(String((e as Error).message)) }
  }
  const moverSemana = (n: number) => setLunes(l => { const d = new Date(l); d.setDate(d.getDate() + 7 * n); return d })

  return (
    <main className="app">
      <header><h1>Comidas</h1><p>Propuesta semanal por grupos · v1.1</p></header>
      <p className="modo">{modoOnline ? 'Registro en Supabase' : 'Modo local: el registro se guarda en este dispositivo'}</p>
      {error && <p className="error" role="alert">{error}. Si acabas de desplegar, comprueba que ejecutaste supabase/schema.sql y pusiste las variables en Vercel.</p>}
      <nav className="semana">
        <button onClick={() => moverSemana(-1)}>Semana anterior</button>
        <strong>{fmt(iso(lunes))} – {fmt(plan[6].fecha)}</strong>
        <button onClick={() => moverSemana(1)}>Semana siguiente</button>
      </nav>
      <p className="resumen">Legumbres esta semana: {legSemana} (objetivo 2-3) · Domingo libre</p>
      {plan.map(dia => {
        const reg = registros.find(r => r.fecha === dia.fecha && r.tipo === 'comida')
        const cena = registros.find(r => r.fecha === dia.fecha && r.tipo === 'cena')
        return (
          <section key={dia.fecha} className={'dia' + (dia.fecha === hoy ? ' hoy' : '')}>
            <div className="dia-cab"><h2>{DIAS[dia.diaSemana]} {fmt(dia.fecha)}</h2><span className="grupo">{GRUPO_DIA_LABEL[dia.grupo]}</span></div>
            {dia.grupo === 'libre'
              ? <p className="libre">Día libre, sin propuesta.</p>
              : <p className="plato">{reg ? reg.plato : dia.plato}{dia.ajustado && !reg ? ' (ajustado por ti)' : ''}</p>}
            {reg && <p className="hecho">Registrado: {reg.plato}</p>}
            <div className="acciones">
              {dia.plato && !reg && <button onClick={() => registrar(dia.fecha, dia.plato!, dia.grupo === 'legumbre' || dia.grupo === 'vegetal' ? 'vegetal' : dia.grupo, dia.legumbre)}>He comido esto</button>}
              <button onClick={() => setEditando(editando === dia.fecha ? null : dia.fecha)}>Cambiar / registrar otra cosa</button>
            </div>
            {editando === dia.fecha && (
              <div className="editor">
                {(['carne', 'vegetal', 'pescado', 'rapido'] as Grupo[]).map(g => (
                  <div key={g}><h3>{GRUPO_LABEL[g]}</h3><div className="chips">
                    {PLATOS.filter(x => x.grupo === g).map(x => (
                      <span key={x.nombre} className="chip-wrap">
                        <button className="chip" onClick={() => ajustar(dia.fecha, x.nombre, g, x.legumbre)}>{x.nombre}{x.legumbre ? ' · legumbre' : ''}</button>
                        <button className="chip hecho-btn" title="Registrar como comido" onClick={() => registrar(dia.fecha, x.nombre, g, x.legumbre)}>✓</button>
                      </span>
                    ))}
                  </div></div>
                ))}
                <div className="libre-fila">
                  <input value={textoLibre} onChange={e => setTextoLibre(e.target.value)} placeholder="Otro plato (texto libre)" />
                  <button disabled={!textoLibre.trim()} onClick={() => ajustar(dia.fecha, textoLibre.trim(), 'libre', false)}>Proponer</button>
                  <button disabled={!textoLibre.trim()} onClick={() => registrar(dia.fecha, textoLibre.trim(), 'libre', false)}>Registrar comido</button>
                </div>
                <p className="ayuda">Tocar un plato lo deja como propuesta del día; el ✓ lo registra como comido y reajusta el resto de la semana.</p>
              </div>
            )}
            <div className="cena">
              <label>Cena: </label>
              <input value={cenas[dia.fecha] ?? cena?.plato ?? ''} placeholder="Ensalada"
                onChange={e => setCenas(c => ({ ...c, [dia.fecha]: e.target.value }))} />
              <button onClick={() => registrarCena(dia.fecha)}>Registrar cena</button>
              {cena && <span className="hecho">✓ {cena.plato}</span>}
            </div>
          </section>
        )
      })}
      <section className="dia">
        <h2>Postres y pan</h2>
        <p className="ayuda">No entran en la propuesta principal: {PLATOS.filter(x => x.grupo === 'postres').map(x => x.nombre).join(', ')}.</p>
      </section>
    </main>
  )
}
