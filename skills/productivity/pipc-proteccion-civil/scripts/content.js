// Contenido redactado del PIPC 2026 para GEB.
// La estructura y los datos duros provienen del PIPC 2025 del inmueble
// (recuperado por OCR) y de la inspeccion fisica en sitio. La prosa se
// reescribe limpia: el OCR de fotografias arrastra corrupcion que no puede
// ir en un documento que se firma.

const RAZON = "CONSULTORÍA Y SERVICIOS EMPRESARIALES GEB";
const EJ = "2026";

// ---- 10. Acciones especificas: un riesgo por pagina, como el original ----
const RIESGOS = [
  {
    t: "SISMO EN LAS INSTALACIONES", po: "MEDIA", sc: "BAJA",
    acc: [
      "Identificar las zonas de menor riesgo para protegerse en caso necesario, así como las rutas de evacuación y salidas de emergencia de la empresa.",
      "En caso de identificar alguna anomalía o deterioro en las instalaciones eléctricas o algún otro riesgo, reportarlo al responsable de la empresa para que se tomen las medidas necesarias.",
      "Preparar, estudiar y practicar un plan de emergencia en caso de sismo y realizar simulacros para llevarlo a la práctica.",
      "Promover la ubicación de las alarmas y los interruptores generales de energía eléctrica.",
      "Conocer el directorio de emergencia en caso de que se requiera ayuda para llamar a alguna corporación de apoyo externo: Cruz Roja, Protección Civil, bomberos, policía, entre otros.",
      "Verificar que no se utilicen objetos grandes en anaqueles colocados en las áreas bajas, y que no se almacenen recipientes de cristal o solventes en zonas donde puedan caer y derramarse al romperse el recipiente.",
      "Mantener las rutas de evacuación y salidas de emergencia libres de obstáculos.",
      "Fijar perfectamente anaqueles, cuadros o lámparas a muros y techos.",
      "En ventanales grandes de cristal, colocar película antiastillante para evitar astillamiento en caso de rompimiento.",
      "Evaluar la estructura del edificio por lo menos una vez al año, auxiliado por personal técnico profesional.",
    ],
  },
  {
    t: "LLUVIAS INTENSAS EN LAS INSTALACIONES", po: "MEDIA", sc: "BAJA",
    acc: [
      "De ser posible, colocar equipos eléctricos y electrónicos e insumos que puedan dañarse por humedad lejos de las zonas bajas de la empresa.",
      "Verificar que los bienes estén asegurados, de forma que ante una inundación se reduzca la afectación patrimonial.",
      "Ubicar zonas de seguridad dentro y fuera del inmueble para que estos sean las zonas de concentración de empleados en caso de inundación.",
      "Promover entre los empleados las medidas preventivas y de acción de emergencia en caso de inundación.",
      "Guardar los documentos importantes de la empresa y papelería en bolsas de plástico para evitar su pérdida o destrucción: pólizas de seguro, documentos financieros y de valor.",
      "Tener disponible lámparas de mano, radios portátiles y pilas suficientes, de preferencia en cada ubicación de equipo de emergencia, verificando su correcto funcionamiento.",
      "Mantenerse informado a través de los medios de comunicación sobre posibles inundaciones o fuertes lluvias.",
      "Cuando el inmueble se vea amenazado de inundación o encharcamiento, realizar una evacuación parcial o total de la empresa y desconectar la energía eléctrica si es necesario.",
      "Verificar y desazolvar periódicamente rejillas, desagües y drenajes.",
      "Estar atento a los informes que proporciona el Sistema Meteorológico Nacional y a las dependencias de Protección Civil.",
    ],
  },
  {
    t: "CONCENTRACIÓN MASIVA DE PERSONAS Y DISTURBIOS SOCIALES", po: "BAJA", sc: "MEDIA",
    acc: [
      "El inmueble se considera una instalación estratégica que pudiera ser afectada por disturbios sociales o actos vandálicos; por lo tanto se recomienda para evitar disturbios sociales:",
      "Estar atentos a que en caso de algún disturbio no se llegue a generalizar dentro de las instalaciones.",
      "Controlar estrictamente el ingreso de personas sospechosas o que hayan protagonizado disturbios fuera de la empresa.",
      "Salvaguardar la integridad física de los empleados, principalmente, y en forma secundaria la de las instalaciones.",
      "Activar el plan de contingencias.",
      "Informar inmediatamente a la dependencia de seguridad pública.",
      "En caso de disturbios cercanos, cerrar las puertas de ingreso a la empresa hasta que esté controlado el incidente.",
    ],
  },
  {
    t: "FALLA DE SUMINISTROS DE SERVICIOS PÚBLICOS", po: "MEDIA", sc: "BAJA",
    acc: [
      "Estar atentos a que la falta de suministro de los servicios públicos, tales como energía eléctrica o agua, sea por reparación o mantenimiento, se dé aviso a la población en general por lo menos con 72 horas de anticipación.",
      "Verificar que la falta de servicio público no sea imputable a nosotros.",
      "En caso de que así sea, realizar las reparaciones correspondientes.",
      "Cuando la falta sea la energía eléctrica, solicitar información a la CFE sobre el tiempo para el restablecimiento del servicio.",
      "Cuando sea la falta de agua y se verifique que llegará a tener un nivel bajo, realizar la compra del líquido por medio de pipas.",
    ],
  },
  {
    t: "ACCIDENTES VIALES EN LAS INSTALACIONES", po: "MEDIA", sc: "BAJA",
    acc: [
      "Se considera que la probabilidad y la severidad son bajas debido a que las maniobras que se realizan en el área de carga y descarga son a baja velocidad y la cantidad de personal que se encuentra dentro de la instalación es poca; sin embargo se recomienda:",
      "Establecer límites de velocidad para el ingreso y circulación de vehículos.",
      "Designar vías de circulación para vehículos de carga, transporte y mercancías.",
      "Delimitar rutas de tránsito de vehículos y de personas.",
      "Señalizar los cruces peatonales dentro del patio de maniobras.",
      "Prohibir la circulación de personal a pie por el área de maniobras de montacargas sin chaleco reflejante.",
    ],
  },
  {
    t: "VIENTOS FUERTES EN LAS INSTALACIONES", po: "MEDIA", sc: "BAJA",
    acc: [
      "Sujeción en forma correcta de todas las estructuras: faldón, ventanas, cubierta de lámina y elementos suspendidos.",
      "Evitar tener objetos sueltos que pudieran ocasionar un accidente al ser desplazados por el viento.",
      "Reparación o cambio de estructuras en mal estado.",
      "Revisar periódicamente el traslape y la fijación de la lámina galvanizada de cubierta.",
      "Retirar del patio de maniobras cualquier objeto ligero antes de la temporada de vientos.",
    ],
  },
  {
    t: "DERRAME DE PRODUCTOS QUÍMICOS", po: "BAJA", sc: "MEDIA",
    acc: [
      "Mantener las hojas de datos de seguridad (HDS) de todo producto químico almacenado, en lugar visible y accesible.",
      "Almacenar los productos químicos en áreas ventiladas, delimitadas y señalizadas, sobre charolas o diques de contención.",
      "Contar con material absorbente y equipo de protección personal específico para la atención de derrames.",
      "Capacitar al personal que maneja productos químicos en el procedimiento de contención y limpieza de derrames.",
      "Prohibir el consumo de alimentos en las áreas de almacenamiento de productos químicos.",
      "Disponer los residuos generados por un derrame conforme a la normatividad ambiental aplicable.",
    ],
  },
  {
    t: "INCENDIO O CONATO EN ÁREA DE ALMACENAMIENTO", po: "BAJA", sc: "MEDIA",
    acc: [
      "Mantener el equipo contra incendio con carga vigente, señalizado, accesible y libre de obstrucciones.",
      "Verificar mensualmente la presión y el estado físico de los extintores, registrando la revisión en bitácora.",
      "Prohibir fumar y el uso de fuego abierto en todas las áreas de almacenamiento.",
      "Revisar periódicamente el estado de la instalación eléctrica y evitar sobrecargas y conexiones improvisadas.",
      "Mantener despejadas las rutas de evacuación y las salidas de emergencia.",
      "Capacitar y adiestrar a la brigada de prevención y combate de incendios conforme a la NOM-002-STPS-2010.",
    ],
  },
];

// ---- 11. Analisis de vulnerabilidad: fenomenos perturbadores ----
const FENOMENOS = [
  ["Geológicos", "Sismos, actividad volcánica, deslizamientos, hundimientos y agrietamientos del terreno.",
   "Pachuca de Soto se ubica en Zona Sísmica B (intermedia) conforme al MDOC-CFE. Se esperan sismos no frecuentes, con aceleraciones que no superan el 70 % de la gravedad. No existe actividad volcánica ni fallas activas registradas en la zona inmediata."],
  ["Hidrometeorológicos", "Lluvias intensas, inundaciones, granizadas, heladas, nevadas, tormentas eléctricas y vientos fuertes.",
   "El municipio presenta lluvias en temporada de verano y vientos moderados. Generalmente no se registran heladas ni nevadas de consideración. Se identifican tormentas eléctricas ocasionales."],
  ["Químico-tecnológicos", "Incendios, explosiones, fugas y derrames de sustancias peligrosas.",
   "El riesgo principal del inmueble es el conato de incendio en área de almacenamiento. No se opera con calderas ni con recipientes sujetos a presión de proceso."],
  ["Sanitario-ecológicos", "Contaminación del aire, agua y suelo; epidemias y plagas.",
   "La contaminación atmosférica del municipio proviene principalmente de fuentes móviles. En el inmueble se genera polvo por manejo de material, controlado mediante prácticas operativas."],
  ["Socio-organizativos", "Concentraciones masivas, disturbios sociales, actos vandálicos, accidentes viales e interrupción de servicios.",
   "El inmueble es una instalación estratégica de distribución. Se identifican accidentes viales en patio de maniobras y afectación por bloqueos o disturbios sobre el Boulevard Ramón G. Bonfil."],
];

// ---- 9. Grado de riesgo: los 11 conceptos con sus supuestos y puntos ----
const GRADO = [
  ["1. Almacenamiento", [["NO", "No almacena ni almacenará los materiales a que se refiere este apartado", "0"], ["SÍ", "Sí almacena o almacenará alguno de los materiales referidos", "4"]]],
  ["2. Procesos", [["NO", "La empresa NO realiza ni realizará alguno de los procesos a los que se refiere este apartado", "0"], ["SÍ", "La empresa SÍ realiza o realizará alguno de los procesos a los que se refiere este apartado", "4"]]],
  ["3. Mantenimiento", [["SÍ", "Tiene establecido un programa de mantenimiento preventivo a instalaciones, maquinaria y equipo", "0"], ["DEF", "Tiene establecido el programa, sin embargo no es observado con regularidad", "3"], ["NO", "No tiene establecido programa de mantenimiento preventivo, o si existe no es observado", "4"]]],
  ["4. Capacitación", [["SÍ", "Tiene establecido un programa de capacitación al personal", "0"], ["DEF", "Tiene el programa, sin embargo no es observado con la regularidad requerida", "1"], ["NO", "No tiene establecido programa de capacitación, o si existe no es observado", "2"]]],
  ["5. Equipo contra incendios", [["SÍ", "Cuenta con equipo suficiente para la prevención, control y combate de incendios", "0"], ["DEF", "Cuenta con equipo, pero no ha recibido el mantenimiento que requiere o no es suficiente", "1"], ["NO", "No cuenta con equipo para la prevención, control y combate de incendios", "2"]]],
  ["6. Calderas", [["NO", "No cuenta con calderas para su funcionamiento diario", "0"], ["<", "Sí cuenta con calderas, con temperatura de trabajo inferior a los 60 °C", "1"], [">", "Sí cuenta con calderas, con capacidad de trabajo mayor o igual a 60 °C", "2"]]],
  ["7. Recipientes sujetos a presión", [["NO", "No cuenta con recipientes sujetos a presión para su funcionamiento diario", "0"], ["<", "Sí cuenta, con presión de trabajo menor a 4 kg/cm²", "1"], [">", "Sí cuenta, con presión de trabajo mayor o igual a 4 kg/cm²", "2"]]],
  ["8. Edad de las instalaciones", [["5<", "Tiempo de construcción MENOR A 5 AÑOS de antigüedad", "0"], ["5-9", "Tiempo de construcción DE 5 A 9 AÑOS de antigüedad", "1"], ["10->", "Tiempo de construcción MAYOR A 9 AÑOS de antigüedad", "2"]]],
  ["9. Afluencia de personas", [["25<", "Afluencia MENOR A 25 ocupantes", "0"], ["25-49", "Afluencia DE 25 A 49 ocupantes", "1"], ["50->", "Afluencia MAYOR O IGUAL A 50 ocupantes", "2"]]],
  ["10. Residuos peligrosos y hospitalarios", [["NO", "No genera los residuos o desechos mencionados como producto de su funcionamiento diario", "0"], ["SC", "Sí genera los residuos, pero su disposición final es controlada", "1"], ["NC", "Sí genera los residuos, sin que su disposición final sea controlada", "2"]]],
  ["11. Construcción", [["Rme", "Edificación de hasta 25.00 m de altura, hasta 250 ocupantes y hasta 3,000 m² de construcción, además de bodegas o almacenes de cualquier magnitud", "0"], ["Rma", "Edificación de más de 25.00 m de altura, más de 250 ocupantes y más de 3,000 m² de construcción, además bodegas o depósitos que manejen madera, pinturas, plásticos, algodón, combustibles o explosivos", "2"]]],
];

// ---- 6. UIPC: funciones por cargo ----
const UIPC_CARGOS = [
  ["Responsable del inmueble", [
    "Promover la cultura de la Protección Civil y apoyar en todo lo relativo al Programa Interno.",
    "Autorizar los recursos necesarios para la operación de la Unidad Interna.",
    "Designar al Coordinador General y al Jefe de Brigadas.",
    "Vigilar que se cumplan los programas de capacitación y de simulacros.",
    "Gestionar la vigencia de los dictámenes técnicos y de las pólizas de seguro del inmueble.",
  ]],
  ["Coordinador General de la UIPC", [
    "Convocar y presidir las reuniones de la Unidad Interna de Protección Civil.",
    "Elaborar, implantar, coordinar y operar el Programa Interno de Protección Civil.",
    "Declarar la activación del plan de emergencia y, en su caso, la evacuación del inmueble.",
    "Establecer comunicación con las autoridades de Protección Civil y con los cuerpos de auxilio externos.",
    "Declarar controlada la situación y autorizar la reanudación de actividades.",
    "Mantener actualizado el directorio de emergencia y el padrón de brigadistas.",
  ]],
  ["Jefe de Brigadas", [
    "Coordinar la actuación de las brigadas antes, durante y después de la emergencia.",
    "Presentar a los brigadistas el plan de trabajo y verificar su capacitación.",
    "Supervisar la revisión periódica del equipo de emergencia y sus bitácoras.",
    "Informar al Coordinador General sobre el resultado de las evaluaciones y simulacros.",
    "Proponer la actualización de los procedimientos operativos.",
  ]],
  ["Brigadistas", [
    "Participar en la capacitación y adiestramiento programados.",
    "Portar el distintivo que los identifique durante la emergencia y los simulacros.",
    "Ejecutar las funciones específicas de su brigada conforme a los procedimientos establecidos.",
    "Reportar al Jefe de Brigadas cualquier condición insegura detectada.",
  ]],
];

const BRIGADAS = [
  ["Prevención y combate de incendios",
   ["Evaluar la emergencia y determinar si se trata de un conato o de un incendio declarado.",
    "Atacar el conato con el extintor apropiado al tipo de fuego.",
    "Verificar mensualmente la carga, presión y accesibilidad del equipo contra incendio.",
    "Recibir e informar a los bomberos a su llegada sobre la naturaleza del evento.",
    "Vigilar el área tras el control del evento para evitar la reignición."]],
  ["Evacuación",
   ["Dirigir el desalojo del inmueble por las rutas señalizadas hasta el punto de reunión.",
    "Mantener despejadas y señalizadas las rutas de evacuación y las salidas de emergencia.",
    "Realizar el conteo del personal en el punto de reunión y reportar faltantes.",
    "Impedir el retorno al inmueble hasta que se declare controlada la situación.",
    "Auxiliar a personas con discapacidad o movilidad reducida durante el desalojo."]],
  ["Primeros auxilios",
   ["Brindar la atención prehospitalaria inicial a los lesionados.",
    "Mantener el botiquín equipado, ordenado y con material vigente.",
    "Clasificar a los lesionados según la gravedad de sus lesiones.",
    "Coordinar el traslado con Cruz Roja o con el servicio médico correspondiente.",
    "Llevar registro de las atenciones brindadas."]],
  ["Búsqueda y rescate",
   ["Localizar personas que no se hayan presentado en el punto de reunión.",
    "Recorrer las áreas evacuadas verificando que no quede personal en el interior.",
    "Apoyar el traslado de lesionados a la zona de atención.",
    "Operar únicamente dentro de los límites de su capacitación y equipo."]],
  ["Comunicación",
   ["Dar aviso a los cuerpos de emergencia externos conforme al directorio.",
    "Informar al personal por los medios disponibles sobre el estado de la emergencia.",
    "Resguardar y mantener actualizado el directorio de emergencia.",
    "Registrar la cronología del evento para la evaluación posterior."]],
];

const DIRECTORIO = [
  ["Emergencias", "911"],
  ["Cruz Roja Mexicana — Pachuca", "(771) 714 17 20  ·  (771) 714 32 53"],
  ["Cuerpo de Bomberos de Pachuca", "(771) 713 78 65  ·  (771) 713 73 04"],
  ["Policía Municipal", "(771) 719 24 44"],
  ["Protección Civil Municipal", "(771) 719 24 47"],
  ["Protección Civil del Estado de Hidalgo", "(771) 714 88 03  ·  (771) 714 15 22"],
  ["Comisión Federal de Electricidad (CFE)", "071"],
  ["Subsecretaría de PC y Gestión de Riesgos, Hidalgo", "(771) 714 88 02"],
];

const SENALES = [
  ["Rojo", "Paro", "Alto y dispositivos de desconexión para emergencias."],
  ["Rojo", "Prohibición", "Señalamientos para prohibir acciones específicas."],
  ["Rojo", "Material, equipo y sistemas para combate de incendios", "Identificación y localización."],
  ["Amarillo", "Advertencia de peligro", "Atención, precaución, verificación. Identificación de fluidos peligrosos."],
  ["Amarillo", "Delimitación de áreas", "Límites de áreas restringidas o de usos específicos."],
  ["Amarillo", "Advertencia de peligro por radiaciones ionizantes", "Señalamiento para indicar la presencia de material radiactivo."],
  ["Verde", "Condición segura", "Identificación de tuberías de bajo riesgo; salidas de emergencia, rutas de evacuación, zonas de seguridad, primeros auxilios, regaderas de emergencia y lavaojos."],
  ["Azul", "Obligación", "Señalamientos para realizar acciones específicas."],
];

const MANTENIMIENTO = [
  ["Estructura metálica (columnas, armaduras y correas)", "Semestral", "Inspección visual para detección de corrosión o deformaciones; aplicación de pintura anticorrosiva donde se detecte deterioro."],
  ["Cubierta de lámina galvanizada", "Semestral", "Revisión de traslapes, fijaciones y sellado para prevenir infiltraciones."],
  ["Piso industrial de concreto", "Anual", "Verificación del estado de las juntas de control y reposición de sellado."],
  ["Instalación eléctrica", "Anual", "Revisión de tablero general, circuitos de distribución y protecciones conforme a NOM-001-SEDE."],
  ["Extintores", "Mensual y anual", "Revisión mensual de presión y accesibilidad; recarga anual conforme a NOM-002-STPS-2010."],
  ["Señalización de seguridad", "Semestral", "Verificación de existencia, visibilidad, legibilidad y estado."],
  ["Puertas y salidas de emergencia", "Trimestral", "Comprobación de que abren sin dificultad, en el sentido del flujo de evacuación y sin obstrucciones."],
  ["Botiquines", "Trimestral", "Revisión de existencias y vigencia del material de curación."],
  ["Rutas de evacuación y punto de reunión", "Mensual", "Verificación de que permanezcan libres de obstáculos y correctamente señalizados."],
];

const EPP = [
  ["Casco de seguridad", "Todo el personal y visitantes en área de maniobras", "Protección contra impacto por caída de objetos"],
  ["Chaleco reflejante", "Personal en patio de maniobras y andenes", "Visibilidad ante tránsito de montacargas y vehículos de carga"],
  ["Calzado de seguridad con casquillo", "Personal operativo de almacén", "Protección contra aplastamiento y perforación"],
  ["Guantes de carnaza o nitrilo", "Personal de carga, descarga y manejo de químicos", "Protección contra abrasión y contacto químico"],
  ["Lentes de seguridad", "Personal operativo", "Protección contra partículas y polvo"],
  ["Mascarilla contra polvos", "Personal expuesto a manejo de material a granel", "Protección de vías respiratorias"],
  ["Protección auditiva", "Personal en áreas con nivel sonoro elevado", "Prevención de pérdida auditiva"],
];

const CAPACITACION = [
  ["Introducción a la Protección Civil", "Todo el personal", "Anual", "2 h", "Teórica"],
  ["Prevención y combate de incendios", "Brigada de incendios y personal operativo", "Anual", "8 h", "Teórico-práctica"],
  ["Primeros auxilios", "Brigada de primeros auxilios", "Anual", "8 h", "Teórico-práctica"],
  ["Evacuación, búsqueda y rescate", "Brigadas de evacuación y de búsqueda", "Anual", "8 h", "Teórico-práctica"],
  ["Manejo de extintores", "Todo el personal operativo", "Anual", "4 h", "Práctica"],
  ["Uso de equipo de protección personal", "Todo el personal operativo", "Anual", "2 h", "Teórico-práctica"],
  ["Manejo seguro de montacargas", "Operadores de montacargas", "Anual", "8 h", "Teórico-práctica"],
];

const SIMULACROS = [
  ["Primer trimestre", "Gabinete", "Sismo", "Parcial", "UIPC y jefes de área"],
  ["Segundo trimestre", "Campo", "Sismo con evacuación", "Total", "Todo el personal"],
  ["Tercer trimestre", "Campo", "Conato de incendio", "Parcial", "Brigadas y personal de almacén"],
  ["Cuarto trimestre", "Campo", "Evacuación general", "Total", "Todo el personal y visitantes"],
];

const IOE = [
  ["26.1", "Sismo", [
    "Al percibir el movimiento, mantener la calma y no correr.",
    "Alejarse de anaqueles, ventanales, lámparas y objetos suspendidos.",
    "Ubicarse en la zona de menor riesgo previamente identificada y adoptar posición de protección.",
    "Al término del movimiento, evacuar por la ruta señalizada hacia el punto de reunión, sin correr y sin regresar por objetos.",
    "La brigada de evacuación realiza el conteo del personal y reporta faltantes al Coordinador General.",
    "No reingresar al inmueble hasta que se declare controlada la situación.",
    "En caso de sismo mayor a 6.0 grados, solicitar valoración estructural por personal técnico profesional antes de reanudar operaciones.",
  ]],
  ["26.2", "Primeros auxilios y rescate", [
    "Evaluar la escena y verificar que sea segura antes de aproximarse al lesionado.",
    "Solicitar apoyo activando el directorio de emergencia y precisando ubicación y número de lesionados.",
    "Realizar la valoración primaria: estado de conciencia, vía aérea, ventilación y circulación.",
    "Controlar hemorragias por presión directa y evitar mover a la persona ante sospecha de lesión de columna.",
    "Clasificar a los lesionados por gravedad cuando sean múltiples.",
    "Entregar al lesionado al servicio médico informando lo observado y lo realizado.",
    "Registrar la atención en la bitácora correspondiente.",
  ]],
  ["26.3", "Conato de incendio", [
    "Dar la voz de alerta y accionar la alarma.",
    "La brigada de incendios evalúa si el fuego es controlable con extintor portátil.",
    "Atacar el fuego con el extintor adecuado, sin dar la espalda y a favor del viento.",
    "Si el fuego no es controlable, retirarse, cerrar puertas y evacuar el inmueble.",
    "Dar aviso al cuerpo de bomberos por medio de la brigada de comunicación.",
    "Desconectar la energía eléctrica del área afectada cuando sea seguro hacerlo.",
    "Vigilar el área tras el control del evento para evitar la reignición.",
  ]],
  ["26.4", "Evacuación", [
    "Al escuchar la alarma, suspender actividades y apagar equipos.",
    "Formarse y seguir las indicaciones de la brigada de evacuación.",
    "Desplazarse sin correr, sin gritar y sin empujar por la ruta señalizada.",
    "No regresar al inmueble por ningún motivo.",
    "Permanecer en el punto de reunión hasta el conteo y la indicación de la brigada.",
  ]],
  ["26.5", "Derrame de productos químicos", [
    "Delimitar y señalizar la zona del derrame, restringiendo el acceso.",
    "Consultar la hoja de datos de seguridad del producto involucrado.",
    "Utilizar el equipo de protección personal específico antes de intervenir.",
    "Contener el derrame con material absorbente, evitando su ingreso a drenajes.",
    "Recolectar el material contaminado y disponerlo conforme a la normatividad ambiental.",
    "Ventilar el área y registrar el evento.",
  ]],
  ["26.6", "Falla de suministro eléctrico", [
    "Verificar si la falla es interna o del suministro público.",
    "Si es interna, desenergizar el circuito afectado y notificar a mantenimiento.",
    "Si es del suministro, reportar a CFE y solicitar tiempo estimado de restablecimiento.",
    "Activar la iluminación de emergencia y suspender maniobras con montacargas.",
    "Reanudar operaciones únicamente cuando el suministro sea estable.",
  ]],
];

module.exports = {
  RAZON, EJ, RIESGOS, FENOMENOS, GRADO, UIPC_CARGOS, BRIGADAS,
  DIRECTORIO, SENALES, MANTENIMIENTO, EPP, CAPACITACION, SIMULACROS, IOE,
};
