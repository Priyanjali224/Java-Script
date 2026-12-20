// Student records stay in this array while the page is open.
const STORAGE_KEY = "studentRecords";
const SUBJECT_COUNT = 5;
const studentForm = document.getElementById("student-form");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-roll-number");
const recordsBody = document.getElementById("records-body");
const emptyMessage = document.getElementById("empty-message");
const recordCount = document.getElementById("record-count");
const statusMessage = document.getElementById("status-message");

let students = loadStudents();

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
        showMessage("Could not load saved records: " + error.message, "error");
        return [];
    }
}

function saveStudents(updatedStudents) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStudents));
        return true;
    } catch (error) {
        showMessage("Could not save records: " + error.message, "error");
        return false;
    }
}

function getGrade(percentage) {
    if (percentage >= 90) {
        return "A+";
    } else if (percentage >= 80) {
        return "A";
    } else if (percentage >= 70) {
        return "B";
    } else if (percentage >= 60) {
        return "C";
    } else if (percentage >= 40) {
        return "D";
    }

    return "F";
}

function addCell(row, text, className) {
    const cell = document.createElement("td");
    cell.textContent = text;

    if (className) {
        cell.className = className;
    }

    row.appendChild(cell);
    return cell;
}

function displayStudents(records, emptyText) {
    recordsBody.replaceChildren();
    recordCount.textContent = students.length;
    emptyMessage.textContent = emptyText;
    emptyMessage.hidden = records.length > 0;

    records.forEach(function (student) {
        const row = document.createElement("tr");
        const subjectMarks = student.marks.map(function (mark, index) {
            return "Subject " + (index + 1) + ": " + mark;
        }).join(", ");

        addCell(row, student.firstName + " " + student.lastName, "student-name");
        addCell(row, student.rollNumber);
        addCell(row, student.age);
        addCell(row, student.department);
        addCell(row, student.semester);
        addCell(row, subjectMarks, "subject-marks");
        addCell(row, student.total);
        addCell(row, student.percentage.toFixed(2) + "%");
        addCell(row, student.grade, "grade");

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete " + student.firstName + " " + student.lastName);
        deleteButton.addEventListener("click", function () {
            deleteStudent(student.rollNumber);
        });
        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        recordsBody.appendChild(row);
    });
}

function displayAllStudents() {
    displayStudents(students, "No records yet. Add a student using the form above.");
}

function addStudent(event) {
    event.preventDefault();
    hideMessage();

    if (!studentForm.checkValidity()) {
        showMessage("Please complete every field with a valid value.", "error");
        studentForm.reportValidity();
        return;
    }

    const formData = new FormData(studentForm);
    const firstName = formData.get("firstName").trim();
    const lastName = formData.get("lastName").trim();
    const rollNumber = formData.get("rollNumber").trim();
    const department = formData.get("department").trim();
    const age = Number(formData.get("age"));
    const semester = Number(formData.get("semester"));
    const marks = [];

    for (let subjectNumber = 1; subjectNumber <= SUBJECT_COUNT; subjectNumber += 1) {
        const mark = Number(formData.get("subject" + subjectNumber));

        if (!Number.isInteger(mark) || mark < 0 || mark > 100) {
            showMessage("Each subject mark must be a whole number between 0 and 100.", "error");
            return;
        }

        marks.push(mark);
    }

    if (!firstName || !lastName || !rollNumber || !department) {
        showMessage("Names, roll number and department cannot be blank.", "error");
        return;
    }

    if (!Number.isInteger(age) || age < 1 || age > 120) {
        showMessage("Age must be a whole number between 1 and 120.", "error");
        return;
    }

    if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
        showMessage("Select a semester from 1 to 8.", "error");
        return;
    }

    const duplicateStudent = students.some(function (student) {
        return student.rollNumber.toLowerCase() === rollNumber.toLowerCase();
    });

    if (duplicateStudent) {
        showMessage("A student with this roll number already exists.", "error");
        return;
    }

    const total = marks.reduce(function (sum, mark) {
        return sum + mark;
    }, 0);
    const percentage = (total / (SUBJECT_COUNT * 100)) * 100;
    const newStudent = {
        firstName: firstName,
        lastName: lastName,
        rollNumber: rollNumber,
        age: age,
        department: department,
        semester: semester,
        marks: marks,
        total: total,
        percentage: percentage,
        grade: getGrade(percentage)
    };
    const updatedStudents = students.concat(newStudent);

    if (!saveStudents(updatedStudents)) {
        return;
    }

    students = updatedStudents;
    studentForm.reset();
    searchInput.value = "";
    displayAllStudents();
    showMessage("Student record added successfully.", "success");
}

function searchStudents(event) {
    event.preventDefault();
    hideMessage();

    const rollNumber = searchInput.value.trim();

    if (!rollNumber) {
        showMessage("Enter a roll number to search.", "error");
        searchInput.focus();
        return;
    }

    const matchingStudents = students.filter(function (student) {
        return student.rollNumber.toLowerCase() === rollNumber.toLowerCase();
    });

    displayStudents(matchingStudents, "No student found with roll number " + rollNumber + ".");

    if (matchingStudents.length > 0) {
        showMessage("Student record found.", "success");
    } else {
        showMessage("No student found with that roll number.", "error");
    }
}

function deleteStudent(rollNumber) {
    const updatedStudents = students.filter(function (student) {
        return student.rollNumber !== rollNumber;
    });

    if (!saveStudents(updatedStudents)) {
        return;
    }

    students = updatedStudents;
    const searchRollNumber = searchInput.value.trim();

    if (searchRollNumber) {
        const matchingStudents = students.filter(function (student) {
            return student.rollNumber.toLowerCase() === searchRollNumber.toLowerCase();
        });
        displayStudents(matchingStudents, "No student found with roll number " + searchRollNumber + ".");
    } else {
        displayAllStudents();
    }

    showMessage("Student record deleted successfully.", "success");
}

studentForm.addEventListener("submit", addStudent);
searchForm.addEventListener("submit", searchStudents);
document.getElementById("show-all-button").addEventListener("click", function () {
    searchInput.value = "";
    hideMessage();
    displayAllStudents();
});

displayAllStudents();
