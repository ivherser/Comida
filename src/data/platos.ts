export type Grupo = 'carne' | 'vegetal' | 'pescado' | 'rapido' | 'postres'
export interface Plato { nombre: string; grupo: Grupo; legumbre: boolean }
const p = (nombre: string, grupo: Grupo, legumbre = false): Plato => ({ nombre, grupo, legumbre })
export const PLATOS: Plato[] = [
  // Carne (9)
  p('Cottage pie','carne'), p('Filetes rusos','carne'), p('Salchichas curry','carne'),
  p('Solomillo con patatas','carne'), p('Quiche','carne'), p('Causa limeña','carne'),
  p('Salchichas al vino','carne'), p('Pollo escabeche','carne'), p('Pollo ajillo','carne'),
  // Vegetal / legumbre (13)
  p('Pastel espinacas','vegetal'), p('Arroz 3d','vegetal'), p('Okonomiyaki','vegetal'),
  p('Risotto','vegetal'), p('Pasta con fritada','vegetal'), p('Trigueros con Portobello','vegetal'),
  p('Guisantes con jamón','vegetal',true), p('Lentejas','vegetal',true), p('Garbanzos','vegetal',true),
  p('Berenjena con picada','vegetal'), p('Puré calabaza','vegetal'), p('Sopa cebolla','vegetal'),
  p('Ramen','vegetal'),
  // Pescado (4)
  p('Merluza sofrito','pescado'), p('Salmón','pescado'), p('Bacalao bras','pescado'), p('Gulas / Rabas','pescado'),
  // Rápido (7)
  p('Pizza de fajitas','rapido'), p('Sandwich vegetal','rapido'), p('Gyozas','rapido'),
  p('Ensalada de patata','rapido'), p('Pisto huevos','rapido'), p('Pimientos padrón','rapido'),
  p('Falafel','rapido',true),
  // Postres / pan (4) — no entran en la propuesta principal
  p('Bizcocho','postres'), p('Tarta de queso','postres'), p('Bomba limon','postres'), p('Pan','postres'),
]
export const GRUPO_LABEL: Record<Grupo,string> = { carne:'Carne', vegetal:'Vegetal', pescado:'Pescado', rapido:'Rápido', postres:'Postres y pan' }
