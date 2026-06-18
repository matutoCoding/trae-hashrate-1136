import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Studios from './pages/Studios';
import Schedule from './pages/Schedule';
import Pricing from './pages/Pricing';
import Bookings from './pages/Bookings';
import Bills from './pages/Bills';
import Scenes from './pages/Scenes';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/studios" element={<Studios />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/bills" element={<Bills />} />
          <Route path="/scenes" element={<Scenes />} />
        </Route>
      </Routes>
    </Router>
  );
}
