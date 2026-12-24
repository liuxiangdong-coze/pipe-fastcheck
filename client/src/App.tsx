import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from '@/pages/Home';
import Flange from '@/pages/Flange';
import FlangeStd from '@/pages/FlangeStd';
import Pipe from '@/pages/Pipe';
import Elbow from '@/pages/Elbow';
import Tee from '@/pages/Tee';
import Reducer from '@/pages/Reducer';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/flange" element={<Flange />} />
        <Route path="/flange/:std" element={<FlangeStd />} />
        <Route path="/pipe" element={<Pipe />} />
        <Route path="/elbow" element={<Elbow />} />
        <Route path="/tee" element={<Tee />} />
        <Route path="/reducer" element={<Reducer />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}