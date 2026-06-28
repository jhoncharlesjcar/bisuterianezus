export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header Placeholder to prevent layout shift */}
      <header className="h-[72px] border-b border-black/5 bg-white flex items-center justify-between px-4 lg:px-12">
        <div className="flex flex-col items-start">
          <div className="h-6 w-24 bg-black/10 animate-pulse mb-1" />
          <div className="h-2 w-28 bg-black/5 animate-pulse" />
        </div>
        <div className="flex gap-4">
          <div className="h-8 w-8 rounded-full bg-black/5 animate-pulse" />
          <div className="h-8 w-8 rounded-full bg-black/5 animate-pulse" />
          <div className="h-8 w-8 rounded-full bg-black/5 animate-pulse" />
        </div>
      </header>

      <main className="flex-1">
        <div className="container mx-auto px-4 py-16 lg:py-24 max-w-7xl">
          
          {/* Header text skeletons */}
          <div className="text-center mb-16 lg:mb-24 flex flex-col items-center">
            <div className="h-14 md:h-16 w-64 md:w-96 bg-black/10 animate-pulse mb-6" />
            <div className="h-4 w-full max-w-lg bg-black/5 animate-pulse mb-2" />
            <div className="h-4 w-3/4 max-w-md bg-black/5 animate-pulse" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-x-16 gap-y-12 items-start">
            
            {/* Sidebar Placeholder */}
            <aside className="hidden lg:block sticky top-32">
              <div className="pr-4 border-r border-black/5 min-h-[50vh] space-y-10">
                
                {/* Search skeleton */}
                <div className="space-y-4">
                  <div className="h-4 w-16 bg-black/10 animate-pulse" />
                  <div className="h-10 w-full border-b border-black/10 bg-black/5 animate-pulse" />
                </div>

                {/* Categories skeleton */}
                <div className="space-y-4">
                  <div className="h-4 w-20 bg-black/10 animate-pulse" />
                  <div className="space-y-3">
                    <div className="h-4 w-32 bg-black/5 animate-pulse" />
                    <div className="h-4 w-24 bg-black/5 animate-pulse" />
                    <div className="h-4 w-28 bg-black/5 animate-pulse" />
                    <div className="h-4 w-20 bg-black/5 animate-pulse" />
                    <div className="h-4 w-24 bg-black/5 animate-pulse" />
                  </div>
                </div>

                {/* Price range skeleton */}
                <div className="space-y-4">
                  <div className="h-4 w-28 bg-black/10 animate-pulse" />
                  <div className="h-2 w-full bg-black/5 rounded animate-pulse" />
                  <div className="flex justify-between">
                    <div className="h-3 w-10 bg-black/5 animate-pulse" />
                    <div className="h-3 w-10 bg-black/5 animate-pulse" />
                  </div>
                </div>

              </div>
            </aside>

            {/* Main content Area */}
            <div className="flex flex-col w-full min-w-0">
              
              {/* Toolbar skeleton */}
              <div className="flex justify-between items-center mb-10 border-b border-black/5 pb-6">
                <div className="h-4 w-32 bg-black/5 animate-pulse" />
                <div className="h-10 w-44 bg-black/5 animate-pulse" />
              </div>

              {/* Grid of Product Skeletons */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-12 md:gap-x-8 md:gap-y-16">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex flex-col h-full">
                    {/* aspect-2/3 container */}
                    <div className="relative overflow-hidden bg-black/5 aspect-2/3 mb-4 animate-pulse rounded-sm" />
                    
                    {/* title placeholder */}
                    <div className="h-4 w-3/4 bg-black/10 animate-pulse mb-2" />
                    
                    {/* price placeholder */}
                    <div className="h-3 w-1/3 bg-black/5 animate-pulse" />
                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>
      </main>
    </div>
  )
}
