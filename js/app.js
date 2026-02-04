/**
 * USAR Ranklist - Application Logic
 * A client-side ranklist system for USAR students
 */

// ============================================
// Grade to GPA Mapping
// ============================================
const gradeMap = {
    "O": 10,
    "A+": 9,
    "A": 8,
    "B+": 7,
    "B": 6,
    "C": 5,
    "P": 4,
    "F": 0
};

// ============================================
// Subject Name Mapping
// ============================================
const subjectMap = {
    "ARA203": "Introduction to Robotics",
    "ARA205": "Structure and Mechanics of Materials",
    "ARA207": "Internet of Things",
    "ARA209": "Analog & Digital Electronics",
    "ARA251": "Robotics Lab",
    "ARA255": "Internet of Things Lab",
    "ARA257": "Structure and Mechanics of Materials Lab",

    "ARI203": "Artificial Intelligence and Its Applications",
    "ARI205": "Computer Networks",
    "ARI207": "Analog Electronics",
    "ARI209": "Mechatronic Systems and Applications",
    "ARI251": "Artificial Intelligence Lab",
    "ARI253": "Electronics Lab",
    "ARI255": "Mechatronic Systems and Applications Lab",
    "ARI257": "Computer Networks Lab",
    "ARI305": "Data Analytics",
    "ARI307": "Principles of Communication Systems",
    "ARI309": "Software Engineering",
    "ARI351": "Data Analytics Lab",
    "ARI353": "Principles of Communication Systems Lab",

    "ART355": "Summer Training Report",
    "ART357": "NSS / NCC / Cultural / Technical Activities",

    "BS201": "Linear Algebra and Numerical Methods",
    "HSAR211": "Engineering Economics",
    "HSAR301": "Elements of Indian History for Engineers",
    "MSAR303": "Entrepreneurship Mindset"
};

// Helper function to get subject name
function getSubjectName(paperId) {
    return subjectMap[paperId] || paperId;
}

// Helper function to get formatted subject display: (CODE) Name
function getSubjectDisplay(paperId) {
    const name = subjectMap[paperId];
    if (name) {
        return `(${paperId}) ${name}`;
    }
    return `(${paperId})`;
}

// ============================================
// State Management
// ============================================
const state = {
    students: [],
    filteredStudents: [],
    currentPage: 1,
    itemsPerPage: 25,
    sortColumn: 'rank',
    sortDirection: 'asc',
    rankingMethod: 'gpa', // 'gpa' or 'percentage'
    filters: {
        programme: '',
        semester: '',
        batch: '',
        search: ''
    }
};

// ============================================
// DOM Elements
// ============================================
const elements = {
    // Filters
    programmeFilter: document.getElementById('programmeFilter'),
    semesterFilter: document.getElementById('semesterFilter'),
    batchFilter: document.getElementById('batchFilter'),
    searchInput: document.getElementById('searchInput'),
    resetFilters: document.getElementById('resetFilters'),
    rankingMethodToggle: document.getElementById('rankingMethodToggle'),
    
    // Stats
    totalStudents: document.getElementById('totalStudents'),
    avgPercentage: document.getElementById('avgPercentage'),
    highestPercentage: document.getElementById('highestPercentage'),
    avgLabel: document.getElementById('avgLabel'),
    highestLabel: document.getElementById('highestLabel'),
    
    // Table
    ranklistBody: document.getElementById('ranklistBody'),
    ranklistTable: document.getElementById('ranklistTable'),
    pagination: document.getElementById('pagination'),
    scoreHeader: document.getElementById('scoreHeader'),
    
    // Tabs
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // Analytics
    analyticsTotal: document.getElementById('analyticsTotal'),
    analyticsAvg: document.getElementById('analyticsAvg'),
    analyticsHigh: document.getElementById('analyticsHigh'),
    analyticsPass: document.getElementById('analyticsPass'),
    analyticsAvgLabel: document.getElementById('analyticsAvgLabel'),
    analyticsHighLabel: document.getElementById('analyticsHighLabel'),
    gradeChart: document.getElementById('gradeChart'),
    percentageChart: document.getElementById('percentageChart'),
    topPerformers: document.getElementById('topPerformers'),
    

    
    // Modal
    studentModal: document.getElementById('studentModal'),
    modalClose: document.getElementById('modalClose'),
    modalStudentName: document.getElementById('modalStudentName'),
    modalStudentRoll: document.getElementById('modalStudentRoll'),
    modalDetails: document.getElementById('modalDetails'),
    modalSubjects: document.getElementById('modalSubjects'),
    
    // Mobile menu
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mainNav: document.getElementById('mainNav'),
    
    // Logo
    logoLink: document.getElementById('logoLink')
};

// ============================================
// GPA Calculation
// ============================================

// Calculate grade from total marks (out of 100)
function getGradeFromMarks(total) {
    if (total >= 90) return 'O';
    if (total >= 75) return 'A+';
    if (total >= 65) return 'A';
    if (total >= 55) return 'B+';
    if (total >= 50) return 'B';
    if (total >= 45) return 'C';
    if (total >= 40) return 'P';
    return 'F';
}

function calculateSGPA(student) {
    if (!student.subjects || student.subjects.length === 0) {
        return 0;
    }
    
    let totalCredits = 0;
    let totalPoints = 0;
    
    student.subjects.forEach(sub => {
        const credits = sub.credits || 0;
        
        // Treat null internal as 0/40 and null external as 0/60
        const internal = sub.internal !== null && sub.internal !== undefined ? sub.internal : 0;
        const external = sub.external !== null && sub.external !== undefined ? sub.external : 0;
        const calculatedTotal = internal + external;
        
        // Calculate grade from the marks (treating null as 0)
        const calculatedGrade = getGradeFromMarks(calculatedTotal);
        const gp = gradeMap[calculatedGrade] || 0;
        
        totalCredits += credits;
        totalPoints += credits * gp;
    });
    
    if (totalCredits === 0) return 0;
    
    return totalPoints / totalCredits;
}

// ============================================
// Data Loading
// ============================================
async function loadData() {
    showLoading();
    
    try {
        const response = await fetch('data/output/parsed_results.json');
        if (!response.ok) throw new Error('Failed to load data');
        
        const data = await response.json();
        
        // Filter out empty objects and validate data
        state.students = data.filter(student => 
            student && student.roll_no && student.name && student.percentage !== undefined
        );
        
        // Calculate SGPA for each student
        state.students.forEach(student => {
            student.sgpa = calculateSGPA(student);
        });
        
        // Initial sort by SGPA (default), then assign ranks
        sortAndRankStudents();
        
        state.filteredStudents = [...state.students];
        
        initializeFilters();
        updateDisplay();
        hideLoading();
        
    } catch (error) {
        console.error('Error loading data:', error);
        showError('Failed to load student data. Please refresh the page.');
    }
}

function sortAndRankStudents() {
    if (state.rankingMethod === 'gpa') {
        state.students.sort((a, b) => b.sgpa - a.sgpa);
    } else {
        state.students.sort((a, b) => b.percentage - a.percentage);
    }
    
    state.students.forEach((student, index) => {
        student.rank = index + 1;
    });
}

// ============================================
// Filter Management
// ============================================
function initializeFilters() {
    // Get unique values
    const programmes = [...new Set(state.students.map(s => s.programme).filter(Boolean))];
    const semesters = [...new Set(state.students.map(s => s.semester).filter(Boolean))].sort();
    const batches = [...new Set(state.students.map(s => s.batch).filter(Boolean))].sort().reverse();
    
    // Populate programme filter
    programmes.sort().forEach(prog => {
        const option = document.createElement('option');
        option.value = prog;
        // Shorten programme name for display
        option.textContent = shortenProgramme(prog);
        elements.programmeFilter.appendChild(option);
    });
    
    // Populate semester filter
    semesters.forEach(sem => {
        const option = document.createElement('option');
        option.value = sem;
        option.textContent = `Semester ${sem}`;
        elements.semesterFilter.appendChild(option);
    });
    
    // Populate batch filter
    batches.forEach(batch => {
        const option = document.createElement('option');
        option.value = batch;
        option.textContent = batch;
        elements.batchFilter.appendChild(option);
    });
}

function shortenProgramme(prog) {
    if (!prog) return '';
    
    const mappings = {
        'BACHELOR OF TECHNOLOGY (ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING)': 'AI ML',
        'BACHELOR OF TECHNOLOGY (INDUSTRIAL INTERNET OF THINGS)': 'IIoT',
        'BACHELOR OF TECHNOLOGY (ROBOTICS)': 'Robotics',
        'BACHELOR OF TECHNOLOGY (AUTOMATION AND ROBOTICS)': 'AR',
        'BACHELOR OF TECHNOLOGY (ARTIFICIAL INTELLIGENCE AND DATA SCIENCE)': 'AI DS',
        'BACHELOR OF TECHNOLOGY (ARTIFICIAL INTELLIGENCE & DATA SCIENCE)': 'AI DS'
    };
    
    // Check for exact or partial matches
    for (const [full, short] of Object.entries(mappings)) {
        if (prog.toUpperCase().includes(full) || prog.toUpperCase() === full) {
            return short;
        }
    }
    
    // Fallback: Check for keywords in the programme name
    const progUpper = prog.toUpperCase();
    
    if (progUpper.includes('AUTOMATION') && progUpper.includes('ROBOTICS')) {
        return 'AR';
    }
    if (progUpper.includes('ROBOTICS') && !progUpper.includes('AUTOMATION')) {
        return 'Robotics';
    }
    if (progUpper.includes('ARTIFICIAL INTELLIGENCE') && progUpper.includes('MACHINE LEARNING')) {
        return 'AI ML';
    }
    if (progUpper.includes('ARTIFICIAL INTELLIGENCE') && progUpper.includes('DATA SCIENCE')) {
        return 'AI DS';
    }
    if (progUpper.includes('INDUSTRIAL') && progUpper.includes('INTERNET')) {
        return 'IIoT';
    }
    if (progUpper.includes('IIOT') || progUpper.includes('I.I.O.T')) {
        return 'IIoT';
    }
    
    // Final fallback: just truncate
    return prog.length > 40 ? prog.substring(0, 37) + '...' : prog;
}

function applyFilters() {
    state.filteredStudents = state.students.filter(student => {
        // Programme filter
        if (state.filters.programme && student.programme !== state.filters.programme) {
            return false;
        }
        
        // Semester filter
        if (state.filters.semester && student.semester !== state.filters.semester) {
            return false;
        }
        
        // Batch filter
        if (state.filters.batch && student.batch !== state.filters.batch) {
            return false;
        }
        
        // Search filter
        if (state.filters.search) {
            const search = state.filters.search.toLowerCase();
            const nameMatch = student.name?.toLowerCase().includes(search);
            const rollMatch = student.roll_no?.toLowerCase().includes(search);
            if (!nameMatch && !rollMatch) {
                return false;
            }
        }
        
        return true;
    });
    
    // Re-rank filtered students based on current ranking method
    if (state.rankingMethod === 'gpa') {
        state.filteredStudents.sort((a, b) => b.sgpa - a.sgpa);
    } else {
        state.filteredStudents.sort((a, b) => b.percentage - a.percentage);
    }
    
    state.filteredStudents.forEach((student, index) => {
        student.filteredRank = index + 1;
    });
    
    state.currentPage = 1;
    updateDisplay();
}

function resetAllFilters() {
    state.filters = {
        programme: '',
        semester: '',
        batch: '',
        search: ''
    };
    
    elements.programmeFilter.value = '';
    elements.semesterFilter.value = '';
    elements.batchFilter.value = '';
    elements.searchInput.value = '';
    
    applyFilters();
}

function toggleRankingMethod() {
    state.rankingMethod = state.rankingMethod === 'gpa' ? 'percentage' : 'gpa';
    
    // Update toggle button text
    updateRankingToggleUI();
    
    // Re-sort and re-rank all students
    sortAndRankStudents();
    
    // Re-apply filters to update filtered ranks
    applyFilters();
}

function updateRankingToggleUI() {
    const isGPA = state.rankingMethod === 'gpa';
    
    // Update toggle button
    if (elements.rankingMethodToggle) {
        elements.rankingMethodToggle.innerHTML = isGPA 
            ? '<span class="toggle-active">SGPA</span> / <span class="toggle-inactive">%</span>'
            : '<span class="toggle-inactive">SGPA</span> / <span class="toggle-active">%</span>';
    }
    
    // Update stat labels
    if (elements.avgLabel) {
        elements.avgLabel.textContent = isGPA ? 'Avg SGPA' : 'Avg %';
    }
    if (elements.highestLabel) {
        elements.highestLabel.textContent = isGPA ? 'Highest SGPA' : 'Highest';
    }
    
    // Update table header
    if (elements.scoreHeader) {
        elements.scoreHeader.textContent = isGPA ? 'SGPA' : 'Percentage';
    }
    
    // Update analytics labels
    if (elements.analyticsAvgLabel) {
        elements.analyticsAvgLabel.textContent = isGPA ? 'Average SGPA' : 'Average Percentage';
    }
    if (elements.analyticsHighLabel) {
        elements.analyticsHighLabel.textContent = isGPA ? 'Highest SGPA' : 'Highest Score';
    }
}

// ============================================
// Display Updates
// ============================================
function updateDisplay() {
    updateStats();
    updateTable();
    updatePagination();
    updateAnalytics();
}

function updateStats() {
    const students = state.filteredStudents;
    const isGPA = state.rankingMethod === 'gpa';
    
    elements.totalStudents.textContent = students.length;
    
    if (students.length > 0) {
        if (isGPA) {
            const avg = students.reduce((sum, s) => sum + (s.sgpa || 0), 0) / students.length;
            elements.avgPercentage.textContent = avg.toFixed(2);
            
            const highest = Math.max(...students.map(s => s.sgpa || 0));
            elements.highestPercentage.textContent = highest.toFixed(2);
        } else {
            const avg = students.reduce((sum, s) => sum + (s.percentage || 0), 0) / students.length;
            elements.avgPercentage.textContent = avg.toFixed(1) + '%';
            
            const highest = Math.max(...students.map(s => s.percentage || 0));
            elements.highestPercentage.textContent = highest.toFixed(1) + '%';
        }
    } else {
        elements.avgPercentage.textContent = '—';
        elements.highestPercentage.textContent = '—';
    }
}

function updateTable() {
    const { currentPage, itemsPerPage, filteredStudents, sortColumn, sortDirection, rankingMethod } = state;
    const isGPA = rankingMethod === 'gpa';
    
    // Sort
    const sorted = [...filteredStudents].sort((a, b) => {
        let aVal = a[sortColumn];
        let bVal = b[sortColumn];
        
        if (sortColumn === 'name') {
            aVal = aVal?.toLowerCase() || '';
            bVal = bVal?.toLowerCase() || '';
        }
        
        // Handle score column sorting based on ranking method
        if (sortColumn === 'score') {
            aVal = isGPA ? a.sgpa : a.percentage;
            bVal = isGPA ? b.sgpa : b.percentage;
        }
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
    
    // Paginate
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageData = sorted.slice(start, end);
    
    // Render
    elements.ranklistBody.innerHTML = pageData.map(student => {
        const scoreDisplay = isGPA 
            ? `<div class="score-cell">${student.sgpa?.toFixed(2) || '—'}</div>
               <div class="score-sub">${student.percentage?.toFixed(1)}%</div>`
            : `<div class="percentage-cell">${student.percentage?.toFixed(1) || '—'}%</div>
               <div class="percentage-bar">
                   <div class="percentage-fill" style="width: ${student.percentage || 0}%"></div>
               </div>`;
        
        return `
            <tr data-roll="${student.roll_no}" tabindex="0" role="button">
                <td class="rank-cell">
                    <span class="${getRankClass(student.filteredRank || student.rank)}">${student.filteredRank || student.rank}</span>
                </td>
                <td>
                    <div class="student-name">${student.name || 'N/A'}</div>
                    <div class="student-roll">${student.roll_no || 'N/A'}</div>
                </td>
                <td>
                    <span class="programme-badge">${shortenProgramme(student.programme)}</span>
                </td>
                <td class="mono">${student.semester || '—'}</td>
                <td class="mono">${student.batch || '—'}</td>
                <td>${scoreDisplay}</td>
                <td class="mono">${student.total_marks || '—'}/${student.max_marks || '—'}</td>
            </tr>
        `;
    }).join('');
    
    // Update sort indicators
    document.querySelectorAll('th[data-sort]').forEach(th => {
        th.classList.remove('sorted-asc', 'sorted-desc');
        if (th.dataset.sort === sortColumn) {
            th.classList.add(`sorted-${sortDirection}`);
        }
    });
}

function getRankClass(rank) {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return '';
}

function updatePagination() {
    const { currentPage, itemsPerPage, filteredStudents } = state;
    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
    
    if (totalPages <= 1) {
        elements.pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = `
        <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">←</button>
    `;
    
    // Page numbers
    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    
    if (endPage - startPage < maxButtons - 1) {
        startPage = Math.max(1, endPage - maxButtons + 1);
    }
    
    if (startPage > 1) {
        paginationHTML += `<button class="pagination-btn" data-page="1">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span class="pagination-info">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="pagination-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>
        `;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<span class="pagination-info">...</span>`;
        }
        paginationHTML += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
    }
    
    paginationHTML += `
        <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">→</button>
    `;
    
    elements.pagination.innerHTML = paginationHTML;
}

// ============================================
// Analytics
// ============================================
function updateAnalytics() {
    const students = state.filteredStudents;
    const isGPA = state.rankingMethod === 'gpa';
    
    // Summary cards
    elements.analyticsTotal.textContent = students.length;
    
    if (students.length > 0) {
        if (isGPA) {
            const avg = students.reduce((sum, s) => sum + (s.sgpa || 0), 0) / students.length;
            elements.analyticsAvg.textContent = avg.toFixed(2);
            
            const highest = Math.max(...students.map(s => s.sgpa || 0));
            elements.analyticsHigh.textContent = highest.toFixed(2);
        } else {
            const avg = students.reduce((sum, s) => sum + (s.percentage || 0), 0) / students.length;
            elements.analyticsAvg.textContent = avg.toFixed(1) + '%';
            
            const highest = Math.max(...students.map(s => s.percentage || 0));
            elements.analyticsHigh.textContent = highest.toFixed(1) + '%';
        }
        
        const passCount = students.filter(s => s.percentage >= 40).length;
        const passRate = (passCount / students.length * 100).toFixed(0);
        elements.analyticsPass.textContent = passRate + '%';
    } else {
        elements.analyticsAvg.textContent = '—';
        elements.analyticsHigh.textContent = '—';
        elements.analyticsPass.textContent = '—';
    }
    
    // Grade distribution
    updateGradeChart();
    
    // Percentage/GPA distribution
    updatePercentageChart();
    
    // Top performers
    updateTopPerformers();
}

function updateGradeChart() {
    const students = state.filteredStudents;
    const grades = { 'O': 0, 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C': 0, 'P': 0, 'F': 0 };
    
    students.forEach(student => {
        if (student.subjects) {
            student.subjects.forEach(subject => {
                if (subject.grade && grades.hasOwnProperty(subject.grade)) {
                    grades[subject.grade]++;
                }
            });
        }
    });
    
    const maxCount = Math.max(...Object.values(grades), 1);
    
    elements.gradeChart.innerHTML = Object.entries(grades).map(([grade, count]) => `
        <div class="bar-item">
            <span class="bar-label">${grade}</span>
            <div class="bar-track">
                <div class="bar-fill" style="width: ${(count / maxCount * 100)}%"></div>
            </div>
            <span class="bar-value">${count}</span>
        </div>
    `).join('');
}

function updatePercentageChart() {
    const students = state.filteredStudents;
    const isGPA = state.rankingMethod === 'gpa';
    
    if (isGPA) {
        // GPA distribution
        const ranges = {
            '9.0 - 10.0': 0,
            '8.0 - 8.99': 0,
            '7.0 - 7.99': 0,
            '6.0 - 6.99': 0,
            '5.0 - 5.99': 0,
            '4.0 - 4.99': 0,
            'Below 4.0': 0
        };
        
        students.forEach(student => {
            const gpa = student.sgpa || 0;
            if (gpa >= 9) ranges['9.0 - 10.0']++;
            else if (gpa >= 8) ranges['8.0 - 8.99']++;
            else if (gpa >= 7) ranges['7.0 - 7.99']++;
            else if (gpa >= 6) ranges['6.0 - 6.99']++;
            else if (gpa >= 5) ranges['5.0 - 5.99']++;
            else if (gpa >= 4) ranges['4.0 - 4.99']++;
            else ranges['Below 4.0']++;
        });
        
        const maxCount = Math.max(...Object.values(ranges), 1);
        
        elements.percentageChart.innerHTML = Object.entries(ranges).map(([range, count]) => `
            <div class="bar-item">
                <span class="bar-label">${range}</span>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${(count / maxCount * 100)}%"></div>
                </div>
                <span class="bar-value">${count}</span>
            </div>
        `).join('');
    } else {
        // Percentage distribution
        const ranges = {
            '90-100%': 0,
            '80-89%': 0,
            '70-79%': 0,
            '60-69%': 0,
            '50-59%': 0,
            '40-49%': 0,
            'Below 40%': 0
        };
        
        students.forEach(student => {
            const p = student.percentage || 0;
            if (p >= 90) ranges['90-100%']++;
            else if (p >= 80) ranges['80-89%']++;
            else if (p >= 70) ranges['70-79%']++;
            else if (p >= 60) ranges['60-69%']++;
            else if (p >= 50) ranges['50-59%']++;
            else if (p >= 40) ranges['40-49%']++;
            else ranges['Below 40%']++;
        });
        
        const maxCount = Math.max(...Object.values(ranges), 1);
        
        elements.percentageChart.innerHTML = Object.entries(ranges).map(([range, count]) => `
            <div class="bar-item">
                <span class="bar-label">${range}</span>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${(count / maxCount * 100)}%"></div>
                </div>
                <span class="bar-value">${count}</span>
            </div>
        `).join('');
    }
}

function updateTopPerformers() {
    const top10 = state.filteredStudents.slice(0, 10);
    const isGPA = state.rankingMethod === 'gpa';
    
    elements.topPerformers.innerHTML = top10.map((student, index) => {
        const scoreDisplay = isGPA 
            ? `${student.sgpa?.toFixed(2)}` 
            : `${student.percentage?.toFixed(1)}%`;
        
        return `
            <div class="performer-card" data-roll="${student.roll_no}" tabindex="0" role="button">
                <span class="performer-rank">${index + 1}</span>
                <div class="performer-info">
                    <div class="performer-name">${student.name || 'N/A'}</div>
                    <div class="performer-details">${student.roll_no} · ${shortenProgramme(student.programme)}</div>
                </div>
                <span class="performer-percentage">${scoreDisplay}</span>
            </div>
        `;
    }).join('');
}

// ============================================
// Modal
// ============================================
function showStudentModal(rollNo) {
    const student = state.students.find(s => s.roll_no === rollNo);
    if (!student) return;
    
    elements.modalStudentName.textContent = student.name || 'N/A';
    elements.modalStudentRoll.textContent = `${student.roll_no} · SID: ${student.sid || 'N/A'}`;
    
    elements.modalDetails.innerHTML = `
        <div class="detail-item">
            <span class="detail-label">Rank</span>
            <span class="detail-value">#${student.filteredRank || student.rank}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">SGPA</span>
            <span class="detail-value">${student.sgpa?.toFixed(2) || '—'}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Percentage</span>
            <span class="detail-value">${student.percentage?.toFixed(2)}%</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Total Marks</span>
            <span class="detail-value">${student.total_marks}/${student.max_marks}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Credits</span>
            <span class="detail-value">${student.credits_secured || '—'}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Semester</span>
            <span class="detail-value">${student.semester || '—'}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Batch</span>
            <span class="detail-value">${student.batch || '—'}</span>
        </div>
    `;
    
    if (student.subjects && student.subjects.length > 0) {
        elements.modalSubjects.innerHTML = student.subjects.map(subject => {
            // Recalculate grade based on marks (treating null as 0)
            const internal = subject.internal ?? 0;
            const external = subject.external ?? 0;
            const calculatedTotal = internal + external;
            const calculatedGrade = getGradeFromMarks(calculatedTotal);
            
            return `
                <tr>
                    <td title="${getSubjectDisplay(subject.paper_id)}">${getSubjectDisplay(subject.paper_id)}</td>
                    <td class="mono">${subject.credits || '—'}</td>
                    <td class="mono">${subject.internal ?? 0}</td>
                    <td class="mono">${subject.external ?? 0}</td>
                    <td class="mono">${calculatedTotal}</td>
                    <td><span class="grade-badge grade-${calculatedGrade?.replace('+', '-plus') || ''}">${calculatedGrade || '—'}</span></td>
                </tr>
            `;
        }).join('');
    } else {
        elements.modalSubjects.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">No subject data available</td>
            </tr>
        `;
    }
    
    elements.studentModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Focus trap
    elements.modalClose.focus();
}

function hideStudentModal() {
    elements.studentModal.classList.remove('active');
    document.body.style.overflow = '';
}

// ============================================
// UI Helpers
// ============================================
function showLoading() {
    elements.ranklistBody.innerHTML = `
        <tr>
            <td colspan="7">
                <div class="loading">
                    <div class="loading-spinner"></div>
                    <span class="loading-text">Loading student data...</span>
                </div>
            </td>
        </tr>
    `;
}

function hideLoading() {
    // Loading is replaced by actual content
}

function showError(message) {
    elements.ranklistBody.innerHTML = `
        <tr>
            <td colspan="7">
                <div class="empty-state">
                    <div class="empty-icon">⚠️</div>
                    <h3 class="empty-title">Error Loading Data</h3>
                    <p class="empty-text">${message}</p>
                </div>
            </td>
        </tr>
    `;
}

// ============================================
// Event Listeners
// ============================================
function initEventListeners() {
    // Logo click - reload homepage
    elements.logoLink.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Reset all filters
        resetAllFilters();
        
        // Switch to ranklist tab
        const ranklistTab = document.querySelector('.tab-btn[data-tab="ranklist"]');
        if (ranklistTab) {
            ranklistTab.click();
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Optionally, reload the page completely
        // window.location.reload();
    });

    // Ranking method toggle
    if (elements.rankingMethodToggle) {
        elements.rankingMethodToggle.addEventListener('click', toggleRankingMethod);
    }

    // Filter changes
    elements.programmeFilter.addEventListener('change', (e) => {
        state.filters.programme = e.target.value;
        applyFilters();
    });
    
    elements.semesterFilter.addEventListener('change', (e) => {
        state.filters.semester = e.target.value;
        applyFilters();
    });
    
    elements.batchFilter.addEventListener('change', (e) => {
        state.filters.batch = e.target.value;
        applyFilters();
    });
    
    // Search with debounce
    let searchTimeout;
    elements.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            state.filters.search = e.target.value;
            applyFilters();
        }, 300);
    });
    
    // Reset filters
    elements.resetFilters.addEventListener('click', resetAllFilters);
    
    // Table sorting
    elements.ranklistTable.querySelector('thead').addEventListener('click', (e) => {
        const th = e.target.closest('th[data-sort]');
        if (!th) return;
        
        const column = th.dataset.sort;
        if (state.sortColumn === column) {
            state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            state.sortColumn = column;
            state.sortDirection = 'asc';
        }
        
        updateTable();
    });
    
    // Row click for modal
    elements.ranklistBody.addEventListener('click', (e) => {
        const row = e.target.closest('tr[data-roll]');
        if (row) {
            showStudentModal(row.dataset.roll);
        }
    });
    
    elements.ranklistBody.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            const row = e.target.closest('tr[data-roll]');
            if (row) {
                e.preventDefault();
                showStudentModal(row.dataset.roll);
            }
        }
    });
    
    // Pagination
    elements.pagination.addEventListener('click', (e) => {
        const btn = e.target.closest('.pagination-btn');
        if (btn && !btn.disabled) {
            state.currentPage = parseInt(btn.dataset.page);
            updateTable();
            updatePagination();
            
            // Scroll to top of table
            elements.ranklistTable.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
    
    // Tabs
    elements.tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            
            // Update buttons
            elements.tabButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            
            // Update content
            elements.tabContents.forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Update nav links
            document.querySelectorAll('nav a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${tabId}`) {
                    link.classList.add('active');
                }
            });
        });
    });
    
    // Navigation links
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = link.getAttribute('href').replace('#', '');
            const tabBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
            if (tabBtn) {
                tabBtn.click();
            }
        });
    });
    
    // Modal close
    elements.modalClose.addEventListener('click', hideStudentModal);
    elements.studentModal.addEventListener('click', (e) => {
        if (e.target === elements.studentModal) {
            hideStudentModal();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && elements.studentModal.classList.contains('active')) {
            hideStudentModal();
        }
    });
    
    // Top performers click
    elements.topPerformers.addEventListener('click', (e) => {
        const card = e.target.closest('.performer-card[data-roll]');
        if (card) {
            showStudentModal(card.dataset.roll);
        }
    });
    
    elements.topPerformers.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            const card = e.target.closest('.performer-card[data-roll]');
            if (card) {
                e.preventDefault();
                showStudentModal(card.dataset.roll);
            }
        }
    });
    
    // Mobile menu
    elements.mobileMenuBtn.addEventListener('click', () => {
        elements.mainNav.classList.toggle('active');
    });
}

// ============================================
// Initialize
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    updateRankingToggleUI(); // Set initial UI state
    loadData();
});