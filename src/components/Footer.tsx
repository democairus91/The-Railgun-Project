export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-yellow-800/20 bg-dark-900/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono text-xs text-gray-500 tracking-wider">
            Envisioned by OIL — Created by AI
          </p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse" />
            <p className="font-mono text-xs text-gray-600">
              THE RAILGUN PROJECT © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
