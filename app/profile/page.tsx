import { Sidebar } from "@/components/sidebar"
import { Navbar } from "@/components/navbar"
import { ProfilePage } from "@/components/profile-page"

export default function Profile() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 overflow-auto">
          <ProfilePage />
        </main>
      </div>
    </div>
  )
}
