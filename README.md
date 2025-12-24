
# Task Manager (Angular)

A simple Task Management application built with Angular and Angular Material.

## Features
- Task list with sorting (Due Date, Priority) and global search
- Add/Edit task with reactive form and validation
- CRUD operations using a service with BehaviorSubject and localStorage persistence
- Routing for list, add, and edit views
- Angular Material UI and responsive layout

## Getting Started

1. **Install Node.js (LTS)**: https://nodejs.org
2. **Install Angular CLI**:
   ```bash
   npm install -g @angular/cli
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Run the app**:
   ```bash
   npm start
   # or
   ng serve
   ```
5. Open http://localhost:4200

## Project Structure
```
src/
  app/
    app.module.ts
    app.component.ts
    app.component.html
    app.component.scss
    models/task.model.ts
    services/task.service.ts
    components/
      task-list/
        task-list.component.ts
        task-list.component.html
        task-list.component.scss
      task-form/
        task-form.component.ts
        task-form.component.html
        task-form.component.scss
  assets/
  styles.scss
  index.html
  main.ts
```
