// DOM Elements
const studentsList = document.getElementById('students-list');
const totalCount = document.getElementById('total-count');
const searchInput = document.getElementById('search-input');
const filterGrade = document.getElementById('filter-grade');
const filterStatus = document.getElementById('filter-status');
const paginationControls = document.getElementById('pagination-controls');

const studentModal = document.getElementById('student-modal');
const addStudentBtn = document.getElementById('add-student-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const studentForm = document.getElementById('student-form');
const modalTitle = document.getElementById('modal-title');

const toast = document.getElementById('toast');
const toastMessage = document.querySelector('.toast-message');
const toastIcon = document.querySelector('.toast-icon');

const themeToggle = document.getElementById('theme-toggle');
const themeToggleIcon = themeToggle.querySelector('i');

// Application State
let currentPage = 1;
const recordsPerPage = 8;
let searchTimeout;

// Read existing theme or default to light
const currentTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', currentTheme);
updateThemeIcon(currentTheme);

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  fetchStudents();
});

themeToggle.addEventListener('click', () => {
  const activeTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
  if (theme === 'dark') {
    themeToggleIcon.className = 'fa-solid fa-sun';
  } else {
    themeToggleIcon.className = 'fa-solid fa-moon';
  }
}

searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage = 1;
    fetchStudents();
  }, 350);
});

filterGrade.addEventListener('change', () => {
  currentPage = 1;
  fetchStudents();
});

filterStatus.addEventListener('change', () => {
  currentPage = 1;
  fetchStudents();
});

addStudentBtn.addEventListener('click', () => {
  openModal('add');
});

closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

studentForm.addEventListener('submit', handleFormSubmit);

// Fetch Students from API
async function fetchStudents() {
  setLoadingState();
  
  const searchVal = searchInput.value.trim();
  const gradeVal = filterGrade.value;
  const statusVal = filterStatus.value;
  
  let url = `/api/students?page=${currentPage}&limit=${recordsPerPage}`;
  if (searchVal) url += `&search=${encodeURIComponent(searchVal)}`;
  if (gradeVal) url += `&grade=${encodeURIComponent(gradeVal)}`;
  if (statusVal) url += `&status=${encodeURIComponent(statusVal)}`;

  try {
    const res = await fetch(url);
    const result = await res.json();
    
    if (result.success) {
      renderStudents(result.data);
      renderPagination(result.pagination);
      totalCount.textContent = `Showing ${result.count} of ${result.pagination.totalStudents} students`;
    } else {
      showToast(result.error || 'Failed to fetch records', 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    showToast('Failed to connect to the server', 'error');
  }
}

// Render student table rows
function renderStudents(students) {
  if (!students || students.length === 0) {
    studentsList.innerHTML = `
      <tr>
        <td colspan="8" class="text-center no-records">
          <i class="fa-regular fa-folder-open" style="font-size: 2rem; margin-bottom: 0.5rem; display: block; opacity: 0.5;"></i>
          No student records found
        </td>
      </tr>
    `;
    return;
  }

  studentsList.innerHTML = students.map(student => {
    // Format courses list
    const coursesHtml = student.courses && student.courses.length > 0
      ? `<div class="courses-container">${student.courses.map(c => `<span class="course-chip">${escapeHtml(c)}</span>`).join('')}</div>`
      : `<span class="text-secondary" style="font-size: 0.8rem; font-style: italic;">None</span>`;

    // Status class
    const statusClass = student.status ? student.status.toLowerCase() : 'active';
    const statusIcon = student.status === 'Active' 
      ? 'fa-circle-check' 
      : student.status === 'Suspended' ? 'fa-triangle-exclamation' : 'fa-graduation-cap';

    return `
      <tr id="row-${student._id}">
        <td style="font-weight: 600;">${escapeHtml(student.rollNumber)}</td>
        <td>
          <div style="font-weight: 500;">${escapeHtml(student.fullName || (student.firstName + ' ' + student.lastName))}</div>
        </td>
        <td style="color: var(--text-secondary); font-size: 0.9rem;">${escapeHtml(student.email)}</td>
        <td>${student.age}</td>
        <td>${escapeHtml(student.grade)}</td>
        <td>${coursesHtml}</td>
        <td>
          <span class="status-tag ${statusClass}">
            <i class="fa-solid ${statusIcon}"></i> ${escapeHtml(student.status)}
          </span>
        </td>
        <td class="actions-col">
          <div class="actions-cell">
            <button class="btn btn-icon edit" onclick="editStudent('${student._id}')" title="Edit Student">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="btn btn-icon delete" onclick="deleteStudent('${student._id}')" title="Delete Student">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Render pagination buttons
function renderPagination(pagination) {
  const { page, totalPages, hasNextPage, hasPrevPage } = pagination;
  
  if (totalPages <= 1) {
    paginationControls.innerHTML = '';
    return;
  }

  let html = `
    <div class="pagination-info">Page ${page} of ${totalPages}</div>
    <div class="pagination-btn-group">
      <button class="pagination-btn" ${!hasPrevPage ? 'disabled' : ''} onclick="goToPage(${page - 1})" title="Previous Page">
        <i class="fa-solid fa-chevron-left"></i>
      </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      html += `
        <button class="pagination-btn ${i === page ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>
      `;
    } else if (i === page - 2 || i === page + 2) {
      html += `<span style="padding: 0.5rem; opacity: 0.5;">...</span>`;
    }
  }

  html += `
      <button class="pagination-btn" ${!hasNextPage ? 'disabled' : ''} onclick="goToPage(${page + 1})" title="Next Page">
        <i class="fa-solid fa-chevron-right"></i>
      </button>
    </div>
  `;

  paginationControls.innerHTML = html;
}

window.goToPage = function(pageNumber) {
  currentPage = pageNumber;
  fetchStudents();
};

// Set loading spinner
function setLoadingState() {
  studentsList.innerHTML = `
    <tr>
      <td colspan="8" class="text-center loading-spinner">
        <i class="fa-solid fa-spinner fa-spin"></i> Loading student records...
      </td>
    </tr>
  `;
}

// Modal management
function openModal(mode, student = null) {
  studentForm.reset();
  document.getElementById('student-id').value = '';
  document.getElementById('rollNumber').disabled = false; // Enabled for creation

  if (mode === 'add') {
    modalTitle.textContent = 'Add Student Record';
  } else if (mode === 'edit' && student) {
    modalTitle.textContent = 'Edit Student Record';
    document.getElementById('student-id').value = student._id;
    document.getElementById('firstName').value = student.firstName;
    document.getElementById('lastName').value = student.lastName;
    document.getElementById('email').value = student.email;
    document.getElementById('rollNumber').value = student.rollNumber;
    document.getElementById('rollNumber').disabled = true; // Cannot edit roll number
    document.getElementById('age').value = student.age;
    document.getElementById('grade').value = student.grade;
    document.getElementById('status').value = student.status;
    document.getElementById('courses').value = student.courses ? student.courses.join(', ') : '';
  }

  studentModal.classList.add('open');
}

function closeModal() {
  studentModal.classList.remove('open');
}

// Fetch single student detail for editing
window.editStudent = async function(id) {
  try {
    const res = await fetch(`/api/students/${id}`);
    const result = await res.json();
    
    if (result.success) {
      openModal('edit', result.data);
    } else {
      showToast(result.error || 'Failed to fetch student details', 'error');
    }
  } catch (error) {
    showToast('Failed to connect to the server', 'error');
  }
};

// Form submission handler (Add/Update)
async function handleFormSubmit(e) {
  e.preventDefault();
  
  const id = document.getElementById('student-id').value;
  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const email = document.getElementById('email').value.trim();
  const rollNumber = document.getElementById('rollNumber').value.trim();
  const age = parseInt(document.getElementById('age').value, 10);
  const grade = document.getElementById('grade').value.trim();
  const status = document.getElementById('status').value;
  
  // Parse courses (split by comma, trim spaces, remove empty items)
  const coursesRaw = document.getElementById('courses').value;
  const courses = coursesRaw 
    ? coursesRaw.split(',').map(c => c.trim()).filter(c => c !== '') 
    : [];

  const body = { firstName, lastName, email, rollNumber, age, grade, status, courses };
  
  const isEdit = !!id;
  const url = isEdit ? `/api/students/${id}` : '/api/students';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const result = await res.json();

    if (result.success) {
      closeModal();
      showToast(`Student record ${isEdit ? 'updated' : 'added'} successfully!`);
      fetchStudents();
    } else {
      showToast(result.error || 'Validation or Server Error', 'error');
    }
  } catch (error) {
    showToast('Failed to save record', 'error');
  }
}

// Delete student record
window.deleteStudent = async function(id) {
  if (!confirm('Are you sure you want to delete this student record? This cannot be undone.')) {
    return;
  }

  try {
    const res = await fetch(`/api/students/${id}`, {
      method: 'DELETE'
    });
    
    const result = await res.json();
    if (result.success) {
      showToast('Student record deleted successfully');
      fetchStudents();
    } else {
      showToast(result.error || 'Failed to delete record', 'error');
    }
  } catch (error) {
    showToast('Failed to connect to the server', 'error');
  }
};

// Toast notification helper
function showToast(message, type = 'success') {
  toastMessage.textContent = message;
  
  if (type === 'error') {
    toast.classList.add('error');
    toastIcon.className = 'fa-solid fa-circle-exclamation toast-icon';
  } else {
    toast.classList.remove('error');
    toastIcon.className = 'fa-solid fa-circle-check toast-icon';
  }

  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

// HTML Entity escaper to prevent XSS
function escapeHtml(str) {
  if (!str) return '';
  return str.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
