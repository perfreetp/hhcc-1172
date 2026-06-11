import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import ApplyPage from "@/pages/ApplyPage";
import ReviewPage from "@/pages/ReviewPage";
import MarketPage from "@/pages/MarketPage";
import TicketsPage from "@/pages/TicketsPage";
import SandboxPage from "@/pages/SandboxPage";
import AcceptancePage from "@/pages/AcceptancePage";
import BillingPage from "@/pages/BillingPage";
import RatingPage from "@/pages/RatingPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/apply" replace />} />
        <Route element={<AppLayout />}>
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/market" element={<MarketPage />} />
          <Route path="/tickets" element={<TicketsPage />} />
          <Route path="/sandbox" element={<SandboxPage />} />
          <Route path="/acceptance" element={<AcceptancePage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/rating" element={<RatingPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/apply" replace />} />
      </Routes>
    </Router>
  );
}
