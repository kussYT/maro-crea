import type { Metadata } from 'next'
import { draftMode, headers } from 'next/headers'
import { notFound, permanentRedirect } from 'next/navigation'

import { isStaff } from '@/access/roles'
import { ProjectArticle } from '@/components/realisations/ProjectArticle'
import type { ViewerPhoto } from '@/components/realisations/PhotoViewer'
import { imageOf } from '@/lib/content/public'
import { demoGallery } from '@/lib/galleries/demo'
import { contactPath, offeringLabel } from '@/lib/galleries/offers'
import { hrefFromToken } from '@/lib/galleries/portfolio-url'
import { getPayloadClient } from '@/lib/payload'
import { isProjectPath } from '@/lib/validation'

import '../realisations.css'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ depuis?: string }>
}

const formatLabels: Record<string, string> = {
  photo: 'Photo',
  video: 'Vidéo',
  drone: 'Drone',
  contenu: 'Contenu',
}

const audienceLabels = {
  particuliers: 'Particuliers',
  professionnels: 'Professionnels',
} as const

async function loadProject(slug: string) {
  const payload = await getPayloadClient()
  const { isEnabled } = await draftMode()
  const { user } = await payload.auth({ headers: await headers() })
  const preview = isEnabled && isStaff(user)

  const result = await payload.find({
    collection: 'projects',
    depth: 1,
    draft: preview,
    limit: 1,
    overrideAccess: false,
    user: preview ? user : undefined,
    where: { slug: { equals: slug } },
  })

  return { preview, project: result.docs[0] ?? null }
}

async function publishedRedirect(slug: string): Promise<string | null> {
  const payload = await getPayloadClient()
  const redirects = await payload.find({
    collection: 'redirects',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { fromPath: { equals: `/realisations/${slug}` } },
  })
  const toPath = redirects.docs[0]?.toPath
  if (!isProjectPath(toPath) || toPath === `/realisations/${slug}`) return null
  const targetSlug = toPath.slice('/realisations/'.length)
  const target = await payload.find({
    collection: 'projects',
    depth: 0,
    draft: false,
    limit: 1,
    overrideAccess: false,
    where: { slug: { equals: targetSlug } },
  })
  return target.docs[0] ? toPath : null
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const { project } = await loadProject(slug)
  if (project) return { title: project.seoTitle || project.title, description: project.seoDescription || project.summary || undefined }
  const illustration = demoGallery(slug)
  if (illustration) return { title: illustration.title, description: 'Aperçu de navigation d’une galerie.' }
  return { title: 'Page introuvable' }
}

export default async function ProjectPage({ params, searchParams }: Args) {
  const { slug } = await params
  const query = await searchParams
  const back = hrefFromToken(query.depuis)
  const { preview, project } = await loadProject(slug)
  if (!project) {
    if (!preview) {
      const target = await publishedRedirect(slug)
      if (target) permanentRedirect(target)
    }
    const illustration = demoGallery(slug)
    if (!illustration) notFound()
    return (
      <ProjectArticle
        preview={false}
        back={back}
        kicker="Aperçu"
        title={illustration.title}
        summary={null}
        story={null}
        meta={null}
        photos={illustration.photos}
        contactHref={contactPath(illustration.audience, null)}
      />
    )
  }

  const cover = imageOf(project.cover, preview)
  const storyValue = (project as { story?: string | null }).story
  const story = typeof storyValue === 'string' && storyValue.trim() ? storyValue.trim() : null
  const audience = project.audience === 'particuliers' || project.audience === 'professionnels' ? project.audience : null
  const offerings = Array.isArray(project.offerings)
    ? project.offerings.flatMap((item) => (typeof item === 'string' ? [item] : []))
    : []
  const offeringNames = offerings.flatMap((item) => {
    const label = offeringLabel(item)
    return label ? [label] : []
  })
  const formats = Array.isArray(project.formats)
    ? project.formats.flatMap((format) => (typeof format === 'string' && formatLabels[format] ? [formatLabels[format]] : []))
    : []
  const meta = [project.clientLabel, project.location, project.year].filter(Boolean).join(' · ')
  const gallery = (Array.isArray(project.gallery) ? project.gallery : []).flatMap((item, index) => {
    const image = imageOf(item.media, preview)
    if (!image) return []
    return [{ id: String(item.id ?? `image-${index}`), image, caption: item.caption?.trim() || null }]
  })
  const photos: ViewerPhoto[] = cover && !gallery.some((item) => item.image.src === cover.src)
    ? [{ id: 'cover', image: cover, caption: null }, ...gallery]
    : gallery.length > 0
      ? gallery
      : cover
        ? [{ id: 'cover', image: cover, caption: null }]
        : []
  const kicker = offeringNames[0] ?? (audience ? audienceLabels[audience] : null)

  return (
    <ProjectArticle
      preview={preview}
      back={back}
      kicker={kicker}
      title={project.title}
      summary={project.summary?.trim() || null}
      story={story}
      meta={[formats.filter((format) => format !== 'Photo').join(' · '), meta].filter(Boolean).join(' · ') || null}
      photos={photos}
      contactHref={contactPath(audience, offerings[0] ?? null)}
    />
  )
}
