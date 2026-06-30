// smart_clg/app.js

// Central Application State
let appState = {
  authenticated: false,
  userRole: "student",
  user: null,
  theme: "light",
  applications: [],
  mockInterviews: [],
  codeSubmissions: {},
  currentTab: "login",
  notifications: [],
  customJobs: [],
  uploadedResumes: [],
  students: [],
  filters: {
    query: "",
    minSalary: 10,
    typeFt: true,
    typeIntern: true,
    location: "All",
    eligibilityOnly: false
  },
  currentPage: 1,
  itemsPerPage: 3
};

// Initial Setup
document.addEventListener("DOMContentLoaded", () => {
  initAppState();
  initTheme();
  
  // Parse query parameters and hash for portal deep linking
  const urlParams = new URLSearchParams(window.location.search);
  const portalParam = urlParams.get("portal") || urlParams.get("role");
  const hash = window.location.hash;
  
  if (portalParam === "admin" || portalParam === "recruiter" || hash === "#admin" || hash === "#recruiter") {
    appState.loginPortal = "recruiter";
    if (appState.authenticated && appState.userRole !== "recruiter") {
      appState.authenticated = false;
    }
  } else if (portalParam === "student" || hash === "#student") {
    appState.loginPortal = "student";
    if (appState.authenticated && appState.userRole !== "student") {
      appState.authenticated = false;
    }
  }

  setupGlobalEvents();
  syncSidebarNavigation();
  
  if (!appState.authenticated) {
    if (portalParam || hash) {
      router("login");
    } else {
      router("gateway");
    }
  } else {
    router(appState.currentTab);
    renderHeaderProfile();
    renderNotifications();
  }
});

// Initialize State from LocalStorage or Defaults
function initAppState() {
  const savedState = localStorage.getItem("smart_placement_state");
  if (savedState) {
    try {
      appState = JSON.parse(savedState);
      if (!appState.filters) {
        appState.filters = { query: "", minSalary: 10, typeFt: true, typeIntern: true, location: "All", eligibilityOnly: false };
      }
      if (!appState.notifications) {
        appState.notifications = getInitialNotifications();
      }
      // Sync custom admin jobs to SmartData dynamically
      if (appState.customJobs && appState.customJobs.length > 0) {
        appState.customJobs.forEach(job => {
          if (!SmartData.INITIAL_JOBS.some(j => j.id === job.id)) {
            SmartData.INITIAL_JOBS.push(job);
          }
        });
      }
    } catch (e) {
      console.error("Failed to parse saved state, loading defaults", e);
      loadDefaults();
    }
  } else {
    loadDefaults();
  }
}

function loadDefaults() {
  appState.authenticated = false;
  appState.userRole = "student";
  appState.user = { ...SmartData.DEFAULT_PROFILE };
  appState.theme = "light";
  appState.customJobs = [];
  appState.uploadedResumes = [
    { id: "res-1", name: "Software_Engineer_Resume_2024.pdf", size: "2.4 MB", date: "Oct 12, 2023", status: "analyzed", parsedSkills: ["React", "Node.js", "Python", "SQL", "Tailwind CSS"] },
    { id: "res-2", name: "Data_Scientist_Draft_V2.docx", size: "1.1 MB", date: "Sep 28, 2023", status: "pending", parsedSkills: ["Python", "TensorFlow", "Pandas", "Agile"] }
  ];
  appState.students = [
    { name: "Alex Rivera", branch: "CSE", batch: "2024", cgpa: 8.8, skills: ["React", "Node.js", "Python", "SQL", "Tailwind CSS"], avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDR1zNjzfajJgfbhyiV-NV496DXFWAI8zDkbc0_lNYtVMz1oESIYU8FK7fsJxvtgh-71T-wl6dhgneEqewb3x476UM3Wbk2vkCkWL_Tvua7ynYF3ElnNfUlIO8j40pn0Xa2WYkbs7ll2WanNwWer1pcwtgGsQRWtDdeZtPGfwldJToiggFY13T4zD1VgQusgCHCQ3SkOZ6qVNjDLa4RMm3zvwHpcCtBl4eUozL3EnDfpk6V0jLeC3XluV_3WM5-BkQsP4tz5Lifq1Q", dsaCount: 3, mockAvg: 80 },
    { name: "Arjun Sharma", branch: "CSE", batch: "2024", cgpa: 9.2, skills: ["JavaScript", "Python", "React", "Docker", "Machine Learning"], avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuA_ehgb7jWG5G382y6k19UBbFHb1mJ36Jl598A-GoRidkl2YCsqQ3zBPaCRWz-J_ZvBoru5k3qcpRA4JvmmbslLJ3FnQivyBHa_O0VkAxRf1wiu9xHTLpCsVQiJUvzm5BtF4xxc3XBPoXwI6tWskTUWB_0WGhtTaWBbKC5caUCK-jk6DLdAj5o0CwXEvqQVj_4do-fP1UwZsdyKUhoz0narIu_Hag6sV_CD0U-IjBr8pJaU1W3qC4xDZ6HKEm5GGEoMPdmqTTh5rXo", dsaCount: 2, mockAvg: 75 },
    { name: "Priya Patel", branch: "ECE", batch: "2024", cgpa: 8.7, skills: ["C++", "VHDL", "Verilog", "Embedded Linux"], avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDbumoNniOlIVD5pF6ly-fIzr-H9uVjSuu3XyBFhyu0v2vg0V5BSFM0C-DDnOhyAvPiIWuuHPI6Fe2MyKkqDWpWSsL8kfYGMlgmB9nsBuf5VYTvPDQ8246kl12LqiCrTvSvp4iqC8eKm6sO5G7IYEN2bARU2jClOfiMttbCDkcxf3rFzHHUooF8gIfrVecUJJJVbJdzN66gpvsNp-gROOfBnexPa6f5hywJnxsVveuglXaS8MqU1nevDq0qP7ztOoOlXfXgN8B5LSk", dsaCount: 1, mockAvg: 60 },
    { name: "Rahul Nair", branch: "IT", batch: "2024", cgpa: 7.9, skills: ["Java", "SQL", "Spring Boot", "HTML/CSS"], avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDI8xCrI8trKX4sLyiqFHvN9EC2TvbQPHS1gykYNNI1sZ1DixbA1L2P5nXUzuhHujADoaJ_br9oeDSP5DkJCJcl1dY7wR1FtbAh0NdybRjlVNRuy9j9FWkiHKJF9XV1RKCQCPpa7v8v0KIIVkAm0Aq0bfdVysyjZvy_fa_jxqPJcE-vOOdU5JLt7j1vDX3nZxjXoT-8eGyUARRFQtC_tnmUHP8es4ohnZR6tblNeEZCLZDvnnUHG32pkQBje5jsLNxkeRpoemX04d4", dsaCount: 0, mockAvg: 55 }
  ];
  appState.applications = [
    {
      id: "app-default-1",
      jobId: 3,
      appliedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      status: "Coding Round",
      timeline: [
        { label: "Application Submitted", date: "3 days ago", status: "completed", note: "Resume successfully screened" },
        { label: "Resume Screening", date: "2 days ago", status: "completed", note: "Eligibility check passed" },
        { label: "Coding Round", date: "Pending", status: "active", note: "Take mock coding test now" },
        { label: "Technical Interview", date: "TBD", status: "upcoming", note: "Awaiting coding results" },
        { label: "HR Round & Offer", date: "TBD", status: "upcoming", note: "" }
      ],
      coverLetter: "Interested in Cloud Architecture and AWS automation systems."
    }
  ];
  appState.mockInterviews = [
    {
      id: "mock-default-1",
      role: "software_engineer",
      completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      score: 75,
      answersCount: 3
    }
  ];
  appState.codeSubmissions = {
    "dsa-1": { status: "Passed", code: `function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}` }
  };
  appState.currentTab = "login";
  appState.notifications = getInitialNotifications();
  saveState();
}

function getInitialNotifications() {
  return [
    { id: 1, text: "Welcome to SmartPlacement, Alex! Explore active jobs in Jobs & Openings.", read: false, time: "Just now" },
    { id: 2, text: "Amazon Coding Round is pending. Complete your DSA prep to face it.", read: false, time: "3 hours ago" }
  ];
}

function saveState() {
  localStorage.setItem("smart_placement_state", JSON.stringify(appState));
}

// Theme Handlers
function initTheme() {
  const isDark = appState.theme === "dark";
  const html = document.documentElement;
  const themeIcon = document.getElementById("theme-icon");
  
  if (isDark) {
    html.classList.add("dark");
    themeIcon.textContent = "light_mode";
  } else {
    html.classList.remove("dark");
    themeIcon.textContent = "dark_mode";
  }
}

function toggleTheme() {
  const html = document.documentElement;
  const themeIcon = document.getElementById("theme-icon");
  
  if (html.classList.contains("dark")) {
    html.classList.remove("dark");
    themeIcon.textContent = "dark_mode";
    appState.theme = "light";
  } else {
    html.classList.add("dark");
    themeIcon.textContent = "light_mode";
    appState.theme = "dark";
  }
  saveState();
}

// Global Event Setup
function setupGlobalEvents() {
  // Navigation Clicks
  const navIds = ["dashboard", "jobs", "company-profiles", "resume", "applications", "mock-interview", "students", "analytics", "admin-analytics", "profile", "settings"];
  navIds.forEach(id => {
    const el = document.getElementById(`nav-${id}`);
    if (el) {
      el.addEventListener("click", () => {
        router(id);
        closeMobileSidebar();
      });
    }
  });

  // Sidebar New Opening Click
  const sideNewOpeningBtn = document.getElementById("sidebar-new-opening-btn");
  if (sideNewOpeningBtn) {
    sideNewOpeningBtn.addEventListener("click", () => {
      openadminNewOpeningModal();
      closeMobileSidebar();
    });
  }

  // Mobile Menu toggles
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar-btn");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const sidebar = document.getElementById("sidebar");

  if (mobileMenuBtn && sidebar && sidebarBackdrop) {
    mobileMenuBtn.addEventListener("click", () => {
      sidebar.classList.remove("-translate-x-full");
      sidebarBackdrop.classList.remove("hidden");
      setTimeout(() => sidebarBackdrop.classList.add("opacity-100"), 10);
    });
  }

  if (closeSidebarBtn && sidebar && sidebarBackdrop) {
    closeSidebarBtn.addEventListener("click", closeMobileSidebar);
  }

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", closeMobileSidebar);
  }

  // Theme Toggle Button
  const themeBtn = document.getElementById("theme-toggle-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", toggleTheme);
  }

  // Notification Click Trigger
  const notifBtn = document.getElementById("notification-btn");
  const notifDropdown = document.getElementById("notification-dropdown");
  if (notifBtn && notifDropdown) {
    notifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle("hidden");
      appState.notifications.forEach(n => n.read = true);
      const badge = document.getElementById("notification-badge");
      if (badge) badge.classList.add("hidden");
      saveState();
      renderNotifications();
    });
    
    document.addEventListener("click", () => {
      notifDropdown.classList.add("hidden");
    });
  }

  const clearNotifBtn = document.getElementById("clear-notifications");
  if (clearNotifBtn) {
    clearNotifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      appState.notifications = [];
      saveState();
      renderNotifications();
    });
  }

  // Header Profile Sync Click
  const headerProf = document.getElementById("header-profile");
  if (headerProf) {
    headerProf.addEventListener("click", () => {
      if (appState.userRole === "recruiter") {
        router("settings");
      } else {
        router("profile");
      }
    });
  }

  // Reset & Logout Event
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      if (confirm("Reset and logout from portal session?")) {
        cleanupInterviewSession();
        appState.authenticated = false;
        appState.currentTab = "login";
        saveState();
        syncSidebarNavigation();
        router("login");
      }
    });
  }

  // Help Button Alert
  const helpBtn = document.getElementById("help-btn");
  if (helpBtn) {
    helpBtn.addEventListener("click", (e) => {
      e.preventDefault();
      alert("SmartPlacement Support Info:\nEmail: support@smartplacement.edu\nPhone: +1 (555) 019-2834\nOffice hours: Monday to Friday 9:00 AM - 5:00 PM IST");
    });
  }

  // Standard modals bindings
  // Apply Modal Close
  const closeApplyBtn = document.getElementById("close-apply-modal");
  const cancelApplyBtn = document.getElementById("cancel-apply");
  const applyModal = document.getElementById("apply-modal");
  if (closeApplyBtn) closeApplyBtn.addEventListener("click", hideApplyModal);
  if (cancelApplyBtn) cancelApplyBtn.addEventListener("click", hideApplyModal);

  // Apply Form Submission
  const applyForm = document.getElementById("apply-form");
  if (applyForm) {
    applyForm.addEventListener("submit", handleApplySubmit);
  }

  // Advanced Filter Modal Close
  const closeFilterBtn = document.getElementById("close-filter-modal");
  const filterModal = document.getElementById("filter-modal");
  if (closeFilterBtn) closeFilterBtn.addEventListener("click", hideFilterModal);

  // Filter Salary slider value sync
  const salarySlider = document.getElementById("filter-salary");
  const salaryValLabel = document.getElementById("salary-val");
  if (salarySlider && salaryValLabel) {
    salarySlider.addEventListener("input", (e) => {
      salaryValLabel.textContent = e.target.value;
    });
  }

  // Filter Form Submit
  const filterForm = document.getElementById("filter-form");
  if (filterForm) {
    filterForm.addEventListener("submit", handleFilterSubmit);
  }

  // Reset Filters Button
  const resetFiltersBtn = document.getElementById("reset-filters");
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      document.getElementById("filter-salary").value = 10;
      document.getElementById("salary-val").textContent = 10;
      document.getElementById("filter-type-ft").checked = true;
      document.getElementById("filter-type-intern").checked = true;
      document.getElementById("filter-location").value = "All";
      document.getElementById("filter-eligibility").checked = false;
      
      appState.filters = { query: "", minSalary: 10, typeFt: true, typeIntern: true, location: "All", eligibilityOnly: false };
      saveState();
      hideFilterModal();
      renderJobs();
    });
  }
}

function closeMobileSidebar() {
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebar && sidebarBackdrop) {
    sidebar.classList.add("-translate-x-full");
    sidebarBackdrop.classList.remove("opacity-100");
    setTimeout(() => sidebarBackdrop.classList.add("hidden"), 300);
  }
}

function normalizeRouteName(tabName) {
  const route = String(tabName || "").trim().toLowerCase().replace(/\.html$/, "");
  const aliases = {
    "hr": "dashboard",
    "hr-dashboard": "dashboard",
    "hr-dashboard-overview": "dashboard",
    "dashboard-overview": "dashboard",
    "placement-drives": "jobs",
    "placement-drives-management": "jobs",
    "drives": "jobs",
    "admin-drives": "jobs",
    "admin_drives": "jobs",
    "post-new-drive": "jobs",
    "jobs-openings": "jobs",
    "company": "company-profiles",
    "companies": "company-profiles",
    "company-profile": "company-profiles",
    "company-profiles-management": "company-profiles",
    "company-profile-management": "company-profiles",
    "admin-companies": "company-profiles",
    "admin_companies": "company-profiles",
    "candidate-pipeline": "applications",
    "eligible-students": "applications",
    "students": "applications",
    "manage-students": "applications",
    "recruitment-analytics": "analytics",
    "recruitment-analytics-reports": "analytics",
    "recruitment-analytics-and-reports": "analytics",
    "reports": "analytics",
    "admin-reports": "analytics",
    "admin_reports": "analytics",
    "adminanalytics": "admin-analytics",
    "admin_analytics": "admin-analytics"
  };

  return aliases[route] || route;
}

// Router for Tab Navigation
function router(tabName) {
  cleanupInterviewSession();
  tabName = normalizeRouteName(tabName);
  
  if (!appState.authenticated) {
    if (tabName !== "login" && tabName !== "gateway") {
      const urlParams = new URLSearchParams(window.location.search);
      const portalParam = urlParams.get("portal") || urlParams.get("role");
      const hash = window.location.hash;
      if (portalParam || hash) {
        tabName = "login";
      } else {
        tabName = "gateway";
      }
    }
  }
  
  appState.currentTab = tabName;
  saveState();
  syncSidebarNavigation();

  // Update Breadcrumb/Title in header
  const headerTitle = document.getElementById("current-section-title");
  if (headerTitle) {
    const isRecruiter = (appState.userRole === "recruiter");
    const titles = {
      gateway: "Entrance Gateway",
      login: "Authentication Portal",
      dashboard: isRecruiter ? "HR Dashboard" : "Student Dashboard",
      jobs: isRecruiter ? "Placement Drives Management" : "Companies & Openings",
      "company-profiles": "Company Profile Management",
      resume: "Resume Management",
      applications: isRecruiter ? "Eligible Students" : "Applications Tracker",
      "mock-interview": "Mock Interview & Coding Arena",
      analytics: isRecruiter ? "Recruitment Analytics & Reports" : "Eligibility & Growth",
      "admin-analytics": "Admin Analytics",
      profile: isRecruiter ? "Company Profile Management" : "Student Profile",
      settings: "Profile & Settings"
    };
    headerTitle.textContent = titles[tabName] || "Placement Portal";
  }

  // Update Sidebar active state styling
  const navIds = ["dashboard", "jobs", "company-profiles", "resume", "applications", "mock-interview", "analytics", "admin-analytics", "profile", "settings"];
  navIds.forEach(id => {
    const el = document.getElementById(`nav-${id}`);
    if (el) {
      if (id === tabName) {
        el.className = "w-full flex items-center gap-md px-md py-sm rounded-lg transition-all text-primary dark:text-sky-400 font-bold border-r-4 border-primary dark:border-sky-500 bg-primary/5 dark:bg-sky-500/10 text-left relative";
      } else {
        el.className = "w-full flex items-center gap-md px-md py-sm rounded-lg transition-colors text-on-surface-variant dark:text-slate-400 hover:bg-surface-container-high dark:hover:bg-slate-800 text-left";
      }
    }
  });

  // Mount views dynamically into app-content
  const mountPoint = document.getElementById("app-content");
  if (!mountPoint) return;

  // Add active page transition animation
  mountPoint.style.animation = "none";
  void mountPoint.offsetHeight; // trigger reflow
  mountPoint.style.animation = "fadeInSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";

  const isRecruiter = (appState.userRole === "recruiter");
  const validTabs = ["gateway", "login", "dashboard", "jobs", "company-profiles", "resume", "applications", "mock-interview", "analytics", "admin-analytics", "profile", "settings"];
  if (!validTabs.includes(tabName)) {
    tabName = isRecruiter ? "dashboard" : "dashboard";
    appState.currentTab = tabName;
    saveState();
  }

  switch (tabName) {
    case "dashboard":
      if (isRecruiter) renderHRDashboard(mountPoint);
      else renderDashboard(mountPoint);
      break;
    case "jobs":
      if (isRecruiter) renderPlacementDrivesManagement(mountPoint);
      else renderJobs(mountPoint);
      break;
    case "company-profiles":
      if (isRecruiter) renderCompanyProfileManagement(mountPoint);
      else renderJobs(mountPoint);
      break;
    case "resume":
      renderResumeManagement(mountPoint);
      break;
    case "applications":
      if (isRecruiter) renderEligibleStudentsManager(mountPoint);
      else renderApplications(mountPoint);
      break;
    case "mock-interview":
      if (isRecruiter) {
        mountPoint.innerHTML = `
          <div class="p-xl text-center glass-card rounded-2xl max-w-lg mx-auto mt-xl space-y-md">
            <span class="material-symbols-outlined text-primary text-5xl">psychology</span>
            <h3 class="font-bold text-lg">Mock Interview Hub</h3>
            <p class="text-xs text-on-surface-variant">The AI Mock Interview drives panel is active. Students are currently practicing speech and coding rounds. Schedule drive analytics will show here.</p>
          </div>
        `;
      } else {
        renderMockInterview(mountPoint);
      }
      break;
    case "analytics":
      if (isRecruiter) {
        renderRecruitmentAnalyticsReports(mountPoint);
      } else {
        renderAnalytics(mountPoint);
      }
      break;
    case "admin-analytics":
      if (isRecruiter) renderAdminAnalytics(mountPoint);
      else renderAnalytics(mountPoint);
      break;
    case "profile":
      if (isRecruiter) renderCompanyProfileManagement(mountPoint);
      else renderStudentProfileTab(mountPoint);
      break;
    case "settings":
      renderSettings(mountPoint);
      break;
    default:
      router("dashboard");
  }
}

// Synchronize Header profile information
function renderHeaderProfile() {
  const avatar = document.getElementById("header-avatar");
  const username = document.getElementById("header-username");
  const subtitle = document.getElementById("header-subtitle");
  
  if (avatar && appState.user.avatar) avatar.src = appState.user.avatar;
  if (username) username.textContent = appState.user.name;
  if (subtitle) subtitle.textContent = `${appState.user.branch} ${appState.user.batch}`;
}

// Render dynamic notifications dropdown list
function renderNotifications() {
  const list = document.getElementById("notifications-list");
  const badge = document.getElementById("notification-badge");
  
  if (!list) return;

  const unreadCount = appState.notifications.filter(n => !n.read).length;
  if (badge) {
    if (unreadCount > 0) {
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }

  if (appState.notifications.length === 0) {
    list.innerHTML = `
      <div class="px-md py-lg text-center text-on-surface-variant dark:text-slate-400 text-xs">
        No new notifications
      </div>
    `;
    return;
  }

  list.innerHTML = appState.notifications.map(n => `
    <div class="px-md py-sm border-b border-outline-variant/10 dark:border-slate-700/50 hover:bg-surface-container-low dark:hover:bg-slate-700 transition-colors flex items-start gap-sm">
      <div class="w-2 h-2 mt-1.5 rounded-full ${n.read ? 'bg-transparent' : 'bg-primary dark:bg-sky-400'} flex-shrink-0"></div>
      <div class="flex-1">
        <p class="text-xs text-on-surface dark:text-slate-200 leading-tight">${n.text}</p>
        <span class="text-[9px] text-on-surface-variant dark:text-slate-400">${n.time}</span>
      </div>
    </div>
  `).join("");
}

// Helper: check profile completeness rating
function calculateProfileCompleteness() {
  let score = 0;
  const user = appState.user;
  if (user.name) score += 20;
  if (user.email) score += 20;
  if (user.branch && user.cgpa) score += 20;
  if (user.skills && user.skills.length > 0) score += 20;
  if (user.resumeName) score += 20;
  return score;
}

// -------------------------------------------------------------
// TAB 1: RENDER DASHBOARD
// -------------------------------------------------------------
function renderDashboard(container) {
  // Determine hours for dynamic greeting
  const hr = new Date().getHours();
  let greetingStr = "Welcome back";
  if (hr < 12) greetingStr = "Good morning";
  else if (hr < 17) greetingStr = "Good afternoon";
  else greetingStr = "Good evening";

  const totalApplications = appState.applications.length;
  const compPercentage = calculateProfileCompleteness();

  // Active matching opportunities count: jobs user is eligible for and hasn't applied to
  const matchingJobsCount = SmartData.INITIAL_JOBS.filter(job => {
    const cgpaMatches = appState.user.cgpa >= job.cgpaCutoff;
    const branchMatches = job.branches.includes(appState.user.branch);
    const notApplied = !appState.applications.some(a => a.jobId === job.id);
    return cgpaMatches && branchMatches && notApplied;
  }).length;

  // Placement Prediction: High Chance if CGPA >= 8.2 and solved at least 1 DSA
  const solvedChallenges = Object.keys(appState.codeSubmissions).length;
  let predictionText = "High Chance";
  let predictionDesc = "Based on your technical scores and interview performance, you are likely to land a role in <strong>Tier 1 Tech Companies</strong>.";
  if (appState.user.cgpa < 8.0) {
    predictionText = "Needs Practice";
    predictionDesc = "Boost your cumulative CGPA and complete more DSA playground tests to unlock Tier 1 prediction scores.";
  } else if (solvedChallenges === 0) {
    predictionText = "Moderate Chance";
    predictionDesc = "Your CGPA meets key cutoffs! Solve at least one DSA challenge in the Coding Arena to unlock Tier 1 prediction ratings.";
  }

  // Get active notification count
  const unreadCount = appState.notifications.filter(n => !n.read).length;

  // Applied Companies Overview (Netflix, Salesforce, Amazon, Tesla or actual applications)
  let appliedCompaniesHtml = "";
  let renderAppsList = [...appState.applications];
  
  if (renderAppsList.length === 0) {
    // Falls back to user's mockup default dataset if no active applications submitted yet
    const fallbackApps = [
      { company: "Netflix", title: "Cloud Architect", logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuDggH5VCgaeHo2IPq0kekcdCjyOL_pIh-0QolV6hZMnHFh-1q4PSgWiTL1koMV6VnLf7LPq4IMEonT6T0HCq-GAedipsomu8CClqmQ6PDrqlkalLKDVIFo6CuvSZPanHdS4TySjt-CJ-u5i0Skyn4eT8Y5WyQZpaRZQVuctdY1MBAyLup5TafSFt18o3nSaFy2lwczQTXjBqoG3_qP97hkdlxKXM04tnBYNJuNsO_3Krotx52Fdhh1yAEvAXu9kd873eNqydzZZZMI", status: "SHORTLISTED", progress: 75, statusText: "Step 3 of 4 completed", borderClass: "hover:border-secondary" },
      { company: "Salesforce", title: "Full Stack Developer", logo: "https://lh3.googleusercontent.com/aida-public/AB6AXu-r154uqe3nytTLydrRUxmg79dn8ZXsskmg7ffTA4bZjbtgc18Zq2m5PHbKBaFilKy04ugdHWdgwtf3OpIaUaNacLA3xRkhWkzrC8njGLSC-4LkRh5-mL1DDPv2KepnvF456-MaTp7yGvXGypqtJH_04Pt8qLRscDEOcNOvpcFF8O5cv8V5bsVLd-hncrF2qjUXdzwxAi4WEC8LNOiAJHST3JGFwxbVuJBTSzBuX-MBjm4we-Rz3R-dAJ8HpkitwsQxZWjfRr3TjQ", status: "UNDER REVIEW", progress: 30, statusText: "Step 1 of 4 completed", borderClass: "hover:border-primary" },
      { company: "Amazon", title: "ML Engineer", logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuCVQ8huIZzb2IBEx2RsID7IqgukiNYS9pO5FypiaBdlwKM67A5tRubS4xj7OWm1SbVed6wVhwcnSIb0KCp4ryNCCr8t38DXB7ZZjzukqZq0poG2_ZDxUMH9nkgWkslcvzfRxO_FyqbEsertNc-Mlvc1ZN97luPKs8JKYyr-9VaWmJnAfJBfSF1ESr4Sc6AAdfzlBor2fIrKhy0Uauk-rOJX_HTCPskSnXOeLsqu-C8VCBYpXUQc8-WuuSstxCKy1ewaIBIbXCoy4ww", status: "INTERVIEWING", progress: 90, statusText: "Final Stage", borderClass: "hover:border-secondary" },
      { company: "Tesla", title: "Control Systems", logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuD17Tm7TLwuy9g0N3WkQpguWqjdbQxDNRIOHYQGSrADibVi-Bs1uG8-SNjYRKNiT84uMI11Qneaf7YCCK2PFLqLuSyJTbUJUh0gODgQbCwrPi33UJVNErDWCXn_cHUXlZGkfho9cXNl6kDS1o6Ba_oblPaLKDCgt8LKcnwr2cNmGmDK60PyYspNFXU7sEv2H_Ed6AL70pAwT2weaSZY021A0CIxZQ9_OxZri-SES7XplDHhoDQ7i47AGdurilXEVlkAYVfjKnOGeU4", status: "REJECTED", progress: 100, statusText: "Better luck next time!", borderClass: "hover:border-error" }
    ];
    
    appliedCompaniesHtml = fallbackApps.map(app => {
      let badgeColor = "bg-primary-container/10 text-primary";
      let barColor = "bg-primary";
      if (app.status === "SHORTLISTED" || app.status === "INTERVIEWING") {
        badgeColor = "bg-secondary-container/30 text-secondary dark:text-sky-400";
        barColor = "bg-secondary dark:bg-sky-400";
      } else if (app.status === "REJECTED") {
        badgeColor = "bg-error-container text-error";
        barColor = "bg-error";
      }
      return `
        <div class="p-md rounded-xl border border-outline-variant/30 dark:border-slate-800 ${app.borderClass} transition-all">
          <div class="flex justify-between items-start mb-md">
            <div class="w-10 h-10 bg-surface-container dark:bg-slate-700 rounded-lg flex items-center justify-center p-1">
              <img src="${app.logo}" alt="${app.company}" class="w-6 h-6 object-contain"/>
            </div>
            <span class="${badgeColor} px-sm py-xs rounded-full text-[10px] font-extrabold uppercase tracking-wider">${app.status}</span>
          </div>
          <h4 class="font-bold text-sm text-on-surface dark:text-slate-200">${app.company}</h4>
          <p class="text-xs text-on-surface-variant dark:text-slate-400 mb-md">${app.title}</p>
          <div class="w-full bg-surface-container dark:bg-slate-700 rounded-full h-1">
            <div class="${barColor} h-full rounded-full" style="width: ${app.progress}%"></div>
          </div>
          <p class="text-[10px] text-on-surface-variant dark:text-slate-400 mt-sm font-semibold">${app.statusText}</p>
        </div>
      `;
    }).join("");
  } else {
    // Render actual dynamic user applied positions
    appliedCompaniesHtml = renderAppsList.slice(0, 4).map(app => {
      const job = SmartData.INITIAL_JOBS.find(j => j.id === app.jobId);
      if (!job) return "";
      
      let progress = 20;
      let statusText = "Step 1 of 5 completed";
      let statusBadge = "SUBMITTED";
      let badgeColor = "bg-primary-container/10 text-primary";
      let barColor = "bg-primary";
      let borderClass = "hover:border-primary";

      if (app.status === "Resume Screening") {
        progress = 40;
        statusText = "Step 2 of 5 completed";
        statusBadge = "SCREENING";
      } else if (app.status === "Coding Round") {
        progress = 60;
        statusText = "Step 3 of 5 completed";
        statusBadge = "CODING ROUND";
        badgeColor = "bg-secondary-container/30 text-secondary dark:text-sky-400";
        barColor = "bg-secondary dark:bg-sky-400";
        borderClass = "hover:border-secondary";
      } else if (app.status === "Technical Interview" || app.status === "HR Round") {
        progress = 80;
        statusText = "Step 4 of 5 completed";
        statusBadge = "INTERVIEWING";
        badgeColor = "bg-secondary-container/30 text-secondary dark:text-sky-400";
        barColor = "bg-secondary dark:bg-sky-400";
        borderClass = "hover:border-secondary";
      } else if (app.status === "Offered") {
        progress = 100;
        statusText = "Offer letter generated!";
        statusBadge = "OFFERED";
        badgeColor = "bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400";
        barColor = "bg-green-600 dark:bg-green-450";
        borderClass = "hover:border-green-500";
      } else if (app.status === "Rejected") {
        progress = 100;
        statusText = "Better luck next time!";
        statusBadge = "REJECTED";
        badgeColor = "bg-error-container text-error";
        barColor = "bg-error";
        borderClass = "hover:border-error";
      }

      return `
        <div class="p-md rounded-xl border border-outline-variant/30 dark:border-slate-800 ${borderClass} transition-all">
          <div class="flex justify-between items-start mb-md">
            <div class="w-10 h-10 bg-white border border-outline-variant/20 dark:border-slate-700 rounded-lg flex items-center justify-center p-1">
              <img src="${job.logo}" alt="${job.company}" class="w-6 h-6 object-contain"/>
            </div>
            <span class="${badgeColor} px-sm py-xs rounded-full text-[10px] font-extrabold uppercase tracking-wider">${statusBadge}</span>
          </div>
          <h4 class="font-bold text-sm text-on-surface dark:text-slate-200">${job.company}</h4>
          <p class="text-xs text-on-surface-variant dark:text-slate-400 mb-md">${job.title}</p>
          <div class="w-full bg-surface-container dark:bg-slate-700 rounded-full h-1">
            <div class="${barColor} h-full rounded-full" style="width: ${progress}%"></div>
          </div>
          <p class="text-[10px] text-on-surface-variant dark:text-slate-400 mt-sm font-semibold">${statusText}</p>
        </div>
      `;
    }).join("");
  }

  // Render dynamic upcoming interviews
  let interviewsHtml = "";
  const activeInterviews = appState.applications.filter(a => a.status === "Technical Interview" || a.status === "HR Round");
  if (activeInterviews.length === 0) {
    interviewsHtml = `
      <!-- Interview Card 1 (Atlassian) -->
      <div class="min-w-[280px] bg-surface-container-low dark:bg-slate-850 p-md rounded-xl border border-outline-variant/30 dark:border-slate-850 flex items-center gap-md">
        <div class="w-12 h-12 rounded-lg bg-white flex items-center justify-center shadow-sm p-1">
          <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAe3tL8R3YVwdMfzw4I_dz9N1zVXgYk0uifY8UIIdlKNU9FNbWaaQTRFjqxBp4NlmolOVmx8gGU_tTclpLgZffxgPf7oBQ134JQFv89o-3XgstjkOtYKuQNqlmhAeTXY9k5zWf_n8oOUJwHACW_8fTc4hea7MIhCf3Wdtz-DhRX6l7mupKcdMTv8-zPvygVaeTOASKaS6v9YcX4OlIbtqD-NKCckQ6LgXpAIdEPlO0aO0Szr8wGLuOnKr7KHpBSjyidIIwU4GubQKs" alt="Atlassian" class="w-8 h-8 object-contain"/>
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="font-bold text-xs text-on-surface dark:text-slate-200">Atlassian</h4>
          <p class="text-[11px] text-on-surface-variant dark:text-slate-400 truncate">Technical Round &bull; 10:00 AM</p>
          <div class="flex items-center gap-xs mt-xs text-[10px] text-primary dark:text-sky-400 font-bold">
            <span class="material-symbols-outlined text-[12px]">videocam</span>
            Virtual Mode
          </div>
        </div>
        <div class="bg-primary-fixed dark:bg-sky-950 text-on-primary-fixed dark:text-sky-450 px-sm py-xs rounded text-center min-w-[50px]">
          <div class="text-[8px] uppercase font-bold">Oct</div>
          <div class="text-base font-black">24</div>
        </div>
      </div>
      <!-- Interview Card 2 (Stripe) -->
      <div class="min-w-[280px] bg-surface-container-low dark:bg-slate-850 p-md rounded-xl border border-outline-variant/30 dark:border-slate-850 flex items-center gap-md">
        <div class="w-12 h-12 rounded-lg bg-white flex items-center justify-center shadow-sm p-1">
          <img src="https://images.ctfassets.net/fzn2n1vfec12/1899131649/bc60d62153cb42da700e1236fd28d11c/stripe-logo-blue.png" alt="Stripe" class="w-8 h-8 object-contain"/>
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="font-bold text-xs text-on-surface dark:text-slate-200">Stripe</h4>
          <p class="text-[11px] text-on-surface-variant dark:text-slate-400 truncate">System Design &bull; 2:30 PM</p>
          <div class="flex items-center gap-xs mt-xs text-[10px] text-tertiary dark:text-orange-400 font-bold">
            <span class="material-symbols-outlined text-[12px]">location_on</span>
            In-Office
          </div>
        </div>
        <div class="bg-surface-variant dark:bg-slate-700 text-on-surface-variant dark:text-slate-300 px-sm py-xs rounded text-center min-w-[50px]">
          <div class="text-[8px] uppercase font-bold">Oct</div>
          <div class="text-base font-black">26</div>
        </div>
      </div>
    `;
  } else {
    interviewsHtml = activeInterviews.map(app => {
      const job = SmartData.INITIAL_JOBS.find(j => j.id === app.jobId);
      if (!job) return "";
      const interviewDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const day = interviewDate.getDate();
      const monthStr = interviewDate.toLocaleDateString("en-US", { month: "short" });
      return `
        <div class="min-w-[280px] bg-surface-container-low dark:bg-slate-850 p-md rounded-xl border border-outline-variant/30 dark:border-slate-850 flex items-center gap-md">
          <div class="w-12 h-12 rounded-lg bg-white flex items-center justify-center shadow-sm p-1">
            <img src="${job.logo}" alt="${job.company}" class="w-8 h-8 object-contain"/>
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="font-bold text-xs text-on-surface dark:text-slate-200">${job.company}</h4>
            <p class="text-[11px] text-on-surface-variant dark:text-slate-400 truncate">${app.status} &bull; 11:00 AM</p>
            <div class="flex items-center gap-xs mt-xs text-[10px] text-primary dark:text-sky-400 font-bold">
              <span class="material-symbols-outlined text-[12px]">videocam</span>
              Teams Meeting
            </div>
          </div>
          <div class="bg-primary-fixed dark:bg-sky-950 text-on-primary-fixed dark:text-sky-450 px-sm py-xs rounded text-center min-w-[50px]">
            <div class="text-[8px] uppercase font-bold">${monthStr}</div>
            <div class="text-base font-black">${day}</div>
          </div>
        </div>
      `;
    }).join("");
  }

  // Renders dynamic notification list
  const recentNotifs = appState.notifications.slice(0, 3);
  let notifsHtml = "";
  if (recentNotifs.length === 0) {
    notifsHtml = `
      <div class="text-center py-lg text-on-surface-variant dark:text-slate-400 text-xs italic">
        No active notifications.
      </div>
    `;
  } else {
    notifsHtml = recentNotifs.map(n => {
      let icon = "notifications";
      let iconColor = "text-primary dark:text-sky-400";
      let bg = "bg-primary-container/10 dark:bg-sky-500/10";
      
      if (n.text.includes("shortlisted") || n.text.includes("Congratulations")) {
        icon = "verified";
        iconColor = "text-green-600 dark:text-green-400";
        bg = "bg-green-500/10";
      } else if (n.text.includes("rescheduled") || n.text.includes("Interview")) {
        icon = "event_repeat";
        iconColor = "text-tertiary dark:text-orange-400";
        bg = "bg-tertiary-container/10";
      }
      
      return `
        <div class="flex gap-md p-sm rounded-lg hover:bg-surface-container dark:hover:bg-slate-750 transition-colors cursor-pointer border-l-4 border-primary dark:border-sky-500">
          <div class="w-10 h-10 rounded-full ${bg} flex items-center justify-center flex-shrink-0 text-center ${iconColor}">
            <span class="material-symbols-outlined text-[20px]">${icon}</span>
          </div>
          <div class="min-w-0 flex-1">
            <h5 class="font-bold text-xs text-on-surface dark:text-slate-200 truncate">${n.text.substring(0, 20)}...</h5>
            <p class="text-xs text-on-surface-variant dark:text-slate-400 line-clamp-2">${n.text}</p>
            <span class="text-[10px] text-outline dark:text-slate-450 mt-xs block">${n.time}</span>
          </div>
        </div>
      `;
    }).join("");
  }

  container.innerHTML = `
    <div class="p-xl space-y-xl max-w-7xl mx-auto w-full overflow-y-auto">
      
      <!-- Welcome Section -->
      <section class="mb-lg">
        <div class="glass-card p-xl rounded-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-lg">
          <div class="relative z-10 space-y-sm">
            <h2 class="font-extrabold text-2xl text-primary dark:text-sky-400">Welcome back, ${appState.user.name}</h2>
            <p class="text-sm text-on-surface-variant dark:text-slate-350 max-w-xl">
              Your profile is looking great! You have ${matchingJobsCount} active matching opportunities today and an interview scheduled for tomorrow.
            </p>
            <div class="mt-lg flex gap-md pt-sm">
              <button onclick="router('settings')" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-lg py-md rounded-xl font-bold text-xs hover:opacity-90 transition-all flex items-center gap-sm shadow-md shadow-primary/10">
                <span class="material-symbols-outlined text-[18px]">edit_note</span>
                Complete Profile
              </button>
              <button onclick="router('analytics')" class="bg-secondary-container dark:bg-sky-900/30 text-on-secondary-container dark:text-sky-400 px-lg py-md rounded-xl font-bold text-xs hover:opacity-90 transition-all">
                View Analytics
              </button>
            </div>
          </div>
          <div class="hidden md:block w-40 h-40 relative z-10 mr-lg">
            <div class="absolute inset-0 bg-primary-container/10 rounded-full animate-pulse"></div>
            <div class="absolute inset-4 bg-primary-container/20 rounded-full animate-bounce" style="animation-duration: 3s;"></div>
            <div class="absolute inset-0 flex items-center justify-center">
              <span class="material-symbols-outlined text-[72px] text-primary dark:text-sky-400" style="font-variation-settings: 'FILL' 1;">rocket_launch</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats & Action Bento Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-lg">
        
        <!-- Readiness & Prediction (Bento Style, 8 cols) -->
        <div class="lg:col-span-8 space-y-lg flex flex-col justify-between">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-lg">
            <!-- Readiness Score Card -->
            <div class="glass-card p-lg rounded-2xl flex items-center gap-lg">
              <div class="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                <div class="donut-chart w-full h-full flex items-center justify-center" style="background: conic-gradient(${appState.theme === 'dark' ? '#38bdf8' : '#0052cc'} 0% ${compPercentage}%, ${appState.theme === 'dark' ? '#334155' : '#e1e2e4'} ${compPercentage}% 100%)">
                  <div class="bg-white dark:bg-slate-800 w-20 h-20 rounded-full flex flex-col items-center justify-center">
                    <span class="font-extrabold text-xl text-on-surface dark:text-slate-100">${compPercentage}%</span>
                    <span class="text-[9px] text-outline font-bold uppercase tracking-wider">READY</span>
                  </div>
                </div>
              </div>
              <div class="min-w-0">
                <h3 class="font-bold text-sm text-on-surface dark:text-slate-200 mb-xs truncate">Placement Readiness</h3>
                <p class="text-xs text-on-surface-variant dark:text-slate-400 mb-xs">Top 5% of your batch. Hone your profile skills!</p>
                <div class="flex items-center gap-xs text-secondary dark:text-sky-400 font-bold text-[11px]">
                  <span class="material-symbols-outlined text-[14px]">trending_up</span>
                  <span>+2% this week</span>
                </div>
              </div>
            </div>

            <!-- Prediction Card -->
            <div class="glass-card p-lg rounded-2xl flex flex-col justify-between">
              <div class="flex justify-between items-start">
                <h3 class="font-bold text-sm text-on-surface dark:text-slate-200">Placement Prediction</h3>
                <span class="bg-secondary-container dark:bg-sky-950 text-on-secondary-container dark:text-sky-400 px-sm py-xs rounded-full font-bold text-[9px] uppercase tracking-wider">${predictionText}</span>
              </div>
              <div class="mt-md space-y-sm">
                <p class="text-xs text-on-surface-variant dark:text-slate-400 leading-relaxed">${predictionDesc}</p>
                <div class="flex -space-x-2 overflow-hidden">
                  <img class="w-7 h-7 rounded-full border-2 border-white dark:border-slate-800" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB2ID7O8-grUHLvKWw3A_i_xkwBHmcHxoNJUo6LNWQBJb1roAb7KcoUYtUVYRg9bRYT_Ok_iGllnHuIYRU41S_Ps5nYcKm0-XONWkHyKXUS5hTm4hLORz2r45q7g1JbR3k9IQf0M5zDbwSMRpcujYQBCJfh3xQtG_HzzXK_0DCNwG9pjYwyxpVnMRtXMKaYAznvDYRLz7FiF4uTsebcIIuHO43sAW6fbpEDMbktJ4lwoEQe4akmT2z097SjJNRzmjNnsaRfE6f9pvE" alt="Google"/>
                  <img class="w-7 h-7 rounded-full border-2 border-white dark:border-slate-800" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAo5fc036cdWiEuuoNPJ0L6fGEII_pSH9XDSt0dftIzzbYAOHDa4b3mKQ7kQXmHLkKq-sZfZARq0OcLKBO5F7kCcxdL5BGsgyHTmdtuzO3tXCXVxqpcU_QhBRL2BafXXa3Guvp6CjVG30tsZzMRBo-U4DQTPtwXbTno2S71tJ8TDPljRO4DVeolPFr0QkA4I3cP78BH5poXDV_k4lW8OSU6wPWhGUo746doEc0CojwEnop6fTbe3zDy7MRY3j6gEARefrtmKJHS8y8" alt="GS"/>
                  <img class="w-7 h-7 rounded-full border-2 border-white dark:border-slate-800" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAg_o_oDmCY-EpYQ7zhLIluwuug6reP5G41F_jO6sPImKDa-qg-6peNHRhaN2BPh9T5wb6UzSNsIganC7tp42KtukkzW7elFq3nzCO90OVlnuklJs-sXwym7BOGJsRyjzhsMHk5XNRnrs9U6yGoGlGJT_I5Oe4j-drUhRDyDr-sRe1Pmg7I-MPAHr2tj_-2q93izwLVZ2BmM05c06KHen6UdPIFDOWALktMg95v1qkMo6G8ouj0_X3hq9YKNBou8Zhhdwa6RCTu-Ok" alt="MS"/>
                  <div class="w-7 h-7 rounded-full bg-surface-container-highest dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center text-[9px] font-bold text-on-surface dark:text-slate-200">+12</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Upcoming Interviews -->
          <div class="glass-card p-lg rounded-2xl">
            <div class="flex justify-between items-center mb-md">
              <h3 class="font-bold text-sm text-on-surface dark:text-slate-200">Upcoming Interviews</h3>
              <button onclick="router('applications')" class="text-xs text-primary dark:text-sky-400 font-bold hover:underline">View Tracker</button>
            </div>
            <div class="flex gap-lg overflow-x-auto pb-sm custom-scrollbar">
              ${interviewsHtml}
            </div>
          </div>
        </div>

        <!-- Notifications & Feed (Bento Style, 4 cols) -->
        <div class="lg:col-span-4 flex flex-col">
          <div class="glass-card p-lg rounded-2xl flex-1 flex flex-col justify-between">
            <div>
              <div class="flex justify-between items-center mb-lg">
                <h3 class="font-bold text-sm text-on-surface dark:text-slate-200">Notifications Feed</h3>
                ${unreadCount > 0 ? `<span class="w-5 h-5 bg-error text-on-error rounded-full flex items-center justify-center text-[9px] font-bold">${unreadCount}</span>` : ''}
              </div>
              <div class="space-y-sm overflow-y-auto max-h-[260px] pr-xs custom-scrollbar">
                ${notifsHtml}
              </div>
            </div>
            <button onclick="markAllNotificationsAsRead()" class="w-full mt-lg py-sm text-center font-bold text-xs text-primary dark:text-sky-400 hover:bg-primary/5 dark:hover:bg-sky-500/5 rounded-xl transition-colors">Mark all as read</button>
          </div>
        </div>

      </div>

      <!-- Applied Companies Overview & Quick Actions -->
      <div class="mt-lg grid grid-cols-1 lg:grid-cols-12 gap-lg">
        
        <!-- Applied Companies (Main Area, 9 cols) -->
        <div class="lg:col-span-9 glass-card p-lg rounded-2xl">
          <div class="flex justify-between items-center mb-lg">
            <h3 class="font-bold text-sm text-on-surface dark:text-slate-200">Applied Companies Overview</h3>
            <div class="flex gap-sm text-[10px] font-bold text-on-surface-variant dark:text-slate-450 uppercase tracking-wider">
              <span class="flex items-center gap-xs"><span class="w-2.5 h-2.5 rounded-full bg-secondary dark:bg-sky-400"></span> Active Stage</span>
              <span class="flex items-center gap-xs"><span class="w-2.5 h-2.5 rounded-full bg-primary dark:bg-slate-500"></span> Pending Review</span>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-md">
            ${appliedCompaniesHtml}
          </div>
        </div>

        <!-- Quick Actions (Side Area, 3 cols) -->
        <div class="lg:col-span-3 flex flex-col gap-md">
          <button onclick="router('settings')" class="glass-card p-lg rounded-2xl flex items-center gap-md hover:bg-primary-container dark:hover:bg-sky-500 hover:text-on-primary-container dark:hover:text-slate-900 group transition-all text-left">
            <div class="p-sm rounded-lg bg-primary-container dark:bg-sky-550/20 text-on-primary-container dark:text-sky-400 group-hover:bg-white/20">
              <span class="material-symbols-outlined">upload_file</span>
            </div>
            <div>
              <span class="block font-bold text-xs text-on-surface dark:text-slate-200 group-hover:text-white dark:group-hover:text-slate-900">Upload Resume</span>
              <span class="text-[10px] text-on-surface-variant dark:text-slate-400 group-hover:text-white/80 dark:group-hover:text-slate-900/85">Sync latest achievements</span>
            </div>
          </button>

          <button onclick="router('mock-interview')" class="glass-card p-lg rounded-2xl flex items-center gap-md hover:bg-primary-container dark:hover:bg-sky-500 hover:text-on-primary-container dark:hover:text-slate-900 group transition-all text-left">
            <div class="p-sm rounded-lg bg-primary-container dark:bg-sky-550/20 text-on-primary-container dark:text-sky-400 group-hover:bg-white/20">
              <span class="material-symbols-outlined">psychology</span>
            </div>
            <div>
              <span class="block font-bold text-xs text-on-surface dark:text-slate-200 group-hover:text-white dark:group-hover:text-slate-900">AI Mock Practice</span>
              <span class="text-[10px] text-on-surface-variant dark:text-slate-400 group-hover:text-white/80 dark:group-hover:text-slate-900/85">Face webcam simulations</span>
            </div>
          </button>
        </div>

      </div>
    </div>
  `;
}

function markAllNotificationsAsRead() {
  appState.notifications.forEach(n => n.read = true);
  saveState();
  renderNotifications();
  router('dashboard'); // Refresh
  showToast("All notifications marked as read.");
}

// -------------------------------------------------------------
// TAB 2: RENDER JOBS & SEARCH & FILTERS
// -------------------------------------------------------------
function renderJobs(container) {
  if (!container) {
    container = document.getElementById("app-content");
  }
  if (!container) return;

  // Render search panel and chips layout
  container.innerHTML = `
    <!-- Search & Filter Section -->
    <section class="px-xl py-lg bg-surface-container-lowest/50 dark:bg-slate-900/30 sticky top-0 z-30 border-b border-outline-variant/10 dark:border-slate-800/50 backdrop-blur-md">
      <div class="max-w-7xl mx-auto space-y-md">
        <div class="flex flex-col md:flex-row gap-md items-center">
          <div class="relative flex-1 group w-full">
            <span class="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary dark:group-focus-within:text-sky-400 transition-colors">search</span>
            <input id="job-search-input" class="w-full bg-surface-container-low dark:bg-slate-800 border-none rounded-xl py-md pl-[52px] pr-md focus:ring-2 focus:ring-primary dark:focus:ring-sky-500 focus:bg-surface-container-lowest dark:focus:bg-slate-750 transition-all font-body-md text-body-md text-on-surface dark:text-slate-100 placeholder-slate-450 dark:placeholder-slate-400" placeholder="Search by company, role, or technology..." type="text"/>
          </div>
          <button id="advanced-filters-btn" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-xl py-md rounded-xl font-body-md font-bold hover:bg-primary-container dark:hover:bg-sky-400 transition-all flex items-center gap-sm shadow-md shadow-primary/10">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">filter_list</span>
            Advanced Filters
          </button>
        </div>
        <!-- Filter Chips -->
        <div class="flex flex-wrap gap-sm items-center">
          <span class="font-label-md text-label-md text-on-surface-variant dark:text-slate-400 mr-xs">Active Filters:</span>
          <div id="active-chips" class="flex flex-wrap gap-xs">
            <!-- Loaded dynamically -->
          </div>
          <button id="clear-all-filters" class="font-label-md text-label-md text-primary dark:text-sky-400 hover:underline transition-all">Clear All</button>
        </div>
      </div>
    </section>

    <!-- Company Cards Grid -->
    <section class="flex-1 px-xl pb-xl pt-md">
      <div class="max-w-7xl mx-auto flex flex-col justify-between h-full">
        <div id="jobs-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          <!-- Card items loaded dynamically -->
        </div>

        <!-- Pagination -->
        <div id="jobs-pagination" class="mt-xl flex items-center justify-between py-md border-t border-outline-variant/20 dark:border-slate-800">
          <!-- Paginated details loaded dynamically -->
        </div>
      </div>
    </section>

    <!-- Stats Summary Footer (Subtle) -->
    <footer class="px-xl py-md bg-surface-container-high/20 dark:bg-slate-800/10 border-t border-outline-variant/20 dark:border-slate-800">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row gap-lg justify-around text-center md:text-left">
        <div class="flex items-center justify-center md:justify-start gap-md">
          <div class="w-10 h-10 rounded-full bg-secondary-container/30 dark:bg-slate-700/50 flex items-center justify-center text-secondary dark:text-sky-400">
            <span class="material-symbols-outlined">apartment</span>
          </div>
          <div>
            <p class="font-bold text-lg text-on-surface dark:text-slate-200 leading-none">240+</p>
            <p class="text-[9px] text-on-surface-variant dark:text-slate-400 uppercase tracking-widest mt-1">Active admins</p>
          </div>
        </div>
        <div class="flex items-center justify-center md:justify-start gap-md">
          <div class="w-10 h-10 rounded-full bg-primary-container/20 dark:bg-sky-500/10 flex items-center justify-center text-primary dark:text-sky-400">
            <span class="material-symbols-outlined">trending_up</span>
          </div>
          <div>
            <p class="font-bold text-lg text-on-surface dark:text-slate-200 leading-none">18.5 LPA</p>
            <p class="text-[9px] text-on-surface-variant dark:text-slate-400 uppercase tracking-widest mt-1">Average Package</p>
          </div>
        </div>
        <div class="flex items-center justify-center md:justify-start gap-md">
          <div class="w-10 h-10 rounded-full bg-green-100 dark:bg-green-500/10 flex items-center justify-center text-green-700 dark:text-green-400">
            <span class="material-symbols-outlined">verified</span>
          </div>
          <div>
            <p class="font-bold text-lg text-on-surface dark:text-slate-200 leading-none">92%</p>
            <p class="text-[9px] text-on-surface-variant dark:text-slate-400 uppercase tracking-widest mt-1">Placed Ratio</p>
          </div>
        </div>
      </div>
    </footer>
  `;

  // Bind local filter events
  const searchInput = document.getElementById("job-search-input");
  if (searchInput) {
    searchInput.value = appState.filters.query;
    searchInput.addEventListener("input", (e) => {
      appState.filters.query = e.target.value;
      appState.currentPage = 1; // Reset to page 1
      saveState();
      updateFilteredJobs();
    });
  }

  const advancedBtn = document.getElementById("advanced-filters-btn");
  if (advancedBtn) {
    advancedBtn.addEventListener("click", showFilterModal);
  }

  const clearAllBtn = document.getElementById("clear-all-filters");
  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", () => {
      appState.filters = { query: "", minSalary: 10, typeFt: true, typeIntern: true, location: "All", eligibilityOnly: false };
      if (searchInput) searchInput.value = "";
      saveState();
      updateFilteredJobs();
    });
  }

  // Initial update rendering
  updateFilteredJobs();
}

// Search and filter algorithms to build the jobs cards
function updateFilteredJobs() {
  const grid = document.getElementById("jobs-grid");
  const pagination = document.getElementById("jobs-pagination");
  const activeChips = document.getElementById("active-chips");
  
  if (!grid) return;

  const f = appState.filters;

  // Filter the initial array
  const filtered = SmartData.INITIAL_JOBS.filter(job => {
    // 1. Text Search query matching
    const q = f.query.toLowerCase();
    const matchesSearch = !q || 
      String(job.company || "").toLowerCase().includes(q) ||
      String(job.title || job.role || "").toLowerCase().includes(q) ||
      String(job.description || "").toLowerCase().includes(q) ||
      String(job.requirements || "").toLowerCase().includes(q);

    // 2. Minimum salary package matching
    const salaryVal = parseFloat(job.salary);
    const matchesSalary = isNaN(salaryVal) || salaryVal >= f.minSalary;

    // 3. Job Type matching
    const matchesType = (f.typeFt && job.type === "Full-Time") || (f.typeIntern && job.type === "Internship");

    // 4. Location match
    const matchesLocation = f.location === "All" || job.locationsArray.includes(f.location);

    // 5. Eligibility match (CGPA and branch)
    let matchesEligibility = true;
    if (f.eligibilityOnly) {
      const cgpaMatches = appState.user.cgpa >= job.cgpaCutoff;
      const branchMatches = job.branches.includes(appState.user.branch);
      matchesEligibility = cgpaMatches && branchMatches;
    }

    return matchesSearch && matchesSalary && matchesType && matchesLocation && matchesEligibility;
  });

  // Render Filter Chips visual representation
  let chipHtml = "";
  if (f.query) chipHtml += createChipHtml(`Search: "${f.query}"`, 'query');
  if (f.minSalary > 10) chipHtml += createChipHtml(`Salary > ${f.minSalary} LPA`, 'salary');
  if (!f.typeFt || !f.typeIntern) {
    if (f.typeFt) chipHtml += createChipHtml("Full-Time Only", 'type');
    if (f.typeIntern) chipHtml += createChipHtml("Internships Only", 'type');
  }
  if (f.location !== "All") chipHtml += createChipHtml(f.location, 'location');
  if (f.eligibilityOnly) chipHtml += createChipHtml("Eligible Matches", 'eligibility');

  if (activeChips) {
    activeChips.innerHTML = chipHtml || `<span class="text-xs text-on-surface-variant dark:text-slate-500 italic">None active</span>`;
    
    // Bind chip closing removal buttons
    activeChips.querySelectorAll("[data-filter-type]").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-filter-type");
        if (type === "query") {
          appState.filters.query = "";
          const searchInput = document.getElementById("job-search-input");
          if (searchInput) searchInput.value = "";
        } else if (type === "salary") {
          appState.filters.minSalary = 10;
        } else if (type === "type") {
          appState.filters.typeFt = true;
          appState.filters.typeIntern = true;
        } else if (type === "location") {
          appState.filters.location = "All";
        } else if (type === "eligibility") {
          appState.filters.eligibilityOnly = false;
        }
        saveState();
        updateFilteredJobs();
      });
    });
  }

  // Handle Pagination indexing calculations
  const total = filtered.length;
  const maxPage = Math.max(1, Math.ceil(total / appState.itemsPerPage));
  if (appState.currentPage > maxPage) {
    appState.currentPage = maxPage;
    saveState();
  }

  const startIdx = (appState.currentPage - 1) * appState.itemsPerPage;
  const endIdx = Math.min(startIdx + appState.itemsPerPage, total);
  const paginated = filtered.slice(startIdx, endIdx);

  // Render Grid Content
  if (paginated.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full border border-dashed border-outline-variant/60 dark:border-slate-800 rounded-2xl py-xl text-center space-y-md">
        <span class="material-symbols-outlined text-[64px] text-outline dark:text-slate-600">search_off</span>
        <h3 class="font-bold text-lg text-on-surface dark:text-slate-100">No Openings Match Your Selection</h3>
        <p class="text-sm text-on-surface-variant dark:text-slate-400 max-w-sm mx-auto">
          Try expanding your search parameters or resetting the filters range.
        </p>
        <button onclick="resetAllFilterSettings()" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-lg py-sm rounded-xl font-semibold text-xs hover:opacity-90">Reset Filters</button>
      </div>
    `;
    if (pagination) pagination.classList.add("hidden");
    return;
  }

  if (pagination) pagination.classList.remove("hidden");

  grid.innerHTML = paginated.map(job => {
    // Check application state status
    const appliedObj = appState.applications.find(a => a.jobId === job.id);
    const isApplied = !!appliedObj;
    
    // Check eligibility status
    const cgpaMatches = appState.user.cgpa >= job.cgpaCutoff;
    const branchMatches = job.branches.includes(appState.user.branch);
    const isEligible = cgpaMatches && branchMatches;

    let buttonHtml = "";
    if (isApplied) {
      buttonHtml = `
        <button class="bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400 px-lg py-sm rounded-lg font-bold text-xs flex items-center gap-xs cursor-default">
          <span class="material-symbols-outlined text-[16px] icon-filled">check_circle</span> Applied
        </button>
      `;
    } else {
      buttonHtml = `
        <button onclick="showApplyModal(${job.id})" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-lg py-sm rounded-lg font-bold text-xs hover:opacity-90 hover:scale-[1.03] active:scale-[0.98] transition-all">Apply</button>
      `;
    }

    // Dynamic color badge based on tags
    let tagBadgeClass = "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    if (job.tagType === "ending") tagBadgeClass = "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    if (job.tagType === "elite") tagBadgeClass = "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    if (job.tagType === "hiring") tagBadgeClass = "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400";

    return `
      <div class="glass-card rounded-2xl p-lg flex flex-col h-full relative overflow-hidden">
        <div class="absolute top-0 right-0 p-md flex flex-col items-end gap-xs">
          <span class="px-sm py-xs ${tagBadgeClass} rounded-lg font-bold text-[9px] uppercase tracking-wider">${job.tag}</span>
          ${!isEligible ? `<span class="px-sm py-xs bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 rounded-lg font-bold text-[9px] uppercase tracking-wider">Ineligible</span>` : ''}
        </div>
        <div class="flex items-start gap-md mb-md">
          <div class="w-14 h-14 rounded-xl bg-white border border-outline-variant/20 dark:border-slate-700 flex items-center justify-center p-2 shadow-sm overflow-hidden flex-shrink-0">
            <img class="w-full h-full object-contain" src="${job.logo}" alt="${job.company} Logo"/>
          </div>
          <div class="flex-1 min-w-0 pr-12">
            <h3 class="font-bold text-base text-on-surface dark:text-slate-100 truncate">${job.company}</h3>
            <div class="flex items-center gap-xs text-primary dark:text-sky-400 font-bold text-sm">
              <span class="material-symbols-outlined text-[16px]">payments</span>
              <span>${job.salary}</span>
            </div>
          </div>
        </div>
        <div class="space-y-sm mb-lg flex-1 text-xs">
          <div class="flex items-center gap-sm text-on-surface-variant dark:text-slate-350">
            <span class="material-symbols-outlined text-[18px]">code</span>
            <span class="font-medium">${job.title}</span>
          </div>
          <div class="flex items-center gap-sm text-on-surface-variant dark:text-slate-350">
            <span class="material-symbols-outlined text-[18px]">location_on</span>
            <span>${job.location}</span>
          </div>
          <div class="flex items-center gap-sm text-on-surface-variant dark:text-slate-350">
            <span class="material-symbols-outlined text-[18px]">verified_user</span>
            <span class="${!isEligible ? 'text-red-650 dark:text-red-400 font-semibold' : ''}">${job.requirements}</span>
          </div>
        </div>
        <div class="pt-md border-t border-outline-variant/10 dark:border-slate-800 flex items-center justify-between">
          <p class="text-[10px] text-on-surface-variant dark:text-slate-400 font-medium">Applied by ${job.appliedCount} students</p>
          ${buttonHtml}
        </div>
      </div>
    `;
  }).join("");

  // Render Pagination details & buttons
  let pagesHtml = "";
  // Left arrow
  pagesHtml += `
    <button onclick="setJobsPage(${appState.currentPage - 1})" ${appState.currentPage === 1 ? 'disabled' : ''} class="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-container-high dark:hover:bg-slate-800 text-on-surface-variant dark:text-slate-400 disabled:opacity-30 disabled:pointer-events-none transition-colors">
      <span class="material-symbols-outlined text-[18px]">chevron_left</span>
    </button>
  `;
  // Numbers
  for (let i = 1; i <= maxPage; i++) {
    if (i === appState.currentPage) {
      pagesHtml += `<button class="w-9 h-9 flex items-center justify-center rounded-lg bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 font-bold text-xs">${i}</button>`;
    } else {
      pagesHtml += `<button onclick="setJobsPage(${i})" class="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-container-high dark:hover:bg-slate-800 text-on-surface-variant dark:text-slate-400 font-semibold text-xs transition-colors">${i}</button>`;
    }
  }
  // Right arrow
  pagesHtml += `
    <button onclick="setJobsPage(${appState.currentPage + 1})" ${appState.currentPage === maxPage ? 'disabled' : ''} class="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-container-high dark:hover:bg-slate-800 text-on-surface-variant dark:text-slate-400 disabled:opacity-30 disabled:pointer-events-none transition-colors">
      <span class="material-symbols-outlined text-[18px]">chevron_right</span>
    </button>
  `;

  pagination.innerHTML = `
    <p class="text-xs text-on-surface-variant dark:text-slate-400">Showing ${total === 0 ? 0 : startIdx + 1} to ${endIdx} of ${total} Companies</p>
    <div class="flex items-center gap-xs">
      ${pagesHtml}
    </div>
  `;
}

function setJobsPage(page) {
  appState.currentPage = page;
  saveState();
  updateFilteredJobs();
}

function createChipHtml(text, type) {
  return `
    <button data-filter-type="${type}" class="px-md py-xs rounded-full bg-secondary-container dark:bg-sky-900/30 text-on-secondary-container dark:text-sky-400 font-bold text-[10px] uppercase tracking-wider flex items-center gap-xs hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-950/20 dark:hover:text-red-400 transition-colors">
      ${text} <span class="material-symbols-outlined text-[12px] font-bold">close</span>
    </button>
  `;
}

function resetAllFilterSettings() {
  appState.filters = { query: "", minSalary: 10, typeFt: true, typeIntern: true, location: "All", eligibilityOnly: false };
  const searchInput = document.getElementById("job-search-input");
  if (searchInput) searchInput.value = "";
  saveState();
  updateFilteredJobs();
}

// -------------------------------------------------------------
// FILTER MODAL HANDLERS
// -------------------------------------------------------------
function showFilterModal() {
  const modal = document.getElementById("filter-modal");
  if (!modal) return;

  // Set values from current state
  const f = appState.filters;
  document.getElementById("filter-salary").value = f.minSalary;
  document.getElementById("salary-val").textContent = f.minSalary;
  document.getElementById("filter-type-ft").checked = f.typeFt;
  document.getElementById("filter-type-intern").checked = f.typeIntern;
  document.getElementById("filter-location").value = f.location;
  document.getElementById("filter-eligibility").checked = f.eligibilityOnly;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function hideFilterModal() {
  const modal = document.getElementById("filter-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
}

function handleFilterSubmit(e) {
  e.preventDefault();
  
  appState.filters.minSalary = parseInt(document.getElementById("filter-salary").value);
  appState.filters.typeFt = document.getElementById("filter-type-ft").checked;
  appState.filters.typeIntern = document.getElementById("filter-type-intern").checked;
  appState.filters.location = document.getElementById("filter-location").value;
  appState.filters.eligibilityOnly = document.getElementById("filter-eligibility").checked;
  appState.currentPage = 1; // Reset to page 1

  saveState();
  hideFilterModal();
  renderJobs();
}

// -------------------------------------------------------------
// APPLY MODAL HANDLERS
// -------------------------------------------------------------
function showApplyModal(jobId) {
  const job = SmartData.INITIAL_JOBS.find(j => j.id === jobId);
  if (!job) return;

  const modal = document.getElementById("apply-modal");
  if (!modal) return;

  // Populate dynamic job information
  document.getElementById("apply-job-id").value = job.id;
  document.getElementById("modal-company").textContent = job.company;
  document.getElementById("modal-title").textContent = job.title;
  document.getElementById("modal-salary").textContent = job.salary;
  document.getElementById("modal-location").textContent = job.location;
  document.getElementById("modal-eligibility").textContent = job.requirements;
  document.getElementById("modal-description").textContent = job.description;

  // Populate list items for responsibilities
  const respList = document.getElementById("modal-responsibilities");
  respList.innerHTML = job.responsibilities.map(r => `<li>${r}</li>`).join("");

  // Sync profile prefilled forms
  document.getElementById("apply-name").value = appState.user.name;
  document.getElementById("apply-branch").value = appState.user.branch;
  document.getElementById("apply-cgpa").value = appState.user.cgpa;
  document.getElementById("apply-resume-name").textContent = appState.user.resumeName || "Draft_Resume_Standard.pdf";

  // Check strict eligibility restrictions (Optional user warning block)
  const cgpaMatches = appState.user.cgpa >= job.cgpaCutoff;
  const branchMatches = job.branches.includes(appState.user.branch);
  
  const formSubmitBtn = modal.querySelector('button[type="submit"]');
  if (!cgpaMatches || !branchMatches) {
    if (formSubmitBtn) {
      formSubmitBtn.disabled = true;
      formSubmitBtn.className = "px-xl py-sm bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-xl font-bold cursor-not-allowed";
      formSubmitBtn.innerHTML = "Ineligible to Apply";
    }
    // Show user a warning notice
    let reason = [];
    if (!cgpaMatches) reason.push(`CGPA is below cutoff (${appState.user.cgpa} vs ${job.cgpaCutoff})`);
    if (!branchMatches) reason.push(`Branch does not match supported list: [${job.branches.join(", ")}]`);
    
    // Add banner
    let alertBanner = document.getElementById("apply-eligibility-warning");
    if (!alertBanner) {
      alertBanner = document.createElement("div");
      alertBanner.id = "apply-eligibility-warning";
      alertBanner.className = "bg-red-500/10 border border-red-500/35 dark:border-red-500/50 rounded-xl p-md text-red-600 dark:text-red-400 text-xs font-semibold mt-sm";
      document.getElementById("apply-form").prepend(alertBanner);
    }
    alertBanner.textContent = "Eligibility Alert: You cannot apply. " + reason.join(" & ");
  } else {
    if (formSubmitBtn) {
      formSubmitBtn.disabled = false;
      formSubmitBtn.className = "px-xl py-sm bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 rounded-xl font-bold hover:opacity-90 transition-all shadow-md shadow-primary/10";
      formSubmitBtn.innerHTML = "Submit Application";
    }
    const alertBanner = document.getElementById("apply-eligibility-warning");
    if (alertBanner) alertBanner.remove();
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function hideApplyModal() {
  const modal = document.getElementById("apply-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
}

function handleApplySubmit(e) {
  e.preventDefault();
  
  const jobId = parseInt(document.getElementById("apply-job-id").value);
  const coverLetter = document.getElementById("apply-cover-letter").value;
  const job = SmartData.INITIAL_JOBS.find(j => j.id === jobId);

  if (!job) return;

  // Add application record
  const newApp = {
    id: "app-" + Date.now(),
    jobId: jobId,
    appliedAt: new Date().toISOString(),
    status: "Applied",
    timeline: [
      { label: "Application Submitted", date: "Just now", status: "completed", note: "Resume successfully screened" },
      { label: "Resume Screening", date: "Pending", status: "active", note: "Awaiting admin review" },
      { label: "Coding Round", date: "TBD", status: "upcoming", note: "" },
      { label: "Technical Interview", date: "TBD", status: "upcoming", note: "" },
      { label: "HR Round & Offer", date: "TBD", status: "upcoming", note: "" }
    ],
    coverLetter: coverLetter
  };

  appState.applications.unshift(newApp);
  
  // Add Notification block
  appState.notifications.unshift({
    id: Date.now(),
    text: `Application submitted to ${job.company} for the ${job.title} role!`,
    read: false,
    time: "Just now"
  });

  saveState();
  hideApplyModal();
  renderJobs(); // Refresh grid state
  showToast("Application submitted successfully!");
}

// -------------------------------------------------------------
// TAB 3: APPLICATIONS TRACKER
// -------------------------------------------------------------
function renderApplications(container) {
  if (appState.applications.length === 0) {
    container.innerHTML = `
      <div class="p-xl text-center space-y-md max-w-lg mx-auto mt-xl">
        <span class="material-symbols-outlined text-[72px] text-slate-300 dark:text-slate-600">article</span>
        <h3 class="font-extrabold text-xl text-on-surface dark:text-slate-100">No Applications Submitted</h3>
        <p class="text-sm text-on-surface-variant dark:text-slate-400">
          You haven't applied to any job openings yet. Head over to the Jobs section to find matching positions.
        </p>
        <button onclick="router('jobs')" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-xl py-sm rounded-xl font-bold text-xs hover:opacity-90">Find Jobs</button>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="p-xl space-y-xl max-w-7xl mx-auto w-full">
      <div class="flex items-center justify-between">
        <h3 class="font-title-lg text-title-lg font-bold text-on-surface dark:text-slate-100">Tracked Applications</h3>
        <span class="px-md py-xs bg-primary/10 text-primary dark:bg-sky-500/10 dark:text-sky-400 rounded-full font-bold text-xs">
          ${appState.applications.length} Active Positions
        </span>
      </div>

      <div class="space-y-lg">
        ${appState.applications.map(app => {
          const job = SmartData.INITIAL_JOBS.find(j => j.id === app.jobId);
          if (!job) return "";

          // Dates formatting
          const dateStr = new Date(app.appliedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
          
          return `
            <div class="glass-card rounded-2xl p-lg space-y-lg relative overflow-hidden">
              <!-- Top Row Info -->
              <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-md">
                <div class="flex items-center gap-md">
                  <div class="w-12 h-12 rounded-xl bg-white border border-outline-variant/20 dark:border-slate-700 flex items-center justify-center p-2">
                    <img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain"/>
                  </div>
                  <div>
                    <h3 class="font-extrabold text-base text-on-surface dark:text-slate-150">${job.company}</h3>
                    <p class="text-xs text-on-surface-variant dark:text-slate-400 font-medium">${job.title} &bull; ${job.salary}</p>
                  </div>
                </div>

                <div class="flex items-center gap-sm flex-wrap">
                  <span class="text-xs text-on-surface-variant dark:text-slate-400">Applied: <b>${dateStr}</b></span>
                  <div class="h-4 w-px bg-outline-variant/30 dark:bg-slate-700 hidden sm:block"></div>
                  <!-- Simulators of next stages -->
                  <button onclick="simulateNextStage('${app.id}')" class="px-sm py-xs bg-primary/5 text-primary hover:bg-primary hover:text-white dark:bg-sky-500/5 dark:text-sky-400 dark:hover:bg-sky-500 dark:hover:text-slate-900 rounded-lg text-[10px] font-bold border border-primary/25 dark:border-sky-500/25 transition-all">
                    Simulate Next Stage
                  </button>
                  <button onclick="withdrawApplication('${app.id}')" class="px-sm py-xs hover:bg-red-500/10 text-red-650 dark:text-red-400 rounded-lg text-[10px] font-bold transition-all">
                    Withdraw
                  </button>
                </div>
              </div>

              <!-- Interactive Timeline -->
              <div class="pt-md border-t border-outline-variant/10 dark:border-slate-800">
                <p class="text-[10px] text-on-surface-variant dark:text-slate-400 font-bold uppercase tracking-wider mb-md">Application Timeline Progress</p>
                <div class="grid grid-cols-1 md:grid-cols-5 gap-md relative">
                  ${app.timeline.map((step, idx) => {
                    let circleColor = "bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500";
                    let lineClass = "bg-outline-variant/20 dark:bg-slate-800";
                    let titleStyle = "text-on-surface-variant dark:text-slate-400 font-medium";

                    if (step.status === "completed") {
                      circleColor = "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400 border border-green-500/20";
                      lineClass = "bg-green-500";
                      titleStyle = "text-on-surface dark:text-slate-200 font-semibold";
                    } else if (step.status === "active") {
                      circleColor = "bg-primary-container text-on-primary-container dark:bg-primary dark:text-white pulse-badge";
                      lineClass = "bg-outline-variant/20 dark:bg-slate-800";
                      titleStyle = "text-primary dark:text-sky-400 font-extrabold";
                    }

                    // Special Action buttons inside timeline round: e.g. Take Test!
                    let testActionHtml = "";
                    if (step.status === "active" && step.label === "Coding Round") {
                      testActionHtml = `
                        <button onclick="startPrepFromTimeline('${job.company}')" class="mt-sm block bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 text-[10px] font-bold px-sm py-1 rounded hover:opacity-90 shadow-sm">
                          Code Playground
                        </button>
                      `;
                    } else if (step.status === "active" && step.label === "Technical Interview") {
                      testActionHtml = `
                        <button onclick="startInterviewPrep('${job.company}')" class="mt-sm block bg-purple-650 text-white text-[10px] font-bold px-sm py-1 rounded hover:opacity-90 shadow-sm">
                          Mock Interview Q&A
                        </button>
                      `;
                    }

                    return `
                      <div class="flex flex-row md:flex-col items-start gap-sm md:gap-xs relative">
                        <div class="flex items-center justify-center w-8 h-8 rounded-full ${circleColor} text-xs font-bold flex-shrink-0 z-10">
                          ${step.status === "completed" ? '<span class="material-symbols-outlined text-[16px] font-bold">check</span>' : idx + 1}
                        </div>
                        <div class="md:pt-sm leading-tight">
                          <h4 class="text-xs ${titleStyle}">${step.label}</h4>
                          <span class="text-[9px] text-on-surface-variant dark:text-slate-400 block mt-0.5">${step.date}</span>
                          ${step.note ? `<p class="text-[10px] text-slate-500 dark:text-slate-400 italic mt-1 leading-snug">${step.note}</p>` : ""}
                          ${testActionHtml}
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

// Inter-tab helper: navigate directly to coding sandbox loaded with selected question
function startPrepFromTimeline(companyName) {
  router("mock-interview");
  // Set tab focus on coding
  setTimeout(() => {
    const dsaTab = document.getElementById("tab-button-dsa");
    if (dsaTab) dsaTab.click();
    showToast(`Loaded coding problems for ${companyName} prep!`);
  }, 100);
}

// Inter-tab helper: navigate directly to Q&A interview questionnaire loaded with role
function startInterviewPrep(companyName) {
  router("mock-interview");
  setTimeout(() => {
    const qaTab = document.getElementById("tab-button-qa");
    if (qaTab) qaTab.click();
    showToast(`Get ready for your ${companyName} mock interviews!`);
  }, 100);
}

// Simulated lifecycle automation progress trigger
function simulateNextStage(appId) {
  const app = appState.applications.find(a => a.id === appId);
  if (!app) return;

  const job = SmartData.INITIAL_JOBS.find(j => j.id === app.jobId);
  
  // Find current active index
  const activeIdx = app.timeline.findIndex(s => s.status === "active");
  if (activeIdx === -1) {
    showToast("Application process already finalized!");
    return;
  }

  // Update current step to completed
  app.timeline[activeIdx].status = "completed";
  app.timeline[activeIdx].date = "Passed";
  app.timeline[activeIdx].note = "Passed successful assessment.";

  // Move to next step
  if (activeIdx + 1 < app.timeline.length) {
    app.timeline[activeIdx + 1].status = "active";
    app.timeline[activeIdx + 1].date = "Now Active";
    app.timeline[activeIdx + 1].note = "Please respond immediately.";
    
    // Status representation header
    app.status = app.timeline[activeIdx + 1].label;
    
    appState.notifications.unshift({
      id: Date.now(),
      text: `${job.company} updated application status to: ${app.status}`,
      read: false,
      time: "Just now"
    });
  } else {
    // End reached: Selection Offer
    app.status = "Offered";
    app.timeline[activeIdx].note = "Congratulations! Offer letter generated.";
    
    appState.notifications.unshift({
      id: Date.now(),
      text: `Congratulations! ${job.company} has offered you the role!`,
      read: false,
      time: "Just now"
    });
  }

  saveState();
  renderApplications(document.getElementById("app-content"));
  showToast("Application stage simulated successfully!");
}

function withdrawApplication(appId) {
  if (confirm("Are you sure you want to withdraw this application? This action cannot be undone.")) {
    const idx = appState.applications.findIndex(a => a.id === appId);
    if (idx !== -1) {
      const app = appState.applications[idx];
      const job = SmartData.INITIAL_JOBS.find(j => j.id === app.jobId);
      
      appState.applications.splice(idx, 1);
      
      appState.notifications.unshift({
        id: Date.now(),
        text: `Withdrew application to ${job ? job.company : 'Position'}.`,
        read: false,
        time: "Just now"
      });

      saveState();
      renderApplications(document.getElementById("app-content"));
      showToast("Application withdrawn.");
    }
  }
}

// -------------------------------------------------------------
// TAB 4: MOCK INTERVIEW & DSA PLAYGROUND
// -------------------------------------------------------------
// // Keep track of active workspace selection inside the tab
let activeInterviewSubtab = "qa"; // 'qa' or 'dsa'
let currentQuestionIndex = 0;
let currentMockQuestions = [];
let currentMockRole = "";
let interviewAnswers = [];
let selectedDsaQuestionId = "dsa-1";
let mockInterviewRunning = false;

// Media and transcription refs
let webcamStream = null;
let speechRecognition = null;
let speechIsListening = false;
let interviewTimerInterval = null;
let interviewDurationSeconds = 0;
let aiTipInterval = null;
let interviewIsPaused = false;

function cleanupInterviewSession() {
  mockInterviewRunning = false;
  interviewIsPaused = false;
  
  if (webcamStream) {
    try {
      webcamStream.getTracks().forEach(track => track.stop());
    } catch(e) {}
    webcamStream = null;
  }
  if (speechRecognition) {
    try {
      speechRecognition.abort();
    } catch(e){}
    speechRecognition = null;
  }
  speechIsListening = false;
  
  if (interviewTimerInterval) {
    clearInterval(interviewTimerInterval);
    interviewTimerInterval = null;
  }
  if (aiTipInterval) {
    clearInterval(aiTipInterval);
    aiTipInterval = null;
  }
}

function renderMockInterview(container) {
  // Render structure: tab switches
  container.innerHTML = `
    <div class="flex-1 flex flex-col min-h-0 bg-surface dark:bg-slate-900">
      <!-- Subtab Control Bar -->
      <div class="px-xl py-xs bg-white dark:bg-slate-800 border-b border-outline-variant/30 dark:border-slate-700 flex gap-md justify-start">
        <button id="tab-button-qa" class="py-md px-sm font-bold text-sm border-b-2 transition-all flex items-center gap-xs">
          <span class="material-symbols-outlined text-[18px]">forum</span>
          Mock Interview Q&A Simulator
        </button>
        <button id="tab-button-dsa" class="py-md px-sm font-bold text-sm border-b-2 transition-all flex items-center gap-xs">
          <span class="material-symbols-outlined text-[18px]">terminal</span>
          DSA Coding Playground
        </button>
      </div>

      <!-- Mount Workspace Panels -->
      <div id="interview-workspace" class="flex-1 min-h-0 flex flex-col">
        <!-- Rendered based on sub-route -->
      </div>
    </div>
  `;

  // Dynamic tab switcher bindings
  const btnQa = document.getElementById("tab-button-qa");
  const btnDsa = document.getElementById("tab-button-dsa");

  function switchSubtab(subTab) {
    activeInterviewSubtab = subTab;
    if (subTab === "qa") {
      btnQa.className = "py-md px-sm font-bold text-sm border-b-2 border-primary text-primary dark:border-sky-500 dark:text-sky-400 flex items-center gap-xs";
      btnDsa.className = "py-md px-sm font-semibold text-sm border-b-2 border-transparent text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-slate-200 flex items-center gap-xs";
      loadInterviewQAPanel();
    } else {
      btnDsa.className = "py-md px-sm font-bold text-sm border-b-2 border-primary text-primary dark:border-sky-500 dark:text-sky-400 flex items-center gap-xs";
      btnQa.className = "py-md px-sm font-semibold text-sm border-b-2 border-transparent text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-slate-200 flex items-center gap-xs";
      loadDSAArenaPanel();
    }
  }

  if (btnQa) btnQa.addEventListener("click", () => switchSubtab("qa"));
  if (btnDsa) btnDsa.addEventListener("click", () => switchSubtab("dsa"));

  // Default initial subtab rendering
  switchSubtab(activeInterviewSubtab);
}

// Workspace Option A: Q&A Interview Simulator
function loadInterviewQAPanel() {
  const ws = document.getElementById("interview-workspace");
  if (!ws) return;

  if (mockInterviewRunning) {
    renderActiveInterviewQA(ws);
    return;
  }

  ws.innerHTML = `
    <div class="p-xl space-y-xl max-w-4xl mx-auto w-full overflow-y-auto">
      <div class="text-center space-y-sm">
        <h2 class="font-extrabold text-2xl text-on-surface dark:text-slate-100">Simulate Technical Interview Rounds</h2>
        <p class="text-sm text-on-surface-variant dark:text-slate-400 max-w-lg mx-auto">
          Choose your target job role specialization below. You will face structural placement questions. Submit voice-transcribed or typed descriptions and receive simulated performance grades.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-lg pt-md">
        <!-- Role Card: Software Engineer -->
        <div class="glass-card rounded-2xl p-lg flex flex-col justify-between space-y-md text-center border-t-4 border-primary dark:border-sky-550">
          <div class="space-y-sm">
            <span class="material-symbols-outlined text-[48px] text-primary dark:text-sky-400">code</span>
            <h3 class="font-extrabold text-lg text-on-surface dark:text-slate-100">Software Engineer</h3>
            <p class="text-xs text-on-surface-variant dark:text-slate-400">REST vs GraphQL, event loop processes, indexed database scan optimization mechanisms.</p>
          </div>
          <button onclick="startMockInterview('software_engineer')" class="w-full bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 py-sm rounded-xl font-bold text-xs hover:opacity-90">Start Session</button>
        </div>

        <!-- Role Card: Full Stack -->
        <div class="glass-card rounded-2xl p-lg flex flex-col justify-between space-y-md text-center border-t-4 border-emerald-500">
          <div class="space-y-sm">
            <span class="material-symbols-outlined text-[48px] text-emerald-550">layers</span>
            <h3 class="font-extrabold text-lg text-on-surface dark:text-slate-100">Full Stack Developer</h3>
            <p class="text-xs text-on-surface-variant dark:text-slate-400">CORS policies operations, backend config, React VDOM reconciliations, key metrics.</p>
          </div>
          <button onclick="startMockInterview('full_stack')" class="w-full bg-emerald-550 text-white dark:text-slate-900 py-sm rounded-xl font-bold text-xs hover:opacity-90 hover:scale-[1.02] transition-transform">Start Session</button>
        </div>

        <!-- Role Card: Product Designer -->
        <div class="glass-card rounded-2xl p-lg flex flex-col justify-between space-y-md text-center border-t-4 border-purple-500">
          <div class="space-y-sm">
            <span class="material-symbols-outlined text-[48px] text-purple-550">brush</span>
            <h3 class="font-extrabold text-lg text-on-surface dark:text-slate-100">Product Designer</h3>
            <p class="text-xs text-on-surface-variant dark:text-slate-400">User research frameworks, high-speed wireframe heuristics, accessibility (a11y) AA metrics.</p>
          </div>
          <button onclick="startMockInterview('product_designer')" class="w-full bg-purple-550 text-white dark:text-slate-900 py-sm rounded-xl font-bold text-xs hover:opacity-90 hover:scale-[1.02] transition-transform">Start Session</button>
        </div>
      </div>
    </div>
  `;
}

function startMockInterview(role) {
  cleanupInterviewSession();
  currentMockRole = role;
  currentMockQuestions = SmartData.MOCK_INTERVIEWS[role] || [];
  currentQuestionIndex = 0;
  interviewAnswers = [];
  mockInterviewRunning = true;
  
  const ws = document.getElementById("interview-workspace");
  if (ws) renderActiveInterviewQA(ws);
}

function renderActiveInterviewQA(container) {
  if (currentMockQuestions.length === 0) {
    container.innerHTML = `<div class="p-lg text-center">No questions available for this role.</div>`;
    return;
  }

  const roleLabels = {
    software_engineer: "Senior Software Engineer",
    full_stack: "Full Stack Developer",
    product_designer: "Product Designer"
  };
  const roleName = roleLabels[currentMockRole] || "Senior Software Engineer";

  container.innerHTML = `
    <div class="flex-1 flex flex-col xl:flex-row min-h-0 bg-slate-950 text-white select-none overflow-hidden relative">
      
      <!-- Left webcam stream section -->
      <div class="flex-[1.5] relative rounded-3xl overflow-hidden bg-slate-900 shadow-2xl m-lg flex flex-col justify-center items-center border border-white/5">
        <!-- Streaming video canvas -->
        <video id="webcam-video-element" class="w-full h-full object-cover hidden" autoplay playsinline></video>
        
        <!-- Standard placeholder image fallback -->
        <img id="webcam-fallback" class="w-full h-full object-cover opacity-90" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCHXySqWqSJGiQMqXdkY7rpAFuMkL22NbXhUFy9QuaJRAmjejeTWbDK5JJdNf2grQfDksUXmtM801TKSXGNt47DNa3KzC9pCUQFriY8-xUkxVkIkVsAyu50dANgvekH_0CtGUvbIHjWz_V4ep0-nmTVoFnAekVxyQ1Uh0sMyV3HSb5Cy2iIyBCR6QVRYg4LuWjX0gtjLU5ApKQ7o4eL-ctzYClijFuwfaN7FVBcL22WRIhg49vAjDCTgKyPApgJz-j12GYsTKznwbE" alt="Webcam View"/>
        
        <!-- Enable Web Cam Button Overlay -->
        <button id="enable-webcam-btn" onclick="startWebcamCapture()" class="absolute w-44 py-sm bg-primary/80 dark:bg-sky-500/80 hover:opacity-90 hover:scale-[1.03] active:scale-[0.98] text-white dark:text-slate-900 rounded-xl font-bold flex items-center justify-center gap-xs backdrop-blur shadow-xl transition-all z-20">
          <span class="material-symbols-outlined text-[18px]">videocam</span> Enable Web Camera
        </button>

        <!-- Recording Overlays -->
        <div class="absolute top-lg left-lg flex items-center gap-md z-10">
          <div class="flex items-center gap-xs px-md py-sm rounded-full glass-panel border border-white/20">
            <span class="w-2.5 h-2.5 bg-error rounded-full recording-pulse"></span>
            <span class="text-white font-bold text-[10px] uppercase tracking-widest">Recording</span>
          </div>
          <div class="px-md py-sm rounded-full glass-panel border border-white/20">
            <span class="text-white font-bold text-xs font-mono tracking-wider" id="webcam-timer-label">00:00</span>
          </div>
        </div>

        <!-- Signal Indicators -->
        <div class="absolute top-lg right-lg flex gap-sm z-10">
          <div class="p-sm rounded-xl glass-panel text-secondary-fixed-dim border border-white/20">
            <span class="material-symbols-outlined text-[18px]">signal_cellular_4_bar</span>
          </div>
          <div class="p-sm rounded-xl glass-panel text-white border border-white/20">
            <span class="material-symbols-outlined text-[18px]">videocam</span>
          </div>
        </div>

        <!-- Live Floating Feedback (Real-time Tips overlays) -->
        <div class="absolute right-lg top-1/4 w-64 glass-panel rounded-2xl p-md border-l-4 border-l-secondary-fixed-dim border-white/10 animate-in fade-in slide-in-from-right duration-500 z-10">
          <div class="flex items-center gap-sm mb-xs text-secondary-fixed-dim">
            <span class="material-symbols-outlined text-[18px]">lightbulb</span>
            <span class="font-extrabold text-[9px] uppercase tracking-widest">AI Tip</span>
          </div>
          <p id="ai-tip-text" class="text-white/90 text-xs leading-relaxed">Your speech pace is slightly fast. Try to pause for 1-2 seconds after finishing a point.</p>
        </div>

        <div class="absolute left-lg bottom-xl w-64 glass-panel rounded-2xl p-md border-l-4 border-l-secondary-container border-white/10 z-10">
          <div class="flex items-center gap-sm mb-xs text-secondary-container">
            <span class="material-symbols-outlined text-[18px]">face</span>
            <span class="font-extrabold text-[9px] uppercase tracking-widest">Body Language</span>
          </div>
          <p id="body-tip-text" class="text-white/90 text-xs leading-relaxed">Eye contact looks great! Keep looking at the camera lens for confidence.</p>
        </div>
      </div>

      <!-- Right Chat Conversation Section -->
      <div class="flex-1 flex flex-col glass-panel border-l border-white/10 rounded-t-3xl xl:rounded-t-none xl:rounded-r-3xl overflow-hidden m-lg">
        
        <div class="p-lg border-b border-white/10 bg-white/5 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 class="text-white font-bold text-base leading-tight">Interview Transcript</h2>
            <p class="text-white/50 text-[10px] uppercase font-bold tracking-wider mt-0.5">Live Transcription (English)</p>
          </div>
          <div class="flex items-center gap-xs px-md py-xs bg-secondary/20 text-secondary-fixed-dim rounded-full border border-secondary/30">
            <span class="material-symbols-outlined text-[16px] icon-filled">bolt</span>
            <span class="font-extrabold text-[9px] uppercase tracking-widest">AI Active</span>
          </div>
        </div>

        <!-- Chat Bubble History -->
        <div id="interview-chat-transcript" class="flex-1 overflow-y-auto p-lg space-y-lg custom-scrollbar">
          <!-- Populated dynamically -->
        </div>

        <!-- Hidden Type response input box -->
        <div id="type-response-bar" class="hidden p-md bg-black/50 border-t border-white/15 animate-[fadeInSlideUp_0.2s_ease_out]">
          <div class="flex gap-sm">
            <input type="text" id="typed-answer-field" placeholder="Type your answer here..." class="flex-1 bg-slate-900 border border-white/10 rounded-xl px-md py-sm text-xs focus:ring-1 focus:ring-primary focus:outline-none text-white"/>
            <button onclick="sendTypedResponse()" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 font-bold px-lg rounded-xl text-xs">Send</button>
          </div>
        </div>

        <!-- Footer Conversation Controls -->
        <div class="p-lg bg-black/40 border-t border-white/10 flex-shrink-0">
          <div class="flex gap-sm">
            <button id="pause-interview-btn" onclick="togglePauseInterview()" class="flex-1 py-sm bg-white/5 text-white font-semibold rounded-xl border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center gap-sm text-xs">
              <span class="material-symbols-outlined text-[18px]">pause</span>
              Request Pause
            </button>
            <button id="type-response-btn" onclick="toggleTypeResponseInput()" class="flex-1 py-sm bg-white/5 text-white font-semibold rounded-xl border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center gap-sm text-xs">
              <span class="material-symbols-outlined text-[18px]">keyboard</span>
              Type Response
            </button>
            <button id="speak-response-btn" onclick="toggleSpeechTranscription()" class="flex-1 py-sm bg-primary-container dark:bg-sky-500 text-on-primary-container dark:text-slate-900 font-extrabold rounded-xl hover:opacity-95 transition-all flex items-center justify-center gap-sm text-xs shadow-md shadow-primary/20">
              <span class="material-symbols-outlined text-[18px]">mic</span>
              Speak Response
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Start counts and loops
  startInterviewTimer();
  startTipsRotation();

  // Load first greeting bubble after a microsecond to let container mount
  setTimeout(() => {
    appendMessageBubble("AI Interviewer", `Hello! I am your AI Interviewer today. We are conducting a structured screening session for the <strong>${roleName}</strong> position.<br/><br/>Let's start with the first question:<br/>"${currentMockQuestions[0].question}"`, "", "ai");
  }, 10);
}

async function startWebcamCapture() {
  const video = document.getElementById("webcam-video-element");
  const fallback = document.getElementById("webcam-fallback");
  const enableBtn = document.getElementById("enable-webcam-btn");
  
  if (!video) return;

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    webcamStream = stream;
    video.srcObject = stream;
    video.classList.remove("hidden");
    if (fallback) fallback.classList.add("hidden");
    if (enableBtn) enableBtn.classList.add("hidden");
    showToast("Web camera streaming active!");
  } catch (err) {
    console.error("Camera access failed:", err);
    alert("Camera access denied or unavailable. Running in static photo overlay mode.");
    if (enableBtn) enableBtn.textContent = "Camera Unavailable";
  }
}

function startInterviewTimer() {
  interviewDurationSeconds = 0;
  const timerLabel = document.getElementById("webcam-timer-label");
  if (timerLabel) timerLabel.textContent = "00:00";

  if (interviewTimerInterval) clearInterval(interviewTimerInterval);
  
  interviewTimerInterval = setInterval(() => {
    if (interviewIsPaused) return;
    interviewDurationSeconds++;
    const mins = Math.floor(interviewDurationSeconds / 60).toString().padStart(2, "0");
    const secs = (interviewDurationSeconds % 60).toString().padStart(2, "0");
    
    const label = document.getElementById("webcam-timer-label");
    if (label) label.textContent = `${mins}:${secs}`;
  }, 1000);
}

function startTipsRotation() {
  if (aiTipInterval) clearInterval(aiTipInterval);
  
  const aiTips = [
    "Your speech pace is slightly fast. Try to pause for 1-2 seconds after finishing a point.",
    "Excellent explanation! Try referencing a real production-grade use-case.",
    "Make sure to mention standard time/space complexity trade-offs.",
    "Good depth. Take a breath and summarize the final outcome.",
    "Try to structure your answer using the STAR method (Situation, Task, Action, Result)."
  ];

  const bodyTips = [
    "Eye contact looks great! Keep looking at the camera lens for confidence.",
    "Great nod! Shows active engagement and clear communication.",
    "Remember to stay centered in the webcam frame.",
    "Your posture looks confident and professional. Keep it up!",
    "Great smile! A warm expression builds positive rapport."
  ];

  aiTipInterval = setInterval(() => {
    if (interviewIsPaused) return;
    const aiText = document.getElementById("ai-tip-text");
    const bodyText = document.getElementById("body-tip-text");
    
    if (aiText) {
      aiText.textContent = aiTips[Math.floor(Math.random() * aiTips.length)];
    }
    if (bodyText) {
      bodyText.textContent = bodyTips[Math.floor(Math.random() * bodyTips.length)];
    }
  }, 12000);
}

function togglePauseInterview() {
  const btn = document.getElementById("pause-interview-btn");
  if (!btn) return;
  
  if (!interviewIsPaused) {
    interviewIsPaused = true;
    btn.innerHTML = `<span class="material-symbols-outlined text-[18px]">play_arrow</span> Resume Session`;
    btn.classList.add("bg-amber-500/10", "border-amber-550/30", "text-amber-500");
    showToast("Interview session paused.");
  } else {
    interviewIsPaused = false;
    btn.innerHTML = `<span class="material-symbols-outlined text-[18px]">pause</span> Request Pause`;
    btn.classList.remove("bg-amber-500/10", "border-amber-550/30", "text-amber-500");
    showToast("Interview session resumed.");
  }
}

function toggleTypeResponseInput() {
  const bar = document.getElementById("type-response-bar");
  if (bar) {
    bar.classList.toggle("hidden");
    if (!bar.classList.contains("hidden")) {
      document.getElementById("typed-answer-field").focus();
    }
  }
}

function sendTypedResponse() {
  const input = document.getElementById("typed-answer-field");
  if (!input) return;

  const val = input.value.trim();
  if (val.length < 5) {
    alert("Please write a detailed response.");
    return;
  }

  input.value = "";
  document.getElementById("type-response-bar").classList.add("hidden");
  
  submitUserAnswerToChat(val);
}

function toggleSpeechTranscription() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    alert("Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or click 'Type Response'.");
    return;
  }

  const micBtn = document.getElementById("speak-response-btn");
  
  if (!speechRecognition) {
    speechRecognition = new SpeechRecognition();
    speechRecognition.continuous = true;
    speechRecognition.interimResults = true;
    speechRecognition.lang = 'en-US';

    speechRecognition.onstart = () => {
      speechIsListening = true;
      if (micBtn) {
        micBtn.innerHTML = `<span class="material-symbols-outlined text-[20px] text-red-500 recording-pulse">mic</span> Stop Speaking`;
        micBtn.classList.add("border-red-500/30", "bg-red-500/10");
      }
      showListeningBubble();
    };

    speechRecognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      const draft = finalTranscript + interimTranscript;
      updateListeningBubbleText(draft);
    };

    speechRecognition.onerror = (e) => {
      console.error("Speech Recognition Error:", e);
      stopSpeechTranscription();
    };

    speechRecognition.onend = () => {
      if (speechIsListening) {
        stopSpeechTranscription();
      }
    };
    
    speechRecognition.start();
  } else {
    stopSpeechTranscription();
  }
}

function stopSpeechTranscription() {
  const micBtn = document.getElementById("speak-response-btn");
  if (micBtn) {
    micBtn.innerHTML = `<span class="material-symbols-outlined text-[20px]">mic</span> Speak Response`;
    micBtn.classList.remove("border-red-500/30", "bg-red-500/10");
  }

  if (speechRecognition) {
    speechIsListening = false;
    try {
      speechRecognition.stop();
    } catch(e){}
    speechRecognition = null;
  }

  // Retrieve the spoken text and submit it
  const bubble = document.getElementById("listening-message-bubble");
  if (bubble) {
    const spokenText = bubble.querySelector(".listening-bubble-text").textContent.trim();
    bubble.remove();
    
    if (spokenText && spokenText.length > 5 && !spokenText.startsWith("I used a combination of")) {
      submitUserAnswerToChat(spokenText);
    } else {
      showToast("Speech cancelled or too short.");
    }
  }
}

function showListeningBubble() {
  const transcriptDiv = document.getElementById("interview-chat-transcript");
  if (!transcriptDiv) return;

  const bubble = document.createElement("div");
  bubble.id = "listening-message-bubble";
  bubble.className = "flex gap-md max-w-[90%] ml-auto flex-row-reverse opacity-70 animate-[fadeInSlideUp_0.2s_ease_out]";
  bubble.innerHTML = `
    <div class="w-10 h-10 rounded-full bg-secondary-fixed shrink-0 flex items-center justify-center">
      <span class="material-symbols-outlined text-on-secondary-fixed">mic</span>
    </div>
    <div class="space-y-sm text-right">
      <p class="text-white/40 font-label-md text-label-md">Listening...</p>
      <div class="p-md rounded-2xl rounded-tr-none bg-primary/10 text-white font-body-md text-body-md italic listening-bubble-text">
        I used a combination of EXPLAIN ANALYZE and...
      </div>
    </div>
  `;
  transcriptDiv.appendChild(bubble);
  transcriptDiv.scrollTop = transcriptDiv.scrollHeight;
}

function updateListeningBubbleText(text) {
  const bubbleText = document.querySelector("#listening-message-bubble .listening-bubble-text");
  if (bubbleText && text.trim().length > 0) {
    bubbleText.textContent = text;
    bubbleText.classList.remove("italic");
  }
}

function submitUserAnswerToChat(val) {
  // Append user bubble
  appendMessageBubble("You", val, appState.user.avatar, "user");

  // Calculate score for this question
  const q = currentMockQuestions[currentQuestionIndex];
  let matchedKeywords = [];
  let scoreOffset = 45;
  q.keyPoints.forEach(kp => {
    const regex = new RegExp(kp.split(' ')[0], "gi");
    if (regex.test(val)) {
      matchedKeywords.push(kp);
      scoreOffset += Math.floor(Math.random() * 8) + 8;
    }
  });
  if (val.length < 80) scoreOffset -= 15;
  const finalScore = Math.min(100, Math.max(0, scoreOffset));
  
  interviewAnswers.push({
    questionIndex: currentQuestionIndex,
    score: finalScore,
    matched: matchedKeywords
  });

  currentQuestionIndex++;

  // Trigger AI Thinking bubble
  appendThinkingBubble();

  setTimeout(() => {
    // Remove thinking bubble
    const thinking = document.getElementById("thinking-bubble");
    if (thinking) thinking.remove();

    if (currentQuestionIndex < currentMockQuestions.length) {
      const nextQ = currentMockQuestions[currentQuestionIndex];
      let feedbackNote = "Good points highlighted! Let's build on that.";
      if (matchedKeywords.length > 0) {
        feedbackNote = `Correct reference regarding <strong>${matchedKeywords[0]}</strong>. Excellent work!`;
      }
      
      appendMessageBubble("AI Interviewer", `${feedbackNote} Let's proceed to the next question:<br/><br/>"${nextQ.question}"`, "", "ai");
    } else {
      // Completed!
      appendMessageBubble("AI Interviewer", "Thank you! That completes our technical questions. I have analyzed your response metrics and generated a performance summary report.", "", "ai");
      
      // Append a special action bubble for view summary
      const transcriptDiv = document.getElementById("interview-chat-transcript");
      if (transcriptDiv) {
        const wrap = document.createElement("div");
        wrap.className = "flex justify-center p-md animate-[fadeInSlideUp_0.3s_ease_out]";
        wrap.innerHTML = `
          <button onclick="finishMockInterview()" class="px-xl py-sm bg-green-600 text-white font-extrabold rounded-xl hover:bg-green-700 transition-all flex items-center gap-xs shadow-md shadow-green-500/20 text-xs">
            <span class="material-symbols-outlined text-[18px]">verified</span> View Evaluation Summary
          </button>
        `;
        transcriptDiv.appendChild(wrap);
        transcriptDiv.scrollTop = transcriptDiv.scrollHeight;
      }
    }
  }, 1800);
}

function appendMessageBubble(sender, text, avatar, type) {
  const transcriptDiv = document.getElementById("interview-chat-transcript");
  if (!transcriptDiv) return;

  const date = new Date();
  const timeStr = `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;

  const bubble = document.createElement("div");
  if (type === "user") {
    bubble.className = "flex gap-md max-w-[90%] ml-auto flex-row-reverse animate-[fadeInSlideUp_0.3s_ease_out]";
    bubble.innerHTML = `
      <div class="w-10 h-10 rounded-full shrink-0 flex items-center justify-center overflow-hidden border border-white/10 bg-slate-800">
        <img src="${avatar}" alt="${sender}" class="w-full h-full object-cover"/>
      </div>
      <div class="space-y-sm text-right">
        <p class="text-white/40 font-label-md text-label-md">${sender} &bull; ${timeStr}</p>
        <div class="p-md rounded-2xl rounded-tr-none bg-primary/20 text-white font-body-md text-body-md border border-primary/30 text-left">
          ${text}
        </div>
      </div>
    `;
  } else {
    bubble.className = "flex gap-md max-w-[90%] animate-[fadeInSlideUp_0.3s_ease_out]";
    bubble.innerHTML = `
      <div class="w-10 h-10 rounded-full bg-primary-container shrink-0 flex items-center justify-center text-center">
        <span class="material-symbols-outlined text-on-primary-container font-filled text-[20px]">psychology</span>
      </div>
      <div class="space-y-sm">
        <p class="text-white/40 font-label-md text-label-md">${sender} &bull; ${timeStr}</p>
        <div class="p-md rounded-2xl rounded-tl-none bg-white/10 text-white font-body-md text-body-md border border-white/5 text-left">
          ${text}
        </div>
      </div>
    `;
  }

  transcriptDiv.appendChild(bubble);
  transcriptDiv.scrollTop = transcriptDiv.scrollHeight;
}

function appendThinkingBubble() {
  const transcriptDiv = document.getElementById("interview-chat-transcript");
  if (!transcriptDiv) return;

  const bubble = document.createElement("div");
  bubble.id = "thinking-bubble";
  bubble.className = "flex gap-md max-w-[90%] animate-pulse";
  bubble.innerHTML = `
    <div class="w-10 h-10 rounded-full bg-primary-container shrink-0 flex items-center justify-center text-center">
      <span class="material-symbols-outlined text-on-primary-container font-filled text-[20px]">psychology</span>
    </div>
    <div class="space-y-sm">
      <p class="text-white/40 font-label-md text-label-md">AI Interviewer is typing...</p>
      <div class="p-md rounded-2xl rounded-tl-none bg-white/5 text-white/50 font-body-md text-body-md italic flex items-center gap-xs">
        <span class="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style="animation-delay: 0s"></span>
        <span class="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style="animation-delay: 0.15s"></span>
        <span class="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style="animation-delay: 0.3s"></span>
      </div>
    </div>
  `;
  transcriptDiv.appendChild(bubble);
  transcriptDiv.scrollTop = transcriptDiv.scrollHeight;
}

function finishMockInterview() {
  cleanupInterviewSession();
  
  // Calculate average session score
  const totalScore = interviewAnswers.reduce((sum, item) => sum + item.score, 0);
  const avgScore = Math.round(totalScore / interviewAnswers.length);

  // Save session record to global state
  const sessionRecord = {
    id: "mock-" + Date.now(),
    role: currentMockRole,
    completedAt: new Date().toISOString(),
    score: avgScore,
    answersCount: interviewAnswers.length
  };
  
  appState.mockInterviews.unshift(sessionRecord);
  
  appState.notifications.unshift({
    id: Date.now(),
    text: `Completed mock interview for ${currentMockRole.replace('_', ' ')} with score ${avgScore}%!`,
    read: false,
    time: "Just now"
  });

  saveState();
  
  // Display congratulations screen
  const ws = document.getElementById("interview-workspace");
  if (!ws) return;

  ws.innerHTML = `
    <div class="p-xl text-center space-y-lg max-w-md mx-auto animate-[fadeInSlideUp_0.4s_ease_out]">
      <span class="material-symbols-outlined text-[72px] text-green-500 icon-filled">verified</span>
      <div class="space-y-sm">
        <h3 class="font-extrabold text-xl text-on-surface dark:text-slate-100">Session Completed!</h3>
        <p class="text-sm text-on-surface-variant dark:text-slate-400">
          Your responses have been processed. You achieved a session grade of <b>${avgScore}%</b>.
        </p>
      </div>
      <div class="bg-surface-container-low dark:bg-slate-800 p-md rounded-xl text-xs font-semibold flex justify-around">
        <div>
          <p class="text-on-surface-variant dark:text-slate-400">Total Questions</p>
          <p class="text-lg text-on-surface dark:text-slate-150">${interviewAnswers.length}</p>
        </div>
        <div class="w-px bg-outline-variant/30 dark:bg-slate-700"></div>
        <div>
          <p class="text-on-surface-variant dark:text-slate-400">Final Grade</p>
          <p class="text-lg text-green-600 dark:text-green-400">${avgScore}%</p>
        </div>
      </div>
      <button onclick="loadInterviewQAPanel()" class="w-full bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 py-sm rounded-xl font-bold text-xs hover:opacity-90">Back to Panel</button>
    </div>
  `;
}

function abortInterview() {
  if (confirm("Cancel interview session? Current answers will be lost.")) {
    cleanupInterviewSession();
    loadInterviewQAPanel();
  }
}

// Workspace Option B: DSA Coding Arena Playground
function loadDSAArenaPanel() {
  const ws = document.getElementById("interview-workspace");
  if (!ws) return;

  ws.innerHTML = `
    <div class="flex-1 flex flex-col lg:flex-row min-h-0 divide-y lg:divide-y-0 lg:divide-x divide-outline-variant/20 dark:divide-slate-800">
      
      <!-- Panel 1: List of DSA Questions & Descriptions (1/2 width) -->
      <div class="flex-1 flex flex-col min-h-0 p-lg overflow-y-auto space-y-lg">
        <!-- Question selector -->
        <div>
          <label class="block text-xs font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-widest mb-xs" for="dsa-selector">Choose Problem</label>
          <select id="dsa-selector" class="w-full rounded-xl border border-outline-variant/50 dark:border-slate-700 bg-white dark:bg-slate-800 px-md py-sm font-body-md text-on-surface dark:text-slate-100 focus:ring-2 focus:ring-primary focus:outline-none">
            ${SmartData.DSA_QUESTIONS.map(q => `
              <option value="${q.id}" ${q.id === selectedDsaQuestionId ? 'selected' : ''}>[${q.difficulty}] ${q.title}</option>
            `).join("")}
          </select>
        </div>

        <!-- Dynamic problem details -->
        <div id="dsa-details" class="flex-1 space-y-md">
          <!-- Populated by selector change -->
        </div>
      </div>

      <!-- Panel 2: Interactive Editor & Terminal Outputs (1/2 width) -->
      <div class="flex-1 flex flex-col min-h-0 p-lg bg-surface-container-lowest/50 dark:bg-slate-900/30">
        <div class="flex-1 flex flex-col min-h-0 border border-outline-variant/30 dark:border-slate-850 rounded-2xl overflow-hidden bg-slate-900 shadow-lg">
          <!-- Editor Title bar -->
          <div class="px-md py-sm bg-slate-850 border-b border-slate-800 flex justify-between items-center text-slate-400 text-xs">
            <span class="font-bold flex items-center gap-xs"><span class="material-symbols-outlined text-[16px] text-yellow-500">javascript</span> solution.js</span>
            <button onclick="resetDsaStarterCode()" class="hover:text-white transition-colors flex items-center gap-xs">
              <span class="material-symbols-outlined text-[14px]">refresh</span> Reset Starter
            </button>
          </div>
          
          <!-- Monospaced Code Textarea Gutter Layout -->
          <div class="flex-1 flex min-h-0 relative">
            <!-- Line Number Gutter -->
            <div id="editor-gutter" class="w-10 bg-slate-950/40 select-none text-right pr-2 py-4 text-[11px] text-slate-600 font-mono border-r border-slate-800/40 overflow-hidden leading-[1.5]">
              <!-- Generated dynamically -->
            </div>
            <!-- Coding Textarea -->
            <textarea id="code-playground-editor" class="flex-1 bg-transparent text-slate-100 text-[13px] font-mono p-4 focus:outline-none focus:ring-0 resize-none overflow-y-auto leading-[1.5] code-editor-textarea" spellcheck="false"></textarea>
          </div>
        </div>

        <!-- Terminal panel (Fixed height) -->
        <div class="h-56 mt-lg flex flex-col border border-outline-variant/30 dark:border-slate-850 rounded-2xl overflow-hidden bg-slate-950 shadow-lg">
          <div class="px-md py-sm bg-slate-900 border-b border-slate-850 flex justify-between items-center text-slate-400 text-xs">
            <span class="font-bold flex items-center gap-xs"><span class="material-symbols-outlined text-[16px] text-emerald-500">terminal</span> Output Console</span>
            <div class="flex gap-sm">
              <button onclick="runDsaCode()" class="bg-slate-800 text-white font-bold hover:bg-slate-700 px-md py-1 rounded transition-all text-[11px]">Run Code</button>
              <button onclick="submitDsaCode()" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 font-extrabold hover:opacity-90 px-md py-1 rounded transition-all text-[11px]">Submit</button>
            </div>
          </div>
          <div id="console-terminal" class="flex-1 p-md text-slate-350 text-xs overflow-y-auto font-mono whitespace-pre-wrap leading-normal bg-black">
            Terminal ready. Click 'Run Code' to execute basic validation cases.
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind change selector triggers
  const dsaSelect = document.getElementById("dsa-selector");
  if (dsaSelect) {
    dsaSelect.addEventListener("change", (e) => {
      selectedDsaQuestionId = e.target.value;
      updateDsaQuestionWorkspace();
    });
  }

  // Update layout inside the fields
  updateDsaQuestionWorkspace();
}

function updateDsaQuestionWorkspace() {
  const q = SmartData.DSA_QUESTIONS.find(d => d.id === selectedDsaQuestionId);
  if (!q) return;

  // Render question text details on left column
  const details = document.getElementById("dsa-details");
  if (details) {
    let diffColor = "bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400";
    if (q.difficulty === "Medium") diffColor = "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    else if (q.difficulty === "Hard") diffColor = "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400";

    // Standard Simple markdown processor helper
    const parsedDesc = q.description
      .replace(/### (.*)/g, '<h4 class="font-bold text-sm text-on-surface dark:text-slate-150 mt-sm">$1</h4>')
      .replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="bg-surface-container-high dark:bg-slate-800 px-1 py-0.5 rounded font-mono text-xs text-red-600 dark:text-pink-400">$1</code>')
      .replace(/\n/g, '<br/>');

    details.innerHTML = `
      <div class="space-y-sm">
        <div class="flex items-center gap-sm">
          <h3 class="font-extrabold text-lg text-on-surface dark:text-slate-100">${q.title}</h3>
          <span class="px-sm py-xs ${diffColor} rounded-lg font-bold text-[10px] uppercase tracking-wider">${q.difficulty}</span>
        </div>
        <p class="text-xs text-on-surface-variant dark:text-slate-400 leading-relaxed pt-xs">
          ${parsedDesc}
        </p>
      </div>
    `;
  }

  // Render starter template code inside editor
  const editor = document.getElementById("code-playground-editor");
  const gutter = document.getElementById("editor-gutter");
  if (editor) {
    // Check if code was already submitted or cached in appState
    if (appState.codeSubmissions[selectedDsaQuestionId]) {
      editor.value = appState.codeSubmissions[selectedDsaQuestionId].code;
    } else {
      editor.value = q.starterCode;
    }

    // Sync line number gutter
    generateLineNumbers(editor.value);
    
    // Auto sync scroll
    editor.addEventListener("scroll", () => {
      if (gutter) gutter.scrollTop = editor.scrollTop;
    });

    editor.addEventListener("input", (e) => {
      generateLineNumbers(e.target.value);
    });
  }
  
  // Clear terminal
  const term = document.getElementById("console-terminal");
  if (term) term.innerHTML = "Terminal initialized. Ready.";
}

function generateLineNumbers(codeText) {
  const gutter = document.getElementById("editor-gutter");
  if (!gutter) return;

  const lineCount = codeText.split("\n").length;
  let nums = "";
  for (let i = 1; i <= Math.max(25, lineCount); i++) {
    nums += `${i}<br/>`;
  }
  gutter.innerHTML = nums;
}

function resetDsaStarterCode() {
  if (confirm("Reset current code workspace to original starter template?")) {
    const q = SmartData.DSA_QUESTIONS.find(d => d.id === selectedDsaQuestionId);
    const editor = document.getElementById("code-playground-editor");
    if (q && editor) {
      editor.value = q.starterCode;
      generateLineNumbers(editor.value);
      showToast("Code workspace reset!");
    }
  }
}

// Execution compiler for "Run Code"
function runDsaCode() {
  const editor = document.getElementById("code-playground-editor");
  const term = document.getElementById("console-terminal");
  if (!editor || !term) return;

  const userCode = editor.value;
  const q = SmartData.DSA_QUESTIONS.find(d => d.id === selectedDsaQuestionId);
  if (!q) return;

  term.innerHTML = "Executing basic test cases...\n\n";

  // Use evaluator validator defined in data.js
  const outcome = q.validator(userCode, q.testCases.slice(0, 2)); // Run first 2 cases only for demo run
  
  if (outcome.error) {
    term.innerHTML += `<span class="text-red-500 font-bold">Compilation/Runtime Error:</span>\n${outcome.error}`;
    return;
  }

  let finalTermLog = "";
  outcome.logs.forEach(log => {
    const colorClass = log.status === "Passed" ? "text-green-500 font-bold" : "text-red-500 font-bold";
    finalTermLog += `[Test Case ${log.testCaseIndex}] <span class="${colorClass}">${log.status}</span>\n`;
    finalTermLog += `  Input:    ${log.input}\n`;
    finalTermLog += `  Expected: ${log.expected}\n`;
    finalTermLog += `  Actual:   ${log.actual}\n\n`;
  });

  term.innerHTML = finalTermLog;
}

// Compilation Submission checking all test cases
function submitDsaCode() {
  const editor = document.getElementById("code-playground-editor");
  const term = document.getElementById("console-terminal");
  if (!editor || !term) return;

  const userCode = editor.value;
  const q = SmartData.DSA_QUESTIONS.find(d => d.id === selectedDsaQuestionId);
  if (!q) return;

  term.innerHTML = "Submitting code against all unit test cases...\n\n";

  setTimeout(() => {
    const outcome = q.validator(userCode, q.testCases);
    
    if (outcome.error) {
      term.innerHTML += `<span class="text-red-500 font-bold">Submission Failed:</span>\n${outcome.error}`;
      return;
    }

    let finalTermLog = "";
    outcome.logs.forEach(log => {
      const colorClass = log.status === "Passed" ? "text-green-500 font-bold" : "text-red-500 font-bold";
      finalTermLog += `[Test Case ${log.testCaseIndex}] <span class="${colorClass}">${log.status}</span>\n`;
    });

    if (outcome.passed) {
      finalTermLog += `\n<span class="text-green-500 font-extrabold text-sm">✓ ALL TEST CASES PASSED SUCCESSFULLY!</span>\n`;
      
      // Update appState coding solved statistics
      appState.codeSubmissions[selectedDsaQuestionId] = {
        status: "Passed",
        code: userCode
      };
      
      appState.notifications.unshift({
        id: Date.now(),
        text: `Successfully solved DSA challenge: ${q.title}!`,
        read: false,
        time: "Just now"
      });

      // Check if this solves a pending timeline action: e.g. Amazon coding round
      let updatedApp = false;
      appState.applications.forEach(app => {
        const job = SmartData.INITIAL_JOBS.find(j => j.id === app.jobId);
        if (job && app.status === "Coding Round") {
          // Auto advance their timeline step coding round!
          const activeIdx = app.timeline.findIndex(s => s.status === "active" && s.label === "Coding Round");
          if (activeIdx !== -1) {
            app.timeline[activeIdx].status = "completed";
            app.timeline[activeIdx].date = "Passed";
            app.timeline[activeIdx].note = `Score: 100% on coding challenge.`;
            
            // Advance to next stage
            app.timeline[activeIdx + 1].status = "active";
            app.timeline[activeIdx + 1].date = "Scheduled for tomorrow";
            app.timeline[activeIdx + 1].note = "Microsoft Teams interview link dispatched.";
            app.status = app.timeline[activeIdx + 1].label;
            updatedApp = true;
          }
        }
      });

      if (updatedApp) {
        appState.notifications.unshift({
          id: Date.now(),
          text: `Advanced application stage on Coding Round completion!`,
          read: false,
          time: "Just now"
        });
      }

      saveState();
      showToast(`Challenge "${q.title}" solved!`);
    } else {
      finalTermLog += `\n<span class="text-red-500 font-bold text-sm">✗ SOME TEST CASES FAILED.</span>\n`;
    }

    term.innerHTML = finalTermLog;
  }, 750);
}

// -------------------------------------------------------------
// TAB 5: PLACEMENT ANALYTICS
// -------------------------------------------------------------
function renderAnalytics(container) {
  const user = appState.user || { name: "Alex Rivera", branch: "Computer Science", cgpa: 9.2, skills: ["React", "Python"] };
  const isQualified = (user.cgpa >= 7.5);
  
  // Calculate dynamic skills percentage
  const skillCount = user.skills ? user.skills.length : 3;
  const skillsPercent = Math.min(60 + (skillCount * 5), 98);
  
  // Generate skills badges from actual user skills
  const skillBadges = (user.skills || ["React", "Node.js", "Python"]).slice(0, 3).map(sk => `
    <span class="px-2 py-0.5 bg-secondary-fixed text-on-secondary-fixed text-[10px] rounded font-bold dark:bg-slate-700 dark:text-slate-200">${sk}</span>
  `).join("");
  const extraSkillsCount = Math.max(0, (user.skills ? user.skills.length : 3) - 3);
  const extraSkillsHtml = extraSkillsCount > 0 ? `<span class="px-2 py-0.5 bg-surface-container-high text-on-surface-variant text-[10px] rounded font-bold dark:bg-slate-800 dark:text-slate-400">+${extraSkillsCount} More</span>` : "";

  container.innerHTML = `
    <div class="animate-[fadeInSlideUp_0.4s_ease_out] text-on-surface dark:text-slate-100 max-w-7xl mx-auto space-y-xl">
      <!-- Hero Section: Eligibility Status -->
      <section class="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-800/80 shadow-sm border border-outline-variant/35 dark:border-slate-800">
        <!-- Background Decorative Element -->
        <div class="absolute -right-20 -top-20 w-80 h-80 bg-secondary-container/10 rounded-full blur-3xl"></div>
        
        <div class="relative z-10 p-xl flex flex-col md:flex-row items-center justify-between gap-lg">
          <div class="flex-1">
            <div class="flex items-center gap-sm mb-xs">
              \${isQualified ? \`
                <span class="px-3 py-1 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 rounded-full font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <span class="material-symbols-outlined text-sm font-filled">check_circle</span> Qualified
                </span>
              \` : \`
                <span class="px-3 py-1 bg-error-container/20 text-error dark:text-red-400 rounded-full font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <span class="material-symbols-outlined text-sm">warning</span> Needs Improvement
                </span>
              \`}
            </div>
            <h1 class="font-headline-lg text-headline-lg mb-base text-on-surface dark:text-slate-200 text-3xl font-black">
              Eligibility Status: <span class="\${isQualified ? 'text-emerald-600 dark:text-emerald-400' : 'text-error'}">\${isQualified ? 'Qualified' : 'Not Qualified'}</span>
            </h1>
            <p class="text-body-lg text-on-surface-variant dark:text-slate-400 max-w-2xl mb-lg">
              \${isQualified 
                ? \`Congratulations, \${user.name}! You meet the baseline criteria for Tier-1 placements. Your profile is visible to recruiters, and your academic performance is in the top bracket. Refine your system design skills to secure premium offers.\`
                : \`You haven't met the base criteria for the current placement season yet. Your current CGPA (\${user.cgpa}) or technical assessment parameters require bridge coursework. Follow the roadmap below to unlock top-tier roles.\`}
            </p>
          </div>
          <div class="w-full md:w-1/3 flex flex-col gap-md">
            <div class="p-lg bg-primary-container text-on-primary-container rounded-2xl shadow-lg relative overflow-hidden">
              <div class="absolute right-0 bottom-0 opacity-10">
                <span class="material-symbols-outlined text-[120px]">rocket_launch</span>
              </div>
              <p class="font-bold text-lg mb-xs">Ready for Placement</p>
              <p class="text-sm opacity-90 mb-md">Your profile is visible to 200+ top recruiters.</p>
              <button onclick="showToast('Loading customized learning tracks...')" class="w-full bg-white text-primary font-bold py-2 rounded-xl transition-transform active:scale-95 text-xs shadow-md">
                View Improvement Plan
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- AI Growth Roadmap Bento Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <!-- Core Competencies (8 columns) -->
        <div class="lg:col-span-8 flex flex-col gap-gutter">
          <section class="glass-card p-xl rounded-2xl shadow-sm border border-outline-variant/35 dark:border-slate-800 bg-white dark:bg-slate-800/80">
            <div class="flex items-center justify-between mb-lg">
              <div>
                <h2 class="font-headline-md text-headline-md text-on-surface dark:text-slate-200 font-bold">AI Growth Roadmap</h2>
                <p class="text-body-md text-on-surface-variant dark:text-slate-400">Intelligent analysis of your performance across core pillars.</p>
              </div>
              <span class="material-symbols-outlined text-primary dark:text-sky-400 text-4xl">psychology</span>
            </div>
            
            <div class="space-y-xl">
              <!-- Tech Skills -->
              <div class="space-y-sm">
                <div class="flex justify-between items-end text-xs">
                  <div class="flex items-center gap-xs font-bold">
                    <span class="material-symbols-outlined text-primary dark:text-sky-400">code</span>
                    <span class="text-on-surface dark:text-slate-200">Technical Skills</span>
                  </div>
                  <span class="text-primary dark:text-sky-400 font-black">\${skillsPercent}%</span>
                </div>
                <div class="h-3 w-full bg-surface-container dark:bg-slate-700 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-primary to-secondary-container rounded-full skill-bar-shine" style="width: \${skillsPercent}%"></div>
                </div>
                <div class="flex gap-xs mt-xs overflow-x-auto pb-xs">
                  \${skillBadges}
                  \${extraSkillsHtml}
                </div>
              </div>
              
              <!-- Aptitude -->
              <div class="space-y-sm">
                <div class="flex justify-between items-end text-xs">
                  <div class="flex items-center gap-xs font-bold">
                    <span class="material-symbols-outlined text-primary dark:text-sky-400">calculate</span>
                    <span class="text-on-surface dark:text-slate-200">Aptitude &amp; Reasoning</span>
                  </div>
                  <span class="text-primary dark:text-sky-400 font-black">62%</span>
                </div>
                <div class="h-3 w-full bg-surface-container dark:bg-slate-700 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-primary to-secondary-container rounded-full" style="width: 62%"></div>
                </div>
                <p class="text-[11px] text-red-600 dark:text-red-400 font-bold flex items-center gap-1 mt-1">
                  <span class="material-symbols-outlined text-xs">warning</span> 
                  Needs focus: Quantitative Ability (Time &amp; Distance)
                </p>
              </div>
              
              <!-- Communication -->
              <div class="space-y-sm">
                <div class="flex justify-between items-end text-xs">
                  <div class="flex items-center gap-xs font-bold">
                    <span class="material-symbols-outlined text-primary dark:text-sky-400">record_voice_over</span>
                    <span class="text-on-surface dark:text-slate-200">Communication</span>
                  </div>
                  <span class="text-primary dark:text-sky-400 font-black">85%</span>
                </div>
                <div class="h-3 w-full bg-surface-container dark:bg-slate-700 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-primary to-secondary-container rounded-full" style="width: 85%"></div>
                </div>
                <p class="text-[11px] text-green-600 dark:text-green-400 font-bold flex items-center gap-1 mt-1">
                  <span class="material-symbols-outlined text-xs">thumb_up</span> 
                  Excellent verbal delivery in mock HR rounds.
                </p>
              </div>
            </div>
          </section>

          <!-- Skill Gap Analysis -->
          <section class="glass-card p-xl rounded-2xl shadow-sm border border-outline-variant/35 dark:border-slate-800 bg-white dark:bg-slate-800/80">
            <h3 class="font-title-lg text-title-lg mb-lg text-on-surface dark:text-slate-200 font-bold">Target Role: Software Engineer (Tier 1)</h3>
            <div class="flex flex-col md:flex-row gap-lg items-center">
              <div class="w-full md:w-1/2 flex justify-center">
                <div class="relative w-48 h-48 flex items-center justify-center">
                  <svg class="w-full h-full transform -rotate-90">
                    <circle class="text-surface-container dark:text-slate-700" cx="96" cy="96" fill="transparent" r="80" stroke="currentColor" stroke-width="12"></circle>
                    <circle class="text-primary dark:text-sky-500" cx="96" cy="96" fill="transparent" r="80" stroke="currentColor" stroke-dasharray="502.6" stroke-dashoffset="\${isQualified ? '75' : '125'}" stroke-width="12"></circle>
                  </svg>
                  <div class="absolute text-center">
                    <span class="text-3xl font-black text-primary dark:text-sky-400">\${isQualified ? '85%' : '75%'}</span>
                    <p class="text-[10px] text-on-surface-variant dark:text-slate-400 font-bold">MATCH</p>
                  </div>
                </div>
              </div>
              <div class="w-full md:w-1/2 space-y-md">
                <p class="text-body-md text-on-surface-variant dark:text-slate-400 text-xs">You are closely aligned with industry requirements. Bridge these gaps to increase your shortlist probability by 40%.</p>
                <ul class="space-y-base text-xs font-semibold">
                  <li class="flex items-center gap-sm">
                    <span class="w-2.5 h-2.5 rounded-full \${isQualified ? 'bg-emerald-500' : 'bg-red-500'}"></span>
                    <span class="text-on-surface dark:text-slate-200">Advanced Data Structures (\text-on-surface dark:text-slate-200">Advanced Data Structures (\${isQualified ? 'Completed' : 'Current: Basic'})</span>
                  </li>
                  <li class="flex items-center gap-sm">
                    <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span class="text-on-surface dark:text-slate-200">System Design fundamentals</span>
                  </li>
                  <li class="flex items-center gap-sm">
                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span class="text-on-surface dark:text-slate-200">Problem Solving (Exceeds Req.)</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <!-- Recommended Actions (4 columns) -->
        <div class="lg:col-span-4 flex flex-col gap-gutter">
          <section class="bg-surface-container-highest/30 dark:bg-slate-800/30 backdrop-blur-sm p-lg rounded-2xl border border-outline-variant/35 dark:border-slate-800 space-y-md">
            <div class="flex items-center gap-sm">
              <span class="material-symbols-outlined text-primary dark:text-sky-400">auto_awesome</span>
              <h3 class="font-title-lg text-title-lg text-on-surface dark:text-slate-200 font-bold">Recommended to Improve</h3>
            </div>
            
            <div class="space-y-md">
              <!-- Card 1 -->
              <div onclick="showToast('Starting Course: Advanced Data Structures')" class="p-md glass-card rounded-xl border-l-4 border-l-primary bg-white dark:bg-slate-800/50 hover:shadow-md transition-all cursor-pointer">
                <div class="flex justify-between items-start mb-xs text-[10px]">
                  <span class="material-symbols-outlined text-primary dark:text-sky-400 text-lg">school</span>
                  <span class="font-bold text-on-secondary-container bg-secondary-container px-1.5 rounded dark:bg-sky-500/10 dark:text-sky-400">COURSE</span>
                </div>
                <p class="font-bold text-on-surface dark:text-slate-200 text-xs mb-xs">Advanced Data Structures on Coursera</p>
                <p class="text-[11px] text-on-surface-variant dark:text-slate-400 leading-relaxed">Bridge the technical gap identified for SDE-1 roles.</p>
                <div class="flex items-center justify-between mt-sm text-[10px] font-bold">
                  <span class="text-on-surface-variant dark:text-slate-500">Duration: 12 Weeks</span>
                  <button class="text-primary dark:text-sky-400 flex items-center hover:underline">Enroll <span class="material-symbols-outlined text-xs">chevron_right</span></button>
                </div>
              </div>
              
              <!-- Card 2 -->
              <div onclick="showToast('Opening AWS Practitioner preparation course')" class="p-md glass-card rounded-xl border-l-4 border-l-secondary bg-white dark:bg-slate-800/50 hover:shadow-md transition-all cursor-pointer">
                <div class="flex justify-between items-start mb-xs text-[10px]">
                  <span class="material-symbols-outlined text-secondary dark:text-sky-400 text-lg">verified_user</span>
                  <span class="font-bold text-on-secondary-container bg-secondary-container px-1.5 rounded dark:bg-sky-500/10 dark:text-sky-400">CERT</span>
                </div>
                <p class="font-bold text-on-surface dark:text-slate-200 text-xs mb-xs">AWS Cloud Practitioner</p>
                <p class="text-[11px] text-on-surface-variant dark:text-slate-400 leading-relaxed">90% of your target companies require cloud awareness.</p>
                <div class="flex items-center justify-between mt-sm text-[10px] font-bold">
                  <span class="text-on-surface-variant dark:text-slate-500">Est. Effort: 20 Hours</span>
                  <button class="text-primary dark:text-sky-400 flex items-center hover:underline">View Prep <span class="material-symbols-outlined text-xs">chevron_right</span></button>
                </div>
              </div>
              
              <!-- Card 3 -->
              <div onclick="router('mock-interview')" class="p-md glass-card rounded-xl border-l-4 border-l-tertiary bg-white dark:bg-slate-800/50 hover:shadow-md transition-all cursor-pointer">
                <div class="flex justify-between items-start mb-xs text-[10px]">
                  <span class="material-symbols-outlined text-tertiary dark:text-amber-400 text-lg">groups</span>
                  <span class="font-bold text-on-tertiary-container bg-tertiary-container/20 px-1.5 rounded text-tertiary dark:text-amber-450">MOCK</span>
                </div>
                <p class="font-bold text-on-surface dark:text-slate-200 text-xs mb-xs">Live System Design Mock</p>
                <p class="text-[11px] text-on-surface-variant dark:text-slate-400 leading-relaxed">Practice with industry mentors from Amazon/Google.</p>
                <div class="flex items-center justify-between mt-sm text-[10px] font-bold">
                  <span class="text-on-surface-variant dark:text-slate-500">Next: Tomorrow, 6 PM</span>
                  <button class="text-primary dark:text-sky-400 flex items-center hover:underline">Book <span class="material-symbols-outlined text-xs">chevron_right</span></button>
                </div>
              </div>
            </div>
            
            <button onclick="showToast('Loading full roadmap schema...')" class="w-full mt-lg py-3 border-2 border-primary text-primary hover:bg-primary hover:text-white rounded-xl font-bold text-xs transition-colors">
              View Full Growth Plan
            </button>
          </section>
          
          <section class="p-lg rounded-2xl bg-gradient-to-br from-on-surface to-on-surface-variant text-surface relative overflow-hidden shadow-md">
            <div class="relative z-10">
              <h4 class="font-bold mb-xs text-sm">Career Path Prediction</h4>
              <p class="text-xs opacity-70 mb-md">Potential target role after completing your plan:</p>
              <div class="flex items-center gap-md">
                <div class="flex -space-x-2">
                  <div class="w-8 h-8 rounded-full border-2 border-on-surface bg-surface-container flex items-center justify-center">
                    <span class="material-symbols-outlined text-primary text-xs" style="font-variation-settings: 'FILL' 1;">terminal</span>
                  </div>
                  <div class="w-8 h-8 rounded-full border-2 border-on-surface bg-surface-container flex items-center justify-center">
                    <span class="material-symbols-outlined text-secondary text-xs" style="font-variation-settings: 'FILL' 1;">cloud</span>
                  </div>
                </div>
                <span class="text-xs font-bold">Cloud Architect</span>
              </div>
              <p class="text-[9px] mt-md opacity-60 italic">Estimated starting CTC: ₹14.5 - 18 LPA</p>
            </div>
            <div class="absolute top-0 right-0 w-24 h-24 bg-white/5 rotate-45 translate-x-12 -translate-y-8"></div>
          </section>
        </div>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// TAB 6: PROFILE SETTINGS
// -------------------------------------------------------------
function renderSettings(container) {
  const user = appState.user;
  
  container.innerHTML = `
    <div class="p-xl space-y-xl max-w-4xl mx-auto w-full overflow-y-auto">
      <div class="flex items-center justify-between">
        <h3 class="font-title-lg text-title-lg font-bold text-on-surface dark:text-slate-100">Manage Placement Profile</h3>
        <span class="text-xs text-on-surface-variant dark:text-slate-450 font-medium">Fields are synced globally with registration databases</span>
      </div>

      <form id="settings-form" class="glass-card rounded-2xl p-lg space-y-lg">
        
        <!-- Avatar Selector Row -->
        <div class="space-y-sm">
          <label class="block text-sm font-semibold text-on-surface dark:text-slate-200">Profile Picture Avatar</label>
          <div class="flex items-center gap-md">
            <img id="settings-avatar-preview" src="${user.avatar}" alt="Avatar Preview" class="w-16 h-16 rounded-full object-cover border-4 border-primary-container dark:border-sky-500/50"/>
            <div class="grid grid-cols-4 gap-xs">
              <button type="button" onclick="selectAvatar('male')" class="w-10 h-10 rounded-full border-2 hover:border-primary overflow-hidden flex items-center justify-center">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDR1zNjzfajJgfbhyiV-NV496DXFWAI8zDkbc0_lNYtVMz1oESIYU8FK7fsJxvtgh-71T-wl6dhgneEqewb3x476UM3Wbk2vkCkWL_Tvua7ynYF3ElnNfUlIO8j40pn0Xa2WYkbs7ll2WanNwWer1pcwtgGsQRWtDdeZtPGfwldJToiggFY13T4zD1VgQusgCHCQ3SkOZ6qVNjDLa4RMm3zvwHpcCtBl4eUozL3EnDfpk6V0jLeC3XluV_3WM5-BkQsP4tz5Lifq1Q" class="w-full h-full object-cover"/>
              </button>
              <button type="button" onclick="selectAvatar('female')" class="w-10 h-10 rounded-full border-2 hover:border-primary overflow-hidden flex items-center justify-center">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMsZ4gO_m5jA2vE44KjZ-8nvyh2pL9cT3zJ5rF13w1kL6m9y1n8m7u2v4x5" class="w-full h-full object-cover"/>
              </button>
            </div>
          </div>
        </div>

        <input type="hidden" id="settings-avatar-url" value="${user.avatar}"/>

        <!-- Prefilled data forms -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-lg">
          <div>
            <label class="block text-sm font-semibold text-on-surface dark:text-slate-200 mb-xs" for="settings-name">Full Name</label>
            <input type="text" id="settings-name" value="${user.name}" required class="w-full rounded-xl border border-outline-variant/60 dark:border-slate-700 bg-white dark:bg-slate-800 px-md py-sm font-body-md text-on-surface dark:text-slate-100 focus:ring-2 focus:ring-primary focus:outline-none"/>
          </div>
          <div>
            <label class="block text-sm font-semibold text-on-surface dark:text-slate-200 mb-xs" for="settings-email">Email Address</label>
            <input type="email" id="settings-email" value="${user.email}" required class="w-full rounded-xl border border-outline-variant/60 dark:border-slate-700 bg-white dark:bg-slate-800 px-md py-sm font-body-md text-on-surface dark:text-slate-100 focus:ring-2 focus:ring-primary focus:outline-none"/>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-lg">
          <div>
            <label class="block text-sm font-semibold text-on-surface dark:text-slate-200 mb-xs" for="settings-branch">Branch</label>
            <select id="settings-branch" class="w-full rounded-xl border border-outline-variant/60 dark:border-slate-700 bg-white dark:bg-slate-800 px-md py-sm font-body-md text-on-surface dark:text-slate-100 focus:ring-2 focus:ring-primary focus:outline-none">
              <option value="CSE" ${user.branch === 'CSE' ? 'selected' : ''}>Computer Science (CSE)</option>
              <option value="IT" ${user.branch === 'IT' ? 'selected' : ''}>Information Tech (IT)</option>
              <option value="ECE" ${user.branch === 'ECE' ? 'selected' : ''}>Electronics (ECE)</option>
              <option value="EEE" ${user.branch === 'EEE' ? 'selected' : ''}>Electrical (EEE)</option>
              <option value="Mech" ${user.branch === 'Mech' ? 'selected' : ''}>Mechanical (Mech)</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-on-surface dark:text-slate-200 mb-xs" for="settings-batch">Graduation Batch</label>
            <select id="settings-batch" class="w-full rounded-xl border border-outline-variant/60 dark:border-slate-700 bg-white dark:bg-slate-800 px-md py-sm font-body-md text-on-surface dark:text-slate-100 focus:ring-2 focus:ring-primary focus:outline-none">
              <option value="2024" ${user.batch === '2024' ? 'selected' : ''}>2024 Batch</option>
              <option value="2025" ${user.batch === '2025' ? 'selected' : ''}>2025 Batch</option>
              <option value="2026" ${user.batch === '2026' ? 'selected' : ''}>2026 Batch</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-on-surface dark:text-slate-200 mb-xs" for="settings-cgpa">Cumulative CGPA</label>
            <input type="number" step="0.01" min="0" max="10" id="settings-cgpa" value="${user.cgpa}" required class="w-full rounded-xl border border-outline-variant/60 dark:border-slate-700 bg-white dark:bg-slate-800 px-md py-sm font-body-md text-on-surface dark:text-slate-100 focus:ring-2 focus:ring-primary focus:outline-none"/>
          </div>
        </div>

        <!-- Resume upload simulation -->
        <div>
          <label class="block text-sm font-semibold text-on-surface dark:text-slate-200 mb-xs">Active Resume Link</label>
          <div class="flex items-center gap-md">
            <input type="text" id="settings-resume" value="${user.resumeName || ''}" required class="flex-1 rounded-xl border border-outline-variant/60 dark:border-slate-700 bg-white dark:bg-slate-800 px-md py-sm font-body-md text-on-surface dark:text-slate-100 focus:ring-2 focus:ring-primary focus:outline-none"/>
            <button type="button" onclick="simulateResumeUpload()" class="bg-primary/5 text-primary hover:bg-primary hover:text-white dark:bg-sky-500/5 dark:text-sky-400 dark:hover:bg-sky-500 dark:hover:text-slate-900 px-lg py-sm rounded-xl font-bold text-xs border border-primary/25 dark:border-sky-500/25 transition-all flex-shrink-0">
              Upload New PDF
            </button>
          </div>
        </div>

        <!-- Skills manager with chip clicks -->
        <div class="space-y-sm pt-md border-t border-outline-variant/10 dark:border-slate-800">
          <label class="block text-sm font-semibold text-on-surface dark:text-slate-200">Verified Technical Skills</label>
          <div id="settings-skills-chips" class="flex flex-wrap gap-xs py-xs">
            <!-- Chips rendered dynamically -->
          </div>
          <div class="flex gap-sm max-w-sm">
            <input type="text" id="add-skill-input" placeholder="Type new skill (e.g. Java, Docker)..." class="flex-1 rounded-xl border border-outline-variant/65 dark:border-slate-750 bg-white dark:bg-slate-800 px-md py-xs text-xs focus:ring-2 focus:ring-primary focus:outline-none text-on-surface dark:text-slate-100"/>
            <button type="button" onclick="addSkillChip()" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-md rounded-xl text-xs font-bold hover:opacity-90">+</button>
          </div>
        </div>

        <div class="pt-lg border-t border-outline-variant/10 dark:border-slate-800 flex justify-end">
          <button type="submit" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-xl py-sm rounded-xl font-bold hover:opacity-90 transition-all shadow-md shadow-primary/10">
            Save Profile details
          </button>
        </div>
      </form>
    </div>
  `;

  // Bind skills renderer
  renderSettingsSkillsChips();

  // Add submission listeners
  const form = document.getElementById("settings-form");
  if (form) {
    form.addEventListener("submit", handleSettingsSubmit);
  }

  // Input Enter triggers addition
  const addInput = document.getElementById("add-skill-input");
  if (addInput) {
    addInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addSkillChip();
      }
    });
  }
}

function selectAvatar(gender) {
  const preview = document.getElementById("settings-avatar-preview");
  const input = document.getElementById("settings-avatar-url");
  
  const femaleAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuAMsZ4gO_m5jA2vE44KjZ-8nvyh2pL9cT3zJ5rF13w1kL6m9y1n8m7u2v4x5";
  const maleAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuDR1zNjzfajJgfbhyiV-NV496DXFWAI8zDkbc0_lNYtVMz1oESIYU8FK7fsJxvtgh-71T-wl6dhgneEqewb3x476UM3Wbk2vkCkWL_Tvua7ynYF3ElnNfUlIO8j40pn0Xa2WYkbs7ll2WanNwWer1pcwtgGsQRWtDdeZtPGfwldJToiggFY13T4zD1VgQusgCHCQ3SkOZ6qVNjDLa4RMm3zvwHpcCtBl4eUozL3EnDfpk6V0jLeC3XluV_3WM5-BkQsP4tz5Lifq1Q";
  
  const activeUrl = gender === 'female' ? femaleAvatar : maleAvatar;
  
  if (preview) preview.src = activeUrl;
  if (input) input.value = activeUrl;
}

function simulateResumeUpload() {
  const name = prompt("Enter uploaded file name (e.g. Alex_Rivera_SDE_Resume.pdf):");
  if (name && name.toLowerCase().endsWith(".pdf")) {
    document.getElementById("settings-resume").value = name;
    showToast("PDF uploaded and prepared.");
  } else if (name) {
    alert("Please enter a valid filename ending in '.pdf'.");
  }
}

function renderSettingsSkillsChips() {
  const container = document.getElementById("settings-skills-chips");
  if (!container) return;

  container.innerHTML = appState.user.skills.map((skill, idx) => `
    <span class="px-sm py-xs bg-slate-100 dark:bg-slate-800 text-on-surface-variant dark:text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-xs">
      ${skill}
      <button type="button" onclick="removeSkillChip(${idx})" class="text-[12px] text-red-500 hover:text-red-700 select-none font-bold">×</button>
    </span>
  `).join("");
}

function removeSkillChip(idx) {
  appState.user.skills.splice(idx, 1);
  renderSettingsSkillsChips();
}

function addSkillChip() {
  const input = document.getElementById("add-skill-input");
  if (!input) return;

  const val = input.value.trim();
  if (val && !appState.user.skills.includes(val)) {
    appState.user.skills.push(val);
    input.value = "";
    renderSettingsSkillsChips();
  }
}

function handleSettingsSubmit(e) {
  e.preventDefault();
  
  const updatedCgpa = parseFloat(document.getElementById("settings-cgpa").value);
  if (isNaN(updatedCgpa) || updatedCgpa < 0 || updatedCgpa > 10) {
    alert("Please enter a valid cumulative CGPA value between 0.00 and 10.00");
    return;
  }

  // Save fields to appState
  appState.user.name = document.getElementById("settings-name").value.trim();
  appState.user.email = document.getElementById("settings-email").value.trim();
  appState.user.branch = document.getElementById("settings-branch").value;
  appState.user.batch = document.getElementById("settings-batch").value;
  appState.user.cgpa = updatedCgpa;
  appState.user.resumeName = document.getElementById("settings-resume").value.trim();
  appState.user.avatar = document.getElementById("settings-avatar-url").value;

  // Add Notification
  appState.notifications.unshift({
    id: Date.now(),
    text: "Your placement profile has been updated and synchronized.",
    read: false,
    time: "Just now"
  });

  saveState();
  renderHeaderProfile(); // Refresh static profile header
  renderNotifications();
  showToast("Profile details saved successfully!");
  
  // Return to dashboard to see changes
  setTimeout(() => router("dashboard"), 500);
}

// -------------------------------------------------------------
// TOAST ALERT SYSTEMS (Micro interactions)
// -------------------------------------------------------------
function showToast(message) {
  // Check if active container exists, or build one
  let box = document.getElementById("toast-container");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast-container";
    box.className = "fixed bottom-lg right-lg z-[200] space-y-xs pointer-events-none";
    document.body.appendChild(box);
  }

  const toast = document.createElement("div");
  toast.className = "bg-slate-900/95 dark:bg-slate-800/95 border border-outline-variant/20 dark:border-slate-700 text-slate-100 dark:text-slate-200 px-lg py-md rounded-xl shadow-xl flex items-center gap-sm pointer-events-auto transition-all duration-300 transform translate-y-8 opacity-0 max-w-sm";
  toast.innerHTML = `
    <span class="material-symbols-outlined text-green-500 font-bold">check_circle</span>
    <span class="text-xs font-semibold">${message}</span>
  `;

  box.appendChild(toast);
  
  // Trigger entry animation
  setTimeout(() => {
    toast.className = toast.className.replace("translate-y-8 opacity-0", "translate-y-0 opacity-100");
  }, 10);

  // Trigger exit animation
  setTimeout(() => {
    toast.className = toast.className.replace("translate-y-0 opacity-100", "translate-y-[-16px] opacity-0");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
// -------------------------------------------------------------
// DUAL ROLE NAVIGATION & VIEW RENDERERS (ADMIN / RESUME / PROFILE)
// -------------------------------------------------------------

function syncSidebarNavigation() {
  const sidebar = document.getElementById("sidebar");
  const header = document.querySelector("header");
  const main = document.querySelector("main");

  if (!appState.authenticated) {
    if (sidebar) sidebar.classList.add("hidden");
    if (header) header.classList.add("hidden");
    if (main) {
      main.className = "w-full min-h-screen bg-surface-bright flex flex-col pt-0 pl-0";
    }
    return;
  }

  // User is logged in
  if (sidebar) sidebar.classList.remove("hidden");
  if (header) header.classList.remove("hidden");
  if (main) {
    main.className = "w-full lg:pl-64 pt-[72px] h-screen overflow-y-auto bg-surface dark:bg-slate-900 flex flex-col";
  }

  const isRecruiter = (appState.userRole === "recruiter");
  
  // Hide/Show recruiter vs student elements
  const studentOnlyLinks = ["nav-resume"];
  studentOnlyLinks.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (isRecruiter) el.classList.add("hidden");
      else el.classList.remove("hidden");
    }
  });

  const recruiterOnlyLinks = ["nav-company-profiles", "nav-admin-analytics"];
  recruiterOnlyLinks.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (isRecruiter) el.classList.remove("hidden");
      else el.classList.add("hidden");
    }
  });

  const appBtnText = document.querySelector("#nav-applications span:not(.material-symbols-outlined)");
  if (appBtnText) {
    appBtnText.textContent = isRecruiter ? "Candidate Pipeline" : "Applications Tracker";
  }

  const jobsBtnText = document.querySelector("#nav-jobs span:not(.material-symbols-outlined)");
  if (jobsBtnText) {
    jobsBtnText.textContent = isRecruiter ? "Placement Drives" : "Companies & Openings";
  }

  const analyticsBtn = document.getElementById("nav-analytics");
  if (analyticsBtn) {
    const icon = analyticsBtn.querySelector(".material-symbols-outlined");
    const text = analyticsBtn.querySelector("span:not(.material-symbols-outlined)");
    if (icon) icon.textContent = isRecruiter ? "analytics" : "trending_up";
    if (text) text.textContent = isRecruiter ? "Recruitment Reports" : "Eligibility & Growth";
  }

  const profileBtn = document.getElementById("nav-profile");
  if (profileBtn) {
    const icon = profileBtn.querySelector(".material-symbols-outlined");
    const text = profileBtn.querySelector("span:not(.material-symbols-outlined)");
    if (icon) icon.textContent = isRecruiter ? "apartment" : "account_circle";
    if (text) text.textContent = isRecruiter ? "Company Profiles" : "Student Profile";
  }
}

function renderLogin(container) {
  const isStudent = (appState.loginPortal === "student");
  
  const brandingTitle = isStudent ? "Student Portal" : "HR Console";
  const brandingDesc = isStudent 
    ? "Elevate your career trajectory. Optimize your resumes, practice speech-to-text assessments, and sync verified credentials instantly."
    : "Streamline campus placement drives. Set CGPA cutoffs, manage candidates list, and review applications.";
  
  const icon = isStudent ? "person" : "business_center";
  const titleClass = isStudent ? "text-primary dark:text-sky-400" : "text-secondary dark:text-sky-400";
  const bgClass = isStudent ? "bg-primary/20 text-primary" : "bg-secondary-container/20 text-secondary";
  const defaultEmail = isStudent ? "alex@nexus.edu" : "admin@nexus.edu";
  const otherGateway = isStudent ? "recruiter" : "student";
  const otherGateLabel = isStudent ? "HR Console" : "Student Hub";
  
  container.innerHTML = `
    <main class="flex min-h-screen bg-slate-900 w-full animate-[fadeInSlideUp_0.4s_ease_out]">
      <!-- Left Panel: Decorative/Branding -->
      <section class="hidden lg:flex lg:w-1/2 gradient-mesh relative items-center justify-center p-xl overflow-hidden select-none">
        <div class="relative z-10 max-w-lg text-white space-y-lg">
          <div class="mb-xl">
            <h1 class="font-extrabold text-[40px] tracking-tight text-white mb-md">Academic Nexus</h1>
            <h2 class="font-bold text-xl text-primary dark:text-sky-400 mb-sm">${brandingTitle}</h2>
            <p class="text-sm text-slate-300 leading-relaxed">${brandingDesc}</p>
          </div>
          <div class="grid grid-cols-2 gap-md mt-xl">
            <div class="glass-panel p-md rounded-xl border border-white/10 bg-white/5">
              <span class="material-symbols-outlined text-secondary-container mb-sm text-[28px]" style="font-variation-settings: 'FILL' 1;">verified_user</span>
              <h3 class="font-bold text-sm mb-xs">Secure Auditing</h3>
              <p class="text-xs opacity-85 leading-relaxed">Encrypted ledger validation for all academic scores.</p>
            </div>
            <div class="glass-panel p-md rounded-xl border border-white/10 bg-white/5">
              <span class="material-symbols-outlined text-secondary-container mb-sm text-[28px]" style="font-variation-settings: 'FILL' 1;">bolt</span>
              <h3 class="font-bold text-sm mb-xs">Fast Synced</h3>
              <p class="text-xs opacity-85 leading-relaxed">Direct updates synced with central registers.</p>
            </div>
          </div>
          <!-- Decorative Image -->
          <div class="mt-xl rounded-xl overflow-hidden shadow-2xl border border-white/10">
            <img class="w-full h-44 object-cover animate-pulse" style="animation-duration: 8s" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDF59oA9l9I71xpoQ1TxpFigYnmRYt4WdssZMh75U4L2feKce28Obn4RmIO-rnazcd1gbhWMBnzXUgI7iVSyUAIASF1AiAnTOmsM1i-sAMCDj2RgPqxtc7fZpw_6YMjLMgV9ACBD5AvPT2zXDJkUtUfW_jEGlnHk0B-qdoIxeswHbue_bQf9UzjV2w9JnPVKReto7RhrnVzOYoHrHTrJz12GN54mQ_0o6dSLnzMpuM79qSv6oW8sljCv5eVDTvGXLIsZkOuROYAsDw" alt="Sleek Modern Lounge"/>
          </div>
        </div>
        <!-- Branding Accent -->
        <div class="absolute bottom-8 left-8 flex items-center gap-sm">
          <div class="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
            <span class="material-symbols-outlined text-primary font-filled text-[20px]">school</span>
          </div>
          <span class="font-bold text-sm text-white">SmartPlacement</span>
        </div>
      </section>
      <!-- Right Panel: Login Form -->
      <section class="w-full lg:w-1/2 flex items-center justify-center p-md lg:p-xl bg-surface-bright dark:bg-slate-900 text-on-surface dark:text-slate-100">
        <div class="w-full max-w-md space-y-xl">
          <!-- Back button -->
          <button onclick="router('gateway')" class="flex items-center gap-xs text-xs text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-sky-400 font-bold transition-colors">
            <span class="material-symbols-outlined text-sm">arrow_back</span>
            Back to Gateway Options
          </button>

          <div>
            <div class="flex items-center gap-sm mb-sm">
              <div class="w-10 h-10 ${bgClass} rounded-xl flex items-center justify-center">
                <span class="material-symbols-outlined text-lg font-filled">${icon}</span>
              </div>
              <h2 class="font-extrabold text-2xl">${brandingTitle} Login</h2>
            </div>
            <p class="text-xs text-on-surface-variant dark:text-slate-400">Enter your credentials to access the placements dashboard.</p>
          </div>

          <form class="space-y-md" id="loginForm">
            <!-- Email Field -->
            <div class="space-y-xs">
              <label class="block text-[10px] font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-wider" for="email">INSTITUTIONAL EMAIL</label>
              <div class="relative group">
                <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline dark:text-slate-500 group-focus-within:text-primary dark:group-focus-within:text-sky-400 transition-colors">mail</span>
                <input class="w-full pl-12 pr-4 py-3 bg-surface-container-low dark:bg-slate-800 border border-outline-variant/60 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-xs dark:text-slate-200" id="email" placeholder="name@college.edu" required type="email" value="${defaultEmail}"/>
              </div>
            </div>
            <!-- Password Field -->
            <div class="space-y-xs">
              <div class="flex justify-between items-center">
                <label class="block text-[10px] font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-wider" for="password">PASSWORD</label>
                <a class="text-[10px] font-bold text-primary dark:text-sky-400 hover:underline" href="#">Forgot Password?</a>
              </div>
              <div class="relative group">
                <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline dark:text-slate-500 group-focus-within:text-primary dark:group-focus-within:text-sky-400 transition-colors">lock</span>
                <input class="w-full pl-12 pr-12 py-3 bg-surface-container-low dark:bg-slate-800 border border-outline-variant/60 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-xs dark:text-slate-200" id="password" placeholder="••••••••" required type="password" value="password123"/>
                <button class="absolute right-4 top-1/2 -translate-y-1/2 text-outline dark:text-slate-500 hover:text-on-surface-variant" type="button" id="toggle-pass-btn">
                  <span class="material-symbols-outlined" id="toggle-pass-icon">visibility</span>
                </button>
              </div>
            </div>

            <!-- CTA -->
            <button id="login-submit-btn" class="w-full bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 font-bold py-4 rounded-xl shadow-lg hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-xs text-xs" type="submit">
              Sign In to Dashboard
              <span class="material-symbols-outlined">arrow_forward</span>
            </button>
          </form>

          <!-- Onboarding / Switch links -->
          <div class="mt-xl pt-lg border-t border-outline-variant/30 dark:border-slate-800 flex flex-col items-center gap-sm">
            <button onclick="switchLoginPortal('${otherGateway}')" class="text-xs text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-sky-400 transition-colors font-bold">
              Not a ${isStudent ? 'student' : 'recruiter'}? Switch to <span class="${titleClass}">${otherGateLabel}</span>
            </button>
          </div>
          
          <!-- Footer Legal -->
          <div class="mt-xl text-center">
            <p class="text-[10px] text-outline dark:text-slate-500">
              &copy; 2024 Academic Nexus Portal. <br/> Powered by SmartPlacement Analytics.
            </p>
          </div>
        </div>
      </section>
    </main>
  `;

  const form = document.getElementById("loginForm");
  const submitBtn = document.getElementById("login-submit-btn");
  const togglePassBtn = document.getElementById("toggle-pass-btn");
  const togglePassIcon = document.getElementById("toggle-pass-icon");
  const passField = document.getElementById("password");

  if (togglePassBtn && togglePassIcon && passField) {
    togglePassBtn.addEventListener("click", () => {
      const isPass = passField.type === "password";
      passField.type = isPass ? "text" : "password";
      togglePassIcon.textContent = isPass ? "visibility_off" : "visibility";
    });
  }

  if (form && submitBtn) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="material-symbols-outlined animate-spin text-[16px] mr-xs">progress_activity</span> Authenticating...
      `;

      setTimeout(() => {
        appState.authenticated = true;
        appState.userRole = appState.loginPortal;
        
        if (appState.userRole === "student") {
          appState.user = { ...SmartData.DEFAULT_PROFILE };
          appState.currentTab = "dashboard";
        } else {
          appState.user = {
            name: "Alex Rivera",
            email: "admin@nexus.edu",
            branch: "Placement Board Office",
            batch: "Talent Lead",
            cgpa: 10.0,
            skills: ["Corporate Relations", "Recruitment Operations"],
            avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDSS2u8gzCDU7TDzK6_6v8rxR6wz83hICO0jvQN9s3Imnn0H9To9K6tgi9nc-I3FpL9MNFBd3U0wQttYyXQFxxhmavLg9r6zsYWjfazZXSfiwK1NKUdnuzoHPp3Wz7o6YoRoXpjjJlDgNWyx6bwc_J6qO-j8hfyhD8kkvi2I6bRb-Oi9-ZUm6zvAoN7tS_4-h4dHL8WH88mAVcVIG387IXX03hr1PJxSmMbWraimgewmWFB-73HITU_3pUW8p5jMMmhoX-5Ezhagnk",
            resumeName: ""
          };
          appState.currentTab = "dashboard";
        }
        
        saveState();
        syncSidebarNavigation();
        renderHeaderProfile();
        router(appState.currentTab);
        showToast(`Welcome back, ${appState.user.name}!`);
      }, 1200);
    });
  }
}

function switchLoginPortal(portal) {
  appState.loginPortal = portal;
  router("login");
}

function renderResumeManagement(container) {
  const compPercentage = calculateProfileCompleteness();

  let resumesListHtml = "";
  if (!appState.uploadedResumes || appState.uploadedResumes.length === 0) {
    appState.uploadedResumes = [
      { id: "res-1", name: "Software_Engineer_Resume_2024.pdf", size: "2.4 MB", date: "Oct 12, 2023", status: "analyzed", parsedSkills: ["React", "Node.js", "Python", "SQL", "Tailwind CSS"] },
      { id: "res-2", name: "Data_Scientist_Draft_V2.docx", size: "1.1 MB", date: "Sep 28, 2023", status: "pending", parsedSkills: ["Python", "TensorFlow", "Pandas", "Agile"] }
    ];
    saveState();
  }

  resumesListHtml = appState.uploadedResumes.map(r => {
    let statusBadge = "";
    let actionBtn = "";
    
    if (r.status === "analyzed") {
      statusBadge = `
        <div class="px-sm py-1 bg-secondary-container/20 text-on-secondary-container dark:text-sky-400 rounded-full flex items-center gap-xs">
          <span class="material-symbols-outlined text-xs" style="font-variation-settings: 'FILL' 1;">stars</span>
          <span class="font-bold text-[9px] uppercase tracking-wider">Analyzed by AI</span>
        </div>
      `;
      actionBtn = `
        <button onclick="parseAIResume('${r.id}')" class="bg-surface-container-high dark:bg-slate-700 text-on-surface-variant dark:text-slate-200 px-md py-xs rounded-xl font-bold text-xs hover:bg-primary dark:hover:bg-sky-500 hover:text-white dark:hover:text-slate-900 transition-all flex items-center gap-xs">
          <span class="material-symbols-outlined text-[16px]">psychology</span> Parse AI
        </button>
      `;
    } else if (r.status === "parsing") {
      statusBadge = `
        <div class="px-sm py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full flex items-center gap-xs animate-pulse">
          <span class="material-symbols-outlined text-xs animate-spin">progress_activity</span>
          <span class="font-bold text-[9px] uppercase tracking-wider">Extracting...</span>
        </div>
      `;
      actionBtn = `
        <button disabled class="opacity-50 bg-slate-100 dark:bg-slate-800 text-slate-400 px-md py-xs rounded-xl font-bold text-xs flex items-center gap-xs">
          <span class="material-symbols-outlined text-[16px]">psychology</span> Parse AI
        </button>
      `;
    } else {
      statusBadge = `
        <div class="px-sm py-1 bg-surface-container-high dark:bg-slate-800 text-on-surface-variant dark:text-slate-400 rounded-full flex items-center gap-xs">
          <span class="material-symbols-outlined text-xs">pending</span>
          <span class="font-bold text-[9px] uppercase tracking-wider">Pending Review</span>
        </div>
      `;
      actionBtn = `
        <button onclick="parseAIResume('${r.id}')" class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-md py-xs rounded-xl font-bold text-xs hover:opacity-90 transition-all flex items-center gap-xs">
          <span class="material-symbols-outlined text-[16px]">psychology</span> Parse AI
        </button>
      `;
    }

    const isPdf = r.name.toLowerCase().endsWith(".pdf");
    const fileIcon = isPdf ? "picture_as_pdf" : "description";
    const iconColor = isPdf ? "text-red-650 bg-red-100 dark:bg-red-950/20" : "text-blue-600 bg-blue-100 dark:bg-blue-950/20";

    return `
      <div class="px-xl py-md flex flex-col sm:flex-row items-start sm:items-center gap-md sm:gap-lg hover:bg-surface-container-low dark:hover:bg-slate-850 transition-colors group">
        <div class="w-11 h-11 rounded-xl ${iconColor} flex items-center justify-center flex-shrink-0">
          <span class="material-symbols-outlined text-2xl">${fileIcon}</span>
        </div>
        <div class="flex-1 min-w-0">
          <h5 class="font-bold text-sm text-on-surface dark:text-slate-200 truncate">${r.name}</h5>
          <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-xs">Uploaded on ${r.date} &bull; ${r.size}</p>
        </div>
        <div class="flex items-center gap-md self-end sm:self-center">
          ${statusBadge}
          ${actionBtn}
          <button onclick="deleteResume('${r.id}')" class="w-8 h-8 flex items-center justify-center rounded-xl text-on-surface-variant dark:text-slate-400 hover:bg-error-container/20 hover:text-error transition-colors">
            <span class="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div class="p-xl space-y-xl max-w-6xl mx-auto w-full overflow-y-auto">
      
      <!-- Page Header -->
      <div class="flex flex-col gap-xs mb-lg">
        <h2 class="font-extrabold text-2xl text-on-background dark:text-slate-100">Resume Management</h2>
        <p class="text-sm text-on-surface-variant dark:text-slate-450">Upload and optimize your professional documents for better admin matches.</p>
      </div>

      <!-- Bento Grid Section -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        
        <!-- Upload Zone -->
        <div class="lg:col-span-2 glass-card rounded-2xl p-xl flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/60 dark:border-slate-700 hover:border-primary dark:hover:border-sky-500 transition-all group relative cursor-pointer" id="resume-dropzone">
          <div class="w-16 h-16 bg-primary/10 dark:bg-sky-500/10 rounded-full flex items-center justify-center mb-md group-hover:scale-105 transition-transform">
            <span class="material-symbols-outlined text-primary dark:text-sky-400 text-3xl font-filled">cloud_upload</span>
          </div>
          <h3 class="font-bold text-base text-on-surface dark:text-slate-200 mb-xs">Drag & drop your resume files</h3>
          <p class="text-xs text-on-surface-variant dark:text-slate-450 mb-lg text-center max-w-xs leading-relaxed">
            Our AI parser will automatically extract your technical skills, work achievements, and educational parameters.
          </p>
          <div class="flex flex-col items-center gap-md">
            <label class="bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 px-lg py-md rounded-xl font-bold text-xs cursor-pointer hover:opacity-90 transition-all select-none shadow-md shadow-primary/15">
              Browse Local Files
              <input type="file" id="resume-file-input" accept=".pdf,.docx" class="hidden"/>
            </label>
            <div class="flex gap-lg text-[10px] font-bold text-on-surface-variant dark:text-slate-450 uppercase tracking-wider">
              <span class="flex items-center gap-xs"><span class="material-symbols-outlined text-sm text-green-500">check_circle</span> PDF, DOCX</span>
              <span class="flex items-center gap-xs"><span class="material-symbols-outlined text-sm text-green-500">check_circle</span> Max 10MB</span>
            </div>
          </div>
        </div>

        <!-- AI Tips & Status -->
        <div class="flex flex-col gap-lg">
          <div class="glass-card rounded-2xl p-lg bg-primary-container text-white space-y-md">
            <div class="flex items-center gap-sm">
              <span class="material-symbols-outlined font-filled">auto_awesome</span>
              <h4 class="font-bold text-sm uppercase tracking-wider">AI Parsing Readiness</h4>
            </div>
            <p class="text-xs leading-relaxed opacity-90">Upload a clean PDF format structure to elevate algorithmic parsing accuracy by up to 40%.</p>
            <ul class="space-y-sm text-xs opacity-85 font-semibold">
              <li class="flex items-center gap-sm"><span class="material-symbols-outlined text-[14px]">check</span> Use standard category headers</li>
              <li class="flex items-center gap-sm"><span class="material-symbols-outlined text-[14px]">check</span> Avoid double-column layouts</li>
              <li class="flex items-center gap-sm"><span class="material-symbols-outlined text-[14px]">check</span> Bullet point project task actions</li>
            </ul>
          </div>

          <div class="glass-card rounded-2xl p-lg space-y-md">
            <h4 class="font-bold text-sm text-primary dark:text-sky-400 uppercase tracking-wider">Profile Score</h4>
            <div class="space-y-sm">
              <div class="flex justify-between items-baseline">
                <span class="text-xs text-on-surface-variant dark:text-slate-400">Match strength</span>
                <span class="font-extrabold text-lg text-primary dark:text-sky-400">${compPercentage}%</span>
              </div>
              <div class="w-full bg-surface-container dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div class="bg-primary dark:bg-sky-500 h-full rounded-full transition-all duration-500" style="width: ${compPercentage}%"></div>
              </div>
              <p class="text-[10px] text-on-surface-variant dark:text-slate-450 font-medium">Your resume elements place you higher than 75% of your batch peers.</p>
            </div>
          </div>
        </div>

      </div>

      <!-- Uploaded Resumes List -->
      <div class="glass-card rounded-2xl overflow-hidden mt-lg border border-outline-variant/20 dark:border-slate-800">
        <div class="px-xl py-lg border-b border-outline-variant/30 dark:border-slate-800 flex justify-between items-center bg-surface-bright/50 dark:bg-slate-850/50">
          <h3 class="font-bold text-sm text-on-surface dark:text-slate-200">Uploaded Resumes</h3>
          <div class="flex gap-sm">
            <button class="p-sm rounded-xl hover:bg-surface-container dark:hover:bg-slate-800 text-on-surface-variant dark:text-slate-400"><span class="material-symbols-outlined text-[18px]">filter_list</span></button>
            <button onclick="router('resume')" class="p-sm rounded-xl hover:bg-surface-container dark:hover:bg-slate-800 text-on-surface-variant dark:text-slate-400"><span class="material-symbols-outlined text-[18px]">refresh</span></button>
          </div>
        </div>
        <div class="divide-y divide-outline-variant/20 dark:divide-slate-800">
          ${resumesListHtml}
        </div>
        <div class="p-md bg-surface-bright/30 dark:bg-slate-850/20 border-t border-outline-variant/20 dark:border-slate-850 flex justify-center">
          <button class="text-primary dark:text-sky-400 font-bold text-xs hover:underline flex items-center gap-xs">
            View Archive Folder <span class="material-symbols-outlined text-[16px]">keyboard_arrow_right</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Extraction Results Modal Layer -->
    <div id="parse-modal-target" class="fixed inset-0 bg-black/60 z-[100] hidden items-center justify-center p-md backdrop-blur-sm transition-opacity duration-300"></div>
  `;

  const dropzone = document.getElementById("resume-dropzone");
  const fileInput = document.getElementById("resume-file-input");

  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());
    
    fileInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        handleResumeFileUpload(e.target.files[0]);
      }
    });

    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("drop-zone-active");
    });

    dropzone.addEventListener("dragleave", () => {
      dropzone.classList.remove("drop-zone-active");
    });

    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("drop-zone-active");
      if (e.dataTransfer.files.length > 0) {
        handleResumeFileUpload(e.dataTransfer.files[0]);
      }
    });
  }
}

function handleResumeFileUpload(file) {
  const allowedExtensions = [".pdf", ".docx"];
  const fileExt = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
  
  if (!allowedExtensions.includes(fileExt)) {
    alert("Invalid file format. Only PDF and DOCX documents are accepted.");
    return;
  }

  const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + " MB";
  const newResume = {
    id: "res-" + Date.now(),
    name: file.name,
    size: sizeMB,
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    status: "parsing",
    parsedSkills: ["JavaScript", "React", "TypeScript", "REST APIs", "gRPC", "Docker"]
  };

  appState.uploadedResumes.unshift(newResume);
  saveState();
  router("resume");

  setTimeout(() => {
    const r = appState.uploadedResumes.find(x => x.id === newResume.id);
    if (r) {
      r.status = "complete";
      saveState();
      router("resume");
      showToast("Resume parsing simulation complete!");
    }
  }, 2200);
}

function parseAIResume(id) {
  const r = appState.uploadedResumes.find(x => x.id === id);
  if (!r) return;

  const modal = document.getElementById("parse-modal-target");
  if (!modal) return;

  modal.innerHTML = `
    <div class="glass-card rounded-2xl p-xl max-w-md w-full shadow-2xl border border-outline-variant/30 dark:border-slate-700 animate-[fadeInSlideUp_0.3s_ease_out] text-center space-y-md text-on-surface dark:text-slate-100 bg-white dark:bg-slate-800">
      <div class="w-14 h-14 bg-primary/10 dark:bg-sky-500/10 rounded-full flex items-center justify-center mx-auto mb-sm">
        <span class="material-symbols-outlined text-primary dark:text-sky-400 text-3xl font-filled animate-bounce">auto_awesome</span>
      </div>
      <h3 class="font-extrabold text-lg">AI Skills Extraction Complete!</h3>
      <p class="text-xs text-on-surface-variant dark:text-slate-400">
        We identified <b>${r.parsedSkills.length} technical skills</b> and <b>3 key experience milestones</b> from the document "${r.name}".
      </p>
      
      <div class="py-md border-t border-b border-outline-variant/20 dark:border-slate-700 space-y-sm text-left">
        <p class="text-[10px] font-bold text-outline dark:text-slate-400 uppercase tracking-widest">Identified Skills</p>
        <div class="flex flex-wrap gap-xs">
          ${r.parsedSkills.map(s => `<span class="px-sm py-1 bg-primary/5 text-primary border border-primary/20 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20 rounded-lg text-[10px] font-bold">${s}</span>`).join("")}
        </div>
      </div>

      <button onclick="approveExtractedSkills('${r.id}')" class="w-full bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 py-sm rounded-xl font-bold text-xs hover:opacity-90 transition-all shadow-md shadow-primary/10">
        Sync & Update Profile
      </button>
    </div>
  `;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function approveExtractedSkills(id) {
  const r = appState.uploadedResumes.find(x => x.id === id);
  const modal = document.getElementById("parse-modal-target");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  if (r) {
    r.parsedSkills.forEach(s => {
      if (!appState.user.skills.includes(s)) {
        appState.user.skills.push(s);
      }
    });
    r.status = "analyzed";
    appState.user.resumeName = r.name;
    saveState();
    
    showToast("Profile skills and resume file successfully updated!");
    router("resume");
  }
}

function deleteResume(id) {
  if (confirm("Are you sure you want to delete this resume?")) {
    appState.uploadedResumes = appState.uploadedResumes.filter(x => x.id !== id);
    saveState();
    router("resume");
    showToast("Resume deleted.");
  }
}

function renderStudentProfileTab(container) {
  const compPercentage = calculateProfileCompleteness();
  const solvedCount = Object.keys(appState.codeSubmissions).length;
  const mockCount = appState.mockInterviews.length;

  container.innerHTML = `
    <div class="p-xl space-y-xl max-w-5xl mx-auto w-full overflow-y-auto">
      
      <!-- Profile Header Banner -->
      <section class="glass-card rounded-2xl p-lg flex flex-col md:flex-row items-center gap-lg relative overflow-hidden">
        <div class="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-secondary-container/10 rounded-full blur-3xl"></div>
        <div class="relative">
          <div class="w-28 h-28 rounded-2xl overflow-hidden shadow-xl border-4 border-white dark:border-slate-800 flex items-center justify-center bg-slate-100 dark:bg-slate-800">
            <img class="w-full h-full object-cover" src="${appState.user.avatar}" alt="${appState.user.name}"/>
          </div>
          <button onclick="router('settings')" class="absolute -bottom-2 -right-2 bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 p-1.5 rounded-lg shadow-lg hover:scale-115 transition-transform flex items-center justify-center">
            <span class="material-symbols-outlined text-[14px]">edit</span>
          </button>
        </div>
        <div class="flex-1 text-center md:text-left space-y-sm">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-md">
            <div>
              <h2 class="font-extrabold text-2xl text-on-surface dark:text-slate-100 leading-tight">${appState.user.name}</h2>
              <p class="text-secondary dark:text-sky-400 font-bold text-xs flex items-center justify-center md:justify-start gap-xs mt-xs">
                <span class="material-symbols-outlined text-sm font-filled">verified</span> Final Year ${appState.user.branch} Student
              </p>
            </div>
            <div class="flex gap-sm justify-center pt-xs md:pt-0">
              <button onclick="navigator.clipboard.writeText(window.location.href); showToast('Profile link copied!');" class="px-md py-sm border border-outline-variant/60 dark:border-slate-700 rounded-xl text-on-surface-variant dark:text-slate-355 hover:bg-surface-container dark:hover:bg-slate-800 transition-colors flex items-center gap-xs font-bold text-xs">
                <span class="material-symbols-outlined text-[14px]">share</span> Share Profile
              </button>
              <button onclick="router('settings')" class="px-md py-sm bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 rounded-xl shadow-md hover:opacity-90 transition-all flex items-center gap-xs font-bold text-xs">
                <span class="material-symbols-outlined text-[14px]">edit_note</span> Edit Profile
              </button>
            </div>
          </div>
          <p class="text-on-surface-variant dark:text-slate-400 text-xs max-w-xl leading-relaxed">
            Aspiring software developer with a strong foundation in scalable algorithms and database structures. Completed multiple mock assessments and coding playgrounds. Interested in internship and full-time hiring opportunities.
          </p>
        </div>
      </section>

      <!-- Profile Bento Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        
        <!-- Left Column: Academic & Metrics -->
        <div class="lg:col-span-2 space-y-lg">
          <!-- Academic Scorecard -->
          <div class="glass-card p-lg rounded-2xl">
            <div class="flex items-center gap-xs mb-lg text-primary dark:text-sky-400">
              <span class="material-symbols-outlined font-filled">school</span>
              <h3 class="font-bold text-sm uppercase tracking-wider">Academic Portfolio</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-md">
              <div class="p-md bg-surface-container-low dark:bg-slate-800 rounded-xl border border-outline-variant/20 dark:border-slate-700">
                <p class="text-[10px] text-on-surface-variant dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Current CGPA</p>
                <p class="text-lg font-black text-primary dark:text-sky-400">${appState.user.cgpa} / 10.0</p>
              </div>
              <div class="p-md bg-surface-container-low dark:bg-slate-800 rounded-xl border border-outline-variant/20 dark:border-slate-700">
                <p class="text-[10px] text-on-surface-variant dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Graduation Year</p>
                <p class="text-lg font-black text-on-surface dark:text-slate-200">${appState.user.batch}</p>
              </div>
              <div class="p-md bg-surface-container-low dark:bg-slate-800 rounded-xl border border-outline-variant/20 dark:border-slate-700">
                <p class="text-[10px] text-on-surface-variant dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Branch Stream</p>
                <p class="text-lg font-black text-on-surface dark:text-slate-200">${appState.user.branch}</p>
              </div>
            </div>
          </div>

          <!-- Solver stats scorecard -->
          <div class="glass-card p-lg rounded-2xl">
            <div class="flex items-center gap-xs mb-lg text-secondary dark:text-sky-400">
              <span class="material-symbols-outlined font-filled">emoji_events</span>
              <h3 class="font-bold text-sm uppercase tracking-wider">Skill Performance Metrics</h3>
            </div>
            <div class="grid grid-cols-2 gap-md">
              <div class="flex items-center gap-md p-sm bg-surface-container-low dark:bg-slate-800 rounded-xl">
                <div class="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 flex items-center justify-center">
                  <span class="material-symbols-outlined">terminal</span>
                </div>
                <div>
                  <h4 class="font-extrabold text-base text-on-surface dark:text-slate-100">${solvedCount}</h4>
                  <p class="text-[9px] font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-widest">DSA Solved</p>
                </div>
              </div>
              
              <div class="flex items-center gap-md p-sm bg-surface-container-low dark:bg-slate-800 rounded-xl">
                <div class="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <span class="material-symbols-outlined">forum</span>
                </div>
                <div>
                  <h4 class="font-extrabold text-base text-on-surface dark:text-slate-100">${mockCount}</h4>
                  <p class="text-[9px] font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-widest">Mock assessment</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Skills & Resume -->
        <div class="space-y-lg">
          <div class="glass-card p-lg rounded-2xl space-y-md">
            <div class="flex justify-between items-center">
              <h4 class="font-bold text-xs uppercase tracking-wider text-on-surface dark:text-slate-200">Skills Tags</h4>
              <button onclick="router('settings')" class="text-[10px] font-bold text-primary dark:text-sky-400 hover:underline">Edit</button>
            </div>
            <div class="flex flex-wrap gap-xs">
              ${appState.user.skills.map(s => `<span class="px-md py-1 bg-surface-container dark:bg-slate-800 text-on-surface dark:text-slate-200 rounded-lg text-xs font-bold border border-outline-variant/10 dark:border-slate-700">${s}</span>`).join("")}
              ${appState.user.skills.length === 0 ? `<p class="text-xs text-slate-500 italic">No skills added yet.</p>` : ""}
            </div>
          </div>

          <div class="glass-card p-lg rounded-2xl space-y-md">
            <h4 class="font-bold text-xs uppercase tracking-wider text-on-surface dark:text-slate-200">Active Resume</h4>
            ${appState.user.resumeName ? `
              <div class="p-md rounded-xl bg-green-500/5 border border-green-550/20 flex items-center gap-md">
                <span class="material-symbols-outlined text-green-600 dark:text-green-400 text-2xl">picture_as_pdf</span>
                <div class="min-w-0 flex-1">
                  <p class="font-bold text-xs text-on-surface dark:text-slate-200 truncate">${appState.user.resumeName}</p>
                  <p class="text-[9px] text-green-700 dark:text-green-400 font-bold uppercase tracking-wider mt-xs">Successfully Synced</p>
                </div>
              </div>
            ` : `
              <div class="p-md rounded-xl bg-error/5 border border-error-container/20 flex items-center gap-md cursor-pointer" onclick="router('resume')">
                <span class="material-symbols-outlined text-error text-2xl">warning</span>
                <div class="min-w-0 flex-1">
                  <p class="font-bold text-xs text-on-surface dark:text-slate-200">No Resume Attached</p>
                  <p class="text-[9px] text-error font-bold uppercase tracking-wider mt-xs">Resume is required to apply</p>
                </div>
              </div>
            `}
            <button onclick="router('resume')" class="w-full py-sm bg-surface-container dark:bg-slate-700 text-on-surface dark:text-slate-200 hover:bg-primary hover:text-white dark:hover:bg-sky-500 dark:hover:text-slate-900 rounded-xl transition-all font-bold text-xs flex justify-center items-center gap-xs">
              <span class="material-symbols-outlined text-sm">cloud_upload</span> Manage Resumes
            </button>
          </div>
        </div>

      </div>
    </div>
  `;
}

function renderHRDashboard(container) {
  container.innerHTML = `
    <div class="animate-[fadeInSlideUp_0.4s_ease_out] text-on-surface dark:text-slate-100">
      <!-- Welcome Section -->
      <section class="mb-xl relative overflow-hidden rounded-xl p-xl bg-primary-container text-on-primary shadow-lg">
        <div class="absolute -top-24 -right-24 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div class="relative z-10 flex flex-col md:flex-row justify-between items-end gap-lg">
          <div>
            <h1 class="font-headline-lg text-headline-lg mb-xs font-bold">Welcome back, Alex! 👋</h1>
            <p class="font-body-lg text-body-lg text-on-primary-container opacity-90 max-w-xl">
              Your recruitment pipeline is looking healthy today. You have 3 new shortlists to review and 2 interview drives starting tomorrow.
            </p>
          </div>
          <button onclick="router('jobs')" class="px-lg py-md bg-white text-primary font-bold rounded-xl shadow-lg hover:scale-105 transition-transform flex items-center gap-sm">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">rocket_launch</span>
            Post New Drive
          </button>
        </div>
      </section>

      <!-- Bento Grid: Stats & Analytics -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter mb-xl">
        <!-- Stat Card 1 -->
        <div class="glass-card p-lg rounded-xl flex flex-col justify-between group hover:border-primary/50 transition-all cursor-pointer">
          <div class="flex justify-between items-start">
            <div class="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
              <span class="material-symbols-outlined">groups</span>
            </div>
            <span class="font-label-md text-emerald-600 bg-emerald-50 px-sm py-xs rounded-full font-bold">+12%</span>
          </div>
          <div class="mt-md">
            <h3 class="text-on-surface-variant dark:text-slate-400 font-label-md">Total Applications</h3>
            <p class="font-headline-lg text-headline-lg text-primary font-black">1,284</p>
          </div>
        </div>
        <!-- Stat Card 2 -->
        <div class="glass-card p-lg rounded-xl flex flex-col justify-between group hover:border-secondary/50 transition-all cursor-pointer">
          <div class="flex justify-between items-start">
            <div class="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center text-secondary">
              <span class="material-symbols-outlined">rule</span>
            </div>
            <span class="font-label-md text-emerald-600 bg-emerald-50 px-sm py-xs rounded-full font-bold">+5%</span>
          </div>
          <div class="mt-md">
            <h3 class="text-on-surface-variant dark:text-slate-400 font-label-md">Shortlisted</h3>
            <p class="font-headline-lg text-headline-lg text-secondary font-black">432</p>
          </div>
        </div>
        <!-- Stat Card 3 -->
        <div class="glass-card p-lg rounded-xl flex flex-col justify-between group hover:border-tertiary/50 transition-all cursor-pointer">
          <div class="flex justify-between items-start">
            <div class="w-12 h-12 bg-tertiary/10 rounded-lg flex items-center justify-center text-tertiary">
              <span class="material-symbols-outlined">calendar_today</span>
            </div>
            <span class="font-label-md text-tertiary-container bg-tertiary-fixed-dim/20 px-sm py-xs rounded-full font-bold">Busy</span>
          </div>
          <div class="mt-md">
            <h3 class="text-on-surface-variant dark:text-slate-400 font-label-md">Interviews Pending</h3>
            <p class="font-headline-lg text-headline-lg text-tertiary font-black">28</p>
          </div>
        </div>
        <!-- Stat Card 4 -->
        <div class="glass-card p-lg rounded-xl flex flex-col justify-between group hover:border-primary/50 transition-all cursor-pointer">
          <div class="flex justify-between items-start">
            <div class="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
              <span class="material-symbols-outlined">verified</span>
            </div>
            <span class="font-label-md text-primary bg-primary-fixed-dim/20 px-sm py-xs rounded-full font-bold">Finalized</span>
          </div>
          <div class="mt-md">
            <h3 class="text-on-surface-variant dark:text-slate-400 font-label-md">Selected</h3>
            <p class="font-headline-lg text-headline-lg text-primary font-black">96</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        <!-- Recent Activity Feed -->
        <div class="lg:col-span-2 glass-card rounded-xl p-lg flex flex-col">
          <div class="flex justify-between items-center mb-lg">
            <h2 class="font-headline-md text-headline-md text-on-surface dark:text-slate-200 font-bold">Recent Activity</h2>
            <button onclick="router('applications')" class="text-primary dark:text-sky-400 font-label-md flex items-center gap-xs hover:underline">
              View All
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
          <div class="space-y-md">
            <!-- Activity Item 1 -->
            <div class="flex items-center gap-md p-md rounded-lg hover:bg-surface-container-low dark:hover:bg-slate-800 transition-colors group">
              <img class="w-12 h-12 rounded-full object-cover border border-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD-BXF_FtCJfGeU8Xb4UE9mNnJZmVRff2ltOhAAct1lgSBMN8_DR0m_eqOhKhw3FDRc5UooAFzKwiZ4Te4WnzLHXEdejPvq036whrAHcsVXDSM8N_Px_kMS6r5zasl1HjxNAlrYFfTPPJf1hSZ50nzAW2iloNZyyPRa2G32AnCOLYZqo1QSrMPjoR-jNSr-BCeuRATojs1vEDZdPf-S_Wt88tldh0hdiwsZMYX5Iu79U_eFQ_tbS37Qq3STZ2SR1B-AkOFg5q1zDko" alt="Sarah Chen"/>
              <div class="flex-grow">
                <div class="flex justify-between items-start">
                  <h4 class="font-body-md font-bold text-on-surface dark:text-slate-200">Sarah Chen</h4>
                  <span class="text-label-md text-on-surface-variant dark:text-slate-400">2 mins ago</span>
                </div>
                <p class="text-body-md text-on-surface-variant dark:text-slate-400">Applied for <span class="text-primary dark:text-sky-400 font-semibold">Senior Frontend Developer</span> role.</p>
              </div>
              <div class="px-sm py-xs rounded-full bg-secondary-container/20 text-on-secondary-container text-label-md font-bold">New App</div>
            </div>
            <!-- Activity Item 2 -->
            <div class="flex items-center gap-md p-md rounded-lg hover:bg-surface-container-low dark:hover:bg-slate-800 transition-colors group">
              <div class="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-primary dark:bg-sky-500/20 dark:text-sky-450">
                <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">auto_awesome</span>
              </div>
              <div class="flex-grow">
                <div class="flex justify-between items-start">
                  <h4 class="font-body-md font-bold text-on-surface dark:text-slate-200">System Shortlist</h4>
                  <span class="text-label-md text-on-surface-variant dark:text-slate-400">15 mins ago</span>
                </div>
                <p class="text-body-md text-on-surface-variant dark:text-slate-400">AI has shortlisted <span class="text-primary dark:text-sky-400 font-semibold">James Wilson</span> for Technical Round.</p>
              </div>
              <div class="px-sm py-xs rounded-full bg-primary-container/10 text-primary dark:text-sky-400 text-label-md font-bold">Auto-Rank</div>
            </div>
            <!-- Activity Item 3 -->
            <div class="flex items-center gap-md p-md rounded-lg hover:bg-surface-container-low dark:hover:bg-slate-800 transition-colors group">
              <img class="w-12 h-12 rounded-full object-cover border border-outline-variant/40" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWW8i_7DT1i7eeEHkOEzWSTpU4AqV9rSaOkJ7B8z-YuJSY41U33619_3bOEdWbH24Kz3z27jTDr2mZp4Gm3k8OCahKtp556cCDfPY3EVkWLuJIfuuFIfpmgUyZs8cNseUL2aBj6vBk7RLFExvsR5GGqaO71fMMtJnkho4o5ZPXDlBEBzW0ZSLKH0YNQ8ID-2ehx9wD8fFMRmFkuVK-ap08DoTewUEpUsFQ9uximuMl0ab6kBUTt392E2QFb2SGbqPFSvRGqFp7WMU" alt="Marcus Thorne"/>
              <div class="flex-grow">
                <div class="flex justify-between items-start">
                  <h4 class="font-body-md font-bold text-on-surface dark:text-slate-200">Marcus Thorne</h4>
                  <span class="text-label-md text-on-surface-variant dark:text-slate-400">1 hour ago</span>
                </div>
                <p class="text-body-md text-on-surface-variant dark:text-slate-400">Confirmed attendance for <span class="text-primary dark:text-sky-400 font-semibold">UX Design Interview</span>.</p>
              </div>
              <div class="px-sm py-xs rounded-full bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-label-md font-bold">Confirmed</div>
            </div>
            <!-- Activity Item 4 -->
            <div class="flex items-center gap-md p-md rounded-lg hover:bg-surface-container-low dark:hover:bg-slate-800 transition-colors group">
              <div class="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center text-tertiary dark:bg-amber-500/20 dark:text-amber-400">
                <span class="material-symbols-outlined">schedule_send</span>
              </div>
              <div class="flex-grow">
                <div class="flex justify-between items-start">
                  <h4 class="font-body-md font-bold text-on-surface dark:text-slate-200">Interview Reminder</h4>
                  <span class="text-label-md text-on-surface-variant dark:text-slate-400">2 hours ago</span>
                </div>
                <p class="text-body-md text-on-surface-variant dark:text-slate-400">Automatic reminder sent to 14 candidates for tomorrow's drive.</p>
              </div>
              <div class="px-sm py-xs rounded-full bg-tertiary-container/10 text-tertiary dark:text-amber-400 text-label-md font-bold">System</div>
            </div>
          </div>
        </div>

        <!-- Recruitment Progress / Quick Actions -->
        <div class="flex flex-col gap-gutter">
          <!-- Recruitment Health Glass Card -->
          <div class="glass-card rounded-xl p-lg space-y-md bg-white dark:bg-slate-800">
            <h2 class="font-label-md text-on-surface-variant dark:text-slate-400 font-bold uppercase tracking-wider">Drive Efficiency</h2>
            <div>
              <div class="flex items-center justify-between mb-xs">
                <span class="font-body-md text-on-surface dark:text-slate-200 text-xs">Interview Conversion</span>
                <span class="font-label-md text-primary dark:text-sky-400 font-bold text-xs">78%</span>
              </div>
              <div class="w-full h-2 bg-surface-container dark:bg-slate-700 rounded-full overflow-hidden">
                <div class="h-full bg-primary dark:bg-sky-500 rounded-full" style="width: 78%"></div>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-xs">
                <span class="font-body-md text-on-surface dark:text-slate-200 text-xs">Response Rate</span>
                <span class="font-label-md text-secondary dark:text-sky-400 font-bold text-xs">92%</span>
              </div>
              <div class="w-full h-2 bg-surface-container dark:bg-slate-700 rounded-full overflow-hidden">
                <div class="h-full bg-secondary dark:bg-sky-400 rounded-full" style="width: 92%"></div>
              </div>
            </div>
          </div>

          <!-- Upcoming Interview Drive Widget -->
          <div class="glass-card rounded-xl p-lg bg-surface-bright/50 dark:bg-slate-800/30 border-primary-container/20 space-y-md">
            <div class="flex items-center gap-sm">
              <span class="material-symbols-outlined text-primary dark:text-sky-400">event_upcoming</span>
              <h2 class="font-title-lg text-title-lg text-on-surface dark:text-slate-250 font-bold">Next Drive</h2>
            </div>
            <div class="bg-white/50 dark:bg-slate-800/50 p-md rounded-lg border border-outline-variant/30">
              <p class="font-label-md text-primary dark:text-sky-400 font-bold text-xs">Tomorrow, 10:00 AM</p>
              <h3 class="font-body-lg font-bold text-on-surface dark:text-slate-200 text-xs mt-xs">Google Campus Recruitment</h3>
              <p class="text-label-md text-on-surface-variant dark:text-slate-400 flex items-center gap-xs text-[10px] mt-xs">
                <span class="material-symbols-outlined text-[14px]">location_on</span>
                Conference Hall A
              </p>
            </div>
            <div class="flex -space-x-3 items-center">
              <img class="w-8 h-8 rounded-full border-2 border-white dark:border-slate-800" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSS2u8gzCDU7TDzK6_6v8rxR6wz83hICO0jvQN9s3Imnn0H9To9K6tgi9nc-I3FpL9MNFBd3U0wQttYyXQFxxhmavLg9r6zsYWjfazZXSfiwK1NKUdnuzoHPp3Wz7o6YoRoXpjjJlDgNWyx6bwc_J6qO-j8hfyhD8kkvi2I6bRb-Oi9-ZUm6zvAoN7tS_4-h4dHL8WH88mAVcVIG387IXX03hr1PJxSmMbWraimgewmWFB-73HITU_3pUW8p5jMMmhoX-5Ezhagnk" alt="recruiter 1"/>
              <img class="w-8 h-8 rounded-full border-2 border-white dark:border-slate-800" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDgx5o2jFzeaqCwU6-D_433dgTbb1Yfwjy3fRARL6htyFwoM50NE-9k5aBvvz0aRGxnufxMMf8d8fI_7oq8fvLNqRms6TFa6yOUdggy6s3tbKqzBGWpaz3NZH0zf0zfhZmrglKLpLwLiLu6FxmXhhpQf4lxYSV2myf4SRErez8W9InpBMojDpLGcNZ-UcipoSiTwM63mD8RhA1HhVSAFE_0j5A6BhNeWcAYxY-dkKGHifaOmD7wdnx8CaxlDoNjI4vXKgjLTPvUCVA" alt="recruiter 2"/>
              <div class="w-8 h-8 rounded-full bg-surface-container-high border-2 border-white dark:border-slate-800 flex items-center justify-center text-[10px] font-bold text-on-surface-variant">+4</div>
            </div>
            <button onclick="showToast('Loading full interview schedule...')" class="w-full py-sm border border-primary text-primary hover:bg-primary hover:text-white rounded-lg font-bold text-xs transition-all">
              View Schedule
            </button>
          </div>

          <!-- Quick Action Buttons -->
          <div class="grid grid-cols-2 gap-sm">
            <button onclick="showToast('Drag & drop CV uploads initiated')" class="flex flex-col items-center justify-center p-md glass-card rounded-xl hover:bg-primary-container hover:text-on-primary transition-all group">
              <span class="material-symbols-outlined mb-xs text-primary group-hover:text-on-primary">file_upload</span>
              <span class="text-label-md text-xs font-bold">Upload CVs</span>
            </button>
            <button onclick="showToast('Bulk mail system opening...')" class="flex flex-col items-center justify-center p-md glass-card rounded-xl hover:bg-primary-container hover:text-on-primary transition-all group">
              <span class="material-symbols-outlined mb-xs text-primary group-hover:text-on-primary">mail</span>
              <span class="text-label-md text-xs font-bold">Bulk Email</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function getHRDrives() {
  const customIds = new Set((appState.customJobs || []).map(job => String(job.id)));
  const base = SmartData.INITIAL_JOBS.filter(job => !customIds.has(String(job.id))).map(job => ({
    id: job.id,
    company: job.company,
    title: job.title,
    salary: job.salary,
    location: job.location,
    requirements: job.requirements,
    cgpaCutoff: job.cgpaCutoff,
    branches: job.branches,
    appliedCount: job.appliedCount || 0,
    status: job.status || "Active",
    deadline: job.deadline || "Open",
    type: job.type || "Full-Time",
    logo: job.logo
  }));

  const custom = (appState.customJobs || []).map(job => ({
    id: job.id,
    company: job.company || "Campus Partner",
    title: job.title || job.role || "Placement Drive",
    salary: job.salary || "12 LPA",
    location: job.location || "Campus",
    requirements: job.requirements || "CSE, IT",
    cgpaCutoff: job.cgpa || job.cgpaCutoff || 7.5,
    branches: Array.isArray(job.branches) ? job.branches : String(job.branch || "CSE, IT").split(",").map(x => x.trim()),
    appliedCount: job.appliedCount || 0,
    status: job.status || "Draft",
    deadline: job.deadline || "New",
    type: job.type || "Full-Time",
    logo: job.logo || ""
  }));

  return [...custom, ...base];
}

function renderPlacementDrivesManagement(container) {
  const drives = getHRDrives();
  const activeCount = drives.filter(d => d.status !== "Closed").length;
  const totalApplicants = drives.reduce((sum, d) => sum + (Number(d.appliedCount) || 0), 0);
  const averagePackage = Math.round(drives.reduce((sum, d) => sum + (parseFloat(d.salary) || 0), 0) / Math.max(drives.length, 1));

  const rows = drives.map(d => `
    <tr class="hover:bg-surface-container-low dark:hover:bg-slate-800 transition-colors">
      <td class="px-lg py-md">
        <div class="flex items-center gap-sm">
          <div class="w-10 h-10 rounded-lg bg-white dark:bg-slate-900 border border-outline-variant/30 flex items-center justify-center overflow-hidden">
            ${d.logo ? `<img class="w-8 h-8 object-contain" src="${d.logo}" alt="${d.company}"/>` : `<span class="material-symbols-outlined text-primary">business</span>`}
          </div>
          <div>
            <p class="font-bold text-sm text-on-surface dark:text-slate-100">${d.title}</p>
            <p class="text-[11px] text-on-surface-variant dark:text-slate-400">${d.company} | ${d.type}</p>
          </div>
        </div>
      </td>
      <td class="px-lg py-md text-xs font-bold text-primary dark:text-sky-400">${d.salary}</td>
      <td class="px-lg py-md text-xs text-on-surface-variant dark:text-slate-400">${d.cgpaCutoff}+ CGPA<br>${d.branches.join(", ")}</td>
      <td class="px-lg py-md text-xs font-semibold">${d.appliedCount} applicants</td>
      <td class="px-lg py-md">
        <select onchange="updateDriveStatus('${d.id}', this.value)" class="rounded-lg border-none bg-surface-container-low dark:bg-slate-700 text-xs font-bold focus:ring-primary">
          ${["Draft", "Active", "Interviewing", "Closed"].map(s => `<option value="${s}" ${d.status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
      <td class="px-lg py-md text-right">
        <button onclick="showToast('Opening ${d.company} drive workspace...')" class="px-md py-xs rounded-lg bg-primary/10 text-primary dark:text-sky-400 text-xs font-bold">Manage</button>
      </td>
    </tr>
  `).join("");

  container.innerHTML = `
    <div class="p-lg lg:p-xl max-w-7xl mx-auto w-full space-y-lg text-on-surface dark:text-slate-100">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-md">
        <div>
          <h1 class="text-2xl font-black">Placement Drives Management</h1>
          <p class="text-sm text-on-surface-variant dark:text-slate-400 mt-xs">Create drives, tune eligibility, monitor applicants, and move drives through the hiring cycle.</p>
        </div>
        <button onclick="document.getElementById('new-drive-panel').classList.toggle('hidden')" class="px-lg py-sm bg-primary dark:bg-sky-500 text-white dark:text-slate-900 rounded-xl font-bold text-sm flex items-center gap-xs">
          <span class="material-symbols-outlined text-[18px]">add</span> New Drive
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-md">
        ${[
          ["Active Drives", activeCount, "work"],
          ["Total Applicants", totalApplicants, "groups"],
          ["Average Package", `${averagePackage} LPA`, "payments"]
        ].map(([label, value, icon]) => `
          <div class="glass-card rounded-xl p-lg bg-white dark:bg-slate-800">
            <span class="material-symbols-outlined text-primary dark:text-sky-400">${icon}</span>
            <p class="text-[10px] uppercase tracking-widest text-on-surface-variant dark:text-slate-400 font-bold mt-md">${label}</p>
            <p class="text-2xl font-black mt-xs">${value}</p>
          </div>
        `).join("")}
      </div>

      <form id="new-drive-panel" onsubmit="event.preventDefault(); publishNewDriveSubmit();" class="hidden glass-card rounded-xl p-lg bg-white dark:bg-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-md">
        <input id="drive-role" class="rounded-xl border-outline-variant/50 dark:bg-slate-900 dark:border-slate-700 text-sm" placeholder="Role title" required>
        <input id="drive-salary" class="rounded-xl border-outline-variant/50 dark:bg-slate-900 dark:border-slate-700 text-sm" placeholder="Package LPA" type="number" step="0.1">
        <input id="drive-cgpa" class="rounded-xl border-outline-variant/50 dark:bg-slate-900 dark:border-slate-700 text-sm" placeholder="CGPA cutoff" type="number" step="0.1">
        <input id="drive-batch" class="rounded-xl border-outline-variant/50 dark:bg-slate-900 dark:border-slate-700 text-sm" placeholder="Batch" value="2026">
        <textarea id="drive-desc" class="md:col-span-2 rounded-xl border-outline-variant/50 dark:bg-slate-900 dark:border-slate-700 text-sm" placeholder="Drive notes"></textarea>
        <div class="lg:col-span-2 flex flex-wrap items-center gap-sm text-xs">
          ${["cse:CSE", "it:IT", "ece:ECE", "mech:ME"].map(item => {
            const [id, label] = item.split(":");
            return `<label class="px-md py-sm rounded-xl bg-surface-container-low dark:bg-slate-900 flex items-center gap-xs"><input id="dept-${id}" type="checkbox" checked class="rounded text-primary"> ${label}</label>`;
          }).join("")}
          <div id="skills-container" class="hidden"><span>React</span><span>SQL</span><span>Communication</span></div>
          <button class="ml-auto px-lg py-sm bg-primary text-white rounded-xl font-bold" type="submit">Publish Drive</button>
        </div>
      </form>

      <div class="glass-card rounded-xl bg-white dark:bg-slate-800 overflow-hidden">
        <div class="p-lg border-b border-outline-variant/25 dark:border-slate-700 flex flex-col md:flex-row gap-md md:items-center justify-between">
          <h2 class="font-bold">Drive Registry</h2>
          <input oninput="filterHRTable('drive-table-body', this.value)" class="rounded-xl border-none bg-surface-container-low dark:bg-slate-900 text-sm md:w-72" placeholder="Search drives">
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full text-left">
            <thead class="text-[10px] uppercase tracking-widest text-on-surface-variant dark:text-slate-400 bg-surface-container-low dark:bg-slate-900">
              <tr><th class="px-lg py-md">Drive</th><th class="px-lg py-md">Package</th><th class="px-lg py-md">Eligibility</th><th class="px-lg py-md">Applicants</th><th class="px-lg py-md">Status</th><th class="px-lg py-md"></th></tr>
            </thead>
            <tbody id="drive-table-body" class="divide-y divide-outline-variant/20 dark:divide-slate-700">${rows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderCompanyProfileManagement(container) {
  const companies = [...new Map(getHRDrives().map(d => [d.company, d])).values()];
  container.innerHTML = `
    <div class="p-lg lg:p-xl max-w-7xl mx-auto w-full space-y-lg text-on-surface dark:text-slate-100">
      <div class="flex flex-col md:flex-row justify-between gap-md md:items-end">
        <div>
          <h1 class="text-2xl font-black">Company Profile Management</h1>
          <p class="text-sm text-on-surface-variant dark:text-slate-400 mt-xs">Maintain recruiter partners, contacts, drive history, hiring focus, and approval status.</p>
        </div>
        <button onclick="showToast('Company onboarding form opened.')" class="px-lg py-sm rounded-xl bg-primary text-white dark:bg-sky-500 dark:text-slate-900 font-bold text-sm flex items-center gap-xs">
          <span class="material-symbols-outlined text-[18px]">add_business</span> Add Company
        </button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
        ${companies.map((c, index) => `
          <article class="glass-card rounded-xl p-lg bg-white dark:bg-slate-800 space-y-md">
            <div class="flex items-start gap-md">
              <div class="w-12 h-12 rounded-xl border border-outline-variant/30 bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
                ${c.logo ? `<img class="w-9 h-9 object-contain" src="${c.logo}" alt="${c.company}"/>` : `<span class="material-symbols-outlined text-primary">apartment</span>`}
              </div>
              <div class="min-w-0">
                <h2 class="font-black truncate">${c.company}</h2>
                <p class="text-xs text-on-surface-variant dark:text-slate-400">${c.location}</p>
              </div>
              <span class="ml-auto px-sm py-xs rounded-full text-[10px] font-bold ${index % 3 === 0 ? "bg-emerald-100 text-emerald-700" : "bg-primary/10 text-primary"}">${index % 3 === 0 ? "Verified" : "Active"}</span>
            </div>
            <div class="grid grid-cols-3 gap-sm text-center">
              <div class="rounded-lg bg-surface-container-low dark:bg-slate-900 p-sm"><p class="text-lg font-black">${Math.max(1, index + 1)}</p><p class="text-[9px] uppercase text-on-surface-variant">Drives</p></div>
              <div class="rounded-lg bg-surface-container-low dark:bg-slate-900 p-sm"><p class="text-lg font-black">${c.appliedCount}</p><p class="text-[9px] uppercase text-on-surface-variant">Applicants</p></div>
              <div class="rounded-lg bg-surface-container-low dark:bg-slate-900 p-sm"><p class="text-lg font-black">${c.salary}</p><p class="text-[9px] uppercase text-on-surface-variant">Package</p></div>
            </div>
            <div>
              <p class="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant dark:text-slate-400 mb-xs">Hiring Focus</p>
              <p class="text-sm font-semibold">${c.title}</p>
              <p class="text-xs text-on-surface-variant dark:text-slate-400 mt-xs">${c.requirements}</p>
            </div>
            <div class="flex gap-sm">
              <button onclick="showToast('${c.company} profile updated.')" class="flex-1 py-sm rounded-lg bg-primary/10 text-primary dark:text-sky-400 font-bold text-xs">Update</button>
              <button onclick="showToast('Opening ${c.company} contact log.')" class="flex-1 py-sm rounded-lg bg-surface-container dark:bg-slate-700 font-bold text-xs">Contacts</button>
            </div>
          </article>
        `).join("")}
      </div>
    </div>
  `;
}

function renderRecruitmentAnalyticsReports(container) {
  const drives = getHRDrives();
  const placed = Math.round(drives.reduce((sum, d) => sum + d.appliedCount, 0) * 0.18);
  const bars = drives.slice(0, 7).map(d => {
    const width = Math.min(100, Math.max(12, d.appliedCount / 15));
    return `<div><div class="flex justify-between text-xs mb-xs"><span class="font-bold">${d.company}</span><span>${d.appliedCount}</span></div><div class="h-3 bg-surface-container dark:bg-slate-700 rounded-full overflow-hidden"><div class="h-full bg-primary dark:bg-sky-500 rounded-full" style="width:${width}%"></div></div></div>`;
  }).join("");

  container.innerHTML = `
    <div class="p-lg lg:p-xl max-w-7xl mx-auto w-full space-y-lg text-on-surface dark:text-slate-100">
      <div>
        <h1 class="text-2xl font-black">Recruitment Analytics & Reports</h1>
        <p class="text-sm text-on-surface-variant dark:text-slate-400 mt-xs">Track placement outcomes, recruiter performance, branch participation, and hiring funnel health.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-md">
        ${[
          ["Placement Rate", "94.2%", "trending_up"],
          ["Selected Students", placed, "verified"],
          ["Average Package", "18.5 LPA", "payments"],
          ["Partner Firms", new Set(drives.map(d => d.company)).size, "business_center"]
        ].map(([label, value, icon]) => `
          <div class="glass-card rounded-xl p-lg bg-white dark:bg-slate-800">
            <span class="material-symbols-outlined text-primary dark:text-sky-400">${icon}</span>
            <p class="text-[10px] uppercase tracking-widest text-on-surface-variant dark:text-slate-400 font-bold mt-md">${label}</p>
            <p class="text-2xl font-black mt-xs">${value}</p>
          </div>
        `).join("")}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-md">
        <section class="lg:col-span-2 glass-card rounded-xl p-lg bg-white dark:bg-slate-800">
          <h2 class="font-bold mb-md">Applications By Company</h2>
          <div class="space-y-md">${bars}</div>
        </section>
        <section class="glass-card rounded-xl p-lg bg-white dark:bg-slate-800 space-y-md">
          <h2 class="font-bold">Branch Distribution</h2>
          ${["CSE 42%", "IT 24%", "ECE 18%", "ME 9%", "Others 7%"].map((item, i) => `
            <div class="flex items-center gap-sm">
              <span class="w-2.5 h-2.5 rounded-full ${["bg-primary", "bg-secondary", "bg-tertiary", "bg-emerald-500", "bg-slate-400"][i]}"></span>
              <span class="text-sm font-semibold">${item}</span>
            </div>
          `).join("")}
          <button onclick="showToast('Recruitment report exported.')" class="w-full py-sm bg-primary text-white dark:bg-sky-500 dark:text-slate-900 rounded-xl font-bold text-xs">Export Report</button>
        </section>
      </div>
    </div>
  `;
}

function renderAdminAnalytics(container) {
  const students = appState.students || [];
  container.innerHTML = `
    <div class="p-lg lg:p-xl max-w-7xl mx-auto w-full space-y-lg text-on-surface dark:text-slate-100">
      <div>
        <h1 class="text-2xl font-black">Admin Analytics</h1>
        <p class="text-sm text-on-surface-variant dark:text-slate-400 mt-xs">Operational view for approvals, data quality, student readiness, and module usage.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-md">
        ${[
          ["Student Records", students.length, "badge"],
          ["Profile Completeness", "86%", "fact_check"],
          ["Pending Approvals", "14", "pending_actions"],
          ["Alerts Resolved", "31", "task_alt"]
        ].map(([label, value, icon]) => `
          <div class="glass-card rounded-xl p-lg bg-white dark:bg-slate-800">
            <span class="material-symbols-outlined text-primary dark:text-sky-400">${icon}</span>
            <p class="text-[10px] uppercase tracking-widest text-on-surface-variant dark:text-slate-400 font-bold mt-md">${label}</p>
            <p class="text-2xl font-black mt-xs">${value}</p>
          </div>
        `).join("")}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-md">
        <section class="glass-card rounded-xl p-lg bg-white dark:bg-slate-800">
          <h2 class="font-bold mb-md">Readiness Audit</h2>
          <div class="space-y-md">
            ${students.map(s => `
              <div>
                <div class="flex justify-between text-xs mb-xs"><span class="font-bold">${s.name}</span><span>${Math.round((s.cgpa / 10) * 100)}%</span></div>
                <div class="h-2.5 rounded-full bg-surface-container dark:bg-slate-700 overflow-hidden"><div class="h-full rounded-full bg-secondary dark:bg-sky-400" style="width:${Math.round((s.cgpa / 10) * 100)}%"></div></div>
              </div>
            `).join("")}
          </div>
        </section>
        <section class="glass-card rounded-xl p-lg bg-white dark:bg-slate-800">
          <h2 class="font-bold mb-md">Admin Work Queue</h2>
          <div class="space-y-sm">
            ${["Verify 9 resume uploads", "Approve 4 company profile edits", "Review eligibility overrides", "Publish weekly placement digest"].map((task, i) => `
              <button onclick="showToast('${task}')" class="w-full p-md rounded-xl bg-surface-container-low dark:bg-slate-900 flex items-center gap-sm text-left hover:bg-surface-container dark:hover:bg-slate-700">
                <span class="material-symbols-outlined text-primary dark:text-sky-400">${["upload_file", "apartment", "rule", "campaign"][i]}</span>
                <span class="text-sm font-bold">${task}</span>
              </button>
            `).join("")}
          </div>
        </section>
      </div>
    </div>
  `;
}

function filterHRTable(bodyId, query) {
  const q = query.toLowerCase();
  document.querySelectorAll(`#${bodyId} tr`).forEach(row => {
    row.classList.toggle("hidden", !row.textContent.toLowerCase().includes(q));
  });
}

function updateDriveStatus(driveId, status) {
  const custom = (appState.customJobs || []).find(job => String(job.id) === String(driveId));
  if (custom) {
    custom.status = status;
  } else {
    const job = SmartData.INITIAL_JOBS.find(item => String(item.id) === String(driveId));
    if (job) job.status = status;
  }
  appState.notifications.unshift({ id: "drive-" + Date.now(), text: `Drive status changed to ${status}.`, read: false, time: "Just now" });
  saveState();
  renderNotifications();
  showToast(`Drive marked as ${status}.`);
}

function goToStep(stepNumber) {
  const steps = [1, 2, 3];
  
  if (stepNumber === 3) {
    // Fill in reviews from current form fields
    const roleVal = document.getElementById("drive-role").value;
    const salaryVal = document.getElementById("drive-salary").value;
    const cgpaVal = document.getElementById("drive-cgpa").value;
    const batchVal = document.getElementById("drive-batch").value;

    const branches = [];
    if (document.getElementById("dept-cse").checked) branches.push("CS");
    if (document.getElementById("dept-it").checked) branches.push("IT");
    if (document.getElementById("dept-ece").checked) branches.push("ECE");
    if (document.getElementById("dept-mech").checked) branches.push("Mech");

    const tags = Array.from(document.getElementById("skills-container").children).map(c => c.textContent.replace("close", "").trim());

    document.getElementById("review-role").textContent = roleVal || "Software Engineer";
    document.getElementById("review-salary-batch").textContent = `LPA: ${salaryVal || "12.0"} | Batch: ${batchVal}`;
    document.getElementById("review-cgpa").textContent = `${cgpaVal || "7.5"}+`;
    document.getElementById("review-depts").textContent = branches.join(", ") || "CSE, IT";
    document.getElementById("review-skills").textContent = tags.join(", ") || "React, Node, AWS";
  }

  steps.forEach(s => {
    const element = document.getElementById(`form-step-${s}`);
    const circle = document.getElementById(`step-${s}-circle`);
    const label = document.getElementById(`step-${s}-label`);

    if (s === stepNumber) {
      // Show target step
      element.classList.remove('opacity-0', 'translate-x-full', 'translate-x-[-100%]', 'pointer-events-none');
      element.classList.add('opacity-100', 'translate-x-0');
      
      // Update Stepper
      circle.classList.remove('bg-surface-container-highest', 'text-on-surface-variant');
      circle.classList.add('bg-primary', 'text-on-primary', 'ring-4', 'ring-primary-container');
      label.classList.remove('step-inactive');
      label.classList.add('step-active');
      circle.textContent = s.toString();
    } else {
      // Hide other steps
      element.classList.add('opacity-0', 'pointer-events-none');
      if (s < stepNumber) {
        element.classList.add('translate-x-[-100%]');
        element.classList.remove('translate-x-0', 'translate-x-full');
      } else {
        element.classList.add('translate-x-full');
        element.classList.remove('translate-x-0', 'translate-x-[-100%]');
      }
      
      // Update Stepper if not completed
      if (s > stepNumber) {
        circle.classList.add('bg-surface-container-highest', 'text-on-surface-variant');
        circle.classList.remove('bg-primary', 'text-on-primary', 'ring-4', 'ring-primary-container');
        label.classList.add('step-inactive');
        label.classList.remove('step-active');
        circle.textContent = s.toString();
      } else {
        // Keep completed steps highlighted or check-marked
        circle.innerHTML = '<span class="material-symbols-outlined text-sm">done</span>';
      }
    }
  });
}

function publishNewDriveSubmit() {
  const roleVal = document.getElementById("drive-role").value || "Software Development Engineer";
  const salaryVal = document.getElementById("drive-salary").value || "12";
  const descVal = document.getElementById("drive-desc").value || "";
  const cgpaVal = document.getElementById("drive-cgpa").value || "7.5";
  const batchVal = document.getElementById("drive-batch").value || "2024";

  const branches = [];
  if (document.getElementById("dept-cse").checked) branches.push("CSE");
  if (document.getElementById("dept-it").checked) branches.push("IT");
  if (document.getElementById("dept-ece").checked) branches.push("ECE");
  if (document.getElementById("dept-mech").checked) branches.push("ME");

  const tags = Array.from(document.getElementById("skills-container").children).map(c => c.textContent.replace("close", "").trim());

  const newJob = {
    id: "job-" + Date.now(),
    company: "Google Drives",
    title: roleVal,
    role: roleVal,
    salary: salaryVal + " LPA",
    salaryNumeric: parseFloat(salaryVal) || 12,
    location: "Conference Hall A",
    locationsArray: ["Campus"],
    cgpa: parseFloat(cgpaVal) || 7.5,
    cgpaCutoff: parseFloat(cgpaVal) || 7.5,
    branch: branches.join(", ") || "CSE, IT",
    branches: branches.length ? branches : ["CSE", "IT"],
    requirements: tags.join(", ") || "React, Node, AWS",
    type: "Full-Time",
    appliedCount: 0,
    deadline: "New",
    tag: "New Drive",
    tagType: "hiring",
    status: "Active",
    description: descVal || "Campus placement drive created by HR.",
    responsibilities: ["Attend pre-placement briefing.", "Complete screening rounds.", "Follow interview communication from the placement office."],
    applied: false,
    logoBg: "bg-primary"
  };

  appState.customJobs.push(newJob);
  saveState();
  
  showToast("Placement drive published and broadcasted successfully!");
  router("jobs");
}

function renderEligibleStudentsManager(container) {
  let rowsHtml = "";
  appState.students.forEach(std => {
    // Generate skills badges
    const skillsHtml = std.skills.slice(0, 3).map(sk => `
      <span class="px-sm py-0.5 bg-primary/5 text-primary border border-primary/20 dark:bg-sky-500/10 dark:text-sky-400 rounded text-[10px] font-bold mr-1 mb-1 inline-block">${sk}</span>
    `).join("");

    rowsHtml += `
      <tr class="hover:bg-surface-container-low dark:hover:bg-slate-800 transition-colors">
        <td class="px-lg py-md whitespace-nowrap">
          <div class="flex items-center gap-sm">
            <img class="w-9 h-9 rounded-full object-cover border border-outline-variant/40" src="${std.avatar || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDF59oA9l9I71xpoQ1TxpFigYnmRYt4WdssZMh75U4L2feKce28Obn4RmIO-rnazcd1gbhWMBnzXUgI7iVSyUAIASF1AiAnTOmsM1i-sAMCDj2RgPqxtc7fZpw_6YMjLMgV9ACBD5AvPT2zXDJkUtUfW_jEGlnHk0B-qdoIxeswHbue_bQf9UzjV2w9JnPVKReto7RhrnVzOYoHrHTrJz12GN54mQ_0o6dSLnzMpuM79qSv6oW8sljCv5eVDTvGXLIsZkOuROYAsDw'}" alt="${std.name}"/>
            <div>
              <p class="font-bold text-xs text-on-surface dark:text-slate-200">${std.name}</p>
              <p class="text-[10px] text-on-surface-variant dark:text-slate-400">${std.branch} Branch | Batch ${std.batch || '2024'}</p>
            </div>
          </div>
        </td>
        <td class="px-lg py-md whitespace-nowrap text-xs font-black text-primary dark:text-sky-400">${std.cgpa} / 10.0</td>
        <td class="px-lg py-md whitespace-nowrap text-xs font-semibold text-on-surface dark:text-slate-300">${std.dsaCount} Problems</td>
        <td class="px-lg py-md max-w-xs">${skillsHtml}</td>
        <td class="px-lg py-md whitespace-nowrap">
          <select onchange="updateCandidateStatus('${std.name}', this.value)" class="bg-surface-container-low dark:bg-slate-700 border-none rounded-lg px-md py-xs text-[10px] font-bold focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer">
            <option value="Screening" ${std.status === 'Screening' ? 'selected' : ''}>Resume Screening</option>
            <option value="Coding" ${std.status === 'Coding' ? 'selected' : ''}>Coding Round</option>
            <option value="Interview" ${std.status === 'Interview' ? 'selected' : ''}>Technical Interview</option>
            <option value="Offered" ${std.status === 'Offered' ? 'selected' : ''}>Offered</option>
            <option value="Rejected" ${std.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
          </select>
        </td>
      </tr>
    `;
  });

  container.innerHTML = `
    <div class="animate-[fadeInSlideUp_0.4s_ease_out] text-on-surface dark:text-slate-100 max-w-6xl mx-auto space-y-xl">
      <!-- Title Block -->
      <div class="flex justify-between items-center">
        <div>
          <h2 class="font-headline-lg text-headline-lg text-on-surface dark:text-slate-200 font-bold mb-xs">Eligible Students Manager</h2>
          <p class="font-body-md text-body-md text-on-surface-variant dark:text-slate-400">Review application statuses, shortlists, and academic score profiles.</p>
        </div>
        <button onclick="showToast('Initiating drive selection export...')" class="px-lg py-md bg-primary dark:bg-sky-500 text-on-primary dark:text-slate-900 font-bold rounded-xl shadow-lg hover:scale-105 transition-transform flex items-center gap-xs text-xs">
          <span class="material-symbols-outlined text-sm">download</span> Export Directory
        </button>
      </div>

      <!-- Candidate Table Card -->
      <div class="glass-card rounded-xl overflow-hidden border border-outline-variant/35 dark:border-slate-800 bg-white dark:bg-slate-800/80">
        <div class="p-lg border-b border-outline-variant/30 dark:border-slate-800 flex justify-between items-center">
          <h3 class="font-bold text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-455">Candidate List</h3>
          <div class="relative w-64">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-md">search</span>
            <input oninput="searchCandidatesDirectory(this.value)" class="w-full bg-surface-container-low dark:bg-slate-700 border-none rounded-full pl-10 pr-md py-xs text-xs dark:text-slate-200" placeholder="Search candidates..." type="text"/>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-outline-variant/20 dark:divide-slate-800 text-left">
            <thead class="bg-surface-container/50 dark:bg-slate-850/50 text-[10px] font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-widest">
              <tr>
                <th class="px-lg py-md">Candidate Details</th>
                <th class="px-lg py-md">CGPA Score</th>
                <th class="px-lg py-md">DSA Progress</th>
                <th class="px-lg py-md">Verified Skills</th>
                <th class="px-lg py-md">Status Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/20 divide-slate-200 dark:divide-slate-800" id="candidates-table-body">
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function searchCandidatesDirectory(q) {
  const query = q.toLowerCase();
  const rows = document.querySelectorAll("#candidates-table-body tr");
  
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    if (text.includes(query)) {
      row.classList.remove("hidden");
    } else {
      row.classList.add("hidden");
    }
  });
}

function updateCandidateStatus(studentName, newStatus) {
  // Update student status in local memory
  const std = appState.students.find(x => x.name === studentName);
  if (std) {
    std.status = newStatus;
  }

  // Also update corresponding application timeline if it exists
  if (appState.applications) {
    const app = appState.applications.find(a => {
      const studentProfile = appState.students.find(s => s.name === studentName);
      return studentProfile && a.id.startsWith("app-"); // match active apps
    });
    if (app) {
      app.status = newStatus;
      app.timeline.unshift({
        label: `Moved to ${newStatus}`,
        date: "Just now",
        status: "completed",
        note: `Updated by administrator drive leader`
      });
    }
  }

  // Add notification
  appState.notifications.unshift({
    id: "notif-" + Date.now(),
    title: `Candidate Status Shift`,
    text: `Status for ${studentName} updated to ${newStatus}.`,
    time: "Just now",
    unread: true
  });

  saveState();
  showToast(`Updated ${studentName}'s status to ${newStatus}!`);
}

function renderGateway(container) {
  container.innerHTML = `
    <main class="flex flex-col items-center justify-center min-h-screen bg-slate-900 w-full p-md lg:p-xl animate-[fadeInSlideUp_0.4s_ease_out] text-white relative">
      <!-- Background Mesh Overlay -->
      <div class="absolute top-0 left-0 w-full h-full gradient-mesh opacity-20 pointer-events-none"></div>
      
      <div class="relative z-10 max-w-4xl w-full space-y-xl text-center">
        <!-- Logo / Header -->
        <div class="space-y-sm">
          <div class="w-16 h-16 bg-primary dark:bg-sky-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary/20">
            <span class="material-symbols-outlined text-white dark:text-slate-900 text-3xl font-filled">school</span>
          </div>
          <h1 class="font-extrabold text-3xl lg:text-4xl tracking-tight text-white">Academic Nexus Placement Portal</h1>
          <p class="text-sm text-slate-455 max-w-lg mx-auto">
            Choose your gateway to enter the university's placement ecosystem. Connect with corporate partners, optimize assets, or manage recruitment campaigns.
          </p>
        </div>

        <!-- Portals Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-lg pt-lg">
          
          <!-- Student Gateway Card -->
          <div onclick="selectGatewayPortal('student')" class="glass-panel p-xl rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-left flex flex-col justify-between group h-80">
            <div class="space-y-md">
              <div class="w-12 h-12 bg-primary/20 text-primary dark:bg-sky-500/20 dark:text-sky-400 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-2xl font-filled">person</span>
              </div>
              <div>
                <h3 class="font-bold text-lg text-white group-hover:text-primary dark:group-hover:text-sky-400 transition-colors">Student Career Gate</h3>
                <p class="text-xs text-slate-400 mt-xs leading-relaxed">
                  Access your bento dashboard, upload resumes for real-time AI parsing feedback, solve coding problems in the DSA arena, and practice mock webcam interviews.
                </p>
              </div>
            </div>
            <div class="flex items-center gap-xs font-bold text-xs text-primary dark:text-sky-400 mt-md">
              Enter Student Hub
              <span class="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

          <!-- Recruiter Gateway Card -->
          <div onclick="selectGatewayPortal('recruiter')" class="glass-panel p-xl rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-left flex flex-col justify-between group h-80">
            <div class="space-y-md">
              <div class="w-12 h-12 bg-secondary-container/20 text-secondary-fixed-dim rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-2xl font-filled">business_center</span>
              </div>
              <div>
                <h3 class="font-bold text-lg text-white group-hover:text-secondary-fixed-dim transition-colors">HR & Recruiter Gate</h3>
                <p class="text-xs text-slate-400 mt-xs leading-relaxed">
                  Oversee placement campaigns, transition candidate application timeline rounds, inspect student academic files, and publish new corporate job openings.
                </p>
              </div>
            </div>
            <div class="flex items-center gap-xs font-bold text-xs text-secondary-fixed-dim mt-md">
              Enter Recruiter Portal
              <span class="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
          </div>

        </div>

        <!-- Footer -->
        <div class="text-center pt-md text-xs text-slate-500">
          Powered by SmartPlacement &copy; 2024. All rights reserved.
        </div>
      </div>
    </main>
  `;
}

function selectGatewayPortal(portal) {
  appState.loginPortal = portal;
  router("login");
}


