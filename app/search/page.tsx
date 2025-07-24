import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { SearchPage } from "@/components/search-page"

export default function Search() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <SearchPage />
        </main>
      </div>
    </div>
  )
}
