import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#0d0f13] flex flex-col items-center justify-center text-center p-4">
      <p className="text-7xl mb-6">🌌</p>
      <h1 className="text-6xl font-bold text-white mb-3">404</h1>
      <p className="text-zinc-500 mb-8">This page doesn't exist</p>
      <Link
        to="/chat"
        className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
      >
        ← Back to Chat
      </Link>
    </div>
  )
}
