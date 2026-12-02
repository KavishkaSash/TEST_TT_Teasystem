export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="w-full bg-[#875A7B] py-4">
        <div className="container mx-auto flex items-center">
          <h1 className="text-2xl font-bold text-white">Compare Cost Sheets</h1>
        </div>
      </div>
      <div className="container mx-auto py-6 flex-1">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    </div>
  )
}
