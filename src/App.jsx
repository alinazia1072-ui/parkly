import { Navigate, Route, Routes } from "react-router-dom";
import { DashLayout, PublicLayout, RequireLogin } from "./components/Layouts";

import Home from "./pages/Home";                         // Screen 1
import Explore from "./pages/Explore";                   // Screen 2
import MapPage from "./pages/MapPage";                   // Screen 3
import ParkingDetails from "./pages/ParkingDetails";     // Screen 4
import Checkout from "./pages/Checkout";                 // Screen 5
import CustomerDashboard from "./pages/CustomerDashboard"; // Screen 6
import OwnerDashboard from "./pages/OwnerDashboard";     // Screen 7
import ProfileSettings from "./pages/ProfileSettings";   // Screen 8
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/parking/:id" element={<ParkingDetails />} />
        <Route path="/checkout/:id" element={<RequireLogin><Checkout /></RequireLogin>} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* full-screen map with the top navbar but no footer */}
      <Route path="/map" element={<PublicLayout noFooter />}>
        <Route index element={<MapPage />} />
      </Route>

      <Route element={<DashLayout />}>
        <Route path="/dashboard" element={<RequireLogin role="driver"><CustomerDashboard /></RequireLogin>} />
        <Route path="/owner" element={<RequireLogin role="owner"><OwnerDashboard /></RequireLogin>} />
        <Route path="/profile" element={<RequireLogin><ProfileSettings /></RequireLogin>} />
      </Route>

      {/* old v1/v2 paths */}
      <Route path="/my-bookings" element={<Navigate to="/dashboard" replace />} />
      <Route path="/for-owners" element={<Navigate to="/owner" replace />} />
      <Route path="/spaces/:id" element={<Navigate to="/explore" replace />} />
    </Routes>
  );
}
