import React from 'react';

function Header({ activeSection, setActiveSection, sections }) {
    return (
        <header className="bg-white border-b border-stone-200 shadow-sm">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => setActiveSection('home')}
                        className="text-2xl font-bold text-stone-800 hover:text-stone-600"
                    >
                        {sections[activeSection] || 'Experiências em Movimento'}
                    </button>
                    <nav className="flex gap-4">
                        {Object.entries(sections)
                            .filter(([key]) => key !== 'home')
                            .map(([key, title]) => (
                                <button
                                    key={key}
                                    onClick={() => setActiveSection(key)}
                                    className={`px-3 py-2 rounded text-sm transition-colors ${
                                        activeSection === key
                                            ? 'bg-stone-800 text-white'
                                            : 'text-stone-600 hover:bg-stone-100'
                                    }`}
                                >
                                    {title}
                                </button>
                            ))}
                    </nav>
                </div>
            </div>
        </header>
    );
}

export default Header;
