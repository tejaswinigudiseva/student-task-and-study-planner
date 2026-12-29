# StudyFlow — Student Task & Study Planner

**StudyFlow** is a lightweight, client-side student task and study planner built with vanilla HTML, CSS, and JavaScript. It helps students organize assignments, run focused Pomodoro sessions, track exam countdowns, plan a weekly study timetable, and back up their data—all stored automatically in the browser with no backend or setup required.

**Live Demo:** [https://student-task-and-study-planner.vercel.app/](https://student-task-and-study-planner.vercel.app/)

## Features

- **Task Management & Summary Dashboard**
  - Add, inline-edit, complete/undo, and delete study tasks with title, subject/course, due date, priority (`Low`, `Medium`, `High`), and optional study notes.
  - Top summary cards display **Total**, **Pending**, and **Completed** task counts.
  - Pending tasks past their due date are automatically highlighted with an **Overdue** badge.
- **Search, Filter & Sort**
  - Search tasks by title or subject in real time.
  - Filter by **All**, **Pending**, or **Completed**.
  - Sort by **Recently added**, **Due date (earliest first)**, **Due date (latest first)**, or **Priority (High, Medium, Low)**.
- **Study Focus Timer (Pomodoro)**
  - Toggle between **Study (25m)** and **Break (5m)** modes.
  - Controls for **Start**, **Pause**, **Resume**, and **Reset**, plus a status banner and an audio chime when a session completes (via Web Audio API).
- **Study Progress Dashboard**
  - Shows overall completion percentage, progress bar, and mini-stats (Total, Completed, Pending).
  - Includes a **Monday–Sunday** weekly bar chart comparing completed vs. total tasks per day.
- **Exam Countdown**
  - Track upcoming exams with name, subject, and date, with inline edit and delete support.
  - Automatically calculates days remaining (`Today!`, `1 day left`, `N days left`, or `Passed (Nd ago)`), highlights exams within **7 days**, and sorts upcoming exams soonest-first (with passed exams at the bottom).
- **Weekly Study Timetable**
  - Organize study sessions across **Monday–Sunday** with subject, start/end time, and study topic.
  - Validates that end time is after start time, displays times in 12-hour AM/PM format, sorts sessions chronologically per day, and supports inline editing and deletion.
- **Backup & Restore (JSON)**
  - Export all tasks, exams, and timetable sessions to a `studyflow-backup-YYYY-MM-DD.json` file.
  - Import a saved JSON backup with schema validation (types, dates, times, and priorities) and a confirmation prompt before replacing existing data.
- **Light & Dark Theme + Responsive Layout**
  - Toggle between light and dark mode (preference persisted automatically).
  - Adapts cleanly to desktop, tablet, and mobile viewports.
  - Refreshes today's date, overdue flags, and exam countdowns automatically when you return to the tab.

## Getting Started

No installation, build step, or server is required.

1. Clone the repository:
   ```bash
   git clone https://github.com/tejaswinigudiseva/student-task-and-study-planner.git
   ```
2. Open the project folder:
   ```bash
   cd student-task-and-study-planner
   ```
3. Open `index.html` directly in any modern web browser.

## Project Structure

```text
student-task-and-study-planner/
├── index.html   # Page structure and accessible UI sections
├── styles.css   # Light/dark theme variables, layout, and responsive styles
├── app.js       # State management, localStorage persistence, and all features
└── README.md    # Project documentation
```

## Data Storage & Privacy

All data stays locally in your browser using `localStorage`—nothing is sent to an external server:

| Key | Purpose |
| --- | --- |
| `studyflow_tasks` | Study tasks list |
| `studyflow_exams` | Exam countdown entries |
| `studyflow_timetable` | Weekly timetable sessions |
| `studyflow_theme` | Saved theme (`light` or `dark`) |

> **Note:** Clearing browser site data removes your stored planner data. Use **Backup & Restore → Export Data** regularly to keep a JSON copy.

## Tech Stack

- **HTML5** — Semantic markup and ARIA attributes
- **CSS3** — CSS custom properties for theming, Grid/Flexbox layouts, responsive breakpoints
- **JavaScript (ES6+)** — DOM manipulation, `localStorage`, File API for JSON import/export, and Web Audio API for the timer chime
