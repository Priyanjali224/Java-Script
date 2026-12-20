// All student records are stored in this array.
let students = [];
let editingId = null;

const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("name");
const marksInput = document.getElementById("marks");
const emailInput = document.getElementById("email");
const studentIdInput = document.getElementById("studentId");
const table = document.getElementById("studenttable");
const submitBtn = document.getElementById("submitbtn");
const cancelBtn = document.getElementById("cancelbtn");
const searchInput = document.getElementById("search");
const message = document.getElementById("message");

function showMessage(text, isError) {
    message.textContent = text;
    message.style.color = isError ? "red" : "green";
}

function updateDashboard() {
    const total = students.length;
    const passed = students.filter(function (student) {
        return student.marks >= 40;
    });

    let totalMarks = 0;
    students.forEach(function (student) {
        totalMarks += student.marks;
    });

    const average = total === 0 ? 0 : totalMarks / total;
    document.getElementById("totalstudents").textContent = total;
    document.getElementById("averageMarks").textContent = average.toFixed(1);
    document.getElementById("passedStudents").textContent = passed.length;
}

function displayStudents(data = students) {
    table.replaceChildren();

    data.forEach(function (student) {
        const row = document.createElement("tr");
        const status = student.marks >= 40 ? "Pass" : "Fail";
        const values = [student.name, student.email, student.marks, status];

        values.forEach(function (value, index) {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 3) {
                cell.className = status === "Pass" ? "pass" : "fail";
            }

            row.appendChild(cell);
        });

        const actions = document.createElement("td");
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = student.id;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = student.id;

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        row.appendChild(actions);
        table.appendChild(row);
    });

    document.getElementById("noStudents").hidden = data.length > 0;
    updateDashboard();
}

function resetForm() {
    studentForm.reset();
    editingId = null;
    studentIdInput.value = "";
    submitBtn.textContent = "Add Student";
    cancelBtn.hidden = true;
}

function handleSubmit(event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const marks = Number(marksInput.value);

    if (!name || !email || marksInput.value === "") {
        showMessage("Please complete every field.", true);
        return;
    }

    if (!emailInput.checkValidity()) {
        showMessage("Please enter a valid email address.", true);
        emailInput.focus();
        return;
    }

    if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
        showMessage("Marks must be a whole number between 0 and 100.", true);
        marksInput.focus();
        return;
    }

    const student = {
        id: editingId === null ? Date.now() : editingId,
        name: name,
        email: email,
        marks: marks
    };

    if (editingId === null) {
        students.push(student);
        showMessage("Student added successfully.", false);
    } else {
        const studentIndex = students.findIndex(function (item) {
            return item.id === editingId;
        });
        students[studentIndex] = student;
        showMessage("Student updated successfully.", false);
    }

    resetForm();
    searchInput.value = "";
    displayStudents();
}

function editStudent(id) {
    const student = students.find(function (item) {
        return item.id === id;
    });

    if (!student) {
        return;
    }

    editingId = student.id;
    studentIdInput.value = student.id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    marksInput.value = student.marks;
    submitBtn.textContent = "Update Student";
    cancelBtn.hidden = false;
    nameInput.focus();
}

function deleteStudent(id) {
    const confirmed = window.confirm("Are you sure you want to delete this student?");
    if (!confirmed) {
        return;
    }

    students = students.filter(function (student) {
        return student.id !== id;
    });

    if (editingId === id) {
        resetForm();
    }

    searchInput.value = "";
    displayStudents();
    showMessage("Student deleted successfully.", false);
}

studentForm.addEventListener("submit", handleSubmit);

cancelBtn.addEventListener("click", function () {
    resetForm();
    showMessage("", false);
});

searchInput.addEventListener("input", function () {
    const searchText = searchInput.value.trim().toLowerCase();
    const matchingStudents = students.filter(function (student) {
        return student.name.toLowerCase().includes(searchText)
            || student.email.toLowerCase().includes(searchText);
    });
    displayStudents(matchingStudents);
});

table.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);
    if (button.dataset.action === "edit") {
        editStudent(id);
    } else if (button.dataset.action === "delete") {
        deleteStudent(id);
    }
});

displayStudents();
