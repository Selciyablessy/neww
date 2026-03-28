import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";

// Layout
import Layout from "./components/Layout";
import ChatWidget from "./components/ChatWidget";

// 🔹 Landing Pages
import LandingPage from "./landing/LandingPage";
import About from "./landing/About";

// 🔹 Auth
import Login from "./Login-signup/Login";
import Signup from "./Login-signup/Signup";

// ================= ALUMNI =================
import Dashboard from "./Alumni/Dashboard";
import AlumniInbox from "./Alumni/Inbox";
import AlumniNotifications from "./Alumni/AlumniNotifications";
import Profile from "./Alumni/Profile";
import CareerTimeline from "./Alumni/CareerTimeline";
import Mentorship from "./Alumni/Mentorship";
import Badges from "./Alumni/Badges";
import Post from "./Alumni/Post";
import MentoringSession from "./Alumni/MentoringSession";
import AlumniDirectory from "./Alumni/AlumniDirectory";
import ActiveAlumni from "./Alumni/ActiveAlumni";
import Contributor from "./Alumni/Contributor";
import CareerAchiever from "./Alumni/CareerAchiever";
import Session from "./Alumni/Session";
import MentorshipHistory from "./Alumni/MentorshipHistory";
import PublicAlumniProfile from "./Alumni/PublicAlumniProfile";
import AlumniInternships from "./Alumni/AlumniInternships";
import AlumniWorkshop from "./Alumni/AlumniWorkshop";

// ================= FACULTY =================
import FacultyDashboard from "./Faculty/FacultyDashboard";
import ManageStudents from "./Faculty/ManageStudents";
import AlumniInteraction from "./Faculty/AlumniInteraction";
import ManageEvents from "./Faculty/ManageEvents";
import FacultyWorkshop from "./Faculty/FacultyWorkshop";
import MentorshipPanel from "./Faculty/MentorshipPanel";
import FacultyProfile from "./Faculty/FacultyProfile";
import Inbox from "./Faculty/Inbox";
import Notifications from "./Faculty/Notifications";
import StudentView from "./Faculty/StudentView";
import Reports from "./Faculty/Reports";

// ================= ADMIN =================
import AdminDashboard from "./Admin/AdminDashboard";
import AdminProfile from "./Admin/AdminProfile";
import AdminNotifications from "./Admin/AdminNotifications";
import ManageAlumni from "./Admin/ManageAlumni";
import ManageFaculty from "./Admin/ManageFaculty";
import ManageStudentsAdmin from "./Admin/ManageStudents";
import UserApprovals from "./Admin/UserApprovals";
import Queries from "./Admin/Queries";
import AdminInbox from "./Admin/AdminInbox";
import AdminEvents from "./Admin/AdminEvents";

// ================= STUDENT =================
import StudentDashboard from "./Student/StudentDashboard";
import StudentProfile from "./Student/StudentProfile";
import AlumniList from "./Student/AlumniList";
import AlumniProfileStudent from "./Student/AlumniProfileStudent";
import StudentMentorship from "./Student/StudentMentorship";
import StudentWorkshops from "./Student/StudentWorkshops";
import StudentInternships from "./Student/StudentInternships";
import MyMentorship from "./Student/MyMentorship";
import StudentNotifications from "./Student/StudentNotifications";
import StudentInbox from "./Student/StudentInbox";

const ConditionalChatWidget = () => {
  const { pathname } = useLocation();
  if (pathname === "/" || pathname === "/login" || pathname === "/register") return <ChatWidget />;
  return null;
};

function App() {
  const [posts, setPosts] = useState([]);
  const [mentorSessions, setMentorSessions] = useState(2);

  return (
    <ThemeProvider>
      <BrowserRouter>
      <ConditionalChatWidget />
      <Routes>
        {/* 🔹 Default Route → Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* 🔹 Landing Routes */}
        <Route path="/about" element={<About />} />

        {/* 🔹 Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signup />} />

        {/* ================= ALUMNI ROUTES (WITH LAYOUT) ================= */}
       <Route
  path="/alumni-dashboard"
  element={<Dashboard posts={posts} />}
/>

        <Route
          path="/alumni-profile"
          element={
            
              <Profile />
            
          }
        />

        <Route
          path="/alumni-career"
          element={<CareerTimeline />}
        />

        <Route
          path="/alumni-mentorship"
          element={
            <Mentorship
              mentorSessions={mentorSessions}
              setMentorSessions={setMentorSessions}
            />
          }
        />

        <Route
          path="/alumni-badges"
          element={<Badges mentorSessions={mentorSessions} />}
        />

        <Route
          path="/alumni-post"
          element={<Post posts={posts} setPosts={setPosts} />}
        />

        <Route path="/alumni/mentoring-session" element={<MentoringSession />} />
        <Route path="/alumni/mentorshiphistory" element={<MentorshipHistory />} />
        <Route path="/alumni/active-alumni" element={<ActiveAlumni />} />
        <Route path="/alumni/contributor" element={<Contributor />} />
        <Route path="/alumni/career-achiever" element={<CareerAchiever />} />
        <Route path="/alumni/session" element={<Session />} />
        <Route path="/directory" element={<AlumniDirectory />} />
        <Route path="/alumni/:id" element={<PublicAlumniProfile />} />
        <Route path="/alumni-inbox" element={<AlumniInbox />} />
        <Route path="/alumni-notifications" element={<AlumniNotifications />} />
        <Route path="/alumni-internships" element={<AlumniInternships />} />
        <Route path="/alumni-workshops" element={<AlumniWorkshop />} />

        {/* ================= FACULTY ROUTES ================= */}
        <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
        <Route path="/manage-students" element={<ManageStudents />} />
        <Route path="/student/:id" element={<StudentView />} />
        <Route path="/alumni-interaction" element={<AlumniInteraction />} />
        <Route path="/manage-events" element={<ManageEvents />} />
        <Route path="/faculty-workshops" element={<FacultyWorkshop />} />
        <Route path="/mentorship" element={<MentorshipPanel />} />
        <Route path="/faculty-profile" element={<FacultyProfile />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/faculty-inbox" element={<Inbox />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/reports" element={<Reports />} />

        {/* ================= ADMIN ROUTES ================= */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-profile" element={<AdminProfile />} />
        <Route path="/admin/notifications" element={<AdminNotifications />} />
        <Route path="/admin/manage-alumni" element={<ManageAlumni />} />
        <Route path="/admin/manage-faculty" element={<ManageFaculty />} />
        <Route path="/admin/manage-students" element={<ManageStudentsAdmin />} />
        <Route path="/admin/approvals" element={<UserApprovals />} />
        <Route path="/admin/queries" element={<Queries />} />
        <Route path="/admin/inbox" element={<AdminInbox />} />
        <Route path="/admin/events" element={<AdminEvents />} />

        {/* ================= STUDENT ROUTES ================= */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/student-profile" element={<StudentProfile />} />
        <Route path="/alumni-list" element={<AlumniList />} />
        <Route path="/request-mentorship" element={<StudentMentorship />} />
        <Route path="/student-workshops" element={<StudentWorkshops />} />
        <Route path="/student-internships" element={<StudentInternships />} />
        <Route path="/my-mentorship" element={<MyMentorship />} />
        <Route path="/alumni-profile/:id" element={<AlumniProfileStudent />} />
        <Route path="/student-notifications" element={<StudentNotifications />} />
        <Route path="/student-inbox" element={<StudentInbox />} />

        {/* 🔹 Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;