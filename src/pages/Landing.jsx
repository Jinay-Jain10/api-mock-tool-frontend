import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="px-8 py-6 flex justify-between items-center max-w-7xl w-full mx-auto">
        <h1 className="text-2xl font-bold text-indigo-600">MockAPI<span className="text-slate-800">.dev</span></h1>
        <div className="space-x-4">
          <Link to="/login" className="text-slate-600 hover:text-slate-900 font-medium">Log in</Link>
          <Link to="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-indigo-700 transition">Get Started Free</Link>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight max-w-4xl">
          Create live API mocks in <span className="text-indigo-600">seconds</span>.
        </h2>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl">
          Define your routes, get a live shareable URL instantly, and watch incoming requests stream in real time. Zero installation required.
        </p>
        
        <div className="flex space-x-4">
          <Link to="/register" className="bg-indigo-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
            Create your first mock
          </Link>
          <a href="#features" className="bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-slate-50 transition">
            See how it works
          </a>
        </div>
      </main>
    </div>
  );
}
