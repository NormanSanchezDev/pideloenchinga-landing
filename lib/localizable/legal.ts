/**
 * Legal texts in Spanish, the governing language of the service. Both locales show these.
 */
export type LegalSection = {
  heading?: string;
  blocks: (string | string[])[];
};

const version = "Versión: 1.0.0. Fecha de actualización: 24 de diciembre de 2026.";
const owner = "Norman Sanchez";
const address = "Agustín Melgar 131, Unidad Habitacional Salvador Angulo Navarro, Santa María, Tlalmanalco, Estado de México";
const email = "contacto@pideloenchinga.com";
const site = "Sitio web: pideloenchinga.com";

export const privacySections: LegalSection[] = [
  { blocks: ["Aviso de privacidad integral de PídeloEnChinga.", version] },
  {
    heading: "1. Identidad del responsable",
    blocks: [
      `${owner}, con domicilio en ${address}, operando comercialmente bajo la denominación PídeloEnChinga, es responsable del tratamiento y protección de sus datos personales.`,
      `Correo de contacto: ${email}`,
    ],
  },
  {
    heading: "2. Datos personales",
    blocks: [
      "Para proporcionar nuestros servicios, podremos tratar los siguientes datos, según las funcionalidades utilizadas:",
      [
        "Nombre y apellidos.",
        "Correo electrónico.",
        "Número telefónico.",
        "Domicilios de entrega.",
        "Referencias e instrucciones de entrega.",
        "Ubicación geográfica, previa autorización cuando corresponda.",
        "Información proporcionada mediante proveedores de autenticación.",
        "Historial de pedidos y transacciones.",
        "Información de facturación, cuando sea solicitada.",
        "Información técnica del dispositivo, dirección IP y registros de actividad.",
        "Comunicaciones relacionadas con atención al cliente.",
      ],
      "No solicitamos intencionalmente datos personales sensibles para la prestación ordinaria del servicio.",
      "Cuando resulte necesario tratar datos financieros o patrimoniales, se solicitará el consentimiento expreso correspondiente, salvo las excepciones legales aplicables.",
    ],
  },
  {
    heading: "3. Finalidades primarias",
    blocks: [
      "Los datos personales serán utilizados para:",
      [
        "Crear, administrar y autenticar cuentas.",
        "Verificar la identidad de los usuarios cuando resulte necesario.",
        "Procesar y gestionar pedidos.",
        "Determinar la disponibilidad y cobertura del servicio.",
        "Coordinar la recolección y entrega de productos.",
        "Facilitar la comunicación entre usuarios, comercios y repartidores.",
        "Procesar pagos, devoluciones y facturación.",
        "Proporcionar atención y soporte.",
        "Prevenir fraudes y usos indebidos.",
        "Cumplir obligaciones legales y contractuales.",
      ],
    ],
  },
  {
    heading: "4. Finalidades secundarias",
    blocks: [
      "Con el consentimiento correspondiente, podremos utilizar determinados datos para:",
      [
        "Enviar promociones y descuentos.",
        "Comunicar novedades comerciales.",
        "Personalizar recomendaciones comerciales.",
        "Realizar estudios de mercado y encuestas.",
      ],
      `El usuario podrá rechazar estas finalidades mediante una solicitud enviada a ${email}, sin que ello afecte la prestación de los servicios principales.`,
    ],
  },
  {
    heading: "5. Geolocalización",
    blocks: [
      "PídeloEnChinga podrá utilizar la ubicación del usuario para determinar la cobertura, facilitar el registro de domicilios y coordinar las entregas.",
      "El usuario podrá administrar los permisos de ubicación desde la configuración de su dispositivo.",
      "La ubicación será utilizada únicamente durante el tiempo y con la precisión necesarios para las finalidades informadas.",
    ],
  },
  {
    heading: "6. Comunicación y transferencia de datos",
    blocks: [
      "Podremos comunicar los datos estrictamente necesarios a:",
      [
        "Comercios participantes.",
        "Repartidores responsables de una entrega.",
        "Proveedores de procesamiento de pagos.",
        "Proveedores de infraestructura tecnológica y autenticación.",
        "Autoridades competentes, cuando exista una obligación legal.",
      ],
      "Los proveedores que actúen por cuenta de PídeloEnChinga deberán tratar los datos conforme a nuestras instrucciones y obligaciones de confidencialidad.",
      "Cuando una transferencia nacional o internacional requiera consentimiento, este será solicitado previamente.",
      "PídeloEnChinga no comercializará los datos personales de sus usuarios.",
    ],
  },
  {
    heading: "7. Derechos ARCO",
    blocks: [
      "El titular podrá ejercer sus derechos de:",
      ["Acceso.", "Rectificación.", "Cancelación.", "Oposición."],
      "También podrá solicitar la revocación de su consentimiento o limitar el uso y divulgación de sus datos.",
      `Las solicitudes deberán enviarse a ${email} e incluir:`,
      [
        "Nombre del titular.",
        "Medio para recibir una respuesta.",
        "Documentación que acredite su identidad o representación.",
        "Descripción de los datos y del derecho que desea ejercer.",
        "Información que facilite la localización de los datos.",
      ],
      "La determinación correspondiente será comunicada dentro de un plazo máximo de veinte días hábiles y, cuando resulte procedente, se hará efectiva dentro de los quince días hábiles siguientes, sin perjuicio de las ampliaciones permitidas por la legislación aplicable.",
    ],
  },
  {
    heading: "8. Conservación y seguridad",
    blocks: [
      "Los datos serán conservados durante el tiempo necesario para cumplir las finalidades informadas y las obligaciones legales aplicables.",
      "PídeloEnChinga implementará medidas administrativas, técnicas y físicas destinadas a proteger los datos contra pérdida, alteración, acceso o tratamiento no autorizado.",
    ],
  },
  {
    heading: "9. Cookies y tecnologías similares",
    blocks: [
      "La plataforma podrá utilizar cookies, identificadores y tecnologías similares para gestionar sesiones, mantener la seguridad, recordar preferencias y medir el funcionamiento del servicio.",
      "El usuario podrá administrar estas tecnologías mediante las configuraciones disponibles en su navegador o dispositivo. Las tecnologías no esenciales estarán sujetas a los mecanismos de consentimiento que correspondan.",
    ],
  },
  {
    heading: "10. Menores de edad",
    blocks: [
      "El servicio está dirigido a personas mayores de dieciocho años.",
      "No se recopilarán intencionalmente datos personales de menores de edad para la creación de cuentas.",
    ],
  },
  {
    heading: "11. Modificaciones",
    blocks: [
      "Las modificaciones al presente aviso serán publicadas en la aplicación y en el sitio oficial de PídeloEnChinga.",
      "Cuando una modificación requiera un nuevo consentimiento, este será solicitado conforme a la legislación aplicable.",
    ],
  },
  {
    heading: "12. Contacto",
    blocks: [
      "Para cualquier consulta relacionada con el tratamiento de datos personales:",
      `Correo electrónico: ${email}`,
      site,
    ],
  },
];

export const termsSections: LegalSection[] = [
  { blocks: ["Términos y condiciones del servicio de PídeloEnChinga.", version] },
  {
    heading: "1. Identificación del prestador",
    blocks: [
      `PídeloEnChinga es una plataforma digital operada por ${owner}, con domicilio en ${address}.`,
      `Correo de atención: ${email}`,
    ],
  },
  {
    heading: "2. Objeto del servicio",
    blocks: [
      "PídeloEnChinga facilita la solicitud, adquisición, recolección y entrega a domicilio de productos ofrecidos por comercios locales.",
      "La plataforma permite conectar a consumidores, establecimientos comerciales y repartidores para facilitar el comercio y la distribución local.",
    ],
  },
  {
    heading: "3. Cobertura geográfica",
    blocks: [
      "Inicialmente, el servicio estará disponible exclusivamente en las zonas habilitadas del municipio de Tlalmanalco, Estado de México.",
      "La disponibilidad estará sujeta a:",
      [
        "Ubicación del usuario.",
        "Horarios de operación.",
        "Disponibilidad de comercios.",
        "Disponibilidad de repartidores.",
        "Condiciones de seguridad y acceso.",
      ],
      "La cobertura será informada antes de confirmar cada pedido.",
    ],
  },
  {
    heading: "4. Registro y cuenta",
    blocks: [
      "Para realizar pedidos, el usuario deberá:",
      [
        "Ser mayor de dieciocho años.",
        "Proporcionar información veraz y actualizada.",
        "Mantener la seguridad de sus credenciales.",
        "Utilizar la plataforma de manera lícita.",
      ],
      "La consulta de determinados contenidos podrá realizarse sin completar el registro o la verificación de la cuenta.",
    ],
  },
  {
    heading: "5. Pedidos",
    blocks: [
      "Antes de confirmar un pedido, el usuario podrá consultar:",
      [
        "Productos solicitados.",
        "Precio de los productos.",
        "Costo del servicio de entrega.",
        "Impuestos y cargos adicionales aplicables.",
        "Descuentos.",
        "Importe total.",
        "Domicilio de entrega.",
        "Tiempo estimado de entrega.",
        "Identidad del proveedor correspondiente.",
      ],
      "La confirmación del pedido constituirá la aceptación de las condiciones particulares informadas para dicha operación.",
      "Cualquier modificación posterior que implique un incremento en el precio requerirá la autorización del usuario.",
    ],
  },
  {
    heading: "6. Precios y pagos",
    blocks: [
      "Los precios serán expresados en pesos mexicanos.",
      "El importe total, incluyendo los impuestos y cargos aplicables, será informado antes de confirmar el pedido.",
      "Los métodos de pago disponibles serán mostrados dentro de la plataforma.",
      "No se realizarán cargos adicionales que no hayan sido informados y autorizados.",
      "Las propinas serán voluntarias.",
    ],
  },
  {
    heading: "7. Entregas",
    blocks: [
      "Los tiempos de entrega informados son estimaciones que podrán variar debido a condiciones de tránsito, clima, preparación de productos y disponibilidad operativa.",
      "El usuario deberá proporcionar un domicilio correcto y facilitar la recepción del pedido.",
      "En caso de dificultades para completar la entrega, PídeloEnChinga procurará contactar al usuario y ofrecer una solución razonable.",
    ],
  },
  {
    heading: "8. Cancelaciones",
    blocks: [
      "El usuario podrá solicitar la cancelación de un pedido mediante los mecanismos de atención disponibles.",
      "La procedencia de la cancelación y de cualquier cargo asociado dependerá del estado del pedido, los gastos efectivamente generados, las condiciones previamente informadas y la legislación aplicable.",
      "No se aplicarán penalizaciones cuando la cancelación sea atribuible a un incumplimiento del proveedor o de PídeloEnChinga.",
    ],
  },
  {
    heading: "9. Reembolsos y aclaraciones",
    blocks: [
      "El usuario podrá solicitar una aclaración, reposición o reembolso cuando:",
      [
        "El pedido no haya sido entregado.",
        "Existan productos faltantes.",
        "Se entreguen productos incorrectos.",
        "Los productos presenten daños.",
        "Existan cargos indebidos o duplicados.",
        "Se presente cualquier otro incumplimiento reconocido por la legislación aplicable.",
      ],
      "Cada solicitud será atendida conforme a las circunstancias del pedido y los derechos del consumidor.",
      "Cuando proceda un reembolso, se informará al usuario sobre el importe, método y plazo correspondiente.",
      "Ninguna disposición limitará los derechos de devolución, compensación o bonificación reconocidos por la ley.",
    ],
  },
  {
    heading: "10. Comercios participantes",
    blocks: [
      "Los comercios participantes deberán cumplir las obligaciones legales, sanitarias y comerciales correspondientes a los productos que ofrecen.",
      "PídeloEnChinga será responsable de las obligaciones que le correspondan por sus propios servicios y colaborará en la atención de incidencias relacionadas con los pedidos.",
      "La participación de terceros no limitará los derechos legales del consumidor.",
    ],
  },
  {
    heading: "11. Productos restringidos",
    blocks: [
      "Queda prohibido utilizar la plataforma para solicitar, transportar o comercializar:",
      [
        "Sustancias ilícitas.",
        "Armas y explosivos.",
        "Mercancía robada.",
        "Productos cuya comercialización esté prohibida.",
        "Materiales peligrosos no autorizados.",
      ],
      "Los medicamentos sujetos a prescripción, bebidas alcohólicas, productos de tabaco y demás mercancías reguladas únicamente podrán incorporarse cuando existan los permisos, controles y mecanismos de verificación legalmente exigidos.",
    ],
  },
  {
    heading: "12. Uso adecuado de la plataforma",
    blocks: [
      "Los usuarios deberán abstenerse de:",
      [
        "Realizar operaciones fraudulentas.",
        "Proporcionar información falsa.",
        "Hostigar a repartidores, comerciantes u otros usuarios.",
        "Solicitar actividades ilícitas.",
        "Interferir con el funcionamiento de la plataforma.",
        "Utilizar indebidamente promociones o beneficios.",
      ],
    ],
  },
  {
    heading: "13. Suspensión de cuentas",
    blocks: [
      "PídeloEnChinga podrá restringir o suspender cuentas cuando existan indicios razonables de fraude, incumplimiento, actividades ilícitas o riesgos para la seguridad.",
      "Cuando sea legal y razonablemente posible, se informará al usuario sobre los motivos y los mecanismos disponibles para solicitar una revisión.",
    ],
  },
  {
    heading: "14. Responsabilidad",
    blocks: [
      "PídeloEnChinga responderá por los incumplimientos que le sean atribuibles conforme a la legislación aplicable.",
      "Los acontecimientos de fuerza mayor serán atendidos considerando sus circunstancias y los derechos del consumidor.",
      "Ninguna disposición de estos términos constituye una renuncia a los derechos irrenunciables reconocidos por la legislación mexicana.",
    ],
  },
  {
    heading: "15. Propiedad intelectual",
    blocks: [
      "Los elementos originales de identidad visual, software, diseños y contenidos de PídeloEnChinga pertenecen a sus respectivos titulares.",
      "Las marcas y contenidos de terceros pertenecen a sus respectivos propietarios.",
    ],
  },
  {
    heading: "16. Protección de datos personales",
    blocks: ["El tratamiento de datos personales se regirá por el Aviso de Privacidad de PídeloEnChinga y la legislación mexicana aplicable."],
  },
  {
    heading: "17. Modificaciones",
    blocks: [
      "Las modificaciones a estos términos serán comunicadas mediante la aplicación o el sitio web.",
      "Los cambios no afectarán retroactivamente las condiciones de pedidos previamente confirmados.",
    ],
  },
  {
    heading: "18. Legislación y controversias",
    blocks: [
      "El servicio se regirá por la legislación mexicana aplicable.",
      "Los consumidores podrán acudir a la Procuraduría Federal del Consumidor y a las autoridades competentes, sin que estos términos impliquen una renuncia a sus derechos o jurisdicciones legalmente reconocidas.",
    ],
  },
  { heading: "19. Atención al cliente", blocks: [`Correo electrónico: ${email}`, site] },
];
