import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '../components/ui/Button';

function NotFound() {
    return (
        <div className="flex-1 flex items-center justify-center p-4 py-20">
            <div className="text-center max-w-md">
                <div className="bg-stone-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Compass className="h-8 w-8 text-stone-500" />
                </div>
                <h1 className="text-5xl font-extrabold text-stone-900 tracking-tight mb-3">404</h1>
                <h2 className="text-xl font-bold text-stone-800 mb-3">Página não encontrada</h2>
                <p className="text-stone-500 mb-8">
                    O endereço que você acessou não existe ou foi movido.
                </p>
                <Link to="/">
                    <Button size="lg">Voltar ao início</Button>
                </Link>
            </div>
        </div>
    );
}

export default NotFound;
