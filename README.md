# Comidas

Web para organizar las comidas de la semana por grupos, con propuesta ajustable
y registro de lo realmente comido. Versión visible v1.1 (1.<nº de PR>).

## Reglas del plan

- Solo las comidas llevan propuesta; las cenas se registran sin propuesta
  (ensalada por defecto, editable cualquier día).
- Esquema por grupos: lunes legumbre, martes carne, miércoles vegetal,
  jueves pescado, viernes legumbre, sábado alterna según la semana ISO
  (par rápido, impar carne; cada 3 semanas sábado legumbre para llegar a 3),
  domingo libre.
- Objetivo: 2-3 platos de legumbres a la semana. Cuentan como legumbre:
  lentejas, garbanzos, guisantes con jamón y falafel. El miércoles vegetal
  propone platos vegetales sin legumbre principal.
- Lista inicial: los 41 platos de la lista «Comidas» de Microsoft To Do
  (`lista-comidas-todo.md`). Postres y pan no entran en la propuesta principal.
- Reajuste con el registro: un plato comido en los últimos 21 días no se
  repropone si hay alternativa; si ya van 3 legumbres registradas en la
  semana, los días de legumbre restantes pasan a vegetal; si un día de
  legumbre se registró sin legumbre y la semana bajaría de 2, el sábado
  se convierte en legumbre.
- Cambiar la propuesta de cualquier día: otro plato del mismo grupo, de otro
  grupo o texto libre. Los ajustes se guardan y respetan el reajuste.

## Ejecutar en local

```bash
npm install
npm run dev
```

Sin variables de entorno funciona en modo local: el registro y los ajustes se
guardan en el `localStorage` del navegador.

## Puesta en marcha (Vercel + Supabase)

1. Supabase → **SQL Editor → New query**: pegar entero `supabase/schema.sql`
   y **Run**. Crea `meal_log` (registro) y `meal_plan_overrides` (ajustes),
   con RLS y políticas permisivas para `anon`. Es idempotente.
2. Vercel → importar el repo `comida` (framework Vite, build `npm run build`,
   salida `dist/`).
3. Vercel → proyecto → **Settings → Environment Variables**: añadir
   `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (la clave publicable,
   nunca la secreta) para Production y redesplegar.
