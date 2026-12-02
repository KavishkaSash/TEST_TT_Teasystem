'use client'
import GatepassForm from '@/components/SampleTracking/gatePass/gatepass-form'

interface HomeProps {
  sampleLines: any[]
}

export default function Home({ sampleLines }: HomeProps) {
  console.log(sampleLines)
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-8">
      {/* <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-slate-900">
            Generate Gatepass
          </h1>
          <p className="text-slate-600">
            Create and download professional gatepass documents with QR codes
          </p>
        </div> */}

      {/* <GatepassForm sampleLines={sampleLines} /> */}
      {/* </div> */}
    </main>
  )
}
