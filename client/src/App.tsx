import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from '@/pages/Home';
import Flange from '@/pages/Flange';
import FlangeStd from '@/pages/FlangeStd';
import Pipe from '@/pages/Pipe';
import PipeStd from '@/pages/PipeStd';
import Elbow from '@/pages/Elbow';
import ElbowStd from '@/pages/ElbowStd';
import Tee from '@/pages/Tee';
import TeeStd from '@/pages/TeeStd';
import Reducer from '@/pages/Reducer';
import ReducerStd from '@/pages/ReducerStd';
import Grade from '@/pages/Grade';
import GradeStd from '@/pages/GradeStd';
import Industry from '@/pages/Industry';
import IndustryDetail from '@/pages/IndustryDetail';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/grade" element={<Grade />} />
        <Route path="/grade/:std" element={<GradeStd />} />
        <Route path="/flange" element={<Flange />} />
        <Route path="/flange/:std" element={<FlangeStd />} />
        <Route path="/pipe" element={<Pipe />} />
        <Route path="/pipe/:std" element={<PipeStd />} />
        <Route path="/elbow" element={<Elbow />} />
        <Route path="/elbow/:std" element={<ElbowStd />} />
        <Route path="/tee" element={<Tee />} />
        <Route path="/tee/:std" element={<TeeStd />} />
        <Route path="/reducer" element={<Reducer />} />
        <Route path="/reducer/:std" element={<ReducerStd />} />
        <Route path="/industry" element={<Industry />} />
        <Route path="/industry/:id" element={<IndustryDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}