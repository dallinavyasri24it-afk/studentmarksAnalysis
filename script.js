
const STORAGE_KEY = "gradescope_students_v1";

const demoStudents = [
  {id:1,name:"Aarav Sharma",roll:"IT001",math:92,science:88,english:85,computer:90},
  {id:2,name:"Diya Reddy",roll:"IT002",math:78,science:91,english:89,computer:95},
  {id:3,name:"Ishaan Patel",roll:"IT003",math:65,science:72,english:68,computer:75},
  {id:4,name:"Meera Nair",roll:"IT004",math:96,science:94,english:97,computer:98},
  {id:5,name:"Kabir Das",roll:"IT005",math:42,science:51,english:48,computer:55},
  {id:6,name:"Ananya Rao",roll:"IT006",math:83,science:79,english:92,computer:88},
  {id:7,name:"Rohan Gupta",roll:"IT007",math:29,science:46,english:55,computer:60},
  {id:8,name:"Sara Khan",roll:"IT008",math:74,science:68,english:81,computer:85}
];

let students = loadStudents();
let subjectChart, gradeChart;

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return JSON.parse(saved).map(s => ({
        ...s,
        computer: Number(s.computer ?? 0)
      }));
    }

    return demoStudents.map(s => ({...s}));
  } catch {
    return demoStudents.map(s => ({...s}));
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function average(s) {
  return (s.math + s.science + s.english + s.computer) / 4;
}

function grade(s) {
  const a = average(s);
  return a >= 90 ? "A+" :
         a >= 80 ? "A" :
         a >= 70 ? "B" :
         a >= 60 ? "C" :
         a >= 50 ? "D" :
         a >= 35 ? "E" : "F";
}

function result(s) {
  return [s.math, s.science, s.english, s.computer]
    .every(m => m >= 35) ? "Pass" : "Fail";
}

function pct(n) {
  return `${n.toFixed(1)}%`;
}

function initials(name) {
  return name.split(/\s+/).map(x => x[0]).slice(0, 2).join("").toUpperCase();
}

function render() {
  const total = students.length;
  const passed = students.filter(s => result(s) === "Pass").length;

  const avg = total
    ? students.reduce((sum, s) => sum + average(s), 0) / total
    : 0;

  const topper = [...students].sort((a, b) => average(b) - average(a))[0];

  document.getElementById("totalStudents").textContent = total;
  document.getElementById("classAverage").textContent = pct(avg);
  document.getElementById("passPercentage").textContent = pct(total ? passed / total * 100 : 0);
  document.getElementById("passCount").textContent = passed;
  document.getElementById("highestScore").textContent = topper ? pct(average(topper)) : "0%";
  document.getElementById("topperName").textContent = topper ? `Top performer: ${topper.name}` : "No student data";

  renderTable();
  renderCharts();
}

function renderTable() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("statusFilter").value;

  const shown = students.filter(s =>
    (s.name.toLowerCase().includes(query) || s.roll.toLowerCase().includes(query)) &&
    (filter === "all" || result(s) === filter)
  );

  const body = document.getElementById("studentTable");

  body.innerHTML = shown.length ? shown.map(s => `
    <tr>
      <td><div class="student-cell"><span class="mini-avatar">${initials(s.name)}</span>${escapeHtml(s.name)}</div></td>
      <td>${escapeHtml(s.roll)}</td>
      <td>${s.math}</td>
      <td>${s.science}</td>
      <td>${s.english}</td>
      <td>${s.computer}</td>
      <td><strong>${pct(average(s))}</strong></td>
      <td><span class="grade-pill">${grade(s)}</span></td>
      <td><span class="result-pill ${result(s).toLowerCase()}">${result(s)}</span></td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" title="Edit" onclick="editStudent(${s.id})">✎</button>
          <button class="icon-btn" title="Delete" onclick="deleteStudent(${s.id})">×</button>
        </div>
      </td>
    </tr>
  `).join("") : `
    <tr><td colspan="10" class="empty-state">No students found. Add a student to get started.</td></tr>
  `;

  document.getElementById("recordCount").textContent =
    `Showing ${shown.length} of ${students.length} students`;
}

function renderCharts() {
  const subjects = ["Mathematics", "Science", "English", "Computer Science"];

  const values = subjects.map((_, i) =>
    students.length
      ? students.reduce((sum, s) =>
          sum + [s.math, s.science, s.english, s.computer][i], 0
        ) / students.length
      : 0
  );

  if (subjectChart) subjectChart.destroy();

  subjectChart = new Chart(document.getElementById("subjectChart"), {
    type: "bar",
    data: {
      labels: subjects,
      datasets: [{
        data: values,
        backgroundColor: ["#7568df", "#58a1e7", "#52b993", "#e8ae59"],
        borderRadius: 7,
        maxBarThickness: 48
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {display: false},
        tooltip: {
          callbacks: {
            label: c => `${c.raw.toFixed(1)} / 100`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: {color: "#f0f2f6"}
        },
        x: {
          grid: {display: false}
        }
      }
    }
  });

  const labels = ["A+", "A", "B", "C", "D", "E", "F"];
  const colors = ["#6758d8", "#8a7fe5", "#4e9bdc", "#55b995", "#e8ae59", "#e58c68", "#d96b72"];

  const counts = labels.map(g =>
    students.filter(s => grade(s) === g).length
  );

  if (gradeChart) gradeChart.destroy();

  gradeChart = new Chart(document.getElementById("gradeChart"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data: counts,
        backgroundColor: colors,
        borderWidth: 3,
        borderColor: "#fff",
        hoverOffset: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "68%",
      plugins: {legend: {display: false}}
    }
  });

  document.getElementById("gradeLegend").innerHTML =
    labels.map((g, i) =>
      `<span><i class="legend-dot" style="background:${colors[i]}"></i>${g} (${counts[i]})</span>`
    ).join("");
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function openModal(student = null) {
  document.getElementById("studentForm").reset();
  document.getElementById("editId").value = student ? student.id : "";
  document.getElementById("modalTitle").textContent = student ? "Edit student" : "Add student";

  if (student) {
    document.getElementById("studentName").value = student.name;
    document.getElementById("rollNumber").value = student.roll;
    document.getElementById("mathMarks").value = student.math;
    document.getElementById("scienceMarks").value = student.science;
    document.getElementById("englishMarks").value = student.english;
    document.getElementById("computerMarks").value = student.computer;
  }

  document.getElementById("studentModal").classList.add("show");
  document.getElementById("studentModal").setAttribute("aria-hidden", "false");
}

function closeModal() {
  document.getElementById("studentModal").classList.remove("show");
  document.getElementById("studentModal").setAttribute("aria-hidden", "true");
}

function notify(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2300);
}

window.editStudent = id => {
  const s = students.find(x => x.id === id);
  if (s) openModal(s);
};

window.deleteStudent = id => {
  const s = students.find(x => x.id === id);

  if (s && confirm(`Delete ${s.name}'s record?`)) {
    students = students.filter(x => x.id !== id);
    saveStudents();
    render();
    notify("Student record deleted.");
  }
};

document.getElementById("addStudentTop").addEventListener("click", () => openModal());
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);

document.getElementById("studentModal").addEventListener("click", e => {
  if (e.target.id === "studentModal") closeModal();
});

document.getElementById("studentForm").addEventListener("submit", e => {
  e.preventDefault();

  const id = document.getElementById("editId").value;

  const student = {
    id: id ? Number(id) : Date.now(),
    name: document.getElementById("studentName").value.trim(),
    roll: document.getElementById("rollNumber").value.trim(),
    math: Number(document.getElementById("mathMarks").value),
    science: Number(document.getElementById("scienceMarks").value),
    english: Number(document.getElementById("englishMarks").value),
    computer: Number(document.getElementById("computerMarks").value)
  };

  if (students.some(s => s.roll.toLowerCase() === student.roll.toLowerCase() && s.id !== student.id)) {
    alert("That roll number already exists.");
    return;
  }

  if (id) {
    students = students.map(s => s.id === student.id ? student : s);
    notify("Student record updated.");
  } else {
    students.push(student);
    notify("Student added successfully.");
  }

  saveStudents();
  render();
  closeModal();
});

document.getElementById("searchInput").addEventListener("input", renderTable);
document.getElementById("statusFilter").addEventListener("change", renderTable);

document.getElementById("resetDemo").addEventListener("click", () => {
  if (confirm("Replace all current records with the original demo students?")) {
    students = demoStudents.map(s => ({...s}));
    saveStudents();
    render();
    notify("Demo data restored.");
  }
});

document.getElementById("exportCsv").addEventListener("click", () => {
  const rows = [
    ["Name", "Roll Number", "Mathematics", "Science", "English", "Computer Science", "Average (%)", "Grade", "Result"],
    ...students.map(s => [
      s.name, s.roll, s.math, s.science, s.english, s.computer,
      average(s).toFixed(1), grade(s), result(s)
    ])
  ];

  const csv = rows.map(row =>
    row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")
  ).join("\n");

  const blob = new Blob([csv], {type: "text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "student-marks-report.csv";
  a.click();

  URL.revokeObjectURL(url);
  notify("CSV report exported.");
});

document.getElementById("today").textContent =
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date());

render();
