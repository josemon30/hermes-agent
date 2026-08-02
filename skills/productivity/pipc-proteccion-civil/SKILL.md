---
name: pipc-proteccion-civil
description: "Genera un Programa Interno de Protección Civil (PIPC) completo en .docx y .pdf para inmuebles en México, con la estructura que exige la normatividad estatal. Produce ~154 páginas: 33 secciones, matrices de riesgo PO/SC, pictogramas NOM-026/NOM-003, organigrama de la UIPC, 20 formatos operativos, bitácoras mensuales, croquis y hojas de resguardo de anexos. Úsala cuando pidan 'programa interno de protección civil', 'PIPC', 'programa interno', 'expediente de protección civil', o actualizar el PIPC de un ejercicio a otro."
version: 1.0.0
author: Hermes Agent
license: MIT
platforms: [linux, macos]
metadata:
  hermes:
    tags: [Protección Civil, México, Hidalgo, DRO, documentos, docx, cumplimiento]
    related_skills: [ocr-and-documents, powerpoint]
prerequisites:
  commands: [node, python3, soffice]
  packages: [docx, pillow]
---

# Programa Interno de Protección Civil (PIPC)

Genera el documento completo que se presenta ante la autoridad estatal de
Protección Civil en México. Salida: `.docx` editable y `.pdf` derivado del
mismo archivo, de modo que nunca se despegan.

## Cuándo usarla

- "Necesito el Programa Interno de Protección Civil de <inmueble>"
- "Actualiza el PIPC 2025 a 2026"
- "Arma el expediente de Protección Civil para <cliente>"

## Requisito legal que no se puede saltar

**El PIPC debe suscribirlo un consultor externo con registro estatal vigente**
en la especialidad *Elaboración de Programas Internos de Protección Civil*.
Un DRO/DRYC aporta soporte técnico y dictámenes anexos, pero **no sustituye**
al consultor registrado.

Antes de generar, confirma con el usuario:
1. Nombre y número de registro del consultor externo
2. Razón social **legal** (no la marca comercial) y RFC de quien presenta
3. Domicilio y superficie del inmueble

## Uso

```bash
cd scripts/
npm install docx                 # solo la primera vez
pip install pillow numpy         # solo la primera vez

python3 graphics.py              # genera gfx/ — matrices, pictogramas, organigrama
node build_full.js               # produce el .docx

soffice --headless --convert-to pdf PIPC_*.docx
```

## Personalizar para un cliente nuevo

Todo el bloque de identidad está al inicio de `build_full.js`:

```js
const RAZON      = "RAZÓN SOCIAL LEGAL DEL CLIENTE";
const MARCA      = "Marca comercial";
const RFC        = "XXX000000XX0";
const DOM_FISCAL = "…";
const INMUEBLE   = "Nombre del inmueble";
const DIRECCION  = "…";
const SUP        = "0,000.00 m²";
const EJ         = "2026";
```

Y el logo se lee de `GEB_logo_transparente.png` — apúntalo al PNG del cliente
(fondo transparente, ~970×540 px). Para quitarle el fondo blanco a un JPEG,
`graphics.py` trae la técnica: alpha proporcional a la oscuridad del pixel.

Lo demás vive en tres módulos de datos, editables sin tocar el armado:

| Archivo | Contenido |
|---|---|
| `content.js` | Escenarios de riesgo con PO/SC, brigadas, directorio de emergencia, señalización, mantenimiento, EPP, capacitación, simulacros, instrucciones operativas |
| `content2.js` | Secciones 15 y 21–25, procedimientos por brigada, 20 formatos, hojas de resguardo, glosario |
| `content3.js` | Áreas del inmueble, cartas descriptivas de cursos, croquis, registro fotográfico, clases de fuego |

Los escenarios de riesgo y las áreas **sí cambian por inmueble** — revísalos.
Formatos, bitácoras, glosario y procedimientos son reutilizables tal cual.

## Estructura que produce

```
Portada · Control de cambios · Índice automático (F9)
 1–3   Introducción, objetivos, marco jurídico
 4–5   Datos generales, instalaciones y servicios
 6–7   UIPC (organigrama), brigadas, inventario
 8     Riesgos internos + evaluación por área
 9     Grado de riesgo — 11 conceptos puntuados
10     Escenarios de riesgo, uno por página, con matriz PO/SC
11–13  Vulnerabilidad, riesgos externos, señalización con pictogramas
14–19  Mantenimiento, orden y limpieza, EPP, capacitación, difusión, simulacros
20–27  Auxilio, evacuación, censo, comunicación, IOE, recuperación
28–29  Procedimientos por brigada, clases de fuego, glosario
30–33  Formatos F-01…F-20, bitácoras mensuales, croquis, registro fotográfico
Anexos A–E · Hoja de firmas
```

## Grado de riesgo — los 11 conceptos

Almacenamiento · Procesos · Mantenimiento · Capacitación · Equipo contra
incendios · Calderas · Recipientes sujetos a presión · Edad de las
instalaciones · Afluencia de personas · Residuos peligrosos · Construcción

**Ordinario** 0–5 · **Medio** 6–15 · **Alto** 16+

## Regla de integridad

El generador marca en rojo, con la etiqueta `[ACTUALIZAR <ejercicio>]`, todo
dato que deba ser real y verificable: censo de población, padrón de brigadistas,
fechas de simulacros, puntuación del grado de riesgo, bitácoras.

**Nunca rellenes esos campos con datos inventados ni heredados del ejercicio
anterior.** Un PIPC con evidencia fabricada es un registro falso y compromete a
quien lo firma. Si el usuario pide "solo copia los del año pasado", explica por
qué no y entrega el documento con los marcadores visibles.

## Gráficos

`graphics.py` dibuja de origen (no fotografía): 9 matrices PO/SC 3×3 con
semáforo, organigrama de la UIPC, 11 pictogramas de seguridad, clases de fuego
A-B-C-D-K y gráfica de distribución de riesgos. Supermuestreo 3× para que salgan
nítidos a impresión.

## Referencia normativa

Ley General de PC y Reglamento · NOM-002-STPS-2010 · NOM-026-STPS-2008 ·
NOM-017-STPS-2008 · NOM-003-SEGOB-2011 · NOM-001-SEDE-2012/2022 ·
Ley de PC del Estado (Hidalgo: Art. 16 Fr. XXV) y su Reglamento (Art. 80) ·
Reglamento de Construcciones municipal · MDOC-CFE

> Los artículos citados corresponden a Hidalgo. Para otro estado, verifica el
> fundamento local antes de generar.
