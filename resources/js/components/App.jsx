import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './layout/Layout';
import Home from '../pages/Home';
import NarrativasDeSi from '../pages/NarrativasDeSi';
import NarrativasSobreSi from '../pages/NarrativasSobreSi';
import Cartografias from '../pages/Cartografias';
import Dispositivos from '../pages/Dispositivos';
import Materiais from '../pages/Materiais';
import EnvieSuaVoz from '../pages/EnvieSuaVoz';
import Login from '../pages/Login';
import Register from '../pages/Register';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/narrativas-de-si" element={<NarrativasDeSi />} />
                    <Route path="/narrativas-sobre-si" element={<NarrativasSobreSi />} />
                    <Route path="/cartografias" element={<Cartografias />} />
                    <Route path="/dispositivos" element={<Dispositivos />} />
                    <Route path="/materiais" element={<Materiais />} />
                    <Route path="/envie-sua-voz" element={<EnvieSuaVoz />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
