import sql from "./sql.js";

/** True when approved playrooms should appear on the public site. Missing row stays visible. */
export async function areListingsActive() {
  try {
    const rows = await sql`
      SELECT value
      FROM app_settings
      WHERE key = 'listings_active'
      LIMIT 1
    `;
    if (!rows.length) return true;
    return rows[0].value === true;
  } catch (error) {
    console.error("Error reading listings_active:", error);
    return true;
  }
}
