import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { DeveloperPage } from "@/components/developer-page"

export default function Developer() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <DeveloperPage />
        </main>
      </div>
    </div>
  )
}
