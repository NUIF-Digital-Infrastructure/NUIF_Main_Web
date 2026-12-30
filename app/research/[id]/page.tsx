"use client"

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

type Presentation = {
  id: string
  team: string
  company: string
  fileName: string
  pdfPath: string
}

export default function PresentationViewer() {
  const params = useParams()
  const [presentation, setPresentation] = useState<Presentation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/presentations')
      .then(res => res.json())
      .then(data => {
        const p = (data.presentations as Presentation[]).find(p => p.id === params.id)
        if (p) {
          setPresentation(p)
          document.title = `${p.company} | NUIF Research`
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching presentation:', err)
        setLoading(false)
      })
  }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    )
  }

  if (!presentation) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Presentation Not Found</h1>
          <a href="/research" className="text-blue-900 hover:underline">Back to Research</a>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 w-full h-full bg-white z-[9999]">
      <iframe
        src={`${presentation.pdfPath}#toolbar=1`}
        className="w-full h-full border-none"
        title={`${presentation.company} | NUIF Research`}
      />
    </div>
  )
}
