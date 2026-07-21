import { useState } from 'react'
import { Card, SectionLabel, Pill } from '@/components/shared/UI'
import { genererImage, nanoBananaReady } from '@/lib/nanobanana'

// Suggestions de prompts orientées fitness/nutrition pour démarrer vite.
const PRESETS = [
  'Assiette healthy équilibrée : poulet grillé, quinoa et légumes colorés',
  'Smoothie bowl protéiné aux fruits rouges, vue de dessus',
  'Salle de musculation moderne et lumineuse, ambiance motivante',
  'Meal prep de la semaine : 5 boîtes repas équilibrées alignées',
  'Petit-déjeuner riche en protéines : œufs, avocat et pain complet',
]

export default function ImagesPage() {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState(null)
  const [error, setError] = useState(null)

  async function generer() {
    const p = prompt.trim()
    if (!p || loading) return
    setLoading(true)
    setError(null)
    try {
      const url = await genererImage(p)
      setImage({ url, prompt: p })
    } catch (e) {
      setError(e.message || 'Échec de la génération.')
    }
    setLoading(false)
  }

  function telecharger() {
    if (!image) return
    const a = document.createElement('a')
    a.href = image.url
    a.download = 'fithub-image.png'
    a.click()
  }

  return (
    <div className="flex flex-col gap-3.5 p-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-medium tracking-tight">Images IA</h1>
        <Pill variant="orange">🍌 Nano Banana</Pill>
      </div>

      {!nanoBananaReady && (
        <Card>
          <div className="flex items-start gap-2.5">
            <i className="ti ti-alert-triangle text-base text-orange-500 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-sf-t2 leading-relaxed">
              Aucune clé Gemini détectée. Ajoute <code className="px-1 py-0.5 rounded bg-sf-bg text-sf-t1">VITE_GEMINI_KEY</code>{' '}
              dans tes variables d'environnement (Vercel → Settings → Environment Variables)
              puis redéploie. Récupère une clé sur{' '}
              <span className="text-info">aistudio.google.com/apikey</span>.
            </div>
          </div>
        </Card>
      )}

      {/* Prompt */}
      <Card>
        <SectionLabel>Décris l'image à générer</SectionLabel>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generer() }}
          rows={3}
          placeholder="Ex : Bowl de saumon, patate douce et épinards, photo appétissante…"
          className="w-full resize-none rounded-sf border border-sf-sep bg-sf-bg p-2.5 text-sm
                     focus:outline-none focus:border-info transition-colors"
        />

        <div className="flex gap-1.5 flex-wrap mt-2">
          {PRESETS.map((p, i) => (
            <button key={i} onClick={() => setPrompt(p)}>
              <Pill variant="gray">{p.length > 32 ? p.slice(0, 32) + '…' : p}</Pill>
            </button>
          ))}
        </div>

        <button
          onClick={generer}
          disabled={loading || !prompt.trim()}
          className="w-full mt-3 py-2 rounded-sf bg-purple text-white text-sm font-medium
                     flex items-center justify-center gap-1.5
                     hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          <i className={`ti ${loading ? 'ti-loader-2 animate-spin' : 'ti-sparkles'} text-sm`} aria-hidden="true" />
          {loading ? 'Génération…' : 'Générer l’image'}
        </button>

        {error && (
          <div className="mt-2 text-xs text-accent flex items-start gap-1.5">
            <i className="ti ti-alert-circle text-sm mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </Card>

      {/* Résultat */}
      {(loading || image) && (
        <Card>
          <SectionLabel right={
            image && (
              <button
                onClick={telecharger}
                className="flex items-center gap-1 text-xs text-info hover:opacity-80 transition-opacity"
              >
                <i className="ti ti-download text-xs" aria-hidden="true" />
                Télécharger
              </button>
            )
          }>
            Résultat
          </SectionLabel>

          <div className="rounded-sf overflow-hidden border border-sf-sep bg-sf-bg aspect-square
                          flex items-center justify-center">
            {loading ? (
              <div className="flex flex-col items-center gap-2 text-sf-t2">
                <div className="w-8 h-8 border-2 border-purple border-t-transparent rounded-full animate-spin" />
                <div className="text-xs">Nano Banana dessine…</div>
              </div>
            ) : (
              <img src={image.url} alt={image.prompt} className="w-full h-full object-cover" />
            )}
          </div>

          {image && !loading && (
            <div className="text-xs text-sf-t3 mt-2 leading-relaxed">« {image.prompt} »</div>
          )}
        </Card>
      )}
    </div>
  )
}
