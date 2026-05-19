/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DialectGrid from './components/DialectGrid';
import MultimediaHub from './components/MultimediaHub';
import Mentors from './components/Mentors';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import SignUp from './components/SignUp';
import Login from './components/Login';
import Onboarding from './components/Onboarding';
import ScenarioLearning from './components/ScenarioLearning';
import CultureHub from './components/CultureHub';
import Tutors from './components/Tutors';
import TutorProfile from './components/TutorProfile';
import ScenarioQuiz from './components/ScenarioQuiz';
import ScenarioSetup from './components/ScenarioSetup';
import Dashboard from './components/Dashboard';
import Streak from './components/Streak';
import CharacterBuilderGame from './components/CharacterBuilderGame';
import GameSetup from './components/GameSetup';
import PodcastPlayer from './components/PodcastPlayer';
import RoleplayGame from './components/RoleplayGame';

/**
 * Landing Page Component
 * Showcases the main value proposition and key features
 */
function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="pattern-bg">
        <Hero />
        <DialectGrid />
        <MultimediaHub />
        <Mentors />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}

/**
 * Main App Component
 * Manages routing for all pages including:
 * - Landing page with marketing content
 * - Authentication (signup/login)
 * - Dashboard for learning progress
 * - Onboarding for dialect selection
 * - Scenario-based learning
 * - Culture hub for multimedia content
 * - Tutors page for mentoring
 */
export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-on-surface selection:bg-primary-container/30">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />

          {/* Protected Routes (Dashboard & Learning) */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/heritage" element={<ScenarioSetup />} />
          <Route path="/scenario" element={<ScenarioLearning />} />
          <Route path="/scenario/quiz" element={<ScenarioQuiz />} />
          <Route path="/culture" element={<CultureHub />} />
          <Route path="/culture/podcast" element={<PodcastPlayer />} />
          <Route path="/tutors" element={<Tutors />} />
          <Route path="/tutors/profile/:id" element={<TutorProfile />} />
          <Route path="/tutors/roleplay" element={<RoleplayGame />} />
          <Route path="/streak" element={<Streak />} />
          <Route path="/games" element={<GameSetup />} />
          <Route path="/games/play" element={<CharacterBuilderGame />} />
          <Route path="/games/roleplay" element={<RoleplayGame />} />

          {/* Fallback to landing page for undefined routes */}
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
