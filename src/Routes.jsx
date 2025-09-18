import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import NotFound from "pages/NotFound";
import AppointmentBooking from './pages/appointment-booking';
import CrisisSupportCenter from './pages/crisis-support-center';
import SelfHelpLibrary from './pages/self-help-library';
import StudentDashboard from './pages/student-dashboard';
import AnonymousMoodCheckIn from './pages/anonymous-mood-check-in';
import PeerSupportForums from './pages/peer-support-forums';
import AnonymousChat from './pages/anonymous-chat';
import BreathingExercise from './pages/breathing-exercise';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Define your route here */}
        <Route path="/" element={<AnonymousMoodCheckIn />} />
        <Route path="/appointment-booking" element={<AppointmentBooking />} />
        <Route path="/crisis-support-center" element={<CrisisSupportCenter />} />
        <Route path="/self-help-library" element={<SelfHelpLibrary />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/anonymous-mood-check-in" element={<AnonymousMoodCheckIn />} />
        <Route path="/peer-support-forums" element={<PeerSupportForums />} />
        <Route path="/anonymous-chat" element={<AnonymousChat />} />
        <Route path="/breathing-exercise" element={<BreathingExercise />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
