// The students array is the app's in-memory list of records.
const STORAGE_KEY = "collegeStudentRecords";
const studentForm = document.getElementById("student-form");
const recordsBody = document.getElementById("records-body");
const statusMessage = document.getElementById("status-message");
const searchInput = document.getElementById("student-search");
const branchFilter = document.getElementById("branch-filter");
const submitButton = document.querySelector("#student-form button[type='submit']");
const averageMeter = document.querySelector("#average-meter-fill");

let students = loadStudents();
let editingEnrollment = "";

function showMessage(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = "status-message is-visible " + type;
}

function hideMessage() {
    statusMessage.textContent = "";
    statusMessage.className = "status-message";
}

function loadStudents() {
    try {
        const savedStudents = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (savedStudents === null) {
            return [];
        }
        if (!Array.isArray(savedStudents)) {
            throw new Error("Saved student data is not in the expected format.");
        }
        return savedStudents;
    } catch (error) {
        showMessage("Could not load saved students: " + error.message, "error");
        return [];
    }
}

function saveStudents(updatedStudents) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStudents));
        return true;
    } catch (error) {
        showMessage("Could not save student records: " + error.message, "error");
        return false;
    }
}

function getGrade(marks) {
    if (marks >= 90) {
        return "A+";
    } else if (marks >= 80) {
        return "A";
    } else if (marks >= 70) {
        return "B";
    } else if (marks >= 60) {
        return "C";
    } else if (marks >= 40) {
        return "D";
    }
    return "F";
}

function escapeHTML(value) {
    const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    };

    return String(value).replace(/[&<>"']/g, function (character) {
        return characters[character];
    });
}

function renderStudents() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedBranch = branchFilter.value;
    const visibleStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchText)
            || student.enrollment.toLowerCase().includes(searchText);
        const matchesBranch = selectedBranch === "" || student.branch === selectedBranch;
        return matchesSearch && matchesBranch;
    });

    recordsBody.innerHTML = visibleStudents.map(student => {
        const result = student.marks >= 40 ? "PASS" : "FAIL";
        const resultClass = student.marks >= 40 ? "pass" : "fail";
        const marksClass = student.marks > 90 ? "marks-cell high-marks" : "marks-cell";

        return `<tr class="student-row">
            <td class="student-name">${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.enrollment)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.branch)}</td>
            <td>${escapeHTML(student.semester)}</td>
            <td class="${marksClass}">${escapeHTML(student.marks)}</td>
            <td><span class="grade-badge">${getGrade(student.marks)}</span></td>
            <td><span class="result-badge ${resultClass}">${result}</span></td>
            <td>
                <div class="row-actions">
                    <button class="button button-edit" type="button" data-action="edit">Edit</button>
                    <button class="button button-delete" type="button" data-action="delete">Delete</button>
                </div>
            </td>
        </tr>`;
    }).join("");

    const studentRows = document.getElementsByClassName("student-row");
    document.getElementById("showing-count").textContent = studentRows.length;
    document.getElementById("empty-message").hidden = studentRows.length > 0;
    updateDashboard();
}

function updateDashboard() {
    const passedStudents = students.filter(student => student.marks >= 40);
    const failedStudents = students.filter(student => student.marks < 40);
    let totalMarks = 0;

    for (let index = 0; index < students.length; index += 1) {
        totalMarks += Number(students[index].marks);
    }

    let average = 0;
    if (students.length > 0) {
        average = totalMarks / students.length;
    }

    document.getElementById("total-students").textContent = students.length;
    document.getElementById("average-marks").textContent = average.toFixed(1);
    document.getElementById("passed-students").textContent = passedStudents.length;
    document.getElementById("failed-students").textContent = failedStudents.length;
    averageMeter.style.width = average + "%";
}

function clearFieldErrors() {
    const fields = studentForm.querySelectorAll(".field");

    fields.forEach(function (field) {
        field.classList.remove("has-error");
        const errorMessage = field.children[2];
        if (errorMessage) {
            errorMessage.textContent = "";
        }
    });
}

function showFieldError(input, message) {
    const field = input.parentElement;
    field.classList.add("has-error");
    field.children[2].textContent = message;
    input.focus();
}

function validateForm() {
    clearFieldErrors();

    const requiredFields = studentForm.querySelectorAll("[required]");
    for (let index = 0; index < requiredFields.length; index += 1) {
        const input = requiredFields[index];
        if (!input.value.trim()) {
            showFieldError(input, "This field is required.");
            return false;
        }
    }

    const emailInput = document.getElementById("email-address");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailInput.value.trim())) {
        showFieldError(emailInput, "Enter a valid email address.");
        return false;
    }

    const marksInput = document.getElementById("marks");
    const marks = Number(marksInput.value);
    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
        showFieldError(marksInput, "Marks must be between 0 and 100.");
        return false;
    }

    const validBranches = ["CSE", "AI & DS", "IT", "ECE", "ME"];
    const branchInput = document.getElementById("branch");
    if (!validBranches.includes(branchInput.value)) {
        showFieldError(branchInput, "Select a valid branch.");
        return false;
    }

    const semesterInput = document.getElementById("semester");
    const semester = Number(semesterInput.value);
    if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
        showFieldError(semesterInput, "Select a semester from 1 to 8.");
        return false;
    }

    return true;
}

function enrollmentExists(enrollment, ignoredEnrollment) {
    const normalizedEnrollment = enrollment.toLowerCase();
    const normalizedIgnoredEnrollment = ignoredEnrollment.toLowerCase();
    let index = 0;

    while (index < students.length) {
        const currentEnrollment = students[index].enrollment.toLowerCase();
        const isCurrentRecord = currentEnrollment === normalizedIgnoredEnrollment;
        if (currentEnrollment === normalizedEnrollment && !isCurrentRecord) {
            return true;
        }
        index += 1;
    }

    return false;
}

function resetForm() {
    studentForm.reset();
    clearFieldErrors();
    editingEnrollment = "";
    submitButton.textContent = "Add Student";
    document.getElementById("cancel-edit-button").hidden = true;
}

function saveStudent(event) {
    event.preventDefault();
    hideMessage();

    if (!validateForm()) {
        showMessage("Please fix the highlighted fields.", "error");
        return;
    }

    const formData = new FormData(studentForm);
    const student = {
        name: formData.get("studentName").trim(),
        enrollment: formData.get("enrollmentNumber").trim(),
        email: formData.get("email").trim(),
        branch: formData.get("branch"),
        semester: Number(formData.get("semester")),
        marks: Number(formData.get("marks"))
    };

    if (enrollmentExists(student.enrollment, editingEnrollment)) {
        const enrollmentInput = document.getElementById("enrollment-number");
        showFieldError(enrollmentInput, "This enrollment number is already registered.");
        showMessage("Enrollment numbers must be unique.", "error");
        return;
    }

    let updatedStudents;
    if (editingEnrollment) {
        updatedStudents = students.map(existingStudent => {
            if (existingStudent.enrollment === editingEnrollment) {
                return student;
            }
            return existingStudent;
        });
    } else {
        updatedStudents = students.concat(student);
    }

    if (!saveStudents(updatedStudents)) {
        return;
    }

    students = updatedStudents;
    resetForm();
    searchInput.value = "";
    branchFilter.value = "";
    renderStudents();
    showMessage("Student record saved successfully.", "success");
}

function editStudent(enrollment) {
    const student = students.find(item => item.enrollment === enrollment);
    if (!student) {
        showMessage("Student record could not be found.", "error");
        return;
    }

    document.getElementById("student-name").value = student.name;
    document.getElementById("enrollment-number").value = student.enrollment;
    document.getElementById("email-address").value = student.email;
    document.getElementById("branch").value = student.branch;
    document.getElementById("semester").value = student.semester;
    document.getElementById("marks").value = student.marks;
    editingEnrollment = student.enrollment;
    submitButton.textContent = "Update Student";
    document.getElementById("cancel-edit-button").hidden = false;
    clearFieldErrors();
    hideMessage();
    studentForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteStudent(enrollment) {
    const student = students.find(item => item.enrollment === enrollment);
    if (!student || !window.confirm("Delete " + student.name + "'s record?")) {
        return;
    }

    const updatedStudents = students.filter(item => item.enrollment !== enrollment);
    if (!saveStudents(updatedStudents)) {
        return;
    }

    students = updatedStudents;
    if (editingEnrollment === enrollment) {
        resetForm();
    }
    renderStudents();
    showMessage("Student record deleted successfully.", "success");
}

studentForm.addEventListener("submit", saveStudent);

studentForm.addEventListener("input", function (event) {
    if (event.target.matches("input, select")) {
        event.target.parentElement.classList.remove("has-error");
        event.target.parentElement.children[2].textContent = "";
    }
});

document.getElementById("cancel-edit-button").addEventListener("click", function () {
    resetForm();
    hideMessage();
});

searchInput.addEventListener("input", function () {
    renderStudents();
});

branchFilter.addEventListener("change", function () {
    renderStudents();
});

recordsBody.addEventListener("click", function (event) {
    const clickedButton = event.target.closest("button[data-action]");
    if (!clickedButton) {
        return;
    }

    const row = clickedButton.closest(".student-row");
    const enrollment = row.children[1].textContent;

    if (clickedButton.dataset.action === "edit") {
        editStudent(enrollment);
    } else if (clickedButton.dataset.action === "delete") {
        deleteStudent(enrollment);
    }
});

renderStudents();
