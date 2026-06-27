# TODO - Badget

## Prioridad Alta

### Reparar IndexedDB

Archivo:

```text
src/lib/db.ts
```

Cambiar:

```ts
const DB_VER = 2;
```

por:

```ts
const DB_VER = 3;
```

Verificar:

```js
indexedDB.open("BadgetV4")
```

Resultado esperado:

```text
Version: 3

Stores:
- registros
- cards
```

---

### Validar creación de registros

Archivo:

```text
src/App.tsx
```

Buscar:

```ts
addRegistro()
```

Confirmar:

- Se ejecuta al guardar.
- Llama DB.add().
- Actualiza estado global.

---

### Validar guardado de ingresos

Crear ingreso de prueba:

```text
Nombre: Salario
Monto: 1000000
Tipo: ingreso
```

Confirmar:

- IndexedDB lo almacena.
- Sobrevive al refresco.
- Aparece en Ingresos.tsx.

---

### Agregar logs temporales

Archivo:

```text
src/pages/Ingresos.tsx
```

Agregar:

```ts
console.log(registros);
console.log(
  registros.filter(r => r.type === "ingreso")
);
```

Eliminar cuando termine la depuración.

---

## Prioridad Media

### Dashboard

Agregar:

- Balance neto mensual
- Comparación contra mes anterior
- Indicador de ahorro

---

### Gastos

Agregar:

- Buscador
- Ordenamiento
- Filtros avanzados
- Agrupación personalizada

---

### Ingresos

Agregar:

- Categorías de ingreso
- Ingresos recurrentes
- Proyección futura

---

### Tarjetas

Agregar:

- Fecha de corte
- Fecha de pago
- Cupo disponible
- Intereses estimados

---

## PWA

Pendiente:

- Notificaciones locales
- Recordatorios de vencimiento
- Badge de pendientes

---

## Exportación

Pendiente:

- CSV
- Excel
- PDF

---

## Seguridad

Pendiente:

- Backups automáticos
- Validación de archivos importados
- Restauración automática

---

## Testing

Crear:

- Unit tests
- Integration tests
- Tests IndexedDB
- Tests Import/Export

---

## Refactor futuro

### IndexedDB

Evaluar migrar a:

- Dexie.js

Ventajas:

- Menos código
- Migraciones más simples
- Mejor tipado TypeScript

---

## Flujo de verificación final

```text
1. Reparar IndexedDB

2. Crear ingreso

3. Crear gasto

4. Refrescar navegador

5. Confirmar persistencia

6. Confirmar estadísticas

7. Confirmar exportación

8. Confirmar importación
```