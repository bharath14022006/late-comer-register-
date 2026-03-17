/**
 * Late Comer Management System - Frontend Logic (app.js)
 * Role-based Access Control:
 * - ADMIN: Full access (manage users, departments, view all reports)
 * - HOD: View reports by department (monthly/weekly/daily in Excel)
 * - STAFF: Entry data only (can add late entries)
 */

// --- 1. CONFIGURATION ---
const CONFIG = {
    API_BASE_URL: "http://localhost:8080/api",
    ENDPOINTS: {
        AUTH: "/auth",
        AUTH_REGISTER: "/auth/register",
        AUTH_USERS: "/auth/users",
        ENTRIES: "/entries",
        DEPARTMENTS: "/departments",
        REPORTS: {
            DAILY: "/reports/daily",
            WEEKLY: "/reports/weekly",
            MONTHLY: "/reports/monthly",
            YEARLY: "/reports/yearly"
        }
    },
    HEADERS: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    ROLES: {
        ADMIN: 'ADMIN',
        HOD: 'HOD',
        STAFF: 'STAFF'
    }
};

// --- 2. GLOBAL STATE ---
let state = {
    isAuthenticated: false,
    user: null,
    view: 'LOGIN',
    loading: false,
    entries: [],
    users: [],
    departments: [],
    reportData: []
};

// --- 3. UI COMPONENTS ---

// Helper functions to check user roles
const isAdmin = () => state.user && state.user.role === CONFIG.ROLES.ADMIN;
const isHod = () => state.user && state.user.role === CONFIG.ROLES.HOD;
const isStaff = () => state.user && state.user.role === CONFIG.ROLES.STAFF;

const LoginUI = () => `
    <div class="min-h-screen flex items-center justify-center p-4">
        <div class="max-w-md w-full glass-card p-10 rounded-[2.5rem] shadow-2xl">
            <div class="text-center mb-8">
                <div class="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-indigo-100">
                    <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <h1 class="text-3xl font-extrabold text-slate-800 tracking-tight">Security Portal</h1>
                <p class="text-slate-500 mt-2 font-medium">Late Comer Management System</p>
            </div>
            
            <form id="loginForm" class="space-y-5">
                <div>
                    <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Username</label>
                    <input type="text" id="username" required class="form-input" placeholder="Enter your username">
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Secure Password</label>
                    <input type="password" id="password" required class="form-input" placeholder="••••••••">
                </div>
                <button type="submit" class="w-full btn-primary py-4 flex items-center justify-center gap-2">
                    <span id="loginBtnText">Sign In</span>
                    <div id="loginSpinner" class="spinner hidden" style="border-top-color: white;"></div>
                </button>
            </form>
        </div>
    </div>
`;

// STAFF Dashboard - Entry data only
const StaffDashboardUI = () => `
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 no-print">
        <div class="flex items-center gap-3">
            <div class="bg-orange-600 p-2 rounded-lg text-white">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <span class="font-extrabold text-slate-800 tracking-tight">LateComer Management - STAFF</span>
        </div>
        <div class="flex items-center gap-4">
            <span class="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold uppercase">STAFF</span>
            <div class="text-right">
                <p class="text-[10px] font-bold text-slate-400 uppercase leading-none">STAFF</p>
                <p class="text-sm font-bold text-slate-700 leading-none mt-1">${state.user.username}</p>
            </div>
            <button onclick="handleLogout()" class="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
        </div>
    </nav>

    <main class="max-w-7xl mx-auto p-6 space-y-8">
        <div class="no-print">
            <div class="glass-card rounded-[2rem] p-8 shadow-sm">
                <h2 class="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <span class="w-1.5 h-5 bg-orange-600 rounded-full"></span>
                    Student Entry Registration (STAFF)
                </h2>
                <form id="entryForm" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Full Name *</label>
                        <input type="text" id="name" required class="form-input" placeholder="Enter student name">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Roll Number *</label>
                        <input type="text" id="roll_no" required class="form-input" placeholder="e.g. 21CS001">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Department *</label>
                        <select id="dept" class="form-input">
                            ${state.departments.length > 0 ? state.departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('') : '<option>Computer Science</option><option>Mechanical</option><option>Electrical</option><option>Civil</option><option>Information Technology</option>'}
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Year *</label>
                        <select id="year" class="form-input">
                            <option>1st Year</option><option>2nd Year</option>
                            <option>3rd Year</option><option>4th Year</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Section / Class *</label>
                        <input type="text" id="class" required class="form-input" placeholder="e.g. A">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Transport Mode</label>
                        <select id="transport" class="form-input">
                            <option>College Bus</option><option>Public Bus</option>
                            <option>Private Vehicle</option><option>Walking</option>
                        </select>
                    </div>
                    <div class="md:col-span-2 lg:col-span-3">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Reason for Tardiness *</label>
                        <div class="flex flex-col md:flex-row gap-4">
                            <input type="text" id="reason" required class="form-input flex-grow" placeholder="Specify reason...">
                            <button type="submit" class="btn-primary flex items-center justify-center gap-2 min-w-[160px]">
                                <span>Log Entry</span>
                                <div id="entrySpinner" class="spinner hidden" style="border-top-color: white; width: 14px; height: 14px;"></div>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>

        <div class="glass-card rounded-[2rem] shadow-sm overflow-hidden">
            <div class="px-8 py-6 border-b border-borange-100 flex justify-between items-center no-print bg-white/50">
                <h3 class="font-bold text-slate-800">Tardiness History Log</h3>
                <div class="flex gap-2">
                    <button onclick="fetchEntries()" class="p-2 hover:bg-orange-50 text-orange-600 rounded-lg transition-colors" title="Refresh">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    </button>
                    <button onclick="exportToExcel()" class="bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-green-700 transition-colors flex items-center gap-2">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Export Excel
                    </button>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead class="bg-slate-50 text-[10px] uppercase font-black text-slate-400">
                        <tr>
                            <th class="px-8 py-4">Student Detail</th>
                            <th class="px-4 py-4">Course</th>
                            <th class="px-4 py-4">Transport</th>
                            <th class="px-4 py-4">Reason</th>
                            <th class="px-8 py-4">Logged Time</th>
                        </tr>
                    </thead>
                    <tbody id="entriesTableBody" class="divide-y divide-slate-100 bg-white">
                    </tbody>
                </table>
            </div>
        </div>
    </main>
`;

// HOD Dashboard - Reports by department
const HodDashboardUI = () => `
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 no-print">
        <div class="flex items-center gap-3">
            <div class="bg-blue-600 p-2 rounded-lg text-white">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            </div>
            <span class="font-extrabold text-slate-800 tracking-tight">LateComer Management - HOD</span>
        </div>
        <div class="flex items-center gap-4">
            <span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold uppercase">HOD</span>
            <div class="text-right">
                <p class="text-[10px] font-bold text-slate-400 uppercase leading-none">HOD</p>
                <p class="text-sm font-bold text-slate-700 leading-none mt-1">${state.user.username}</p>
                <p class="text-[9px] text-blue-500">${state.user.department || 'All Departments'}</p>
            </div>
            <button onclick="handleLogout()" class="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
        </div>
    </nav>

    <main class="max-w-7xl mx-auto p-6 space-y-8">
        <div class="no-print">
            <div class="glass-card rounded-[2rem] p-8 shadow-sm">
                <h2 class="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <span class="w-1.5 h-5 bg-blue-600 rounded-full"></span>
                    Generate Reports (HOD)
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Report Type *</label>
                        <select id="reportType" class="form-input" onchange="toggleReportFields()">
                            <option value="daily">Daily Report</option>
                            <option value="weekly">Weekly Report</option>
                            <option value="monthly" selected>Monthly Report</option>
                            <option value="yearly">Yearly Report</option>
                        </select>
                    </div>
                    <div id="dateField">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Date *</label>
                        <input type="date" id="reportDate" class="form-input">
                    </div>
                    <div id="monthField" style="display:none;">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Month *</label>
                        <input type="month" id="reportMonth" class="form-input" value="${new Date().toISOString().slice(0, 7)}">
                    </div>
                    <div id="yearField" style="display:none;">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Year *</label>
                        <input type="number" id="reportYear" class="form-input" value="${new Date().getFullYear()}">
                    </div>
                    <div id="startDateField" style="display:none;">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Start Date *</label>
                        <input type="date" id="reportStartDate" class="form-input">
                    </div>
                    <div id="endDateField" style="display:none;">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">End Date *</label>
                        <input type="date" id="reportEndDate" class="form-input">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Department</label>
                        <select id="reportDept" class="form-input">
                            <option value="">All Departments</option>
                            ${state.departments.map(d => `<option value="${d.name}" ${state.user.department === d.name ? 'selected' : ''}>${d.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="md:col-span-4 flex gap-4">
                        <button onclick="generateReport()" class="btn-primary flex items-center justify-center gap-2 min-w-[160px]">
                            <span>Generate Report</span>
                            <div id="reportSpinner" class="spinner hidden" style="border-top-color: white; width: 14px; height: 14px;"></div>
                        </button>
                        <button onclick="exportReportToExcel()" class="bg-green-600 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-green-700 transition-colors flex items-center gap-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            Export Excel
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div class="glass-card rounded-[2rem] shadow-sm overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 flex justify-between items-center no-print bg-white/50">
                <div>
                    <h3 class="font-bold text-slate-800">Report Results</h3>
                    <p id="reportSummary" class="text-xs text-slate-500 mt-1">Select report type and generate to view data</p>
                </div>
                <div class="flex gap-2">
                    <button onclick="generateReport()" class="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors" title="Refresh">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    </button>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead class="bg-slate-50 text-[10px] uppercase font-black text-slate-400">
                        <tr>
                            <th class="px-8 py-4">Student Detail</th>
                            <th class="px-4 py-4">Course</th>
                            <th class="px-4 py-4">Transport</th>
                            <th class="px-4 py-4">Reason</th>
                            <th class="px-8 py-4">Logged Time</th>
                        </tr>
                    </thead>
                    <tbody id="reportTableBody" class="divide-y divide-slate-100 bg-white">
                    </tbody>
                </table>
            </div>
        </div>
    </main>
`;

// ADMIN Dashboard - Full access
const AdminDashboardUI = () => `
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 no-print">
        <div class="flex items-center gap-3">
            <div class="bg-indigo-600 p-2 rounded-lg text-white">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <span class="font-extrabold text-slate-800 tracking-tight">LateComer Management - ADMIN</span>
        </div>
        <div class="flex items-center gap-4">
            ${isAdmin() ? `
            <button onclick="showUserManagement()" class="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-bold hover:bg-indigo-200 transition-colors">
                Users
            </button>
            <button onclick="showDepartmentManagement()" class="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-bold hover:bg-green-200 transition-colors">
                Departments
            </button>
            <button onclick="showHodReportView()" class="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-bold hover:bg-blue-200 transition-colors">
                Reports
            </button>
            ` : ''}
            <div class="text-right">
                <p class="text-[10px] font-bold text-slate-400 uppercase leading-none">${state.user.role}</p>
                <p class="text-sm font-bold text-slate-700 leading-none mt-1">${state.user.username}</p>
            </div>
            <button onclick="handleLogout()" class="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
        </div>
    </nav>

    <main class="max-w-7xl mx-auto p-6 space-y-8">
        <div class="no-print">
            <div class="glass-card rounded-[2rem] p-8 shadow-sm">
                <h2 class="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <span class="w-1.5 h-5 bg-indigo-600 rounded-full"></span>
                    Student Entry Registration
                </h2>
                <form id="entryForm" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Full Name *</label>
                        <input type="text" id="name" required class="form-input" placeholder="Enter student name">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Roll Number *</label>
                        <input type="text" id="roll_no" required class="form-input" placeholder="e.g. 21CS001">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Department *</label>
                        <select id="dept" class="form-input">
                            ${state.departments.length > 0 ? state.departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('') : '<option>Computer Science</option><option>Mechanical</option><option>Electrical</option><option>Civil</option><option>Information Technology</option>'}
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Year *</label>
                        <select id="year" class="form-input">
                            <option>1st Year</option><option>2nd Year</option>
                            <option>3rd Year</option><option>4th Year</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Section / Class *</label>
                        <input type="text" id="class" required class="form-input" placeholder="e.g. A">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Transport Mode</label>
                        <select id="transport" class="form-input">
                            <option>College Bus</option><option>Public Bus</option>
                            <option>Private Vehicle</option><option>Walking</option>
                        </select>
                    </div>
                    <div class="md:col-span-2 lg:col-span-3">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Reason for Tardiness *</label>
                        <div class="flex flex-col md:flex-row gap-4">
                            <input type="text" id="reason" required class="form-input flex-grow" placeholder="Specify reason...">
                            <button type="submit" class="btn-primary flex items-center justify-center gap-2 min-w-[160px]">
                                <span>Log Entry</span>
                                <div id="entrySpinner" class="spinner hidden" style="border-top-color: white; width: 14px; height: 14px;"></div>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>

        <div class="glass-card rounded-[2rem] shadow-sm overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 flex justify-between items-center no-print bg-white/50">
                <h3 class="font-bold text-slate-800">Tardiness History Log</h3>
                <div class="flex gap-2">
                    <button onclick="fetchEntries()" class="p-2 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-colors" title="Refresh">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    </button>
                    <button onclick="exportToExcel()" class="bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-green-700 transition-colors flex items-center gap-2">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Export Excel
                    </button>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead class="bg-slate-50 text-[10px] uppercase font-black text-slate-400">
                        <tr>
                            <th class="px-8 py-4">Student Detail</th>
                            <th class="px-4 py-4">Course</th>
                            <th class="px-4 py-4">Transport</th>
                            <th class="px-4 py-4">Reason</th>
                            <th class="px-8 py-4">Logged Time</th>
                        </tr>
                    </thead>
                    <tbody id="entriesTableBody" class="divide-y divide-slate-100 bg-white">
                    </tbody>
                </table>
            </div>
        </div>
    </main>
`;

const UserManagementUI = () => `
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 no-print">
        <div class="flex items-center gap-3">
            <button onclick="showDashboard()" class="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <svg class="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
            <div class="bg-indigo-600 p-2 rounded-lg text-white">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            </div>
            <span class="font-extrabold text-slate-800 tracking-tight">User Management</span>
        </div>
        <div class="flex items-center gap-4">
            <div class="text-right">
                <p class="text-[10px] font-bold text-slate-400 uppercase leading-none">${state.user.role}</p>
                <p class="text-sm font-bold text-slate-700 leading-none mt-1">${state.user.username}</p>
            </div>
            <button onclick="handleLogout()" class="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
        </div>
    </nav>

    <main class="max-w-7xl mx-auto p-6 space-y-8">
        <div class="no-print">
            <div class="glass-card rounded-[2rem] p-8 shadow-sm">
                <h2 class="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <span class="w-1.5 h-5 bg-green-600 rounded-full"></span>
                    Add New User
                </h2>
                <form id="addUserForm" class="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Username *</label>
                        <input type="text" id="newUsername" required class="form-input" placeholder="Enter username" minlength="3">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Password *</label>
                        <input type="password" id="newPassword" required class="form-input" placeholder="Enter password" minlength="4">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Role *</label>
                        <select id="newRole" class="form-input" onchange="toggleDepartmentField()">
                            <option value="ADMIN">ADMIN</option>
                            <option value="HOD" selected>HOD</option>
                            <option value="STAFF">STAFF</option>
                        </select>
                    </div>
                    <div id="userDeptField" style="display:none;">
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Department *</label>
                        <select id="newUserDept" class="form-input">
                            ${state.departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="md:col-span-4">
                        <button type="submit" class="btn-primary flex items-center justify-center gap-2 min-w-[200px]">
                            <span>Create User</span>
                            <div id="userSpinner" class="spinner hidden" style="border-top-color: white; width: 14px; height: 14px;"></div>
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <div class="glass-card rounded-[2rem] shadow-sm overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 flex justify-between items-center no-print bg-white/50">
                <h3 class="font-bold text-slate-800">All Users</h3>
                <button onclick="fetchUsers()" class="p-2 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead class="bg-slate-50 text-[10px] uppercase font-black text-slate-400">
                        <tr>
                            <th class="px-8 py-4">User ID</th>
                            <th class="px-4 py-4">Username</th>
                            <th class="px-4 py-4">Role</th>
                            <th class="px-4 py-4">Department</th>
                            <th class="px-4 py-4">Status</th>
                            <th class="px-4 py-4">Action</th>
                        </tr>
                    </thead>
                    <tbody id="usersTableBody" class="divide-y divide-slate-100 bg-white">
                    </tbody>
                </table>
            </div>
        </div>
    </main>
`;

const DepartmentManagementUI = () => `
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 no-print">
        <div class="flex items-center gap-3">
            <button onclick="showDashboard()" class="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <svg class="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
            <div class="bg-green-600 p-2 rounded-lg text-white">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
            </div>
            <span class="font-extrabold text-slate-800 tracking-tight">Department Management</span>
        </div>
        <div class="flex items-center gap-4">
            <div class="text-right">
                <p class="text-[10px] font-bold text-slate-400 uppercase leading-none">${state.user.role}</p>
                <p class="text-sm font-bold text-slate-700 leading-none mt-1">${state.user.username}</p>
            </div>
            <button onclick="handleLogout()" class="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
        </div>
    </nav>

    <main class="max-w-7xl mx-auto p-6 space-y-8">
        <div class="no-print">
            <div class="glass-card rounded-[2rem] p-8 shadow-sm">
                <h2 class="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <span class="w-1.5 h-5 bg-blue-600 rounded-full"></span>
                    Add New Department
                </h2>
                <form id="addDeptForm" class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Department Name *</label>
                        <input type="text" id="deptName" required class="form-input" placeholder="e.g. Computer Science">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Department Code *</label>
                        <input type="text" id="deptCode" required class="form-input" placeholder="e.g. CS" maxlength="5">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Description</label>
                        <input type="text" id="deptDesc" class="form-input" placeholder="Optional description">
                    </div>
                    <div class="md:col-span-3">
                        <button type="submit" class="btn-primary flex items-center justify-center gap-2 min-w-[200px]">
                            <span>Create Department</span>
                            <div id="deptSpinner" class="spinner hidden" style="border-top-color: white; width: 14px; height: 14px;"></div>
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <div class="glass-card rounded-[2rem] shadow-sm overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 flex justify-between items-center no-print bg-white/50">
                <h3 class="font-bold text-slate-800">All Departments</h3>
                <button onclick="fetchDepartments()" class="p-2 hover:bg-green-50 text-green-600 rounded-lg transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead class="bg-slate-50 text-[10px] uppercase font-black text-slate-400">
                        <tr>
                            <th class="px-8 py-4">Dept ID</th>
                            <th class="px-4 py-4">Name</th>
                            <th class="px-4 py-4">Code</th>
                            <th class="px-4 py-4">Description</th>
                            <th class="px-4 py-4">Action</th>
                        </tr>
                    </thead>
                    <tbody id="departmentsTableBody" class="divide-y divide-slate-100 bg-white">
                    </tbody>
                </table>
            </div>
        </div>
    </main>
`;

// --- 4. API SERVICES ---

async function authenticateUser(credentials) {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.AUTH}`, {
            method: 'POST',
            headers: CONFIG.HEADERS,
            body: JSON.stringify(credentials)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Invalid Credentials');
        return data;
    } catch (error) {
        console.error("Auth Error:", error);
        throw error;
    }
}

const UserService = {
    async create(userData) {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.AUTH_REGISTER}`, {
            method: 'POST',
            headers: CONFIG.HEADERS,
            body: JSON.stringify(userData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create user');
        return data;
    },
    async getAll() {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.AUTH_USERS}`, {
            headers: CONFIG.HEADERS
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to fetch users');
        return data;
    },
    async delete(id) {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.AUTH_USERS}/${id}`, {
            method: 'DELETE',
            headers: CONFIG.HEADERS
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete user');
        return data;
    }
};

const DepartmentService = {
    async create(deptData) {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.DEPARTMENTS}`, {
            method: 'POST',
            headers: CONFIG.HEADERS,
            body: JSON.stringify(deptData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create department');
        return data;
    },
    async getAll() {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.DEPARTMENTS}`, {
            headers: CONFIG.HEADERS
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to fetch departments');
        return data;
    },
    async delete(id) {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.DEPARTMENTS}/${id}`, {
            method: 'DELETE',
            headers: CONFIG.HEADERS
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete department');
        return data;
    }
};

const EntryService = {
    async getAll() {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ENTRIES}`, {
            headers: CONFIG.HEADERS
        });
        if (!response.ok) throw new Error('Failed to fetch entries');
        return await response.json();
    },
    async create(entryData) {
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ENTRIES}`, {
            method: 'POST',
            headers: CONFIG.HEADERS,
            body: JSON.stringify(entryData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to save entry');
        return data;
    }
};

const ReportService = {
    async getDaily(date, role, dept) {
        const params = new URLSearchParams({ date });
        if (role) params.append('role', role);
        if (dept) params.append('dept', dept);
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.REPORTS.DAILY}?${params}`, {
            headers: CONFIG.HEADERS
        });
        if (!response.ok) throw new Error('Failed to fetch daily report');
        return await response.json();
    },
    async getWeekly(startDate, endDate, role, dept) {
        const params = new URLSearchParams({ startDate, endDate });
        if (role) params.append('role', role);
        if (dept) params.append('dept', dept);
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.REPORTS.WEEKLY}?${params}`, {
            headers: CONFIG.HEADERS
        });
        if (!response.ok) throw new Error('Failed to fetch weekly report');
        return await response.json();
    },
    async getMonthly(month, role, dept) {
        const params = new URLSearchParams({ month });
        if (role) params.append('role', role);
        if (dept) params.append('dept', dept);
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.REPORTS.MONTHLY}?${params}`, {
            headers: CONFIG.HEADERS
        });
        if (!response.ok) throw new Error('Failed to fetch monthly report');
        return await response.json();
    },
    async getYearly(year, role, dept) {
        const params = new URLSearchParams({ year });
        if (role) params.append('role', role);
        if (dept) params.append('dept', dept);
        const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.REPORTS.YEARLY}?${params}`, {
            headers: CONFIG.HEADERS
        });
        if (!response.ok) throw new Error('Failed to fetch yearly report');
        return await response.json();
    }
};

// --- 5. ACTION HANDLERS ---

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        showToast("Please enter username and password", "error");
        return;
    }
    
    toggleLoginLoading(true);
    try {
        const userData = await authenticateUser({ username, password });
        state.isAuthenticated = true;
        state.user = userData;
        state.view = 'DASHBOARD';
        render();
        await fetchDepartments();
        fetchEntries();
        showToast(userData.message || "Login successful!", "success");
    } catch (error) {
        showToast(error.message || "Login failed", "error");
    } finally {
        toggleLoginLoading(false);
    }
}

async function handleEntrySubmit(e) {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const roll_no = document.getElementById('roll_no').value.trim();
    
    if (!name || !roll_no) {
        showToast("Please fill in all required fields", "error");
        return;
    }
    
    const now = new Date();
    const timeString = now.toISOString().replace('T', ' ').substring(0, 19);
    
    const data = {
        name: name,
        roll_no: roll_no,
        dept: document.getElementById('dept').value,
        year: document.getElementById('year').value,
        class: document.getElementById('class').value,
        transport: document.getElementById('transport').value,
        reason: document.getElementById('reason').value,
        recorded_by: state.user.username,
        time: timeString
    };

    toggleEntryLoading(true);
    try {
        await EntryService.create(data);
        showToast("Entry Logged successfully!", "success");
        e.target.reset();
        await fetchDepartments();
        fetchEntries();
    } catch (error) {
        showToast(error.message || "Failed to save entry", "error");
    } finally {
        toggleEntryLoading(false);
    }
}

async function handleAddUser(e) {
    e.preventDefault();
    const username = document.getElementById('newUsername').value.trim();
    const password = document.getElementById('newPassword').value;
    const role = document.getElementById('newRole').value;
    const department = document.getElementById('newUserDept')?.value || null;
    
    if (!username || !password) {
        showToast("Please fill in all required fields", "error");
        return;
    }
    
    if (username.length < 3) {
        showToast("Username must be at least 3 characters", "error");
        return;
    }
    
    if (password.length < 4) {
        showToast("Password must be at least 4 characters", "error");
        return;
    }

    toggleUserLoading(true);
    try {
        const response = await UserService.create({ username, password, role, department });
        showToast(response.message || "User created successfully!", "success");
        document.getElementById('addUserForm').reset();
        fetchUsers();
    } catch (error) {
        showToast(error.message || "Failed to create user", "error");
    } finally {
        toggleUserLoading(false);
    }
}

async function handleAddDepartment(e) {
    e.preventDefault();
    const name = document.getElementById('deptName').value.trim();
    const code = document.getElementById('deptCode').value.trim().toUpperCase();
    const description = document.getElementById('deptDesc').value.trim();
    
    if (!name || !code) {
        showToast("Please fill in all required fields", "error");
        return;
    }

    toggleDeptLoading(true);
    try {
        const response = await DepartmentService.create({ name, code, description });
        showToast(response.message || "Department created successfully!", "success");
        document.getElementById('addDeptForm').reset();
        fetchDepartments();
    } catch (error) {
        showToast(error.message || "Failed to create department", "error");
    } finally {
        toggleDeptLoading(false);
    }
}

async function handleDeleteUser(id, username) {
    if (!confirm(`Are you sure you want to delete user "${username}"?`)) {
        return;
    }
    try {
        await UserService.delete(id);
        showToast("User deleted successfully!", "success");
        fetchUsers();
    } catch (error) {
        showToast(error.message || "Failed to delete user", "error");
    }
}

async function handleDeleteDepartment(id, name) {
    if (!confirm(`Are you sure you want to delete department "${name}"?`)) {
        return;
    }
    try {
        await DepartmentService.delete(id);
        showToast("Department deleted successfully!", "success");
        fetchDepartments();
    } catch (error) {
        showToast(error.message || "Failed to delete department", "error");
    }
}

async function fetchEntries() {
    try {
        const response = await EntryService.getAll();
        state.entries = response;
        updateEntriesTable();
    } catch (err) {
        console.error("Fetch Error:", err);
    }
}

async function fetchUsers() {
    try {
        const response = await UserService.getAll();
        if (response.users) {
            state.users = response.users;
            updateUsersTable();
        }
    } catch (err) {
        console.error("Fetch Users Error:", err);
    }
}

async function fetchDepartments() {
    try {
        const response = await DepartmentService.getAll();
        if (response.departments) {
            state.departments = response.departments;
            updateDepartmentsTable();
        }
    } catch (err) {
        console.error("Fetch Departments Error:", err);
    }
}

// HOD Report Functions
async function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const dept = document.getElementById('reportDept').value;
    const role = state.user ? state.user.role : null;
    
    toggleReportLoading(true);
    try {
        let reportData;
        let summary = '';
        
        if (reportType === 'daily') {
            const date = document.getElementById('reportDate').value;
            if (!date) { showToast("Please select a date", "error"); return; }
            reportData = await ReportService.getDaily(date, role, dept);
            summary = `Daily Report - ${date} | Total: ${reportData.totalEntries} entries`;
        } else if (reportType === 'weekly') {
            const startDate = document.getElementById('reportStartDate').value;
            const endDate = document.getElementById('reportEndDate').value;
            if (!startDate || !endDate) { showToast("Please select start and end dates", "error"); return; }
            reportData = await ReportService.getWeekly(startDate, endDate, role, dept);
            summary = `Weekly Report - ${startDate} to ${endDate} | Total: ${reportData.totalEntries} entries`;
        } else if (reportType === 'monthly') {
            const month = document.getElementById('reportMonth').value;
            if (!month) { showToast("Please select a month", "error"); return; }
            reportData = await ReportService.getMonthly(month, role, dept);
            summary = `Monthly Report - ${month} | Total: ${reportData.totalEntries} entries`;
        } else if (reportType === 'yearly') {
            const year = document.getElementById('reportYear').value;
            if (!year) { showToast("Please enter a year", "error"); return; }
            reportData = await ReportService.getYearly(year, role, dept);
            summary = `Yearly Report - ${year} | Total: ${reportData.totalEntries} entries`;
        }
        
        state.reportData = reportData.entries || [];
        document.getElementById('reportSummary').textContent = summary;
        updateReportTable();
        showToast("Report generated successfully!", "success");
    } catch (error) {
        showToast(error.message || "Failed to generate report", "error");
    } finally {
        toggleReportLoading(false);
    }
}

function toggleReportFields() {
    const reportType = document.getElementById('reportType').value;
    document.getElementById('dateField').style.display = reportType === 'daily' ? 'block' : 'none';
    document.getElementById('monthField').style.display = reportType === 'monthly' ? 'block' : 'none';
    document.getElementById('yearField').style.display = reportType === 'yearly' ? 'block' : 'none';
    document.getElementById('startDateField').style.display = reportType === 'weekly' ? 'block' : 'none';
    document.getElementById('endDateField').style.display = reportType === 'weekly' ? 'block' : 'none';
}

function toggleDepartmentField() {
    const role = document.getElementById('newRole').value;
    document.getElementById('userDeptField').style.display = role === 'HOD' ? 'block' : 'none';
}

function showDashboard() {
    state.view = 'DASHBOARD';
    render();
    fetchEntries();
}

function showUserManagement() {
    state.view = 'USER_MANAGEMENT';
    render();
    fetchUsers();
}

function showDepartmentManagement() {
    state.view = 'DEPARTMENT_MANAGEMENT';
    render();
    fetchDepartments();
}

function showHodReportView() {
    state.view = 'HOD_REPORT';
    render();
    toggleReportFields();
}

function handleLogout() {
    state.isAuthenticated = false;
    state.user = null;
    state.view = 'LOGIN';
    state.entries = [];
    state.users = [];
    state.departments = [];
    state.reportData = [];
    render();
    showToast("Logged out successfully!", "success");
}

// --- 6. EXPORT TO EXCEL ---

function exportToExcel() {
    if (state.entries.length === 0) {
        showToast("No data to export", "error");
        return;
    }
    
    exportDataToExcel(state.entries, 'LateComer_Report');
}

function exportReportToExcel() {
    if (state.reportData.length === 0) {
        showToast("No report data to export", "error");
        return;
    }
    
    const reportType = document.getElementById('reportType').value;
    const date = new Date().toISOString().split('T')[0];
    exportDataToExcel(state.reportData, `LateComer_${reportType}_Report_${date}`);
}

function exportDataToExcel(data, filename) {
    let csvContent = "ID,Name,Roll No,Department,Year,Class,Transport,Reason,Time,Recorded By\n";
    
    data.forEach(entry => {
        const row = [
            entry.id || '',
            entry.name || '',
            entry.roll_no || '',
            entry.dept || '',
            entry.year || '',
            entry.className || '',
            entry.transport || '',
            (entry.reason || '').replace(/"/g, '""'),
            entry.time || '',
            entry.recorded_by || ''
        ];
        csvContent += row.map(field => `"${field}"`).join(",") + "\n";
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast("Report exported successfully!", "success");
}

// --- 7. UI UTILITIES ---

function render() {
    const root = document.getElementById('app-root');
    if (!root) return;
    
    if (state.view === 'LOGIN') {
        root.innerHTML = LoginUI();
        attachLoginListener();
    } else if (state.view === 'USER_MANAGEMENT') {
        root.innerHTML = UserManagementUI();
        attachUserManagementListeners();
        updateUsersTable();
    } else if (state.view === 'DEPARTMENT_MANAGEMENT') {
        root.innerHTML = DepartmentManagementUI();
        attachDepartmentManagementListeners();
        updateDepartmentsTable();
    } else if (state.view === 'HOD_REPORT') {
        root.innerHTML = HodDashboardUI();
        attachHodReportListeners();
    } else {
        // Check user role and show appropriate dashboard
        if (isAdmin()) {
            root.innerHTML = AdminDashboardUI();
        } else if (isHod()) {
            root.innerHTML = HodDashboardUI();
            toggleReportFields();
        } else {
            root.innerHTML = StaffDashboardUI();
        }
        attachDashboardListeners();
        updateEntriesTable();
    }
}

function updateEntriesTable() {
    const body = document.getElementById('entriesTableBody');
    if (!body) return;
    
    if (state.entries.length === 0) {
        body.innerHTML = `<tr><td colspan="5" class="py-12 text-center text-slate-400 italic">No tardiness records found.</td></tr>`;
        return;
    }

    body.innerHTML = state.entries.map(e => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-8 py-4">
                <div class="font-bold text-slate-800">${e.name}</div>
                <div class="text-[10px] font-mono text-slate-400 font-medium">${e.roll_no}</div>
            </td>
            <td class="px-4 py-4">
                <div class="text-xs font-bold text-slate-600">${e.dept}</div>
                <div class="text-[10px] text-slate-400 uppercase font-bold">${e.year} • Sec ${e.className}</div>
            </td>
            <td class="px-4 py-4">
                <span class="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider">${e.transport}</span>
            </td>
            <td class="px-4 py-4 text-xs text-slate-600 italic">"${e.reason}"</td>
            <td class="px-8 py-4">
                <div class="text-[10px] font-mono font-bold text-slate-500">${e.time || 'Today'}</div>
                <div class="text-[9px] text-indigo-400 font-black uppercase mt-1">Logged by: ${e.recorded_by}</div>
            </td>
        </tr>
    `).join('');
}

function updateReportTable() {
    const body = document.getElementById('reportTableBody');
    if (!body) return;
    
    if (state.reportData.length === 0) {
        body.innerHTML = `<tr><td colspan="5" class="py-12 text-center text-slate-400 italic">No records found for the selected criteria.</td></tr>`;
        return;
    }

    body.innerHTML = state.reportData.map(e => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-8 py-4">
                <div class="font-bold text-slate-800">${e.name}</div>
                <div class="text-[10px] font-mono text-slate-400 font-medium">${e.roll_no}</div>
            </td>
            <td class="px-4 py-4">
                <div class="text-xs font-bold text-slate-600">${e.dept}</div>
                <div class="text-[10px] text-slate-400 uppercase font-bold">${e.year} • Sec ${e.className}</div>
            </td>
            <td class="px-4 py-4">
                <span class="bg-blue-50 text-blue-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider">${e.transport}</span>
            </td>
            <td class="px-4 py-4 text-xs text-slate-600 italic">"${e.reason}"</td>
            <td class="px-8 py-4">
                <div class="text-[10px] font-mono font-bold text-slate-500">${e.time || 'Today'}</div>
                <div class="text-[9px] text-blue-400 font-black uppercase mt-1">Logged by: ${e.recorded_by}</div>
            </td>
        </tr>
    `).join('');
}

function updateUsersTable() {
    const body = document.getElementById('usersTableBody');
    if (!body) return;
    
    if (state.users.length === 0) {
        body.innerHTML = `<tr><td colspan="6" class="py-12 text-center text-slate-400 italic">No users found.</td></tr>`;
        return;
    }

    body.innerHTML = state.users.map(u => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-8 py-4">
                <div class="text-xs font-mono font-bold text-slate-500">#${u.id}</div>
            </td>
            <td class="px-4 py-4">
                <div class="font-bold text-slate-800">${u.username}</div>
            </td>
            <td class="px-4 py-4">
                <span class="${u.role === 'ADMIN' ? 'bg-purple-50 text-purple-700' : u.role === 'HOD' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'} px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider">${u.role}</span>
            </td>
            <td class="px-4 py-4">
                <span class="text-xs text-slate-600">${u.department || '-'}</span>
            </td>
            <td class="px-4 py-4">
                <span class="bg-green-50 text-green-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider">Active</span>
            </td>
            <td class="px-4 py-4">
                ${u.username !== 'admin' ? `<button onclick="handleDeleteUser(${u.id}, '${u.username}')" class="text-red-500 hover:text-red-700 font-bold text-xs uppercase">Delete</button>` : '<span class="text-slate-400 text-xs">-</span>'}
            </td>
        </tr>
    `).join('');
}

function updateDepartmentsTable() {
    const body = document.getElementById('departmentsTableBody');
    if (!body) return;
    
    if (state.departments.length === 0) {
        body.innerHTML = `<tr><td colspan="5" class="py-12 text-center text-slate-400 italic">No departments found.</td></tr>`;
        return;
    }

    body.innerHTML = state.departments.map(d => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-8 py-4">
                <div class="text-xs font-mono font-bold text-slate-500">#${d.id}</div>
            </td>
            <td class="px-4 py-4">
                <div class="font-bold text-slate-800">${d.name}</div>
            </td>
            <td class="px-4 py-4">
                <span class="bg-blue-50 text-blue-700 px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider">${d.code}</span>
            </td>
            <td class="px-4 py-4 text-xs text-slate-600">${d.description || '-'}</td>
            <td class="px-4 py-4">
                <button onclick="handleDeleteDepartment(${d.id}, '${d.name}')" class="text-red-500 hover:text-red-700 font-bold text-xs uppercase">Delete</button>
            </td>
        </tr>
    `).join('');
}

function attachLoginListener() {
    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
}

function attachDashboardListeners() {
    document.getElementById('entryForm')?.addEventListener('submit', handleEntrySubmit);
}

function attachUserManagementListeners() {
    document.getElementById('addUserForm')?.addEventListener('submit', handleAddUser);
}

function attachDepartmentManagementListeners() {
    document.getElementById('addDeptForm')?.addEventListener('submit', handleAddDepartment);
}

function attachHodReportListeners() {
    // Listeners are already attached via onchange in HTML
}

function toggleLoginLoading(isLoading) {
    const btn = document.getElementById('loginBtnText');
    const spinner = document.getElementById('loginSpinner');
    if (!btn || !spinner) return;
    btn.classList.toggle('hidden', isLoading);
    spinner.classList.toggle('hidden', !isLoading);
}

function toggleEntryLoading(isLoading) {
    const spinner = document.getElementById('entrySpinner');
    if (spinner) spinner.classList.toggle('hidden', !isLoading);
}

function toggleUserLoading(isLoading) {
    const spinner = document.getElementById('userSpinner');
    if (spinner) spinner.classList.toggle('hidden', !isLoading);
}

function toggleDeptLoading(isLoading) {
    const spinner = document.getElementById('deptSpinner');
    if (spinner) spinner.classList.toggle('hidden', !isLoading);
}

function toggleReportLoading(isLoading) {
    const spinner = document.getElementById('reportSpinner');
    if (spinner) spinner.classList.toggle('hidden', !isLoading);
}

function showToast(msg, type = 'info') {
    const toast = document.getElementById('toast');
    const message = document.getElementById('toast-message');
    if (!toast || !message) return;
    
    message.innerText = msg;
    toast.classList.remove('translate-y-20', 'opacity-0');
    
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

// --- 8. INITIALIZATION ---

function init() {
    console.log("Late Comer Management System Initialized - Role Based");
    render();
}

document.addEventListener('DOMContentLoaded', init);
