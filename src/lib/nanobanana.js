// ─── NANO BANANA — Génération d'images IA ───────────────────────────────────
// Wrapper autour de Gemini 2.5 Flash Image (surnommé « Nano Banana »), le
// modèle d'images de Google. Utilisé pour illustrer les recettes et pour le
// générateur d'images libre (voir src/pages/ImagesPage.jsx).
//
// Doc : https://ai.google.dev/gemini-api/docs/image-generation
// Clé  : console → https://aistudio.google.com/apikey  →  VITE_GEMINI_KEY

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY || ''
const MODEL = 'gemini-2.5-flash-image'
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

// Vrai si une clé API est configurée — permet à l'UI d'afficher un message clair
// plutôt que d'échouer silencieusement.
export const nanoBananaReady = Boolean(GEMINI_KEY)

/**
 * Génère une image à partir d'un prompt texte.
 * @param {string} prompt  Description de l'image souhaitée.
 * @returns {Promise<string>} data URL (ex: "data:image/png;base64,…") prête à
 *   être mise dans un <img src>.
 * @throws {Error} message lisible en français si la clé manque ou si l'API échoue.
 */
export async function genererImage(prompt) {
  if (!GEMINI_KEY) {
    throw new Error(
      "Clé Gemini manquante — ajoute VITE_GEMINI_KEY dans tes variables d'environnement."
    )
  }

  const res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(GEMINI_KEY)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
    }),
  })

  if (!res.ok) {
    let detail = ''
    try { detail = (await res.json())?.error?.message || '' } catch { /* ignore */ }
    throw new Error(`Nano Banana ${res.status} : ${detail || res.statusText}`)
  }

  const data = await res.json()
  const parts = data?.candidates?.[0]?.content?.parts || []
  // La réponse REST renvoie inlineData (camelCase), mais on gère aussi inline_data.
  const part = parts.find((p) => p.inlineData || p.inline_data)
  const inline = part?.inlineData || part?.inline_data
  if (!inline?.data) {
    throw new Error('Aucune image renvoyée par Nano Banana.')
  }
  const mime = inline.mimeType || inline.mime_type || 'image/png'
  return `data:${mime};base64,${inline.data}`
}

/**
 * Construit un prompt optimisé pour une photo de plat appétissante.
 * @param {string} nom  Nom de la recette (ex: « Bowl poulet · quinoa · avocat »).
 */
export function promptRecette(nom) {
  return (
    `Photographie culinaire professionnelle et appétissante d'un plat : ${nom}. ` +
    `Vue de dessus légèrement inclinée, assiette soignée, arrière-plan neutre et épuré, ` +
    `lumière naturelle douce, style magazine de cuisine, très réaliste, haute qualité.`
  )
}
