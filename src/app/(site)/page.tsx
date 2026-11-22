import type { Metadata } from 'next'

import { HomeView } from '@/components/home/HomeView'
import { loadCoordinates, loadHomeContent, loadProjects } from '@/lib/content/public'
import { composeHome } from '@/lib/home/compose'
import { isHomeDemoEnabled } from '@/lib/home/demo'

import './home.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const home = await loadHomeContent()
  return {
    title: home.seoTitle || { absolute: 'Maro Créa | Photographie, vidéo et création de contenu' },
    description: home.seoDescription || home.intro || 'Photographie, vidéo et création de contenu.',
  }
}

export default async function HomePage() {
  const [cms, projects, coordinates] = await Promise.all([loadHomeContent(), loadProjects(), loadCoordinates()])
  return <HomeView view={composeHome(cms, projects, isHomeDemoEnabled())} coordinates={coordinates} />
}
