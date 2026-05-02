import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Donor from './pages/Donor';
import NGO from './pages/NGO';
import Orphanage from './pages/Orphanage';
import Transmitter from './pages/Transmitter';
import Auditor from './pages/Auditor';
import './App.css';


export default function App() {
  return (

    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/donor" element={<Donor />} />
        <Route path="/ngo" element={<NGO />} />
        <Route path="/orphanage" element={<Orphanage />} />
        <Route path="/transmitter" element={<Transmitter />} />
        <Route path="/auditor" element={<Auditor />} />
      </Routes>
    </BrowserRouter>
    
    
  );
}