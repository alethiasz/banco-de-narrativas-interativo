import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BookText, Settings, HelpCircle, FileText } from 'lucide-react';

function Dashboard() {
    const { user } = useAuth();
    const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'Usuário';

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-stone-900 tracking-tight">
                        Olá, {userName}!
                    </h1>
                    <p className="mt-1 text-stone-500">
                        Bem-vindo(a) ao seu painel pessoal de narrativas.
                    </p>
                </div>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Card 1 */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <BookText className="w-24 h-24" />
                    </div>
                    <div className="bg-emerald-100 text-emerald-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                        <BookText className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-stone-900 text-lg">Minhas Narrativas</h3>
                    <p className="text-stone-500 text-sm mt-1">Gerencie os relatos que você enviou.</p>
                </div>

                {/* Card 2 */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <FileText className="w-24 h-24" />
                    </div>
                    <div className="bg-blue-100 text-blue-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                        <FileText className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-stone-900 text-lg">Rascunhos</h3>
                    <p className="text-stone-500 text-sm mt-1">Continue escrevendo de onde parou.</p>
                </div>

                {/* Card 3 */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Settings className="w-24 h-24" />
                    </div>
                    <div className="bg-stone-100 text-stone-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                        <Settings className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-stone-900 text-lg">Configurações</h3>
                    <p className="text-stone-500 text-sm mt-1">Atualize seus dados pessoais.</p>
                </div>

                {/* Card 4 */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <HelpCircle className="w-24 h-24" />
                    </div>
                    <div className="bg-rose-100 text-rose-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                        <HelpCircle className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-stone-900 text-lg">Ajuda</h3>
                    <p className="text-stone-500 text-sm mt-1">Dúvidas sobre como contribuir?</p>
                </div>

            </div>
            
            {/* Secao de Atividades recentes */}
            <div className="mt-12 bg-white border border-stone-200 rounded-2xl p-6 md:p-8">
                <h3 className="text-lg font-bold text-stone-900 mb-4">Atividade Recente</h3>
                <div className="text-center py-12 border-2 border-dashed border-stone-200 rounded-xl">
                    <p className="text-stone-500">Nenhuma narrativa enviada ainda.</p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
