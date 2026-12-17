// 1. Sample Training Dataset: [Study Hours/Week, Attendance %, Previous Score]
const X_TRAIN = [
  [2.0, 60, 50],
  [4.0, 65, 55],
  [5.0, 70, 60],
  [6.5, 75, 65],
  [8.0, 80, 70],
  [10.0, 85, 78],
  [12.0, 90, 82],
  [14.0, 95, 88],
  [15.0, 98, 92],
  [3.0, 55, 45],
  [7.0, 78, 68],
  [11.0, 88, 80],
];

const Y_TRAIN = [52, 58, 63, 68, 74, 81, 86, 91, 95, 48, 71, 84];

// 2. Linear Regression Engine (Normal Equation: w = (X^T X)^(-1) X^T y)
class StudentPerformanceModel {
  constructor() {
    this.weights = null;
  }

  transpose(matrix) {
    return matrix[0].map((_, colIndex) => matrix.map((row) => row[colIndex]));
  }

  multiply(A, B) {
    const rowsA = A.length,
      colsA = A[0].length,
      colsB = B[0].length;
    const result = Array.from({ length: rowsA }, () => Array(colsB).fill(0));
    for (let i = 0; i < rowsA; i++) {
      for (let j = 0; j < colsB; j++) {
        for (let k = 0; k < colsA; k++) {
          result[i][j] += A[i][k] * B[k][j];
        }
      }
    }
    return result;
  }

  // Gauss-Jordan Matrix Inversion
  invert(matrix) {
    const n = matrix.length;
    const augmented = matrix.map((row, i) => [
      ...row,
      ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
    ]);

    for (let i = 0; i < n; i++) {
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
          maxRow = k;
        }
      }
      [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];

      const pivot = augmented[i][i];
      for (let j = 0; j < 2 * n; j++) augmented[i][j] /= pivot;

      for (let k = 0; k < n; k++) {
        if (k !== i) {
          const factor = augmented[k][i];
          for (let j = 0; j < 2 * n; j++) {
            augmented[k][j] -= factor * augmented[i][j];
          }
        }
      }
    }
    return augmented.map((row) => row.slice(n));
  }

  fit(X, y) {
    // Prepend bias term (1.0) to each sample
    const X_b = X.map((row) => [1.0, ...row]);
    const y_col = y.map((val) => [val]);

    const X_T = this.transpose(X_b);
    const XTX = this.multiply(X_T, X_b);
    const XTX_inv = this.invert(XTX);
    const XTy = this.multiply(X_T, y_col);
    const w_col = this.multiply(XTX_inv, XTy);

    this.weights = w_col.map((row) => row[0]);
  }

  predict({ study_hours, attendance, previous_score }) {
    const [w0, w1, w2, w3] = this.weights;
    const raw = w0 + w1 * study_hours + w2 * attendance + w3 * previous_score;
    const clamped = Math.max(0, Math.min(100, raw));
    return Number(clamped.toFixed(2));
  }
}

function getGradeInfo(score) {
  if (score >= 85) return { label: "A (Pass)", pass: true };
  if (score >= 70) return { label: "B (Pass)", pass: true };
  if (score >= 60) return { label: "C (Pass)", pass: true };
  if (score >= 50) return { label: "D (Pass)", pass: true };
  return { label: "F (Fail)", pass: false };
}

function getAdvice(score, hours, attendance) {
  if (score >= 85)
    return "Excellent trajectory! Keep up the strong study routine and attendance.";
  if (score >= 70)
    return "Solid performance. Increasing weekly study hours slightly can push this into the A tier.";
  if (score >= 50) {
    if (attendance < 75)
      return "Passing, but low attendance is holding back the score. Aim for 80%+ attendance.";
    return "Passing trajectory. Adding 2–3 extra hours of weekly revision will build a safer margin.";
  }
  return "At risk of failing. Prioritize boosting attendance above 75% and increasing weekly study hours.";
}

// 3. Initialize Model & App State
const model = new StudentPerformanceModel();
model.fit(X_TRAIN, Y_TRAIN);

let studentRecords = [];

// DOM Elements
const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const hoursInput = document.getElementById("studyHours");
const attendanceInput = document.getElementById("attendance");
const prevScoreInput = document.getElementById("prevScore");

const hoursVal = document.getElementById("hoursVal");
const attendanceVal = document.getElementById("attendanceVal");
const prevScoreVal = document.getElementById("prevScoreVal");

const liveScoreEl = document.getElementById("liveScore");
const liveGradeBadge = document.getElementById("liveGradeBadge");
const scoreProgress = document.getElementById("scoreProgress");
const adviceBox = document.getElementById("adviceBox");

const contribHours = document.getElementById("contribHours");
const contribAttendance = document.getElementById("contribAttendance");
const contribPrev = document.getElementById("contribPrev");

const recordsBody = document.getElementById("recordsBody");
const searchInput = document.getElementById("searchInput");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const toggleFormulaBtn = document.getElementById("toggleFormulaBtn");
const formulaPanel = document.getElementById("formulaPanel");
const equationDisplay = document.getElementById("equationDisplay");

// Display learned weights
const [w0, w1, w2, w3] = model.weights;
equationDisplay.textContent = `Final Score = ${w0.toFixed(4)} + (${w1.toFixed(4)} × StudyHours) + (${w2.toFixed(4)} × Attendance) + (${w3.toFixed(4)} × PrevScore)`;

toggleFormulaBtn.addEventListener("click", () => {
  formulaPanel.classList.toggle("hidden");
});

// Update Live Prediction Preview
function updateLivePreview() {
  const hours = parseFloat(hoursInput.value);
  const attendance = parseFloat(attendanceInput.value);
  const prevScore = parseFloat(prevScoreInput.value);

  hoursVal.textContent = `${hours.toFixed(1)} hrs`;
  attendanceVal.textContent = `${attendance}%`;
  prevScoreVal.textContent = `${prevScore}%`;

  const score = model.predict({
    study_hours: hours,
    attendance: attendance,
    previous_score: prevScore,
  });

  const grade = getGradeInfo(score);

  liveScoreEl.textContent = `${score.toFixed(2)}%`;
  liveGradeBadge.textContent = grade.label;
  liveGradeBadge.className = `badge ${grade.pass ? "badge-pass" : "badge-fail"}`;

  scoreProgress.style.width = `${score}%`;
  scoreProgress.style.backgroundColor = grade.pass ? "#2563eb" : "#dc2626";

  adviceBox.textContent = getAdvice(score, hours, attendance);

  contribHours.textContent = `${w1 * hours >= 0 ? "+" : ""}${(w1 * hours).toFixed(2)} pts`;
  contribAttendance.textContent = `${w2 * attendance >= 0 ? "+" : ""}${(w2 * attendance).toFixed(2)} pts`;
  contribPrev.textContent = `${w3 * prevScore >= 0 ? "+" : ""}${(w3 * prevScore).toFixed(2)} pts`;
}

[hoursInput, attendanceInput, prevScoreInput].forEach((slider) => {
  slider.addEventListener("input", updateLivePreview);
});

// Render Table & KPIs
function renderTable() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = studentRecords.filter((s) =>
    s.name.toLowerCase().includes(query),
  );

  // Update KPIs from full dataset
  const total = studentRecords.length;
  document.getElementById("kpiTotal").textContent = total;

  if (total === 0) {
    document.getElementById("kpiAvg").textContent = "0.0%";
    document.getElementById("kpiPassRate").textContent = "0%";
  } else {
    const avg =
      studentRecords.reduce((sum, s) => sum + s.predicted_score, 0) / total;
    const passed = studentRecords.filter((s) => s.pass).length;
    document.getElementById("kpiAvg").textContent = `${avg.toFixed(1)}%`;
    document.getElementById("kpiPassRate").textContent =
      `${Math.round((passed / total) * 100)}%`;
  }

  if (filtered.length === 0) {
    recordsBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-msg">
          ${total === 0 ? "No student records added yet. Use the form above to add a student." : "No matching students found."}
        </td>
      </tr>`;
    return;
  }

  recordsBody.innerHTML = filtered
    .map(
      (student) => `
      <tr>
        <td><strong>${escapeHtml(student.name)}</strong></td>
        <td>${student.study_hours.toFixed(1)} hrs</td>
        <td>${student.attendance}%</td>
        <td>${student.previous_score}%</td>
        <td><strong>${student.predicted_score.toFixed(2)}%</strong></td>
        <td><span class="badge ${student.pass ? "badge-pass" : "badge-fail"}">${student.grade}</span></td>
        <td><button class="btn btn-delete" onclick="deleteStudent(${student.id})">Delete</button></td>
      </tr>
    `,
    )
    .join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

window.deleteStudent = function (id) {
  studentRecords = studentRecords.filter((s) => s.id !== id);
  renderTable();
};

// Form Submit
studentForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;

  const hours = parseFloat(hoursInput.value);
  const attendance = parseFloat(attendanceInput.value);
  const prevScore = parseFloat(prevScoreInput.value);

  const predictedScore = model.predict({
    study_hours: hours,
    attendance: attendance,
    previous_score: prevScore,
  });
  const gradeInfo = getGradeInfo(predictedScore);

  studentRecords.unshift({
    id: Date.now(),
    name,
    study_hours: hours,
    attendance,
    previous_score: prevScore,
    predicted_score: predictedScore,
    grade: gradeInfo.label,
    pass: gradeInfo.pass,
  });

  nameInput.value = "";
  renderTable();
});

searchInput.addEventListener("input", renderTable);

// Export CSV
exportCsvBtn.addEventListener("click", () => {
  if (studentRecords.length === 0) {
    alert("No student records to export.");
    return;
  }
  const headers = [
    "Name",
    "Study Hours/Week",
    "Attendance (%)",
    "Previous Score (%)",
    "Predicted Final (%)",
    "Grade",
  ];
  const rows = studentRecords.map((s) => [
    `"${s.name.replace(/"/g, '""')}"`,
    s.study_hours,
    s.attendance,
    s.previous_score,
    s.predicted_score,
    `"${s.grade}"`,
  ]);
  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
    "\n",
  );

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student_predictions.csv";
  link.click();
  URL.revokeObjectURL(url);
});

// Initial render
updateLivePreview();
renderTable();
