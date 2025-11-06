function onFormSubmit(e) {
  const webhookURL = "https://discordapp.com/api/webhooks/1433519217512026125/opZoWJtjW4yQMKuO4I9mz9YDclx58NFj4ybQU0TZbTJoGgSTxzZz9D1f0tLIAXFoPoUn"; // <-- tu webhook

  // Helper para obtener valores por posibles nombres de pregunta (tolerante a cambios)
  const nv = e.namedValues || {};
  const pick = (candidates) => {
    for (const wanted of candidates) {
      // match exacto
      if (nv[wanted] && nv[wanted][0]) return nv[wanted][0];
      // match parcial por include (por si el título es largo)
      for (const key in nv) {
        if (key.toLowerCase().includes(wanted.toLowerCase()) && nv[key][0]) {
          return nv[key][0];
        }
      }
    }
    return "";
  };

  // Campos (ajusta las listas si renombrás tus preguntas)
  const timestamp   = pick(["Marca temporal", "Timestamp"]);
  const solicitante = pick(["Dirección de correo electrónico", "Correo electrónico", "Email address", "Email"]);
  const nombreVM    = pick(["Formato: NombreVM - Proyecto", "Formato", "NombreVM", "NombreVM - Proyecto"]);
  const vcpu        = pick(["Cuantos núcleos necesita", "núcleos", "vCPU"]);
  const ram         = pick(["Cuanta memoria RAM necesita", "memoria RAM", "RAM"]);
  const storage     = pick(["Cuanto espacio de almacenamiento", "almacenamiento", "Disco"]);
  const herramientas = (() => {
  let val = pick(["Pregunta", "herramientas", "software"]);
  if (val) val = val.replace(/\n/g, ", ");
  return val;})();
  const rutaFiler   = pick(["En caso de tener la OVA, ISO o VMDK", "OVA", "ISO", "VMDK", "filer", "ruta"]);

  // Color según “tamaño” de la VM (simple heurística)
  let color = 5763719; // verde
  const t = (s) => (s || "").toLowerCase();
  if (t(ram).includes("24") || t(vcpu).includes("24") || t(storage).includes("1tb")) color = 15158332; // rojo
  else if (t(ram).includes("16") || t(vcpu).includes("12") || t(storage).includes("400")) color = 15844367; // amarillo

  const payload = {
    username: "VM Request Bot",
    avatar_url: "https://cdn-icons-png.flaticon.com/512/3655/3655585.png",
    embeds: [
      {
        title: "🧾 Nueva solicitud de VM",
        description:
          `**👤 Solicitante:** ${solicitante || "_desconocido_"}\n` +
          `**💻 Nombre/Proyecto:** ${nombreVM}\n` +
          `**⚙️ Núcleos:** ${vcpu}\n` +
          `**🧠 RAM:** ${ram}\n` +
          `**💾 Almacenamiento:** ${storage}\n` +
          `**🧰 Herramientas solicitadas:** ${herramientas || "_Ninguna seleccionada_"}\n` +
          `**📂 Ruta OVA/ISO/VMDK:** ${rutaFiler || "_No especificada_"}\n\n` +
          `📅 *Enviado el ${timestamp}*`,
        color,
        footer: { text: "Formulario de solicitud de VM" },
      },
    ],
  };

  const params = {
    method: "POST",
    contentType: "application/json",
    payload: JSON.stringify(payload),
  };

  UrlFetchApp.fetch(webhookURL, params);
}