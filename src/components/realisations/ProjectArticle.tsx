import Link from 'next/link'

import { PhotoViewer, type ViewerPhoto } from '@/components/realisations/PhotoViewer'

export function ProjectArticle({
  preview,
  back,
  kicker,
  title,
  summary,
  story,
  meta,
  photos,
  contactHref,
}: {
  preview: boolean
  back: string
  kicker: string | null
  title: string
  summary: string | null
  story: string | null
  meta: string | null
  photos: ViewerPhoto[]
  contactHref: string
}) {
  const photoCount = photos.length > 0 ? `${photos.length} photo${photos.length > 1 ? 's' : ''}` : null
  const details = [photoCount, meta].filter(Boolean).join(' · ')

  return (
    <article className="folio-detail">
      {preview ? <p className="preview-banner">Aperçu authentifié. Ce projet n’est pas nécessairement publié.</p> : null}
      <header className="folio-detail-head">
        <p className="folio-back">
          <Link href={back}>Retour aux réalisations</Link>
        </p>
        {kicker ? (
          <p className="folio-kicker">
            {kicker}
            <span aria-hidden="true" />
          </p>
        ) : null}
        <h1>{title}</h1>
        {summary ? <p className="lede">{summary}</p> : null}
        {details ? <p className="folio-detail-meta">{details}</p> : null}
      </header>
      <PhotoViewer photos={photos} />
      {story ? (
        <div className="folio-detail-copy">
          <p>{story}</p>
        </div>
      ) : null}
      <nav className="folio-detail-nav" aria-label="Suite">
        <Link href={back}>Retour aux réalisations</Link>
        <Link href="/realisations">Voir les autres réalisations</Link>
      </nav>
      <section className="folio-close">
        <h2>Votre histoire mérite aussi d’être racontée.</h2>
        <p>Vous avez un projet en tête ? Parlons-en et imaginons ensemble des images qui vous ressemblent.</p>
        <Link className="folio-button" href={contactHref}>
          Parler de mon projet
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </article>
  )
}
