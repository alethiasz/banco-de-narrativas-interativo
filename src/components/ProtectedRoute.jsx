import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/auth';
import NotFound from '../pages/NotFound';

/**
 * `moderador` exige `papel = 'moderador'`. Quem não tem cai no 404 em vez de
 * numa mensagem de "acesso negado" — não vale revelar que a página existe.
 */
export const ProtectedRoute = ({ children, moderador = false }) => {
    const { user, ehModerador } = useAuth();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (moderador && !ehModerador) {
        return <NotFound />;
    }

    return children;
};
