import { isStaff } from '@/access/roles'
import { getPayloadClient } from '@/lib/payload'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })

  if (!isStaff(user)) {
    return new NextResponse('Authentification requise pour l’aperçu.', {
      status: 401,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    })
  }

  const path = new URL(request.url).searchParams.get('path')
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.includes('\\') || path.includes('://')) {
    return new NextResponse('Chemin d’aperçu invalide.', { status: 400 })
  }

  const draft = await draftMode()
  draft.enable()
  redirect(path)
}
