import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6">
      <div className="max-w-2xl w-full text-center animate-fade-in">
        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white leading-[1.1] mb-6">
          You need a witness.
        </h1>

        {/* Subtext */}
        <p className="text-lg sm:text-xl text-gray-400 leading-relaxed mb-12 max-w-lg mx-auto">
          A stranger watches you work. You watch them back. That's it. It actually works.
        </p>

        {/* CTA */}
        <button
          onClick={() => navigate('/waiting')}
          className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-500 hover:bg-indigo-400 text-white text-lg font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-950"
        >
          Find a Witness
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Explainer */}
      <div className="max-w-3xl w-full mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12 animate-fade-in-slow" style={{ animationDelay: '0.4s', opacity: 0 }}>
        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-4 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-200 mb-2">Science-backed</h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            Being observed increases focus and task persistence. It's called social facilitation.
          </p>
        </div>

        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-4 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-200 mb-2">Silent presence</h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            No talking. No coaching. Just someone else, working alongside you.
          </p>
        </div>

        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-4 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-200 mb-2">Fully anonymous</h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            No accounts. No profiles. No history. Just you, them, and the work.
          </p>
        </div>
      </div>

      {/* Bottom subtle text */}
      <p className="mt-20 text-xs text-gray-600 animate-fade-in-slow" style={{ animationDelay: '1s', opacity: 0 }}>
        By continuing, you agree to be seen. That's the whole point.
      </p>
    </div>
  )
}
