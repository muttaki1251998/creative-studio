import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-950 min-h-screen">
      <div className="text-center space-y-6 px-6">
        <h1 className="text-4xl font-semibold text-white tracking-tight">Room Studio</h1>
        <p className="text-zinc-400 text-lg max-w-sm mx-auto leading-relaxed">
          Design and visualise furniture layouts in a real-time 3D room.
        </p>
        <Link
          href="/studio"
          className="inline-block bg-white text-zinc-900 font-medium px-8 py-3 rounded-full hover:bg-zinc-100 transition-colors"
        >
          Open Studio
        </Link>
      </div>
    </div>
  )
}
