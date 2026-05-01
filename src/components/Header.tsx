interface HeaderProps {
  currentPage: string;
}

const navItems = [
  { id: "home", label: "Home", hash: "#home" },
  { id: "gauss", label: "Gauss Gun", hash: "#gauss" },
  { id: "coilgun", label: "Coilgun", hash: "#coilgun" },
  { id: "railgun", label: "Railgun", hash: "#railgun" },
];

export default function Header({ currentPage }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-dark-900/90 backdrop-blur-md border-b border-yellow-800/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a
            href="#home"
            className="flex items-center gap-3 group"
          >
            <div className="w-8 h-8 border-2 border-yellow-500 rotate-45 flex items-center justify-center group-hover:border-yellow-400 transition-colors">
              <div className="w-3 h-3 bg-yellow-500 group-hover:bg-yellow-400 transition-colors" />
            </div>
            <span className="font-orbitron text-yellow-500 text-sm font-bold tracking-wider hidden sm:block group-hover:text-yellow-400 transition-colors">
              TRP
            </span>
          </a>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.hash}
                className={`
                  font-rajdhani font-semibold text-sm tracking-wide px-3 py-2 
                  transition-all duration-300 uppercase
                  ${
                    currentPage === item.id
                      ? "nav-link-active text-yellow-500"
                      : "text-gray-400 hover:text-yellow-500/80 border-b-2 border-transparent"
                  }
                `}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
