import { createContext, useContext } from 'react';

/**
 * Contexto e hook ficam separados do provider para não quebrar o Fast Refresh:
 * um arquivo que exporta componentes e não-componentes perde o hot reload.
 */
export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);
