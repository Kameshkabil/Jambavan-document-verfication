// App state
const STORAGE_KEY = "patta_rows_v1";
let rows = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

// DOM
const previewCard = document.getElementById("previewCard");
const previewTableWrap = document.getElementById("previewTableWrap");
const formCard = document.getElementById("formCard"); // Assuming you have a form container with id="formCard"

// Global variable to hold the index of the row currently being edited
let currentEditIndex = null; 

// Init
renderPreview();

// Save
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

// Read form
function readForm() {
  const regDateInput = document.getElementById("regDate");
  const regDate = regDateInput.value;
  const today = new Date().toISOString().split("T")[0];
  
  if (regDate && regDate > today) {
    alert("Registered date cannot be in the future.");
    return null;
  }

  return {
    docNo: document.getElementById("docNo").value.trim(),
    surveyNo: document.getElementById("surveyNo").value.trim(),
    from: document.getElementById("fromPerson").value.trim(),
    to: document.getElementById("toPerson").value.trim(),
    regDate
  };
}

// Clear form
function clearFormFields() {
  document.getElementById("docNo").value = "";
  document.getElementById("surveyNo").value = "";
  document.getElementById("fromPerson").value = "";
  document.getElementById("toPerson").value = "";
  document.getElementById("regDate").value = "";
  // Important: Reset the edit state
  currentEditIndex = null; 
}

// Add / Update row
function onAddRow() {
  const data = readForm();
  if (!data) return;

  if (!data.docNo || !data.surveyNo || !data.from || !data.to || !data.regDate) {
    alert("Please fill all fields before adding.");
    return;
  }

  if (currentEditIndex !== null) {
    // Update existing row
    rows[currentEditIndex] = data;
    flashMessage("Row updated");
  } else {
    // Add new row
    rows.push(data);
    flashMessage("Row added");
  }

  saveState();
  clearFormFields();
  renderPreview();
}

// Clear form
function onClearForm() {
  clearFormFields();
}

// Cancel all
function onCancel() {
  if (!confirm("Clear all rows?")) return;

  rows = [];
  saveState();
  renderPreview();
  clearFormFields();
}

// Edit row
function editRow(i) {
  const row = rows[i];
  
  document.getElementById("docNo").value = row.docNo;
  document.getElementById("surveyNo").value = row.surveyNo;
  document.getElementById("fromPerson").value = row.from;
  document.getElementById("toPerson").value = row.to;
  document.getElementById("regDate").value = row.regDate;

  // Important: Set the global index being edited
  currentEditIndex = i; 
  showForm();
}

// Delete row
function deleteRow(i) {
  if (!confirm("Delete this row?")) return;
  rows.splice(i, 1);
  saveState();
  renderPreview(true);
}

// Render preview
function renderPreview(show) {
  if (rows.length === 0) {
    previewTableWrap.innerHTML = `<div style="padding:18px;color:#6b7280;">No records yet.</div>`;
  } else {
    // Sort rows by Registered Date
    rows.sort((a, b) => new Date(a.regDate) - new Date(b.regDate));

    let html = `<table>
      <thead>
        <tr>
          <th>S. No</th>
          <th>Document No</th>
          <th>Survey No</th>
          <th>From Person</th>
          <th>To Person</th>
          <th>Registered Date</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>`;

    rows.forEach((r, i) => {
      html += `
      <tr>
        <td>${i+1}</td>
        <td>${escapeHtml(r.docNo)}</td>
        <td>${escapeHtml(r.surveyNo)}</td>
        <td>${escapeHtml(r.from)}</td>
        <td>${escapeHtml(r.to)}</td>
        <td>${escapeHtml(r.regDate)}</td>
        <td class="action-col">
          <button class="btn edit" onclick="editRow(${i})">Edit</button>
          <button class="btn del" onclick="deleteRow(${i})">Delete</button>
        </td>
      </tr>`;
    });

    html += `</tbody></table>`;
    previewTableWrap.innerHTML = html;
  }

  if (show) previewCard.classList.remove("hidden");
  saveState();
}

function downloadPdf() {
  if (rows.length === 0) {
    alert("No records to download.");
    return;
  }

  let tableHTML = document.getElementById("previewTableWrap").innerHTML;

  // Remove "Actions" column header
//   tableHTML = tableHTML.replace(/<th[^>]*>Actions<\/th>/i);

//   // Remove "Actions" column data from all rows
//   // This removes the last <td> in every <tr> that has class "action-col"
//   tableHTML = tableHTML.replace(/<td[^>]*class="action-col"[^>]*>.*?<\/td>/gi, '');

// Remove Actions column header (ANY spaces, any case)
tableHTML = tableHTML.replace(/<th[^>]*>\s*Actions\s*<\/th>/gi, "");

// Remove ANY action column cells no matter formatting
tableHTML = tableHTML.replace(/<td[^>]*class\s*=\s*["']action-col["'][^>]*>[\s\S]*?<\/td>/gi, "");

// Remove empty leftover table cells
tableHTML = tableHTML.replace(/<td[^>]*>\s*<\/td>/gi, "");


  const win = window.open("", "_blank");
  win.document.write(`
    <html>
    <head>
      <title>Patta Documents Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
        .report-container { padding: 20px; }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          table-layout: fixed;
          font-size: 12px;
        }

        th {
          background-color: #1f2937; /* Dark header */
          color: #ffffff;
          font-weight: bold;
          padding: 10px;
          text-align: left;
          border: 1px solid #d1d5db;
        }

        td {
          padding: 5px;
          border: 1px solid #d1d5db;
          background-color: #f9fafb; /* Light row background */
          color: #111827;
        }

        tr:nth-child(even) td {
          background-color: #e5e7eb; /* Alternate row color */
        }

        h2 {
          text-align: center;
          margin-bottom: 4px;
          color: #111827;
          font-size: 18px;
        }

        .date {
          text-align: center;
          margin-bottom: 15px;
          font-size: 12px;
          color: #6b7280;
        }

        @media print {
          tr { page-break-inside: avoid !important; }
          table { page-break-after: auto; }
          thead { display: table-header-group; }
        }
      </style>
    </head>
    <body>
      <div class="report-container">
        <h2>PATTA DOCUMENTS — REPORT</h2>
        <div class="date">Generated: ${new Date().toLocaleString()}</div>
        ${tableHTML}
      </div>
      <script>
        setTimeout(function() { 
          window.print(); 
          window.close(); 
        }, 250);
      </script>
    </body>
    </html>
  `);
  win.document.close();
}




// Helpers
function escapeHtml(s="") {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

function flashMessage(msg) {
  const el = document.createElement("div");
  el.style.position = "fixed";
  el.style.right = "20px";
  el.style.bottom = "20px";
  el.style.background = "rgba(0,0,0,0.8)";
  el.style.color = "#fff";
  el.style.padding = "10px 14px";
  el.style.borderRadius = "10px";
  el.style.zIndex = 9999;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

function showForm() {
  // Ensure formCard exists before attempting to scroll
  if (document.getElementById("formCard")) {
    document.getElementById("formCard").scrollIntoView({ behavior: "smooth" });
  } else {
    window.scrollTo(0, 0);
  }
}