/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AdminDashboard from './pages/AdminDashboard';
import Admissions from './pages/Admissions';
import AdmissionsReport from './pages/AdmissionsReport';
import ApplicationForm from './pages/ApplicationForm';
import ApplicationFormReport from './pages/ApplicationFormReport';
import ClassAssignmentsDashboard from './pages/ClassAssignmentsDashboard';
import ClassBuilder from './pages/ClassBuilder';
import FormBuilder from './pages/FormBuilder';
import Home from './pages/Home';
import InterviewManagement from './pages/InterviewManagement';
import InterviewSession from './pages/InterviewSession';
import InvitationManager from './pages/InvitationManager';
import ParentLanding from './pages/ParentLanding';
import SchoolCommunicationSettings from './pages/SchoolCommunicationSettings';
import SchoolManagement from './pages/SchoolManagement';
import SchoolSettings from './pages/SchoolSettings';
import SelectClassmates from './pages/SelectClassmates';
import StudentOnboarding from './pages/StudentOnboarding';
import StudentProgressTracking from './pages/StudentProgressTracking';
import SupportFAQ from './pages/SupportFAQ';
import TeacherReportPublic from './pages/TeacherReportPublic';
import UserGuide from './pages/UserGuide';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminDashboard": AdminDashboard,
    "Admissions": Admissions,
    "AdmissionsReport": AdmissionsReport,
    "ApplicationForm": ApplicationForm,
    "ApplicationFormReport": ApplicationFormReport,
    "ClassAssignmentsDashboard": ClassAssignmentsDashboard,
    "ClassBuilder": ClassBuilder,
    "FormBuilder": FormBuilder,
    "Home": Home,
    "InterviewManagement": InterviewManagement,
    "InterviewSession": InterviewSession,
    "InvitationManager": InvitationManager,
    "ParentLanding": ParentLanding,
    "SchoolCommunicationSettings": SchoolCommunicationSettings,
    "SchoolManagement": SchoolManagement,
    "SchoolSettings": SchoolSettings,
    "SelectClassmates": SelectClassmates,
    "StudentOnboarding": StudentOnboarding,
    "StudentProgressTracking": StudentProgressTracking,
    "SupportFAQ": SupportFAQ,
    "TeacherReportPublic": TeacherReportPublic,
    "UserGuide": UserGuide,
}

export const pagesConfig = {
    mainPage: "Admissions",
    Pages: PAGES,
    Layout: __Layout,
};