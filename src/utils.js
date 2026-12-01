// Funciones compartidas por RunMenu y TrackerPage

// 3725 -> "01:02:05"
export const formatearTiempo = (total = 0) => {
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
};

// "2026-12-01T01:43:26Z" -> "30 nov 2026" (en la zona horaria del navegador)
export const formatearFecha = (iso) =>
    iso
        ? new Date(iso).toLocaleDateString("es-MX", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "";