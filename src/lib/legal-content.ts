import { SITE } from "./site";

/**
 * BORRADOR: texto base redactado según lo que el sitio hace HOY (datos que guarda, cookies, proveedores).
 * Antes de publicarlo debe revisarlo un abogado (Ley 1581 de 2012, Decreto 1377 de 2013, Estatuto del
 * Consumidor) y, si el sitio cambia lo que recopila, actualizarse. Los datos de contacto salen de
 * `src/lib/site.ts`.
 */

export type LegalDocKey = "terminos" | "privacidad";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  /** Texto que va después de la lista. */
  closing?: string[];
}

export interface LegalDocument {
  title: string;
  description: string;
  intro: string;
  sections: LegalSection[];
}

/** Fecha de la última revisión del contenido; actualízala cada vez que cambie el texto. */
export const LEGAL_UPDATED = "13 de diciembre de 2026";

const contactEmails = SITE.emails.join(" o ");

const PRIVACIDAD: LegalDocument = {
  title: "Política de privacidad",
  description: `Cómo ${SITE.name} trata tus datos personales: qué guardamos, para qué, por cuánto tiempo y cómo ejercer tus derechos.`,
  intro: `En ${SITE.name} cuidamos tus datos personales. Esta política explica qué información recopilamos cuando visitas el sitio, creas tu cuenta gratuita o nos escribes, para qué la usamos y cuáles son tus derechos, de acuerdo con la Ley 1581 de 2012 y el Decreto 1377 de 2013 (régimen de protección de datos personales de Colombia).`,
  sections: [
    {
      heading: "1. Responsable del tratamiento",
      paragraphs: [
        `${SITE.name}, con domicilio en ${SITE.address}. Puedes escribirnos a ${contactEmails} o llamarnos al ${SITE.phoneDisplay} (${SITE.schedule.toLowerCase()}).`,
      ],
    },
    {
      heading: "2. Qué datos recopilamos",
      items: [
        "Al crear tu cuenta: tu nombre, tu correo electrónico y tu contraseña. La contraseña se guarda cifrada de forma irreversible: ni nosotros podemos verla. También guardamos la fecha en que aceptaste esta política y los términos, la fecha de registro y la fecha de tu último ingreso.",
        "Mientras tienes una sesión abierta: una cookie de sesión y, por seguridad, la dirección IP y el tipo de navegador o dispositivo desde donde iniciaste sesión.",
        "Si nos escribes o dejas una reseña: tu nombre, tu correo, tu teléfono (si lo indicas) y el mensaje o comentario.",
        "Estadísticas de visitas, con o sin cuenta: qué página se abrió, en qué fecha y hora, y un identificador aleatorio y anónimo guardado en una cookie de tu navegador. Con esas visitas no guardamos tu nombre, tu correo ni tu dirección IP. Cuando inicias sesión o te registras, ese hecho queda asociado a tu cuenta; por eso, de forma indirecta, el identificador anónimo de ese navegador podría relacionarse con ella.",
        "Para evitar abusos (intentos masivos de ingreso, spam): una huella cifrada e irreversible de tu dirección IP y de tu correo, que no permite recuperarlos. Los contadores de intentos se eliminan periódicamente; en las reseñas, la huella se conserva mientras exista la reseña.",
      ],
    },
    {
      heading: "3. Para qué usamos tus datos",
      items: [
        "Crear y administrar tu cuenta y darte acceso a la información completa de los remates y ventas directas.",
        "Responder tus consultas, solicitudes de asesoría y reseñas.",
        "Mantener la seguridad del sitio y prevenir fraudes, accesos no autorizados y spam.",
        "Medir el alcance del sitio con cifras agregadas (cuántas personas lo visitan por semana y por mes). Esas cifras, que no identifican a nadie, podrán mostrarse a terceros interesados en anunciarse con nosotros.",
      ],
      closing: [
        "No vendemos ni cedemos tus datos personales a terceros con fines comerciales. No te enviaremos publicidad por correo o teléfono sin tu autorización expresa y separada.",
      ],
    },
    {
      heading: "4. Cookies",
      paragraphs: ["Usamos solo dos cookies propias y ninguna de publicidad ni de seguimiento entre sitios:"],
      items: [
        "Cookie de sesión: necesaria para mantenerte conectado. Dura hasta 7 días y se borra al cerrar sesión.",
        "Cookie de visitante anónimo (rv_sid): un código aleatorio que nos permite contar visitantes distintos sin saber quiénes son. Dura hasta 13 meses. Puedes borrarla desde la configuración de tu navegador.",
      ],
    },
    {
      heading: "5. Terceros y transferencia internacional",
      paragraphs: [
        "Para operar el sitio usamos proveedores que tratan datos por nuestra cuenta: el alojamiento web (Vercel) y la base de datos y el almacenamiento de archivos (Neon), cuyos servidores están en Estados Unidos. Por eso tus datos pueden ser transmitidos fuera de Colombia, siempre con las medidas de seguridad que exige la ley. Esos proveedores pueden registrar datos técnicos de las conexiones (como la dirección IP) en sus propios registros de servidor.",
        "Algunas páginas incluyen contenido de terceros, como el mapa de Google Maps o el video de portada, y los enlaces a WhatsApp abren esa aplicación. Esos servicios tienen sus propias políticas de privacidad. También podemos entregar datos a una autoridad cuando la ley lo exija.",
      ],
    },
    {
      heading: "6. Cuánto tiempo conservamos tus datos",
      items: [
        "Tu cuenta y sus datos, mientras la mantengas activa o hasta que nos pidas eliminarla.",
        "Las sesiones vencidas (con su IP y navegador), unos 30 días después de vencer.",
        "Las estadísticas de visitas, mientras sean necesarias para medir el alcance del sitio.",
        "Tus mensajes y reseñas, el tiempo necesario para atenderlos y para dejar constancia de la atención.",
      ],
    },
    {
      heading: "7. Tus derechos",
      paragraphs: ["Como titular de tus datos puedes, en cualquier momento y sin costo:"],
      items: [
        "Conocer, actualizar y rectificar tus datos.",
        "Solicitar prueba de la autorización que nos diste y que te informemos cómo los hemos usado.",
        "Revocar tu autorización y pedir que eliminemos tu cuenta y tus datos, salvo que la ley nos obligue a conservarlos.",
        "Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley.",
      ],
    },
    {
      heading: "8. Cómo ejercer tus derechos",
      paragraphs: [
        `Escríbenos a ${contactEmails} indicando tu nombre y el correo de tu cuenta. Respondemos las consultas en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles; si necesitamos más tiempo, te avisaremos el motivo y la nueva fecha. Si olvidaste tu contraseña, también puedes pedírnosla por ese medio.`,
      ],
    },
    {
      heading: "9. Seguridad",
      paragraphs: [
        "Protegemos tus datos con conexiones cifradas, contraseñas guardadas de forma irreversible, límite de intentos de ingreso y acceso restringido al panel de administración. Ningún sistema es infalible: si detectamos un incidente que afecte tus datos, actuaremos y te informaremos como exige la ley.",
      ],
    },
    {
      heading: "10. Menores de edad",
      paragraphs: ["El sitio no está dirigido a menores de 18 años y no creamos cuentas a sabiendas para ellos."],
    },
    {
      heading: "11. Cambios en esta política",
      paragraphs: [
        `Si cambiamos esta política publicaremos la nueva versión aquí, con su fecha. Última actualización: ${LEGAL_UPDATED}.`,
      ],
    },
  ],
};

const TERMINOS: LegalDocument = {
  title: "Términos y condiciones",
  description: `Condiciones de uso del sitio y de la cuenta gratuita de ${SITE.name}.`,
  intro: `Estos términos regulan el uso del sitio de ${SITE.name} y de la cuenta gratuita. Al crear una cuenta o usar el sitio, aceptas estas condiciones y nuestra política de privacidad.`,
  sections: [
    {
      heading: "1. Qué ofrece este sitio",
      paragraphs: [
        `${SITE.name} publica información sobre remates judiciales y de la DIAN y sobre inmuebles en venta directa, y ofrece asesoría para participar en ellos. El sitio no es una entidad judicial ni de la DIAN, y no recibe pagos en línea.`,
      ],
    },
    {
      heading: "2. La información es orientativa",
      paragraphs: [
        "Los datos de cada inmueble (precios, fechas, estado, descripción) se publican de buena fe a partir de fuentes oficiales y de nuestra gestión, pero pueden cambiar, aplazarse o suspenderse sin aviso. Antes de decidir, verifica siempre la información directamente en el despacho judicial o la entidad que realiza el remate. Nada de lo publicado es una oferta vinculante ni asesoría jurídica o financiera.",
        "Participar en un remate exige cumplir los requisitos que fije la ley y la entidad respectiva; su cumplimiento es responsabilidad de cada persona.",
      ],
    },
    {
      heading: "3. Tu cuenta gratuita",
      items: [
        "Crear una cuenta no tiene costo y no incluye planes ni cobros.",
        "Debes darnos datos verdaderos y mantenerlos al día. Cada persona puede tener una cuenta.",
        "Eres responsable de guardar tu contraseña y de lo que se haga con tu cuenta. Avísanos de inmediato si crees que alguien más la usa.",
        "Podemos suspender o cerrar una cuenta que incumpla estos términos. Puedes pedirnos eliminar la tuya en cualquier momento.",
      ],
    },
    {
      heading: "4. Uso aceptable",
      paragraphs: ["Te comprometes a no:"],
      items: [
        "Suplantar a otra persona ni usar datos falsos o de terceros sin autorización.",
        "Intentar acceder a zonas restringidas, vulnerar la seguridad del sitio o sobrecargarlo.",
        "Copiar de forma masiva o automatizada el contenido del sitio (por ejemplo, con robots) o reutilizarlo comercialmente sin permiso.",
        "Publicar reseñas falsas, ofensivas o que vulneren derechos de otros. Podemos moderar o eliminar reseñas.",
      ],
    },
    {
      heading: "5. Propiedad intelectual",
      paragraphs: [
        `Los textos, el diseño, el logo y las imágenes del sitio pertenecen a ${SITE.name} o a quienes nos los licencian, y no puedes reproducirlos sin autorización escrita.`,
      ],
    },
    {
      heading: "6. Servicios de asesoría",
      paragraphs: [
        "Los servicios de asesoría o gestión (por ejemplo, la actualización del RUT) se acuerdan y se pagan por contacto directo con nosotros, con sus propias condiciones. Tener una cuenta no obliga a contratarlos.",
      ],
    },
    {
      heading: "7. Límites de responsabilidad",
      paragraphs: [
        "Hacemos lo posible por mantener el sitio disponible y la información actualizada, pero no garantizamos que funcione sin interrupciones ni errores, ni el resultado de ningún remate. En la medida que la ley lo permita, no respondemos por decisiones tomadas únicamente con base en la información del sitio ni por daños derivados de su uso o de fallas de terceros (como proveedores de internet, mapas o mensajería).",
      ],
    },
    {
      heading: "8. Enlaces y servicios de terceros",
      paragraphs: [
        "El sitio puede enlazar o incrustar servicios de terceros (Google Maps, WhatsApp). No controlamos su contenido ni sus políticas.",
      ],
    },
    {
      heading: "9. Cambios",
      paragraphs: [
        `Podemos actualizar estos términos; la versión vigente es la publicada aquí. Si sigues usando el sitio después de un cambio, lo aceptas. Última actualización: ${LEGAL_UPDATED}.`,
      ],
    },
    {
      heading: "10. Ley aplicable y contacto",
      paragraphs: [
        `Estos términos se rigen por las leyes de la República de Colombia y cualquier controversia se resolverá ante las autoridades competentes de Colombia. Para cualquier duda escríbenos a ${contactEmails}.`,
      ],
    },
  ],
};

export const LEGAL_DOCUMENTS: Record<LegalDocKey, LegalDocument> = {
  terminos: TERMINOS,
  privacidad: PRIVACIDAD,
};

export const isLegalDoc = (value: string): value is LegalDocKey => value in LEGAL_DOCUMENTS;
