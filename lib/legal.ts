/**
 * Datos legales del proveedor que el Libro de Reclamaciones debe mostrar (D.S. 011-2011-PCM, art. 5).
 * Se configuran en variables de entorno; nunca se inventan.
 */
export function getLegalBusinessInfo() {
    return {
        businessName: process.env.LEGAL_BUSINESS_NAME?.trim() || "",
        ruc: process.env.LEGAL_RUC?.trim() || "",
        address: process.env.LEGAL_ADDRESS?.trim() || "",
    }
}

/** Plazo de respuesta al consumidor: 15 días hábiles (D.S. 101-2022-PCM). */
export const COMPLAINT_RESPONSE_BUSINESS_DAYS = 15

/**
 * Suma días hábiles (lunes a viernes) a una fecha de Lima y devuelve YYYY-MM-DD.
 * No descuenta feriados: el plazo calculado es el más exigente posible para la tienda.
 */
export function addBusinessDays(from: Date, days: number): string {
    const limaToday = from.toLocaleDateString("en-CA", { timeZone: "America/Lima" })
    const date = new Date(`${limaToday}T12:00:00Z`)
    let added = 0
    while (added < days) {
        date.setUTCDate(date.getUTCDate() + 1)
        const weekday = date.getUTCDay()
        if (weekday !== 0 && weekday !== 6) added++
    }
    return date.toISOString().slice(0, 10)
}
