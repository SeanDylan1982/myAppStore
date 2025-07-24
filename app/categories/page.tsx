import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { CategoriesPage } from "@/components/categories-page"

export default function Categories() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <CategoriesPage />
        </main>
      </div>
    </div>
  )
}
