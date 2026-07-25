# STIME

STIME is a lightweight desktop application designed for students to organize weekly class timetables, track assignment deadlines, countdown to upcoming exams, and log daily attendance.

Repository: https://github.com/noxidda/Stime.git

## Features

- Timetable: Drag-and-drop weekly class schedule manager with custom subject names, start/end times, and room locations.
- Attendance Tracking: Log daily attendance per subject with Present and Absent status toggles. Automatically calculates attended vs total classes and overall attendance percentage.
- Assignment Manager: Organize tasks by due date, status (Pending, In Progress, Completed), and priority level (High, Medium, Low). Includes overdue indicators and day counters.
- Exam Countdown: Track exam dates, start times, durations, room locations, and study notes with an automatic day countdown for upcoming tests.
- Offline and Private: All application data is saved locally in your browser/app storage without requiring account creation, backend servers, or internet access.

## Tech Stack

- Frontend: React 18, Vite
- Desktop Framework: Tauri v2
- Styling: Plain CSS with custom design tokens
- Icons: Lucide React

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- Rust toolchain (required for Tauri desktop build)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/noxidda/Stime.git
   cd Stime
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running Locally

To run the web version in your browser:
```bash
npm run dev
```

To launch the desktop application in development mode:
```bash
npm run tauri:dev
```

### Building for Production

To build the web distribution files:
```bash
npm run build
```

To generate the native Windows executable and installers (MSI and setup EXE):
```bash
npm run tauri:build
```

The compiled binaries will be output to `src-tauri/target/release/bundle/`.

## Author

Created by Aditya Pandit.
