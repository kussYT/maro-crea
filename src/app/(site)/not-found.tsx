import { PageFrame } from '@/components/PageFrame'

import styles from './not-found.module.css'

export default function NotFound() {
  return (
    <PageFrame
      className={styles.missing}
      title="Page introuvable"
      intro="Cette adresse ne correspond à aucun contenu publié."
      companion={{ href: '/realisations', label: 'Retour aux réalisations' }}
    />
  )
}
