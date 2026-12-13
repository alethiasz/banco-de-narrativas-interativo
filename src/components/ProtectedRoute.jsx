import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/auth';
import NotFound from '../pages/NotFound';

/**
 * `papel` exige no mínimo aquele papel: 'moderador' deixa passar moderador e
 * administrador; 'administrador' só administrador. Quem não tem cai no 404 em
 * vez de numa mensagem de "acesso negado" — não vale revelar que a página
 * existe.
 */
export const ProtectedRoute = ({ children, papel }) => {
    const { user, ehModerador, ehAdmin } = useAuth();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (papel === 'moderador' && !ehModerador) return <NotFound />;
    if (papel === 'administrador' && !ehAdmin) return <NotFound />;

    return children;
};
