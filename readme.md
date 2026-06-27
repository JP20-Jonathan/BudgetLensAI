# Badget

Aplicación web PWA para control de gastos, ingresos, presupuestos y tarjetas.

## Objetivo

Badget permite:

- Registrar gastos fijos
- Registrar gastos variables
- Registrar gastos imprevistos
- Registrar ingresos
- Administrar tarjetas de crédito
- Visualizar estadísticas financieras
- Gestionar presupuestos por categoría
- Exportar e importar respaldos

---

# Stack Tecnológico

## Frontend

- React
- TypeScript
- Vite

## Persistencia

- IndexedDB

Base de datos local en navegador.

Actualmente:

```ts
DB_NAME = "BadgetV4"
DB_VER = 2
```

## Librerías

- Recharts
- React Hooks
- IndexedDB API

---

# Estructura principal

```text
src/
│
├── components/
│   ├── AddModal.tsx
│   ├── ExpenseItem.tsx
│   ├── ConfirmDialog.tsx
│
├── pages/
│   ├── Dashboard.tsx
│   ├── Gastos.tsx
│   ├── Ingresos.tsx
│   ├── Presupuesto.tsx
│   ├── Tarjetas.tsx
│
├── lib/
│   ├── constants.ts
│   ├── db.ts
│   ├── utils.ts
│
└── App.tsx
```

---

# Tipos de registros

```ts
type RecordType =
  | "fijo"
  | "variable"
  | "imprevisto"
  | "ingreso";
```

## Fijo

Pagos recurrentes.

Ejemplos:

- Netflix
- Arriendo
- Internet

## Variable

Gastos con límite mensual.

Ejemplos:

- Comida
- Gasolina
- Ocio

Campos importantes:

```ts
amount
varConsumed
```

## Imprevisto

Gastos ocasionales.

Ejemplos:

- Emergencias
- Reparaciones

## Ingreso

Entradas de dinero.

Ejemplos:

- Salario
- Freelance
- Bonos

---

# IndexedDB

## Base de datos

```ts
DB_NAME = "BadgetV4"
```

## Stores esperadas

### registros

Campos principales:

```ts
id
type
name
amount
month
date
paid
category
```

Índices:

```ts
type
month
```

### cards

Campos principales:

```ts
id
name
balance
lastFour
```

---

# Flujo principal

## Crear registro

```text
AddModal
↓
onSave
↓
App.tsx
↓
addRegistro()
↓
DB.add()
↓
IndexedDB
```

## Editar registro

```text
AddModal
↓
onUpdate
↓
DB.put()
```

## Eliminar registro

```text
ExpenseItem
↓
onDelete
↓
DB.del()
```

---

# Páginas

## Dashboard

Muestra:

- Resumen financiero
- Próximos pagos
- Gráficas
- Distribución por categorías

## Gastos

Muestra:

- Gastos fijos
- Variables
- Imprevistos
- Pendientes
- Pagados
- Historial

## Ingresos

Filtra:

```ts
r.type === "ingreso"
```

Muestra:

- Total mensual
- Total histórico
- Evolución mensual

## Presupuesto

Control de presupuesto por categorías.

## Tarjetas

Administración de:

- Saldo
- Cupo
- Últimos 4 dígitos

---

# Exportación

Formato:

```json
{
  "registros": [],
  "cards": [],
  "ts": ""
}
```

---

# Importación

Permite:

- Importar registros
- Importar tarjetas
- Evitar IDs duplicados

---

# Problema identificado (Junio 2026)

La base IndexedDB fue encontrada en estado inconsistente.

Resultado observado:

```js
indexedDB.open("BadgetV4")
```

```text
Version: 1
Stores: []
```

Resultado esperado:

```text
Version: 2
Stores:
- registros
- cards
```

Consecuencias:

- Registros no persisten.
- Ingresos pueden desaparecer.
- Gastos pueden desaparecer.
- Consultas IndexedDB fallan.

---

# Próximo paso técnico

Forzar migración:

```ts
const DB_VER = 3;
```

para ejecutar nuevamente:

```ts
onupgradeneeded()
```

y reconstruir los object stores necesarios.