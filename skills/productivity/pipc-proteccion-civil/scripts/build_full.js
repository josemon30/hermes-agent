// Genera el PIPC 2026 completo para CONSULTORIA Y SERVICIOS EMPRESARIALES GEB.
// Estructura de 26 secciones + anexos, reconstruida del PIPC 2025 del inmueble.

const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, WidthType, BorderStyle, ShadingType,
  ImageRun, Header, Footer, PageNumber, PageBreak, VerticalAlign,
  TableOfContents, StyleLevel,
} = require("docx");

const C = require("./content.js");
const X = require("./content2.js");
const Y = require("./content3.js");
const DIR = __dirname;
const logoBuf = fs.readFileSync(path.join(DIR, "GEB_logo_transparente.png"));

const RAZON = C.RAZON, EJ = C.EJ;
const MARCA = "Grupo Empresarial Beta";
const RFC = "CSE200109FH9";
const DOM_FISCAL = "Poseidón #18, Planta Alta, Col. Crédito Constructor, Alcaldía Benito Juárez, C.P. 03940, Ciudad de México";
const INMUEBLE = "CEDIS Pachuca — Centro de Distribución Moctezuma";
const DIRECCION = "Boulevard Ramón G. Bonfil, parcela 79 Z-1 P3/7, Col. Venta La Prieta, Pachuca de Soto, Hidalgo";
const SUP = "10,084.41 m²";

const AZUL = "1F3864", GRIS = "595959", ROJO = "C00000";

// ---------- helpers ----------
const P = (t, o = {}) => new Paragraph({
  alignment: o.align, spacing: { before: o.before ?? 0, after: o.after ?? 130 },
  indent: o.indent, alignment: o.align ?? AlignmentType.JUSTIFIED,
  children: [new TextRun({ text: t, bold: o.bold, italics: o.italics, size: o.size ?? 20, color: o.color ?? "000000", font: "Calibri" })],
});
const BUL = (t) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED, spacing: { after: 90 },
  indent: { left: 400, hanging: 200 },
  children: [new TextRun({ text: "›  " + t, size: 20, font: "Calibri" })],
});
const H1 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_1, spacing: { before: 200, after: 180 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: AZUL } },
  children: [new TextRun({ text: t, bold: true, size: 28, color: AZUL, font: "Calibri" })],
});
const H2 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_2, spacing: { before: 260, after: 130 },
  children: [new TextRun({ text: t, bold: true, size: 23, color: AZUL, font: "Calibri" })],
});
const H3 = (t) => new Paragraph({
  heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 110 },
  children: [new TextRun({ text: t, bold: true, size: 21, color: "333333", font: "Calibri" })],
});
const PEND = (t) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED, spacing: { before: 60, after: 140 },
  shading: { type: ShadingType.CLEAR, fill: "FDF0F0", color: "auto" },
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: ROJO } },
  indent: { left: 160, right: 120 },
  children: [
    new TextRun({ text: "[ACTUALIZAR " + EJ + "]  ", bold: true, size: 19, color: ROJO, font: "Calibri" }),
    new TextRun({ text: t, size: 19, color: ROJO, italics: true, font: "Calibri" }),
  ],
});
const BRK = () => new Paragraph({ children: [new PageBreak()] });
const GFX = path.join(DIR, "gfx");
const IMG = (file, w, h, after = 180) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 100, after },
  children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(GFX, file)), transformation: { width: w, height: h } })],
});
const CAP = (t) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 220 },
  children: [new TextRun({ text: t, size: 17, italics: true, color: GRIS, font: "Calibri" })],
});
// fila de pictogramas con su leyenda
const PICTOS = (items) => {
  const w = Math.floor(9360 / items.length);
  return [
    tbl(items.map(() => w), [new TableRow({ cantSplit: true, children: items.map(([f]) =>
      new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 90, bottom: 60, left: 60, right: 60 },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
        children: [new Paragraph({ alignment: AlignmentType.CENTER,
          children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(GFX, f)), transformation: { width: 74, height: 74 } })] })] })) })]),
    tbl(items.map(() => w), [new TableRow({ cantSplit: true, children: items.map(([, l]) =>
      new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 20, bottom: 120, left: 40, right: 40 },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
        children: [new Paragraph({ alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: l, size: 15, color: GRIS, font: "Calibri" })] })] })) })]),
  ];
};

const cell = (t, o = {}) => new TableCell({
  width: { size: o.w, type: WidthType.DXA },
  columnSpan: o.span,
  shading: o.head ? { type: ShadingType.CLEAR, fill: AZUL, color: "auto" }
    : o.sub ? { type: ShadingType.CLEAR, fill: "DCE3F0", color: "auto" }
    : o.alt ? { type: ShadingType.CLEAR, fill: "F4F6FA", color: "auto" } : undefined,
  verticalAlign: VerticalAlign.CENTER,
  margins: { top: 70, bottom: 70, left: 100, right: 100 },
  children: [new Paragraph({
    alignment: o.align ?? AlignmentType.LEFT, spacing: { before: 20, after: 20 },
    children: [new TextRun({ text: t, bold: o.head || o.bold || o.sub, color: o.head ? "FFFFFF" : (o.color ?? "000000"), size: o.size ?? 18, font: "Calibri" })],
  })],
});
const tbl = (widths, rows) => new Table({
  columnWidths: widths,
  width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
  rows,
});
const kv = (pairs) => tbl([3200, 6160], pairs.map(([k, v], i) => new TableRow({ cantSplit: true,
  children: [cell(k, { w: 3200, bold: true, alt: true }), cell(v, { w: 6160, alt: i % 2 === 0 })],
})));
const headRow = (cols, widths) => new TableRow({ cantSplit: true,
  tableHeader: true,
  children: cols.map((c, i) => cell(c, { w: widths[i], head: true, align: i ? AlignmentType.CENTER : AlignmentType.LEFT })),
});

// ---------- encabezado / pie ----------
const header = new Header({
  children: [
    tbl([2150, 4950, 2260], [new TableRow({ cantSplit: true,
      children: [
        new TableCell({
          width: { size: 2150, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "png", data: logoBuf, transformation: { width: 104, height: 58 } })] })],
        }),
        new TableCell({
          width: { size: 4950, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
          margins: { top: 50, bottom: 50, left: 80, right: 80 },
          children: [
            new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 30 }, children: [new TextRun({ text: "PROGRAMA INTERNO DE PROTECCIÓN CIVIL", bold: true, size: 17, font: "Calibri", color: AZUL })] }),
            new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: RAZON, bold: true, size: 15, font: "Calibri" })] }),
          ],
        }),
        new TableCell({
          width: { size: 2260, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
          children: [
            new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 30 }, children: [new TextRun({ text: "EJERCICIO " + EJ, bold: true, size: 15, font: "Calibri" })] }),
            new Paragraph({ alignment: AlignmentType.CENTER, children: [
              new TextRun({ text: "Pág. ", size: 14, font: "Calibri", color: GRIS }),
              new TextRun({ children: [PageNumber.CURRENT], size: 14, font: "Calibri", color: GRIS }),
              new TextRun({ text: " de ", size: 14, font: "Calibri", color: GRIS }),
              new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 14, font: "Calibri", color: GRIS }),
            ] }),
          ],
        }),
      ],
    })]),
    new Paragraph({ spacing: { after: 50 }, children: [new TextRun({ text: "", size: 2 })] }),
  ],
});
const footer = new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    border: { top: { style: BorderStyle.SINGLE, size: 6, color: "D9D9D9" } },
    spacing: { before: 50 },
    children: [new TextRun({ text: INMUEBLE + "  ·  " + SUP + "  ·  Consultor externo SG-SSPCyGR-REC-058-2026", size: 13, color: GRIS, font: "Calibri" })],
  })],
});

// ---------- documento ----------
const B = [];
const add = (...x) => B.push(...x);

// PORTADA
add(
  new Paragraph({ spacing: { after: 800 }, children: [new TextRun({ text: "", size: 2 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 620 }, children: [new ImageRun({ type: "png", data: logoBuf, transformation: { width: 300, height: 166 } })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: "PROGRAMA INTERNO", bold: true, size: 48, color: AZUL, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: "DE PROTECCIÓN CIVIL", bold: true, size: 48, color: AZUL, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 480 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: AZUL } }, children: [new TextRun({ text: "EJERCICIO " + EJ, bold: true, size: 28, color: GRIS, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: RAZON, bold: true, size: 26, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 340 }, children: [new TextRun({ text: "R.F.C. " + RFC, size: 20, color: GRIS, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: INMUEBLE, bold: true, size: 22, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: DIRECCION, size: 19, color: GRIS, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 620 }, children: [new TextRun({ text: "Superficie: " + SUP, size: 19, color: GRIS, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Elaborado por consultor externo registrado ante la Subsecretaría de Protección Civil", size: 17, color: GRIS, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: "y Gestión de Riesgos del Estado de Hidalgo", size: 17, color: GRIS, font: "Calibri" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "DAVID PÉREZ MAYA · Registro SG-SSPCyGR-REC-058-2026", bold: true, size: 18, font: "Calibri" })] }),
  BRK(),
);

// CONTROL DE CAMBIOS
add(H1("CONTROL DE EMISIÓN Y CAMBIOS"));
add(tbl([1500, 1900, 4360, 1600], [
  headRow(["REVISIÓN", "FECHA", "DESCRIPCIÓN DEL CAMBIO", "ELABORÓ"], [1500, 1900, 4360, 1600]),
  new TableRow({ cantSplit: true, children: [cell("00", { w: 1500, align: AlignmentType.CENTER, alt: true }), cell("Julio 2025", { w: 1900, align: AlignmentType.CENTER, alt: true }), cell("Emisión inicial del Programa Interno para el inmueble.", { w: 4360, alt: true }), cell("Consultor externo", { w: 1600, align: AlignmentType.CENTER, alt: true })] }),
  new TableRow({ cantSplit: true, children: [cell("01", { w: 1500, align: AlignmentType.CENTER }), cell(EJ, { w: 1900, align: AlignmentType.CENTER }), cell("Actualización del ejercicio " + EJ + ". Cambio de razón social que presenta el Programa a " + RAZON + ". Actualización del marco normativo, del análisis de riesgo y de los dictámenes técnicos anexos.", { w: 4360 }), cell("D. Pérez Maya", { w: 1600, align: AlignmentType.CENTER })] }),
]));
add(BRK());

// INDICE
add(H1("ÍNDICE"));
add(P("Para actualizar la paginación del índice en Word: seleccionar la tabla y presionar F9.", { italics: true, size: 17, color: GRIS }));
add(new TableOfContents("Contenido", { hyperlink: true, headingStyleRange: "1-3" }));
add(BRK());

// 1
add(H1("1. INTRODUCCIÓN"));
add(P("Toda instalación está expuesta a ser afectada por fenómenos perturbadores, tanto internos como externos, que pueden interrumpir sus actividades normales y causar pérdidas de diferentes magnitudes y severidades. Por esta razón es indispensable que el centro de trabajo cuente con un instrumento de planeación que establezca, de manera ordenada, las acciones que deben ejecutarse antes, durante y después de una emergencia."));
add(P("El presente Programa Interno de Protección Civil es ese instrumento. Se elabora para el inmueble denominado " + INMUEBLE + ", ubicado en " + DIRECCION + ", con una superficie construida de " + SUP + ", y es presentado por " + RAZON + " ante la autoridad de protección civil competente."));
add(P("El Programa se estructura en tres subprogramas complementarios:"));
add(BUL("De prevención: comprende las acciones que es necesario ejecutar antes de la presentación de una contingencia, con el propósito de evitar que ésta ocurra o, al menos, de mitigar sus efectos destructivos."));
add(BUL("De auxilio: se refiere a las acciones que se aplican una vez que se ha presentado la contingencia, a efecto de salvaguardar la integridad física de las personas, de los bienes y del medio ambiente."));
add(BUL("De recuperación: comprende las acciones orientadas a la vuelta a la normalidad una vez controlada la emergencia, incluyendo la evaluación de daños y el restablecimiento de las operaciones."));
add(P("Su aplicación es obligatoria para todo el personal que labora en el inmueble, así como para contratistas, proveedores y visitantes durante su permanencia en las instalaciones."));

// 2
add(H1("2. OBJETIVOS"));
add(H2("2.1 Objetivo general"));
add(P("Establecer las acciones de prevención, auxilio y recuperación destinadas a salvaguardar la integridad física de las personas que laboran o acuden al inmueble, así como a proteger las instalaciones, los bienes y la información, ante la eventualidad de una emergencia, siniestro o desastre."));
add(H2("2.2 Objetivos específicos"));
[
  "Constituir, mantener operativa y capacitada a la Unidad Interna de Protección Civil.",
  "Identificar y evaluar los riesgos internos y externos a los que está expuesto el inmueble.",
  "Determinar el grado de riesgo del centro de trabajo conforme a la metodología aplicable.",
  "Integrar, capacitar, adiestrar y equipar a las brigadas de emergencia.",
  "Establecer, señalizar y difundir las rutas de evacuación, salidas de emergencia y puntos de reunión.",
  "Programar y ejecutar simulacros con la periodicidad que marca la normatividad, evaluando sus resultados.",
  "Mantener actualizado el directorio de cuerpos de emergencia externos.",
  "Establecer los procedimientos operativos estandarizados de respuesta a cada tipo de emergencia.",
  "Difundir el contenido del Programa entre todo el personal del inmueble.",
].forEach((t) => add(BUL(t)));

// 3
add(H1("3. MARCO JURÍDICO"));
add(P("El presente Programa Interno de Protección Civil se elabora con fundamento en los siguientes ordenamientos:"));
add(H2("3.1 Federal"));
["Constitución Política de los Estados Unidos Mexicanos, artículos 4 y 123.",
 "Ley General de Protección Civil y su Reglamento.",
 "Ley Federal del Trabajo, Título Noveno — Riesgos de Trabajo.",
 "NOM-002-STPS-2010 — Condiciones de seguridad, prevención y protección contra incendios en los centros de trabajo.",
 "NOM-026-STPS-2008 — Colores y señales de seguridad e higiene, e identificación de riesgos por fluidos conducidos en tuberías.",
 "NOM-017-STPS-2008 — Equipo de protección personal.",
 "NOM-003-SEGOB-2011 — Señales y avisos para protección civil.",
 "NOM-001-SEDE-2012, con apoyo en NOM-001-SEDE-2022 — Instalaciones eléctricas (utilización)."].forEach((t) => add(BUL(t)));
add(H2("3.2 Estatal y municipal"));
["Ley de Protección Civil del Estado de Hidalgo, artículo 16 fracción XXV.",
 "Reglamento de la Ley de Protección Civil del Estado de Hidalgo, artículo 80.",
 "Términos de Referencia para la elaboración de Programas Internos de Protección Civil del Estado de Hidalgo.",
 "Reglamento de Construcciones para el Municipio de Pachuca de Soto, Hidalgo, y sus Normas Técnicas Complementarias.",
 "Manual de Diseño de Obras Civiles de la Comisión Federal de Electricidad (MDOC-CFE) — zonificación sísmica."].forEach((t) => add(BUL(t)));
add(BRK());

// 4
add(H1("4. DATOS GENERALES DE LA EMPRESA"));
add(H2("4.1 Datos de quien presenta el Programa"));
add(kv([["Razón social", RAZON], ["Marca comercial", MARCA], ["R.F.C.", RFC],
  ["Régimen fiscal", "626 — Régimen Simplificado de Confianza"], ["Domicilio fiscal", DOM_FISCAL],
  ["Giro", "Consultoría y servicios empresariales"], ["Representante legal", "— por definir —"]]));
add(PEND("Nombre del representante legal de " + RAZON + " conforme a acta constitutiva o poder notarial, y domicilio fiscal desglosado conforme a la Constancia de Situación Fiscal vigente. El CFDI disponible sólo consigna el código postal."));
add(H2("4.2 Datos del inmueble"));
add(kv([["Nombre comercial", INMUEBLE], ["Domicilio", DIRECCION], ["Municipio y estado", "Pachuca de Soto, Hidalgo"],
  ["Superficie construida", SUP], ["Uso y destino", "Bodega / Centro de Distribución — uso industrial"],
  ["Clasificación", "Grupo C — edificación industrial"], ["Niveles", "Un (1) nivel: nave industrial principal y edificio de servicios"],
  ["Antigüedad estimada", "15 a 20 años"], ["Zona sísmica", "Zona B — intermedia (MDOC-CFE)"],
  ["Horario de operación", "— por confirmar —"], ["Población fija", "— por confirmar —"], ["Población flotante", "— por confirmar —"]]));
add(PEND("Censo de población fija y flotante del ejercicio " + EJ + ", y horario de operación vigente. Estos valores alimentan el concepto 9 de la clasificación del grado de riesgo."));
add(H2("4.3 Responsables del Programa"));
add(tbl([2700, 3300, 3360], [
  headRow(["FUNCIÓN", "NOMBRE", "REGISTRO / CÉDULA"], [2700, 3300, 3360]),
  ...[["Consultor externo — elabora y suscribe", "DAVID PÉREZ MAYA", "SG-SSPCyGR-REC-058-2026 · RFC PEMD780808KE4"],
      ["Soporte técnico DRO / DRYC", "MPD José Ramón Hernández Murbartián — HMYC Arquitectos", "DRYC No. 469 Hidalgo · Céd. 8155531"],
      ["Corresponsable en seguridad estructural", "Ing. Aner Jair Pérez Lara", "DRYC No. 154 Hidalgo"],
      ["Responsable del inmueble", "Carolina Dafne Céspedes Cedillo", "Designación interna"],
      ["Coordinador General de la UIPC", "Hugo Martínez Merlos", "Designación interna"]]
    .map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 2700, bold: true, alt: i % 2 === 0 }), cell(b, { w: 3300, alt: i % 2 === 0 }), cell(c, { w: 3360, alt: i % 2 === 0 })] })),
]));
add(PEND("Ratificar por escrito, para el ejercicio " + EJ + ", la designación del responsable del inmueble y del Coordinador General de la UIPC, y que dicha designación proviene de la razón social que presenta este Programa."));
add(BRK());

// 5
add(H1("5. INSTALACIONES Y SERVICIOS"));
add(H2("5.1 Descripción de la construcción"));
add(P("El inmueble está constituido por una nave industrial principal de un nivel, con marco rígido metálico conformado por columnas de sección tubular circular de acero estructural ancladas mediante pernos sobre zapatas de concreto reforzado. La cubierta se resuelve con armaduras trianguladas de acero tipo Pratt, correas metálicas secundarias y lámina galvanizada acanalada."));
add(P("Los muros perimetrales son combinados: panel metálico acanalado galvanizado en la zona superior y mampostería de block hueco de concreto con aplanado y pintura en la zona inferior, en aproximadamente 1.20 m de altura. Estos muros no son elementos resistentes de la estructura primaria."));
add(P("El edificio de servicios es de mampostería confinada con castillos y cadenas de concreto reforzado, con cancelería de aluminio y vidrio, y aloja sanitarios, vestidores y área de resguardo del personal. El piso industrial es losa de concreto sobre terreno, con juntas de contracción reticuladas."));
add(H2("5.2 Instalaciones eléctricas"));
add(kv([["Acometida", "Monofásica de 127 V y bifásica de 220/320 V"], ["Suministro", "Comisión Federal de Electricidad"],
  ["Tablero general", "Con interruptor termomagnético principal y circuitos derivados protegidos"],
  ["Iluminación", "Luminarias industriales tipo campana suspendidas de la estructura de cubierta"],
  ["Normatividad", "NOM-001-SEDE-2012, con apoyo en NOM-001-SEDE-2022"],
  ["Dictamen vigente", "DIE-HMC-PC01-2026, vigencia al 11 de junio de 2027"]]));
add(H2("5.3 Servicios viales en la zona"));
add(tbl([1900, 7460], [
  headRow(["ORIENTACIÓN", "VIALIDAD / COLINDANCIA"], [1900, 7460]),
  ...[["Norte", "Boulevard Ramón G. Bonfil — vialidad primaria de acceso"],
      ["Sur", "Predios industriales de la zona Venta La Prieta"],
      ["Oriente", "Vialidad secundaria de acceso al parque industrial"],
      ["Poniente", "Predios colindantes de uso industrial"]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 1900, bold: true, alt: i % 2 === 0 }), cell(b, { w: 7460, alt: i % 2 === 0 })] })),
]));
add(PEND("Verificar y precisar las colindancias reales en los cuatro rumbos y anexar el croquis de localización y de conjunto del predio."));
add(BRK());

// 6
add(H1("6. UNIDAD INTERNA DE PROTECCIÓN CIVIL"));
add(H2("6.1 Definición y alcance"));
add(P("La Unidad Interna de Protección Civil (UIPC) es el órgano normativo y operativo cuyo ámbito de acción se circunscribe a las instalaciones del inmueble. Tiene por objeto desarrollar y dirigir las acciones de protección civil, así como elaborar, actualizar, operar y vigilar el Programa Interno de Protección Civil."));
add(P("Se integra exclusivamente con personal que labora en el inmueble y su constitución se formaliza mediante acta, con fundamento en la normatividad federal, estatal y municipal en materia de protección civil."));
add(H2("6.2 Objetivo de la Unidad Interna"));
add(P("Establecer y coordinar la organización necesaria para prevenir y responder ante la ocurrencia de una emergencia, siniestro o desastre, protegiendo la vida de las personas, los bienes y el entorno del inmueble."));
add(H2("6.3 Estructura orgánica"));
add(IMG("organigrama.png", 468, 291, 60));
add(CAP("Figura 1. Organigrama de la Unidad Interna de Protección Civil"));
add(tbl([3200, 6160], [
  headRow(["NIVEL", "INTEGRACIÓN"], [3200, 6160]),
  ...[["Responsable del inmueble", "Titular o representante designado por la razón social que presenta el Programa"],
      ["Coordinador General", "Designado por el responsable del inmueble"],
      ["Jefe de Brigadas", "Designado por el Coordinador General"],
      ["Brigadas operativas", "Incendios · Evacuación · Primeros auxilios · Búsqueda y rescate · Comunicación"]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 3200, bold: true, alt: i % 2 === 0 }), cell(b, { w: 6160, alt: i % 2 === 0 })] })),
]));
C.UIPC_CARGOS.forEach(([cargo, funcs], i) => {
  add(H2("6." + (4 + i) + " Funciones del " + cargo.toLowerCase()));
  funcs.forEach((f) => add(BUL(f)));
});
add(BRK());
add(H2("6.8 Definición de brigadas y características"));
add(P("La brigada es un grupo de personas organizadas y capacitadas, encargadas de velar por el bienestar y la seguridad del personal del inmueble ante una emergencia. Sus integrantes deben ser voluntarios, tener disposición y aptitud física, permanencia en el centro de trabajo y capacidad para tomar decisiones bajo presión."));
C.BRIGADAS.forEach(([nom, funcs], i) => {
  add(H3("6.8." + (i + 1) + " Brigada de " + nom.toLowerCase()));
  funcs.forEach((f) => add(BUL(f)));
});
add(PEND("Padrón nominal de brigadistas del ejercicio " + EJ + ": nombre completo, puesto, brigada asignada, teléfono y constancia de capacitación DC-3. El padrón del Programa anterior corresponde a personal de otra razón social y no puede heredarse."));
add(BRK());

// 7
add(H1("7. INVENTARIO DE RECURSOS MATERIALES Y HUMANOS"));
add(H2("7.1 Equipo de seguridad y emergencia"));
add(tbl([3400, 1700, 1700, 2560], [
  headRow(["EQUIPO", "CANTIDAD", "UBICACIÓN", "OBSERVACIONES"], [3400, 1700, 1700, 2560]),
  ...["Extintores PQS", "Extintores CO₂", "Hidrantes", "Detectores de humo", "Alarma sonora / sirena",
      "Botiquín de primeros auxilios", "Camilla rígida", "Lámparas de emergencia", "Señalización de rutas de evacuación",
      "Señalización de salidas de emergencia", "Punto de reunión"]
    .map((e, i) => new TableRow({ cantSplit: true, children: [cell(e, { w: 3400, alt: i % 2 === 0 }), cell("", { w: 1700, alt: i % 2 === 0 }), cell("", { w: 1700, alt: i % 2 === 0 }), cell("", { w: 2560, alt: i % 2 === 0 })] })),
]));
add(PEND("Levantar el censo físico del equipo de emergencia: cantidad, ubicación, capacidad, tipo de agente extintor y fecha de última recarga o revisión de cada elemento."));
add(H2("7.2 Requerimiento de personal para la operación normal"));
add(tbl([4200, 2200, 2960], [
  headRow(["ÁREA / PUESTO", "PERSONAL REQUERIDO", "TURNO"], [4200, 2200, 2960]),
  ...["Administración", "Almacén y despacho", "Operación de montacargas", "Vigilancia", "Mantenimiento", "Transporte y reparto"]
    .map((a, i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 4200, alt: i % 2 === 0 }), cell("", { w: 2200, alt: i % 2 === 0 }), cell("", { w: 2960, alt: i % 2 === 0 })] })),
]));
add(PEND("Completar el requerimiento de personal por área y turno correspondiente al ejercicio " + EJ + "."));
add(BRK());

// 8
add(H1("8. ANÁLISIS DE RIESGOS INTERNOS"));
add(P("El análisis de riesgos internos tiene por objetivo detectar las situaciones particulares del inmueble que pueden derivar en un daño a las personas, a los bienes o al entorno. Se realiza mediante la identificación de peligros asociados a cada fase o etapa de trabajo, y la estimación del riesgo considerando la probabilidad de que ocurra el daño y la severidad de sus consecuencias."));
add(H2("8.1 Criterios de estimación del riesgo"));
add(tbl([2300, 3530, 3530], [
  headRow(["NIVEL", "PROBABILIDAD DE QUE OCURRA EL DAÑO", "SEVERIDAD DE LAS CONSECUENCIAS"], [2300, 3530, 3530]),
  ...[["ALTA", "El daño ocurre siempre o casi siempre", "Amputaciones, intoxicaciones, lesiones muy graves, lesiones fatales"],
      ["MEDIA", "El daño ocurre en algunas ocasiones", "Quemaduras, fracturas, esguinces graves, sordera, dermatitis"],
      ["BAJA", "El daño ocurre raras veces", "Cortes y magulladuras pequeñas, irritación ocular, molestias e incomodidad"]]
    .map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 2300, bold: true, align: AlignmentType.CENTER, alt: i % 2 === 0 }), cell(b, { w: 3530, alt: i % 2 === 0 }), cell(c, { w: 3530, alt: i % 2 === 0 })] })),
]));
add(H2("8.2 Valoración del riesgo"));
add(tbl([2300, 7060], [
  headRow(["VALORACIÓN", "ACCIÓN Y TEMPORIZACIÓN"], [2300, 7060]),
  ...[["Trivial", "No se requiere acción específica."],
      ["Tolerable", "No se necesita mejorar la acción preventiva; se requieren comprobaciones periódicas para asegurar que se mantiene la eficacia de las medidas de control."],
      ["Moderado", "Se deben hacer esfuerzos para reducir el riesgo, determinando las inversiones precisas y fijando un periodo definido de implantación."],
      ["Importante", "No debe comenzarse el trabajo hasta que se haya reducido el riesgo. Si se está realizando, debe remediarse en un tiempo inferior al de los riesgos moderados."],
      ["Intolerable", "No debe comenzarse ni continuar el trabajo hasta que se reduzca el riesgo. Si no es posible reducirlo, debe prohibirse el trabajo."]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 2300, bold: true, alt: i % 2 === 0 }), cell(b, { w: 7060, alt: i % 2 === 0 })] })),
]));
add(H2("8.3 Identificación de peligros internos latentes"));
add(tbl([3300, 3200, 2860], [
  headRow(["PELIGRO IDENTIFICADO", "CONSECUENCIA PROBABLE", "VALORACIÓN"], [3300, 3200, 2860]),
  ...[["Caída de material desde anaquel o estiba", "Lesiones de personal por desplome de carga", "Moderado"],
      ["Atropellamiento por montacargas", "Lesiones graves", "Moderado"],
      ["Caída al mismo nivel por piso húmedo u obstáculos", "Contusiones, esguinces", "Tolerable"],
      ["Sobrecarga o falla en instalación eléctrica", "Conato de incendio", "Moderado"],
      ["Manejo manual de cargas", "Lesiones lumbares", "Tolerable"],
      ["Exposición a polvo por manejo de material", "Afectación de vías respiratorias", "Tolerable"],
      ["Ruido en área de maniobras", "Pérdida auditiva por exposición prolongada", "Tolerable"],
      ["Trabajo en altura para mantenimiento de cubierta", "Caída de altura", "Importante"]]
    .map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 3300, alt: i % 2 === 0 }), cell(b, { w: 3200, alt: i % 2 === 0 }), cell(c, { w: 2860, align: AlignmentType.CENTER, alt: i % 2 === 0 })] })),
]));
add(H2("8.4 Medidas preventivas y acciones de autoprotección"));
["Delimitar y señalizar las zonas de circulación peatonal y de montacargas dentro del patio de maniobras.",
 "Establecer altura máxima de estiba y verificar el estado de los anaqueles y su anclaje.",
 "Prohibir el tránsito de personal a pie por el área de maniobras sin chaleco reflejante.",
 "Mantener el piso libre de derrames, obstáculos y material fuera de lugar.",
 "Revisar periódicamente la instalación eléctrica y prohibir conexiones improvisadas o multicontactos sobrecargados.",
 "Dotar y exigir el uso del equipo de protección personal conforme a la actividad.",
 "Aplicar procedimiento de trabajo en altura con arnés y línea de vida para mantenimiento de cubierta.",
 "Capacitar al personal en manejo manual de cargas y en técnicas de levantamiento seguro."].forEach((t) => add(BUL(t)));
add(BRK());

// 8.5 — evaluacion de riesgo por area, una ficha por area
add(BRK());
add(H1("8.5 EVALUACIÓN DE RIESGO POR ÁREA"));
add(P("Se presenta la evaluación individual de cada área del inmueble, con los riesgos identificados, su valoración y los controles establecidos. Estas fichas son la base para la asignación de recorridos de verificación y para el contenido de la capacitación por puesto."));
add(BRK());
Y.AREAS.forEach((ar, i) => {
  add(H1("8.5." + (i + 1) + " " + ar.a.toUpperCase()));
  add(kv([["Área", ar.a], ["Actividad principal", ar.act], ["Responsable", "— por designar —"], ["Personal asignado", "— por confirmar —"]]));
  add(H2("Riesgos identificados"));
  add(tbl([6200, 3160], [
    headRow(["RIESGO", "VALORACIÓN"], [6200, 3160]),
    ...ar.riesgos.map(([r, v], j) => new TableRow({ cantSplit: true, children: [
      cell(r, { w: 6200, alt: j % 2 === 0 }),
      cell(v, { w: 3160, align: AlignmentType.CENTER, bold: true, color: v === "Importante" ? ROJO : "000000", alt: j % 2 === 0 })] })),
  ]));
  add(H2("Controles establecidos"));
  ar.ctrl.forEach((c) => add(BUL(c)));
  add(BRK());
});

// 9
add(H1("9. CLASIFICACIÓN DEL GRADO DE RIESGO"));
add(P("Para determinar el grado de riesgo del centro de trabajo se evalúan once conceptos. A cada concepto se le asigna una puntuación conforme a los supuestos que se describen a continuación; la suma total de los puntos determina la clasificación del inmueble."));
C.GRADO.forEach(([nom, sup]) => {
  add(H2(nom));
  add(tbl([1600, 5960, 1800], [
    headRow(["SUPUESTO", "EXPLICACIÓN", "PUNTOS"], [1600, 5960, 1800]),
    ...sup.map(([s, e, p], i) => new TableRow({ cantSplit: true, children: [
      cell(s, { w: 1600, bold: true, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
      cell(e, { w: 5960, alt: i % 2 === 0 }),
      cell(p, { w: 1800, align: AlignmentType.CENTER, bold: true, alt: i % 2 === 0 })] })),
  ]));
});
add(BRK());
add(H2("9.12 Tabla de clasificación del grado de riesgo"));
add(tbl([700, 5560, 1550, 1550], [
  headRow(["#", "CONCEPTO", "SUPUESTO", "PUNTOS"], [700, 5560, 1550, 1550]),
  ...C.GRADO.map(([nom], i) => new TableRow({ cantSplit: true, children: [
    cell(String(i + 1), { w: 700, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
    cell(nom.replace(/^\d+\.\s*/, ""), { w: 5560, alt: i % 2 === 0 }),
    cell("", { w: 1550, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
    cell("", { w: 1550, align: AlignmentType.CENTER, alt: i % 2 === 0 })] })),
  new TableRow({ cantSplit: true, children: [cell("", { w: 700, head: true }), cell("SUMA TOTAL", { w: 5560, head: true }), cell("", { w: 1550, head: true }), cell("", { w: 1550, head: true })] }),
]));
add(P("", { after: 100 }));
add(tbl([3120, 3120, 3120], [
  headRow(["RIESGO ORDINARIO", "RIESGO MEDIO", "RIESGO ALTO"], [3120, 3120, 3120]),
  new TableRow({ cantSplit: true, children: [cell("de 0 a 5 puntos", { w: 3120, align: AlignmentType.CENTER }), cell("de 6 a 15 puntos", { w: 3120, align: AlignmentType.CENTER }), cell("de 16 puntos en adelante", { w: 3120, align: AlignmentType.CENTER })] }),
]));
add(PEND("Asignar el supuesto y los puntos de cada uno de los once conceptos conforme a las condiciones verificadas del inmueble y obtener la suma total para determinar el grado de riesgo del ejercicio " + EJ + "."));
add(BRK());

// 10
add(H1("10. ACCIONES ESPECÍFICAS DE PREVENCIÓN Y ANÁLISIS DE RIESGO"));
add(P("Previa identificación de los peligros asociados a cada fase o etapa de trabajo, y estimado el riesgo teniendo en cuenta la probabilidad de ocurrencia (PO) y la severidad de sus consecuencias (SC), se establecen para cada escenario las acciones preventivas que a continuación se detallan."));
const TODOS_RIESGOS = [...C.RIESGOS, ...X.RIESGOS2];
TODOS_RIESGOS.forEach((r, idx) => {
  add(H2("10." + (idx + 1) + " " + r.t));
  add(tbl([4680, 4680], [
    new TableRow({ cantSplit: true, children: [cell("Probabilidad de ocurrencia (PO)", { w: 4680, sub: true, align: AlignmentType.CENTER }), cell("Severidad de consecuencias (SC)", { w: 4680, sub: true, align: AlignmentType.CENTER })] }),
    new TableRow({ cantSplit: true, children: [cell(r.po, { w: 4680, bold: true, align: AlignmentType.CENTER, size: 22 }), cell(r.sc, { w: 4680, bold: true, align: AlignmentType.CENTER, size: 22 })] }),
  ]));
  add(IMG(`m_${r.po}_${r.sc}.png`, 372, 240, 40));
  add(CAP("Matriz de valoración — PO: " + r.po + " · SC: " + r.sc));
  add(H3("Acciones preventivas"));
  r.acc.forEach((a) => add(BUL(a)));
  add(BRK());
});
add(H2("10." + (TODOS_RIESGOS.length + 1) + " Matriz resumen de riesgos"));
add(tbl([4200, 1700, 1700, 1760], [
  headRow(["ESCENARIO", "PO", "SC", "PRIORIDAD"], [4200, 1700, 1700, 1760]),
  ...TODOS_RIESGOS.map((r, i) => {
    const v = { BAJA: 1, MEDIA: 2, ALTA: 3 };
    const s = v[r.po] * v[r.sc];
    const pr = s >= 6 ? "Alta" : s >= 3 ? "Media" : "Baja";
    return new TableRow({ cantSplit: true, children: [
      cell(r.t.charAt(0) + r.t.slice(1).toLowerCase(), { w: 4200, alt: i % 2 === 0 }),
      cell(r.po, { w: 1700, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
      cell(r.sc, { w: 1700, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
      cell(pr, { w: 1760, align: AlignmentType.CENTER, bold: true, color: pr === "Alta" ? ROJO : "000000", alt: i % 2 === 0 })] });
  }),
]));
add(P("", { after: 160 }));
add(IMG("dist_riesgos.png", 456, 228, 40));
add(CAP("Figura 3. Distribución de los escenarios de riesgo por nivel de prioridad"));
add(BRK());

// 11
add(H1("11. ANÁLISIS DE VULNERABILIDAD"));
add(P("El riesgo es la posibilidad de que se produzca un daño. No existe actividad humana totalmente exenta de riesgo; lo que corresponde es identificarlo, valorarlo y controlarlo. La vulnerabilidad es la susceptibilidad del inmueble y de sus ocupantes de sufrir daño ante la presencia de un agente perturbador."));
add(H2("11.1 Agentes del fenómeno perturbador"));
add(tbl([2600, 6760], [
  headRow(["AGENTE", "DESCRIPCIÓN"], [2600, 6760]),
  ...[["Agente perturbador", "Fenómeno de origen natural o humano capaz de producir efectos adversos sobre las personas, los bienes y el entorno."],
      ["Agente afectable", "Sistema compuesto por el ser humano, los bienes, la infraestructura y el medio ambiente, sobre el cual actúa el agente perturbador."],
      ["Agente regulador", "Conjunto de acciones, normas, obras e instituciones destinadas a proteger al agente afectable y a mitigar los efectos del agente perturbador."]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 2600, bold: true, alt: i % 2 === 0 }), cell(b, { w: 6760, alt: i % 2 === 0 })] })),
]));
add(H2("11.2 Fenómenos perturbadores aplicables al inmueble"));
C.FENOMENOS.forEach(([tipo, desc, eval_], i) => {
  add(H3("11.2." + (i + 1) + " Fenómenos " + tipo.toLowerCase()));
  add(P(desc));
  add(P("Evaluación para el inmueble: " + eval_, { italics: true }));
});
add(BRK());

// 12
add(H1("12. RIESGOS EXTERNOS Y ESCENARIOS PROBABLES"));
add(P("Se analizan las colindancias del predio y las actividades que se desarrollan en su entorno inmediato, a efecto de identificar los riesgos externos que pudieran afectar al inmueble y a sus ocupantes."));
add(tbl([1700, 4200, 3460], [
  headRow(["RUMBO", "COLINDANCIA / REFERENCIA", "CONCLUSIÓN"], [1700, 4200, 3460]),
  ...[["Norte", "Boulevard Ramón G. Bonfil — vialidad primaria con tránsito de carga pesada", "Riesgo de accidente vial y de bloqueo del acceso"],
      ["Sur", "Predios industriales de la zona Venta La Prieta", "Riesgo bajo; sin actividades de alto riesgo identificadas"],
      ["Oriente", "Vialidad secundaria del parque industrial", "Riesgo bajo; acceso alterno disponible"],
      ["Poniente", "Predios colindantes de uso industrial", "Riesgo bajo; verificar giro de las instalaciones vecinas"]]
    .map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 1700, bold: true, alt: i % 2 === 0 }), cell(b, { w: 4200, alt: i % 2 === 0 }), cell(c, { w: 3460, alt: i % 2 === 0 })] })),
]));
add(H2("12.1 Identificación o discriminación de otros riesgos externos"));
add(tbl([4200, 1700, 3460], [
  headRow(["RIESGO EXTERNO", "APLICA", "OBSERVACIÓN"], [4200, 1700, 3460]),
  ...[["Ductos de hidrocarburos", "No", "No se identifican ductos en el entorno inmediato"],
      ["Gasolineras o estaciones de servicio", "Verificar", "Confirmar distancia a la estación de servicio más próxima"],
      ["Líneas de alta tensión", "Verificar", "Confirmar trazo y distancia de seguridad"],
      ["Cuerpos de agua o cauces", "No", "No se identifican cauces que afecten el predio"],
      ["Industria de alto riesgo colindante", "Verificar", "Confirmar giro de los predios colindantes"],
      ["Concentraciones masivas de población", "No", "El predio no colinda con centros de reunión"]]
    .map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 4200, alt: i % 2 === 0 }), cell(b, { w: 1700, align: AlignmentType.CENTER, bold: true, alt: i % 2 === 0 }), cell(c, { w: 3460, alt: i % 2 === 0 })] })),
]));
add(PEND("Confirmar en campo los riesgos externos marcados como «Verificar» y anexar el croquis del entorno con radio de 500 m."));
add(BRK());

// 13
add(H1("13. SEÑALIZACIÓN"));
add(P("La señalización se utiliza para guiar a la población y proporcionar las recomendaciones que debe observar. " + RAZON + " está comprometida a llevar a cabo una debida señalización conforme a los riesgos identificados y a las normas oficiales aplicables."));
add(H2("13.1 Clasificación de las señales"));
[["Informativas", "Guían a la población y proporcionan recomendaciones que debe observar."],
 ["Informativas de emergencia", "Guían sobre la localización de equipos e instalaciones para su uso en una emergencia."],
 ["Informativas de siniestro o desastre", "Guían para identificar la ubicación de instalaciones, servicios, equipo y apoyo disponibles."],
 ["De precaución", "Advierten sobre la existencia y naturaleza de un riesgo."],
 ["Prohibitivas y restrictivas", "Prohíben y limitan una acción susceptible de provocar un riesgo."],
 ["De obligación", "Imponen la ejecución de una acción determinada."]].forEach(([a, b]) => add(BUL(a + ": " + b)));
add(H2("13.2 Colores de seguridad, significado e indicaciones"));
add(tbl([1700, 3400, 4260], [
  headRow(["COLOR", "SIGNIFICADO", "INDICACIONES Y PRECISIONES"], [1700, 3400, 4260]),
  ...C.SENALES.map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 1700, bold: true, alt: i % 2 === 0 }), cell(b, { w: 3400, alt: i % 2 === 0 }), cell(c, { w: 4260, alt: i % 2 === 0 })] })),
]));
add(H2("13.3 Señalamientos de condición segura — verde con contraste blanco"));
PICTOS([["s_salida.png","Salida de emergencia"],["s_ruta.png","Ruta de evacuación"],["s_botiquin.png","Botiquín"],["s_reunion.png","Punto de reunión"]]).forEach((e)=>add(e));
add(H2("13.4 Señalamientos de equipo contra incendio — rojo con contraste blanco"));
PICTOS([["s_extintor.png","Extintor"],["s_alarma.png","Alarma"]]).forEach((e)=>add(e));
add(H2("13.5 Señalamientos prohibitivos — blanco con contraste rojo y negro"));
PICTOS([["s_nofumar.png","Prohibido fumar"],["s_noacceso.png","Acceso restringido"]]).forEach((e)=>add(e));
add(H2("13.6 Señalamientos de precaución y de obligación"));
PICTOS([["s_peligro.png","Zona de riesgo"],["s_inflamable.png","Material inflamable"],["s_obligacion.png","Uso obligatorio de EPP"]]).forEach((e)=>add(e));
add(BRK());
add(H2("13.7 Selección de colores contrastantes"));
add(tbl([4680, 4680], [
  headRow(["COLOR DE SEGURIDAD", "COLOR CONTRASTANTE"], [4680, 4680]),
  ...[["Rojo", "Blanco"], ["Amarillo", "Negro"], ["Amarillo", "Magenta"], ["Verde", "Blanco"], ["Azul", "Blanco"]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 4680, bold: true, alt: i % 2 === 0 }), cell(b, { w: 4680, alt: i % 2 === 0 })] })),
]));
add(H2("13.4 Colores de seguridad para tuberías"));
add(tbl([3120, 6240], [
  headRow(["COLOR", "SIGNIFICADO"], [3120, 6240]),
  ...[["Rojo", "Identificación de tuberías contra incendio"], ["Amarillo", "Identificación de fluidos peligrosos"], ["Verde", "Identificación de fluidos de bajo riesgo"]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 3120, bold: true, alt: i % 2 === 0 }), cell(b, { w: 6240, alt: i % 2 === 0 })] })),
]));
add(PEND("Anexar el registro fotográfico de la señalización instalada y el croquis con la ubicación de cada señalamiento, extintor, hidrante, botiquín y punto de reunión."));
add(BRK());

// 14
add(H1("14. PROGRAMA DE MANTENIMIENTO"));
add(P("El programa de mantenimiento tiene por objeto conservar las instalaciones, la maquinaria y el equipo en condiciones seguras de operación, y constituye uno de los conceptos que determinan el grado de riesgo del centro de trabajo."));
add(tbl([3400, 1800, 4160], [
  headRow(["ELEMENTO", "FRECUENCIA", "ACTIVIDAD"], [3400, 1800, 4160]),
  ...C.MANTENIMIENTO.map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 3400, bold: true, alt: i % 2 === 0 }), cell(b, { w: 1800, align: AlignmentType.CENTER, alt: i % 2 === 0 }), cell(c, { w: 4160, alt: i % 2 === 0 })] })),
]));
add(PEND("Integrar las bitácoras de mantenimiento del ejercicio " + EJ + " con fecha, responsable y resultado de cada intervención."));

add(BRK());

// 15
const s15 = X.SECS_EXTRA.find((s) => s.n === "15");
add(H1(s15.n + ". " + s15.t));
add(P(s15.intro));
s15.subs.forEach(([tit, items]) => { add(H2(tit)); items.forEach((i) => add(BUL(i))); });
add(BRK());

// 16
add(H1("16. EQUIPOS DE PROTECCIÓN PERSONAL"));
add(P("Con base en los riesgos identificados en las instalaciones, se determina el equipo de protección personal que debe proporcionarse al personal conforme a la NOM-017-STPS-2008. Su uso es obligatorio en las áreas y actividades señaladas."));
add(tbl([2900, 3600, 2860], [
  headRow(["EQUIPO", "PERSONAL QUE LO REQUIERE", "PROTECCIÓN QUE BRINDA"], [2900, 3600, 2860]),
  ...C.EPP.map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 2900, bold: true, alt: i % 2 === 0 }), cell(b, { w: 3600, alt: i % 2 === 0 }), cell(c, { w: 2860, alt: i % 2 === 0 })] })),
]));
add(BRK());

// 17
add(H1("17. CAPACITACIÓN"));
add(P("El programa de capacitación tiene por objeto que el personal del inmueble desarrolle las habilidades necesarias en materia de protección civil, de forma que sepa qué hacer antes, durante y después de una emergencia, siniestro o desastre. El contenido temático especifica la modalidad de desarrollo teórico-práctica."));
add(tbl([3000, 2700, 1350, 1000, 1310], [
  headRow(["TEMA", "DIRIGIDO A", "FRECUENCIA", "DURACIÓN", "MODALIDAD"], [3000, 2700, 1350, 1000, 1310]),
  ...C.CAPACITACION.map(([a, b, c, d, e], i) => new TableRow({ cantSplit: true, children: [
    cell(a, { w: 3000, bold: true, alt: i % 2 === 0 }), cell(b, { w: 2700, alt: i % 2 === 0 }),
    cell(c, { w: 1350, align: AlignmentType.CENTER, alt: i % 2 === 0 }), cell(d, { w: 1000, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
    cell(e, { w: 1310, align: AlignmentType.CENTER, alt: i % 2 === 0 })] })),
]));
add(PEND("Programa calendarizado de capacitación " + EJ + " con fechas, instructor y constancias DC-3 del personal capacitado."));
add(BRK());
add(H2("17.1 Cartas descriptivas de los cursos"));
add(P("Cada curso del programa cuenta con su carta descriptiva, que precisa objetivo, contenido temático, duración, modalidad y forma de evaluación. Estas cartas constituyen el soporte técnico del programa de capacitación ante la autoridad."));
add(BRK());
Y.CARTAS.forEach((k, i) => {
  add(H1("17.1." + (i + 1) + " " + k.c.toUpperCase()));
  add(kv([["Dirigido a", k.dir], ["Duración", k.dur], ["Modalidad", k.mod], ["Frecuencia", "Anual"], ["Instructor", "— por designar —"]]));
  add(H2("Objetivo"));
  add(P(k.obj));
  add(H2("Contenido temático"));
  k.temas.forEach((t, j) => add(new Paragraph({
    alignment: AlignmentType.JUSTIFIED, spacing: { after: 90 }, indent: { left: 400, hanging: 280 },
    children: [new TextRun({ text: (j + 1) + ".  ", bold: true, size: 20, font: "Calibri", color: AZUL }),
               new TextRun({ text: t, size: 20, font: "Calibri" })] })));
  add(H2("Evaluación"));
  add(P(k.eval));
  add(BRK());
});

// 18
add(H1("18. DIFUSIÓN INTERNA Y EXTERNA"));
add(P("La difusión de las acciones preventivas es indispensable para que el Programa Interno cumpla su propósito. Se establecen los siguientes medios:"));
["Colocación del croquis de rutas de evacuación y puntos de reunión en lugares visibles de cada área.",
 "Difusión del directorio de emergencia en oficinas, almacén y caseta de vigilancia.",
 "Pláticas de inducción en materia de protección civil al personal de nuevo ingreso.",
 "Entrega de tríptico informativo con las acciones a seguir ante cada tipo de emergencia.",
 "Señalización permanente de rutas, salidas, equipo contra incendio y punto de reunión.",
 "Aviso a los cuerpos de emergencia externos sobre la ubicación y características del inmueble.",
 "Información a proveedores, contratistas y visitantes sobre las reglas de seguridad durante su permanencia."].forEach((t) => add(BUL(t)));
add(BRK());

// 19
add(H1("19. REALIZACIÓN DE EJERCICIOS Y SIMULACROS"));
add(P("El simulacro es la representación de una situación de emergencia previamente planeada, con el fin de evaluar la respuesta de la organización y corregir las deficiencias detectadas. Se realiza en dos modalidades: ejercicio de gabinete y ejercicio de campo."));
add(H2("19.1 Ejercicio de gabinete"));
["Se realiza una reunión previa de coordinación con los integrantes de la Unidad Interna.",
 "Se plantea el escenario hipotético y se revisa la secuencia de actuación de cada brigada.",
 "Se identifican los recursos necesarios y los posibles puntos de falla.",
 "Se documentan los acuerdos y se define la fecha del ejercicio de campo."].forEach((t) => add(BUL(t)));
add(H2("19.2 Ejercicio de campo"));
["Se ejecuta el escenario en las instalaciones, con o sin previo aviso al personal, según el nivel de madurez alcanzado.",
 "Las brigadas actúan conforme a los procedimientos operativos estandarizados.",
 "Se cronometra el tiempo de desalojo y se verifica el conteo en el punto de reunión.",
 "Se realiza la evaluación inmediata al término del ejercicio y se levanta el acta correspondiente."].forEach((t) => add(BUL(t)));
add(H2("19.3 Calendario anual de simulacros"));
add(tbl([2100, 1800, 2700, 1400, 1360], [
  headRow(["PERIODO", "MODALIDAD", "ESCENARIO", "ALCANCE", "PARTICIPA"], [2100, 1800, 2700, 1400, 1360]),
  ...C.SIMULACROS.map(([a, b, c, d, e], i) => new TableRow({ cantSplit: true, children: [
    cell(a, { w: 2100, bold: true, alt: i % 2 === 0 }), cell(b, { w: 1800, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
    cell(c, { w: 2700, alt: i % 2 === 0 }), cell(d, { w: 1400, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
    cell(e, { w: 1360, alt: i % 2 === 0 })] })),
]));
add(PEND("Fechas concretas de los simulacros " + EJ + " y actas de evaluación de los ejercicios ya realizados. Las evidencias del Programa anterior corresponden al ejercicio 2025 y no acreditan el presente."));
add(BRK());

// 20
add(H1("20. SUBPROGRAMA DE AUXILIO"));
add(P("El subprograma de auxilio es el conjunto de actividades destinadas principalmente a rescatar y salvaguardar a la población que se encuentre en el inmueble, a mantener en funcionamiento los servicios esenciales y a proteger los bienes ante la presencia de un agente perturbador."));
add(H2("20.1 Protocolo de alertamiento"));
add(P("El alertamiento se realiza por medio de la alarma sonora ubicada a un costado de la caseta de vigilancia, la cual puede ser accionada manualmente por el personal de vigilancia o por cualquier brigadista que detecte la emergencia."));
add(tbl([2600, 6760], [
  headRow(["SEÑAL", "SIGNIFICADO"], [2600, 6760]),
  ...[["Un toque largo continuo", "Alerta general — el personal suspende actividades y permanece atento a instrucciones"],
      ["Tres toques cortos repetidos", "Evacuación inmediata del inmueble hacia el punto de reunión"],
      ["Dos toques largos", "Fin de la emergencia — se autoriza el reingreso"]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 2600, bold: true, alt: i % 2 === 0 }), cell(b, { w: 6760, alt: i % 2 === 0 })] })),
]));
add(PEND("Confirmar y, en su caso, ajustar el código de señales de la alarma conforme a lo establecido y difundido en el inmueble."));
add(H2("20.2 Secuencia general de actuación"));
add(H3("Antes de la emergencia"));
["Mantener vigente la capacitación de las brigadas y del personal en general.",
 "Verificar el estado y accesibilidad del equipo de emergencia conforme al programa de mantenimiento.",
 "Mantener despejadas y señalizadas las rutas de evacuación y salidas de emergencia.",
 "Difundir el Programa Interno y realizar los simulacros programados."].forEach((t) => add(BUL(t)));
add(H3("Durante la emergencia"));
["Quien detecte la emergencia da la voz de alerta y activa la alarma.",
 "El Coordinador General evalúa la situación y declara la activación del plan de emergencia.",
 "La brigada competente atiende el evento dentro de los límites de su capacitación y equipo.",
 "La brigada de evacuación dirige el desalojo hacia el punto de reunión.",
 "La brigada de comunicación da aviso a los cuerpos de emergencia externos conforme al directorio.",
 "La brigada de primeros auxilios atiende a los lesionados y coordina su traslado.",
 "Se realiza el conteo del personal y se reportan faltantes al Coordinador General."].forEach((t) => add(BUL(t)));
add(H3("Después de la emergencia"));
["El Coordinador General declara controlada la situación y autoriza el reingreso, cuando proceda.",
 "Se realiza la evaluación de daños en instalaciones, equipo y existencias.",
 "Se recargan o sustituyen los extintores utilizados y se repone el material de curación consumido.",
 "Se levanta el reporte del evento con la cronología, las acciones ejecutadas y las áreas de mejora.",
 "Se ajustan los procedimientos operativos conforme a lo aprendido.",
 "Tratándose de sismo de magnitud mayor a 6.0 grados, se solicita valoración estructural por personal técnico profesional antes de reanudar operaciones."].forEach((t) => add(BUL(t)));
add(BRK());

// 21 a 25 — secciones de detalle operativo
X.SECS_EXTRA.filter((s) => s.n !== "15").forEach((s) => {
  add(H1(s.n + ". " + s.t));
  add(P(s.intro));
  s.subs.forEach(([tit, items]) => { add(H2(tit)); items.forEach((i) => add(BUL(i))); });
  add(BRK());
});

// 26
add(H1("26. INSTRUCCIONES OPERATIVAS ESTANDARIZADAS"));
add(P("Las instrucciones operativas estandarizadas establecen, para cada tipo de emergencia previsible en el inmueble, la secuencia de acciones que debe ejecutar el personal y las brigadas."));
C.IOE.forEach(([num, tit, pasos]) => {
  add(H2(num + " " + tit));
  pasos.forEach((p, i) => add(new Paragraph({
    alignment: AlignmentType.JUSTIFIED, spacing: { after: 90 }, indent: { left: 400, hanging: 280 },
    children: [new TextRun({ text: (i + 1) + ".  ", bold: true, size: 20, font: "Calibri", color: AZUL }),
               new TextRun({ text: p, size: 20, font: "Calibri" })],
  })));
});
add(BRK());

// 27 RECUPERACION
add(H1("27. SUBPROGRAMA DE RECUPERACIÓN"));
add(P("Concluida la emergencia, el subprograma de recuperación establece las acciones orientadas al restablecimiento de las condiciones normales de operación del inmueble."));
add(tbl([2600, 6760], [
  headRow(["ETAPA", "ACCIONES"], [2600, 6760]),
  ...[["Evaluación de daños", "Inspección de la estructura, instalaciones, equipo y existencias. Determinación de la habitabilidad del inmueble."],
      ["Valoración técnica", "Cuando proceda, dictamen de seguridad estructural y eléctrica por Director Responsable de Obra con registro vigente."],
      ["Restablecimiento", "Reparación de daños, reposición de equipo de emergencia y reactivación gradual de las operaciones."],
      ["Vuelta a la normalidad", "Reanudación total de actividades previa autorización del Coordinador General y, en su caso, de la autoridad competente."],
      ["Retroalimentación", "Actualización del Programa Interno con las lecciones aprendidas del evento."]]
    .map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 2600, bold: true, alt: i % 2 === 0 }), cell(b, { w: 6760, alt: i % 2 === 0 })] })),
]));
add(BRK());

// 28 — procedimientos detallados por brigada
add(H1("28. PROCEDIMIENTOS DETALLADOS POR BRIGADA"));
add(P("Se detalla, para cada brigada, la secuencia de actuación en los tres momentos de la emergencia. Estas fichas constituyen el material de referencia para la capacitación y la evaluación de los simulacros."));
add(BRK());
X.PROC_BRIGADA.forEach((b, i) => {
  add(H1("28." + (i + 1) + " BRIGADA DE " + b.b));
  [["Antes de la emergencia", b.antes], ["Durante la emergencia", b.durante], ["Después de la emergencia", b.despues]]
    .forEach(([tit, items]) => {
      add(H2(tit));
      items.forEach((t, j) => add(new Paragraph({
        alignment: AlignmentType.JUSTIFIED, spacing: { after: 90 }, indent: { left: 400, hanging: 280 },
        children: [new TextRun({ text: (j + 1) + ".  ", bold: true, size: 20, font: "Calibri", color: AZUL }),
                   new TextRun({ text: t, size: 20, font: "Calibri" })],
      })));
    });
  add(BRK());
});

// 28-bis — anexo tecnico de fuego y extintores
add(H1("28.6 CLASES DE FUEGO Y AGENTES EXTINTORES"));
add(P("La selección del agente extintor debe corresponder a la clase de fuego previsible en cada área. El uso de un agente inadecuado puede agravar el evento."));
add(IMG("clases_fuego.png", 480, 117, 60));
add(CAP("Figura 2. Clases de fuego conforme a la NOM-002-STPS-2010"));
add(tbl([1200, 5000, 3160], [
  headRow(["CLASE", "MATERIAL INVOLUCRADO", "AGENTE EXTINTOR APROPIADO"], [1200, 5000, 3160]),
  ...Y.CLASES_FUEGO.map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [
    cell(a, { w: 1200, bold: true, align: AlignmentType.CENTER, size: 22, alt: i % 2 === 0 }),
    cell(b, { w: 5000, alt: i % 2 === 0 }), cell(c, { w: 3160, alt: i % 2 === 0 })] })),
]));
add(H2("28.7 Tipos de extintor y su aplicación"));
add(tbl([1700, 2500, 1200, 1900, 2060], [
  headRow(["TIPO", "AGENTE", "CLASES", "CAPACIDADES", "APLICACIÓN EN EL INMUEBLE"], [1700, 2500, 1200, 1900, 2060]),
  ...Y.EXTINTOR_TIPOS.map(([a, b, c, d, e], i) => new TableRow({ cantSplit: true, children: [
    cell(a, { w: 1700, bold: true, alt: i % 2 === 0 }), cell(b, { w: 2500, alt: i % 2 === 0 }),
    cell(c, { w: 1200, align: AlignmentType.CENTER, alt: i % 2 === 0 }), cell(d, { w: 1900, alt: i % 2 === 0 }),
    cell(e, { w: 2060, alt: i % 2 === 0 })] })),
]));
add(H2("28.8 Método de operación del extintor portátil"));
[["Jalar", "Retirar el seguro o pasador rompiendo el sello."],
 ["Apuntar", "Dirigir la corneta o manguera a la base de la flama, nunca a las llamas."],
 ["Apretar", "Presionar la palanca de descarga de forma sostenida."],
 ["Barrer", "Mover de lado a lado cubriendo toda la base del fuego hasta su extinción."]].forEach(([a, b], i) =>
  add(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 100 }, indent: { left: 400, hanging: 280 },
    children: [new TextRun({ text: (i + 1) + ".  " + a + ": ", bold: true, size: 20, font: "Calibri", color: AZUL }),
               new TextRun({ text: b, size: 20, font: "Calibri" })] })));
add(P("Reglas permanentes: operar siempre con la ruta de escape a la espalda, a favor del viento, a una distancia de dos a tres metros, y retirarse si el fuego rebasa la capacidad del equipo portátil.", { italics: true }));
add(BRK());

// 29 — glosario
add(H1("29. GLOSARIO DE TÉRMINOS"));
add(tbl([2900, 6460], [
  headRow(["TÉRMINO", "DEFINICIÓN"], [2900, 6460]),
  ...X.GLOSARIO.map(([a, b], i) => new TableRow({ cantSplit: true, children: [
    cell(a, { w: 2900, bold: true, alt: i % 2 === 0 }), cell(b, { w: 6460, alt: i % 2 === 0 })] })),
]));
add(BRK());

// 30 — formatos operativos
add(H1("30. FORMATOS OPERATIVOS"));
add(P("Los formatos que integran este apartado son de uso obligatorio para el registro de las actividades del Programa Interno. Su llenado constituye la evidencia documental de cumplimiento ante la autoridad de protección civil."));
add(tbl([1400, 6000, 1960], [
  headRow(["CLAVE", "FORMATO", "FRECUENCIA"], [1400, 6000, 1960]),
  ...X.FORMATOS.map((f, i) => new TableRow({ cantSplit: true, children: [
    cell(f.id, { w: 1400, bold: true, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
    cell(f.t, { w: 6000, alt: i % 2 === 0 }),
    cell(["F-01", "F-15"].includes(f.id) ? "Diaria" : ["F-02", "F-05"].includes(f.id) ? "Mensual" : ["F-03", "F-12"].includes(f.id) ? "Trimestral" : "Según evento", { w: 1960, align: AlignmentType.CENTER, alt: i % 2 === 0 })] })),
]));
add(BRK());

X.FORMATOS.forEach((f) => {
  add(H1(f.id + " · " + f.t.toUpperCase()));
  add(tbl([3120, 3120, 3120], [new TableRow({ cantSplit: true, children: [
    cell("Inmueble: " + INMUEBLE, { w: 3120, size: 16 }),
    cell("Razón social: " + RAZON, { w: 3120, size: 16 }),
    cell("Ejercicio: " + EJ, { w: 3120, size: 16 })] })]));
  add(P("", { after: 120 }));

  if (f.kv) {
    add(tbl(f.w, [
      headRow(f.cols, f.w),
      ...f.kv.map((k, i) => new TableRow({ cantSplit: true, children: [
        cell(k, { w: f.w[0], bold: true, alt: i % 2 === 0 }), cell("", { w: f.w[1], alt: i % 2 === 0 })] })),
    ]));
  } else if (f.fill) {
    add(tbl(f.w, [
      headRow(f.cols, f.w),
      ...f.fill.map((k, i) => new TableRow({ cantSplit: true, children: [
        cell(k, { w: f.w[0], alt: i % 2 === 0 }),
        ...f.w.slice(1).map((w) => cell("", { w, alt: i % 2 === 0 }))] })),
    ]));
  } else {
    add(tbl(f.w, [
      headRow(f.cols, f.w),
      ...Array.from({ length: f.rows }, (_, i) => new TableRow({ cantSplit: true, children:
        f.w.map((w, j) => cell(j === 0 && f.cols[0] === "No." ? String(i + 1) : "", { w, align: j === 0 ? AlignmentType.CENTER : undefined, alt: i % 2 === 0 }))
      })),
    ]));
  }
  add(P("", { after: 300 }));
  add(tbl([4680, 4680], [new TableRow({ cantSplit: true, children: [
    new TableCell({ width: { size: 4680, type: WidthType.DXA }, margins: { top: 200, bottom: 60, left: 120, right: 120 },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, border: { top: { style: BorderStyle.SINGLE, size: 6, color: "000000" } }, children: [new TextRun({ text: "Elaboró / Revisó", size: 16, color: GRIS, font: "Calibri" })] })] }),
    new TableCell({ width: { size: 4680, type: WidthType.DXA }, margins: { top: 200, bottom: 60, left: 120, right: 120 },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, border: { top: { style: BorderStyle.SINGLE, size: 6, color: "000000" } }, children: [new TextRun({ text: "Vo. Bo. Coordinador General de la UIPC", size: 16, color: GRIS, font: "Calibri" })] })] })] })]));
  add(BRK());
});

// ANEXOS
add(H1("ANEXO A — ACTA CONSTITUTIVA DE LA UNIDAD INTERNA DE PROTECCIÓN CIVIL"));
add(P("En el Municipio de Pachuca de Soto, Hidalgo, siendo las ______ horas del día ____ de ____________ de " + EJ + ", en el inmueble ubicado en " + DIRECCION + ", reunido el personal directivo y operativo de " + RAZON + ", en su carácter de representante legal ________________________________, en su función de Coordinador General de la Unidad Interna de Protección Civil, convoca a los trabajadores con el objetivo de integrar formalmente la Unidad Interna de Protección Civil, con fundamento en la normatividad en materia de Protección Civil en los ámbitos federal, estatal y municipal, y en estricto cumplimiento a lo dispuesto en la Ley de Protección Civil para el Estado de Hidalgo y su Reglamento."));
add(P("", { after: 200 }));
add(tbl([3200, 3200, 2960], [
  headRow(["CARGO EN LA UIPC", "NOMBRE", "FIRMA"], [3200, 3200, 2960]),
  ...["Coordinador General", "Suplente del Coordinador", "Jefe de Brigadas", "Jefe de Brigada de Incendios",
      "Jefe de Brigada de Evacuación", "Jefe de Brigada de Primeros Auxilios", "Jefe de Brigada de Búsqueda y Rescate",
      "Jefe de Brigada de Comunicación"]
    .map((c, i) => new TableRow({ cantSplit: true, children: [cell(c, { w: 3200, bold: true, alt: i % 2 === 0 }), cell("", { w: 3200, alt: i % 2 === 0 }), cell("", { w: 2960, alt: i % 2 === 0 })] })),
]));
add(PEND("El acta constitutiva vigente en el expediente corresponde al 23 de junio de 2025 y fue suscrita por otra razón social. Debe levantarse acta de instalación o ratificación para el ejercicio " + EJ + " a nombre de " + RAZON + "."));
add(BRK());

add(H1("ANEXO B — DIRECTORIO DE INTEGRANTES DE BRIGADAS"));
add(tbl([600, 2700, 2200, 1900, 1960], [
  headRow(["No.", "NOMBRE COMPLETO", "BRIGADA", "PUESTO", "TELÉFONO"], [600, 2700, 2200, 1900, 1960]),
  ...Array.from({ length: 16 }, (_, i) => new TableRow({ cantSplit: true, children: [
    cell(String(i + 1), { w: 600, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
    cell("", { w: 2700, alt: i % 2 === 0 }), cell("", { w: 2200, alt: i % 2 === 0 }),
    cell("", { w: 1900, alt: i % 2 === 0 }), cell("", { w: 1960, alt: i % 2 === 0 })] })),
]));
add(PEND("Integrar el padrón nominal de brigadistas " + EJ + " con copia de identificación oficial y constancia de capacitación DC-3 de cada integrante."));
add(BRK());

add(H1("ANEXO C — DIRECTORIO DE CUERPOS DE EMERGENCIA"));
add(tbl([5460, 3900], [
  headRow(["DEPENDENCIA DE AUXILIO", "TELÉFONO"], [5460, 3900]),
  ...C.DIRECTORIO.map(([a, b], i) => new TableRow({ cantSplit: true, children: [cell(a, { w: 5460, bold: true, alt: i % 2 === 0 }), cell(b, { w: 3900, align: AlignmentType.CENTER, alt: i % 2 === 0 })] })),
]));
add(P("Directorio transcrito del Programa Interno del ejercicio anterior del inmueble. Verificar la vigencia de los números antes de su difusión.", { italics: true, size: 17, color: GRIS }));
add(BRK());

add(H1("ANEXO D — DOCUMENTACIÓN DE RESPALDO"));
add(tbl([900, 5300, 3160], [
  headRow(["#", "DOCUMENTO", "ESTADO"], [900, 5300, 3160]),
  ...[["D.1", "Dictamen de Seguridad Estructural DSE-HMC-PC01-2026", "Vigente al 20-may-2027"],
      ["D.2", "Dictamen de Instalaciones Eléctricas DIE-HMC-PC01-2026", "Vigente al 11-jun-2027"],
      ["D.3", "Registro de consultor externo SG-SSPCyGR-REC-058-2026, págs. 1/2 y 2/2", "Integrar copia controlada"],
      ["D.4", "Constancia de Situación Fiscal de " + RAZON, "Pendiente"],
      ["D.5", "Acta constitutiva y poder del representante legal", "Pendiente"],
      ["D.6", "Póliza de seguro vigente del inmueble", "Pendiente"],
      ["D.7", "Acta de instalación de la UIPC " + EJ, "Pendiente"],
      ["D.8", "Constancias de capacitación DC-3", "Pendiente"],
      ["D.9", "Croquis de localización, de conjunto y de rutas de evacuación", "Pendiente"],
      ["D.10", "Registro fotográfico de señalización y equipo de emergencia", "Pendiente"],
      ["D.11", "Bitácoras de extintores, botiquines y mantenimiento", "Pendiente"],
      ["D.12", "Actas de evaluación de simulacros " + EJ, "Pendiente"]]
    .map(([a, b, c], i) => new TableRow({ cantSplit: true, children: [
      cell(a, { w: 900, bold: true, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
      cell(b, { w: 5300, alt: i % 2 === 0 }),
      cell(c, { w: 3160, align: AlignmentType.CENTER, color: c === "Pendiente" ? ROJO : "000000", alt: i % 2 === 0 })] })),
]));
add(BRK());

// 31 — bitacora mensual de extintores, una hoja por mes
add(H1("31. BITÁCORA ANUAL DE VERIFICACIÓN DE EQUIPO CONTRA INCENDIO"));
add(P("La revisión mensual de extintores es obligatoria conforme a la NOM-002-STPS-2010. Se destina una hoja por mes del ejercicio; el registro completo constituye la evidencia de cumplimiento ante la autoridad."));
add(BRK());
Y.MESES.forEach((m) => {
  add(H1("31. BITÁCORA DE EXTINTORES · " + m.toUpperCase() + " " + EJ));
  add(tbl([3120, 3120, 3120], [new TableRow({ cantSplit: true, children: [
    cell("Inmueble: " + INMUEBLE, { w: 3120, size: 16 }), cell("Mes: " + m + " " + EJ, { w: 3120, size: 16 }),
    cell("Revisó: ______________", { w: 3120, size: 16 })] })]));
  add(P("", { after: 120 }));
  add(tbl([700, 2300, 1100, 1100, 1100, 1000, 1000, 1060], [
    headRow(["No.", "UBICACIÓN", "TIPO", "CAP.", "PRESIÓN", "SELLO", "ACCESO", "OBSERV."], [700, 2300, 1100, 1100, 1100, 1000, 1000, 1060]),
    ...Array.from({ length: 15 }, (_, i) => new TableRow({ cantSplit: true, children: [
      cell(String(i + 1), { w: 700, align: AlignmentType.CENTER, alt: i % 2 === 0 }),
      ...[2300, 1100, 1100, 1100, 1000, 1000, 1060].map((w) => cell("", { w, alt: i % 2 === 0 }))] })),
  ]));
  add(P("Criterio: marcar C si cumple, NC si no cumple. Todo hallazgo NC debe registrarse en el formato F-20 con fecha compromiso de atención.", { italics: true, size: 16, color: GRIS }));
  add(BRK());
});

// 32 — croquis y planos
add(H1("32. CROQUIS Y PLANOS"));
add(P("Los croquis que integran este apartado son parte sustantiva del Programa Interno. Deben elaborarse a escala, con orientación norte, simbología conforme a la NOM-003-SEGOB-2011 y fecha de elaboración."));
add(BRK());
Y.CROQUIS.forEach(([id, tit, desc]) => {
  add(H1(id + " · " + tit));
  add(P(desc));
  add(P("", { after: 200 }));
  add(tbl([9360], [new TableRow({ cantSplit: true, height: { value: 7200, rule: "atLeast" }, children: [
    new TableCell({ width: { size: 9360, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "ESPACIO PARA INSERTAR EL PLANO", size: 20, color: "B8BFCF", font: "Calibri" })] })] })] })]));
  add(P("", { after: 160 }));
  add(tbl([2340, 2340, 2340, 2340], [
    headRow(["ESCALA", "FECHA", "ELABORÓ", "REVISÓ"], [2340, 2340, 2340, 2340]),
    new TableRow({ cantSplit: true, children: [cell("", { w: 2340 }), cell("", { w: 2340 }), cell("", { w: 2340 }), cell("", { w: 2340 })] }),
  ]));
  add(BRK());
});

// 33 — registro fotografico
add(H1("33. REGISTRO FOTOGRÁFICO"));
add(P("El registro fotográfico documenta las condiciones verificadas del inmueble. Cada fotografía debe estar fechada e identificar el área que muestra."));
add(BRK());
Y.FOTOS.forEach(([id, tit, desc]) => {
  add(H1(id + " · " + tit));
  add(P(desc));
  add(P("", { after: 160 }));
  [1, 2].forEach(() => {
    add(tbl([4680, 4680], [new TableRow({ cantSplit: true, height: { value: 2900, rule: "atLeast" }, children: [
      new TableCell({ width: { size: 4680, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "FOTOGRAFÍA", size: 17, color: "B8BFCF", font: "Calibri" })] })] }),
      new TableCell({ width: { size: 4680, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "FOTOGRAFÍA", size: 17, color: "B8BFCF", font: "Calibri" })] })] })] })]));
    add(tbl([4680, 4680], [new TableRow({ cantSplit: true, children: [
      cell("Pie de foto:", { w: 4680, size: 16, color: GRIS }), cell("Pie de foto:", { w: 4680, size: 16, color: GRIS })] })]));
    add(P("", { after: 120 }));
  });
  add(BRK());
});

// ANEXO E — hojas de resguardo de documentacion
add(H1("ANEXO E — DOCUMENTACIÓN DE RESPALDO"));
add(P("Cada apartado de este anexo antecede al documento que debe insertarse físicamente en el expediente. La hoja de resguardo permanece como separador y como control de integración."));
add(BRK());
X.RESGUARDOS.forEach((r) => {
  const [id, tit, desc, instr] = r;
  add(new Paragraph({ spacing: { after: 500 }, children: [new TextRun({ text: "", size: 2 })] }));
  add(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
    children: [new TextRun({ text: id, bold: true, size: 60, color: "D0D6E4", font: "Calibri" })] }));
  add(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: AZUL } },
    children: [new TextRun({ text: tit, bold: true, size: 30, color: AZUL, font: "Calibri" })] }));
  add(P(desc, { align: AlignmentType.CENTER, size: 21 }));
  add(new Paragraph({ spacing: { before: 400, after: 200 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "◆ ◆ ◆", size: 20, color: "C8CEDC", font: "Calibri" })] }));
  add(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 500 }, indent: { left: 900, right: 900 },
    shading: { type: ShadingType.CLEAR, fill: "F4F6FA", color: "auto" },
    children: [new TextRun({ text: instr, italics: true, size: 19, color: GRIS, font: "Calibri" })] }));
  add(tbl([3120, 3120, 3120], [
    headRow(["INTEGRADO POR", "FECHA", "No. DE FOJAS"], [3120, 3120, 3120]),
    new TableRow({ cantSplit: true, children: [cell("", { w: 3120 }), cell("", { w: 3120 }), cell("", { w: 3120 })] }),
  ]));
  add(BRK());
});

// FIRMAS
add(H1("HOJA DE FIRMAS"));
add(P("Los que suscriben manifiestan que la información contenida en el presente Programa Interno de Protección Civil es veraz y corresponde a las condiciones verificadas del inmueble, y asumen las responsabilidades que del mismo se derivan conforme a la normatividad aplicable.", { after: 800 }));
const firma = (n, c, r) => new TableCell({
  width: { size: 4680, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 140, right: 140 },
  children: [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, border: { top: { style: BorderStyle.SINGLE, size: 6, color: "000000" } }, children: [new TextRun({ text: n, bold: true, size: 19, font: "Calibri" })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: c, size: 17, color: GRIS, font: "Calibri" })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: r, size: 16, color: GRIS, font: "Calibri" })] }),
  ],
});
add(tbl([4680, 4680], [new TableRow({ cantSplit: true, children: [
  firma("DAVID PÉREZ MAYA", "Consultor Externo — elabora y suscribe", "Registro SG-SSPCyGR-REC-058-2026"),
  firma("________________________", "Representante legal de " + RAZON, "R.F.C. " + RFC)] })]));
add(new Paragraph({ spacing: { after: 900 }, children: [new TextRun({ text: "", size: 2 })] }));
add(tbl([4680, 4680], [new TableRow({ cantSplit: true, children: [
  firma("MPD JOSÉ RAMÓN HERNÁNDEZ MURBARTIÁN", "DRO / DRYC — soporte técnico", "DRYC No. 469 Hidalgo · Céd. 8155531"),
  firma("HUGO MARTÍNEZ MERLOS", "Coordinador General de la UIPC", "Designación interna")] })]));

// ---------- build ----------
const doc = new Document({
  creator: RAZON,
  title: "Programa Interno de Protección Civil " + EJ + " — " + INMUEBLE,
  styles: { default: { document: { run: { font: "Calibri", size: 20 } } } },
  features: { updateFields: true },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1680, right: 1440, bottom: 1400, left: 1440, header: 540, footer: 540 } } },
    headers: { default: header },
    footers: { default: footer },
    children: B,
  }],
});

Packer.toBuffer(doc).then((buf) => {
  const out = path.join(DIR, "PIPC_2026_GEB_CEDIS_Pachuca.docx");
  fs.writeFileSync(out, buf);
  console.log("OK ->", path.basename(out), (buf.length / 1024).toFixed(0) + " KB");
});
