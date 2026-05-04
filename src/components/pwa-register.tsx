'use client'

import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PwaRegister() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error)
    }

    // Pick up the event captured by the inline script before hydration
    const w = window as typeof window & {
      __pwaInstallPrompt?: BeforeInstallPromptEvent | null
    }
    if (w.__pwaInstallPrompt) {
      setInstallPrompt(w.__pwaInstallPrompt)
      w.__pwaInstallPrompt = null
    }

    const handler = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!installPrompt) return null

  const handleInstall = async () => {
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') setInstallPrompt(null)
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleInstall}
      className="gap-1.5 text-xs h-8"
    >
      <Download className="h-3.5 w-3.5" />
      Install
    </Button>
  )
}
