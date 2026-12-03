# GradeScope — Student Marks Analysis System

A responsive student marks dashboard built with HTML, CSS, JavaScript, Chart.js, and browser LocalStorage. It is designed to be hosted directly on GitHub Pages.

## Features
- Dashboard with total students, class average, pass percentage, and highest score
- Add, edit, delete, and search student records
- Subject-wise average bar chart
- Grade distribution doughnut chart
- Pass/fail status (a student must score at least 35 in every subject to pass)
- Export student records to CSV
- Responsive layout for desktop and mobile
- Saves changes in the browser using LocalStorage

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. No build step or backend is required.

## Deploy with GitHub Pages
1. Create a GitHub repository, for example `student-marks-analysis`.
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. Wait for GitHub Pages to publish the site. The URL will appear in the Pages settings.

## Notes
- The initial records are sample/demo data. Replace them with authorized student data before real use.
- LocalStorage data is stored separately in each browser and device. It is not shared between users or synced to a central database.
- Chart.js is loaded from jsDelivr, so an internet connection is needed for charts.
- This is a front-end demo, not a secure production student information system. Do not store confidential student records in it.


