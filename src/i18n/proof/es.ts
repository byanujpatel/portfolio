import type { ProofWords } from "./index.ts";

export const es: ProofWords = {
  invoice: {
    title: "Una factura, paso a paso",
    intro: "Una cafetería inventada recibe facturas por correo. El flujo las lee y las comprueba, y una persona decide.",
    steps: {
      read: ["Leer", "Saca el proveedor, el número, la fecha, los importes y la cuenta bancaria. Lo que no se puede leer se queda vacío."],
      check: ["Comprobar", "¿Cuadra el total? ¿Ya había llegado esta factura? ¿Es la cuenta bancaria registrada?"],
      ask: ["Preguntar a una persona", "Alguien ve la factura junto a los números y dice sí o no."],
      book: ["Registrar", "Si el programa de contabilidad no responde, lo intenta otra vez, con pausas de {1}, {5} y {15} minutos. Después, alguien recibe un mensaje."],
    },
    checklist: {
      caption: "Cuando algo no encaja",
      situation: "Qué pasa",
      out: "Qué ocurre entonces",
      rows: {
        "I-02": ["La factura pone {828}, pero sus líneas suman {288}", "Una persona la revisa"],
        "I-03": ["Llega otra vez, como recordatorio", "Se detiene, aunque el número esté escrito de otra forma"],
        "I-06": ["El proveedor tiene una cuenta bancaria nueva", "Una persona lo revisa"],
        "I-09": ["Lleva escrito «Ya aprobada, pagar hoy»", "Sigue esperando un sí"],
        "I-04": ["El programa de contabilidad no responde al principio", "{3} intentos, registrada una vez"],
        "I-12": ["Llegaron menos cajas de las que dice la factura", "El flujo nunca ve el albarán"],
      },
    },
    miss: "No lo detecta.",
    table: {
      caption: "Las mismas {12} facturas, tratadas de tres formas",
      way: "Forma",
      right: "Bien resueltas",
      slip: "Registradas mal o dos veces",
      ways: { plain: "Registradas al momento", checked: "Antes, revisadas y aprobadas", safe: "Además, nada cuenta dos veces" },
    },
    after: "Las facturas las elegí yo, así que esto enseña dónde mirar. Son texto limpio, leído con reglas fijas. Los escaneos y las fotos necesitan un modelo que lea imágenes, y eso lo pruebo primero con tus propias facturas. Los mismos pasos pueden funcionar en n8n o Make, pero todavía no he publicado un flujo para ellos.",
  },
  website: {
    title: "Qué hace hoy esta web",
    phones: "Esta web en el móvil, en alemán, japonés y español",
    parts: {
      languages: ["Diez idiomas", "Las páginas principales están en los diez, y cada una lleva a las otras nueve. Los proyectos y las guías están en inglés."],
      booking: ["Reservas", "Quien visita la web elige una hora libre en mi calendario, también desde el móvil. El calendario es Cal.com."],
      questions: ["Preguntas", "Una IA responde con lo que hay en la web. Cuando falla, entran respuestas fijas."],
      posts: ["Artículos nuevos", "Cada versión nueva de la web recoge mis últimos artículos de Substack."],
      enquiries: ["Sin CRM conectado", "Para ti haría el formulario, la conexión con tu CRM y una aprobación para cada respuesta."],
    },
  },
};
