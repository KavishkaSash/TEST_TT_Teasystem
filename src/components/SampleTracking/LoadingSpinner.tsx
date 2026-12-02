export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="text-center space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#F3E6F0] border-t-[#875A7B] mx-auto"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 bg-[#875A7B] rounded-full animate-pulse"></div>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[#875A7B] mb-1">Loading Sample Details</h3>
          <p className="text-[#BCA1B2]">Please wait while we fetch your data...</p>
        </div>
      </div>
    </div>
  )
}
