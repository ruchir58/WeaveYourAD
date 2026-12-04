import { useEffect, useState } from "react"
import type { Project } from "../types"
import { Loader2Icon, SearchIcon, SparklesIcon } from "lucide-react"
import ProjectCard from "../components/ProjectCard"
import api from "../configs/axios"
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import { PrimaryButton } from "../components/Buttons"

const Community = () => {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const navigate = useNavigate()

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/api/project/published')
      setProjects(data?.projects || [])
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message)
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  const filteredProjects = projects.filter((project) => {
    const term = searchTerm.toLowerCase()
    return (
      project.productName?.toLowerCase().includes(term) ||
      project.productDescription?.toLowerCase().includes(term) ||
      project.userPrompt?.toLowerCase().includes(term)
    )
  })

  return loading ? (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2Icon className='size-8 animate-spin text-indigo-400' />
    </div>
  ) : (
    <div className="min-h-screen text-white p-6 md:p-12 my-28">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold mb-2">Community Showcase</h1>
            <p className="text-gray-400">See what creators are generating with WeaveYourAD</p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search published ads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500/50 transition"
            />
          </div>
        </header>

        {/* Empty state when no projects match or none exist */}
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 px-4 text-center bg-white/[0.02] border border-white/10 rounded-2xl">
            <div className="p-4 bg-indigo-500/10 rounded-full mb-4">
              <SparklesIcon className="size-8 text-indigo-400" />
            </div>
            <h3 className="text-xl font-medium mb-2">
              {projects.length === 0 ? "No published ads yet" : "No matches found"}
            </h3>
            <p className="text-gray-400 max-w-md mb-6 text-sm">
              {projects.length === 0
                ? "Be the first to publish your AI-generated ad to the community showcase!"
                : "Try a different search keyword to discover more community ads."}
            </p>
            {projects.length === 0 ? (
              <PrimaryButton onClick={() => navigate("/generate")} className="flex items-center gap-2">
                <SparklesIcon className="size-4" /> Create Your First Ad
              </PrimaryButton>
            ) : (
              <button
                onClick={() => setSearchTerm("")}
                className="text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          /* Projects grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start pb-12">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                gen={project}
                setGenerations={setProjects}
                forCommunity={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Community
