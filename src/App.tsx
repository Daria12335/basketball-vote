import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import VotePage from "@/pages/VotePage";
import StatsPage from "@/pages/StatsPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<VotePage />} />
        <Route path="/stats" element={<StatsPage />} />
      </Routes>
    </Router>
  );
}
