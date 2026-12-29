import type { Grupo } from './data/platos'
export type TipoComida = 'comida' | 'cena'
export interface Registro { fecha: string; tipo: TipoComida; plato: string; grupo: Grupo | 'libre' | 'ensalada'; legumbre: boolean }
export interface Ajuste { fecha: string; plato: string; grupo: Grupo | 'libre'; legumbre: boolean }
export type GrupoDia = Grupo | 'legumbre' | 'libre'
export interface DiaPlan { fecha: string; diaSemana: number; grupo: GrupoDia; plato: string | null; legumbre: boolean; ajustado: boolean }
