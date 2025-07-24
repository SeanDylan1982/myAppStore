import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { BookmarksPage } from "@/components/bookmarks-page"

export default function Bookmarks() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <BookmarksPage />
        </main>
      </div>
    </div>
  )
}
