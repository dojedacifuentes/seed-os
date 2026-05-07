# SEED OS

> Sistema operativo personal de Pepa. Caos bajo control.
> Web app estática · PWA · vanilla JS · sin backend · sin frameworks · sin npm.

---

## Qué es esto

SEED OS es una app personal para ordenar la vida diaria de Seed: casa/Kumon, finanzas, traslado de Pía, Suzuki Swift, perro León, reparaciones, rutina y gastos reales del hogar. No es coach. No es startup. Es un dashboard automotriz nocturno para sobrevivir al caos doméstico.

Estética: garage japonés, neón azul, HUD de auto, paneles oscuros.
Tono: español chileno, lacónico, con humor negro suave.
Mecánica: misiones, niveles, racha, modo "una sola cosa", timer de 20 min.

---

## Estructura de archivos

```
seed-os/
├── index.html             ← shell de la app (todas las vistas en un solo HTML)
├── styles.css             ← diseño (mobile-first, glassmorphism oscuro)
├── app.js                 ← toda la lógica (vanilla JS, sin frameworks)
├── manifest.json          ← PWA manifest
├── service-worker.js      ← cache offline
├── icon.svg               ← icono principal (any)
├── icon-maskable.svg      ← icono maskable (Android adaptive)
├── icon-192.png           ← icono 192×192
├── icon-512.png           ← icono 512×512
├── icon-maskable-512.png  ← maskable PNG
└── README.md
```

Todo es relativo (`./`). Funciona abriendo `index.html` directo o desplegado.

---

## Cómo usarlo

### Local (directo)

1. Descomprimí la carpeta.
2. Abrí `index.html` en cualquier navegador moderno (Chrome, Edge, Safari, Firefox).
3. Listo. Los datos se guardan en `localStorage` del navegador.

> Nota: el service worker requiere servir desde `http(s)://` para registrarse. Si abrís `file://` la app funciona, pero no se cachea offline. Para probar PWA real, usá un servidor estático local:
>
> ```bash
> # Python 3
> python3 -m http.server 8000
> # luego abrir http://localhost:8000
> ```

### Subir a GitHub

```bash
cd seed-os
git init
git add .
git commit -m "SEED OS · v1"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/seed-os.git
git push -u origin main
```

Si no querés tocar terminal: en GitHub creá repo nuevo `seed-os`, hacé "upload files", arrastrá toda la carpeta, commit.

### Desplegar en Vercel

1. Andá a [vercel.com](https://vercel.com) y logueate (con GitHub idealmente).
2. **Import Git Repository** → seleccioná `seed-os`.
3. **Framework Preset**: `Other` (no toques nada).
4. **Build Command**: déjalo vacío.
5. **Output Directory**: déjalo vacío (la raíz).
6. **Deploy**.

Listo. Vercel da una URL `https://seed-os-xxx.vercel.app`. Abrila desde el celular, instalá como app desde el menú del navegador (Chrome: "Agregar a pantalla de inicio").

### Instalar como app (PWA)

- **Android (Chrome)**: menú → "Instalar app" o "Agregar a pantalla de inicio".
- **iOS (Safari)**: botón compartir → "Añadir a pantalla de inicio".
- **Desktop (Chrome/Edge)**: ícono de instalación en la barra de URL → "Instalar".

Una vez instalada, funciona offline gracias al service worker.

---

## Módulos

| Módulo | Qué hace |
|---|---|
| **Estado / Dashboard** | gauge de "caos bajo control", nivel del sistema, racha, próxima misión, snapshot dinero, sistemas (Suzuki/León/Kumon/Rutina), botones de "20 min" y "una sola cosa". |
| **Finanzas** | resumen del flujo, distribución por categoría sin librerías, gastos (CRUD completo, fijos/variables, pagador, necesario/evitable), ingresos y pensiones. |
| **Misiones** | CRUD completo. Categorías, prioridades (baja → emergencia), duración, sector, fecha, notas. Filtros: activas/todas/completadas/emergencia + por categoría. |
| **Rutina** | checklist diario con reset manual. Marca progreso. Suma a la racha. |
| **Suzuki** | bitácora: combustible, KM, mantención, limpieza, papeles, rev. técnica, permiso, seguro, mejoras estéticas, observaciones. Wishlist de autos azules. Estado computado automáticamente. |
| **León** | bitácora: alimentación, paseo, higiene, vet, compras, observaciones. Estado computado automáticamente. |
| **Kumon / Inmueble** | sectores con estado (caos / funcionando / limpio / zona muerta), prioridad, progreso 0–100, próxima acción, notas. CRUD completo. |
| **Configuración** | editar ingresos, pensiones, día de pago, nombres del auto y perro, horarios de Pía, dirección. Resetear todos los datos (con doble confirmación). |

---

## Datos pre-cargados

```
incomeSeed:        $850.000
incomePia:         $1.250.000
pensionHijo1:      $180.000
pensionHijo2:      $200.000
pensionMadre:      $80.000
auto:              Suzuki Swift
perro:             León
direccion:         Gral. Manuel Baquedano 320, San Antonio, Valparaíso
horaLevantarse:    06:00
horaBuscarPia:     18:00
trabajoPia:        Profesora en El Tabo
payday:            15
```

Las pensiones también vienen pre-cargadas como gastos fijos del mes actual, en categoría "Pensiones".

---

## Sistema de niveles

| Nivel | Rango | Nombre |
|---|---|---|
| N1 | 0–19% | Ruina administrada |
| N2 | 20–39% | Sobreviviente funcional |
| N3 | 40–59% | Garage decente |
| N4 | 60–79% | Casa operativa |
| N5 | 80–100% | Dios menor del orden |

El % se calcula combinando: rutina diaria, estado de sectores, misiones completadas vs activas (penalizando emergencias) y disponible financiero.

**Modo Incendio** se activa cuando el disponible del hogar baja del umbral o representa menos del 10% del ingreso.

---

## Persistencia

Todo vive en `localStorage` bajo la clave `seedOS:v1`. Backup manual posible exportando el JSON desde DevTools (en Fase 2 viene exportar/importar nativo).

Para resetear: Configuración → Resetear datos (doble confirmación).

---

## Stack

- HTML / CSS / vanilla JS
- Sin React, sin Vue, sin nada
- Sin npm, sin build step, sin node_modules
- Sin backend
- Solo dependencia externa: Google Fonts (Chakra Petch + JetBrains Mono), cacheadas por el service worker

---

## Roadmap (Fase 2)

Planificado, no incluido en Fase 1:

- [ ] Fotos por sector (input file + thumbnails en localStorage o IndexedDB)
- [ ] Exportar / importar CSV y PDF
- [ ] Sync con Supabase (multi-dispositivo)
- [ ] Notificaciones push (recordatorio 18:00, alimentar León, etc.)
- [ ] Login con PIN local
- [ ] Backup manual descargable (.json)
- [ ] IA para sugerir prioridades de misiones según contexto
- [ ] Modo "incendio guiado": sugerencias de qué cortar
- [ ] Histórico mensual de finanzas con comparativas
- [ ] Tareas dentro de cada sector (sub-CRUD)

---

## Desarrollo

No hay build. Editás el archivo, recargás. Eso es todo.

Para forzar update del service worker en desarrollo: DevTools → Application → Service Workers → Unregister, luego recargar.

---

## Licencia

Uso personal de Seed (Pepa). Compartilo si querés. No es para vender.

---

**SEED OS · v1.0 · Hoy no murió el sistema.**
