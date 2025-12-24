
import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { Task, TaskPriority, TaskStatus } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly storageKey = 'tasks';
  private tasksSubject = new BehaviorSubject<Task[]>(this.loadInitial());
  tasks$ = this.tasksSubject.asObservable();

  constructor() {}

  /** Load from localStorage or seed with sample data */
  private loadInitial(): Task[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const parsed: Task[] = JSON.parse(raw);
        // revive dates
        return parsed.map(t => ({ ...t, dueDate: new Date(t.dueDate) }));
      }
    } catch (e) {
      console.warn('Failed loading tasks from localStorage', e);
    }
    // Seed data
    const now = new Date();
    return [
      {
        id: 1,
        title: 'Set up Angular project',
        description: 'Install Angular CLI, create project, add Material.',
        dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
        priority: 'High',
        status: 'In Progress'
      },
      {
        id: 2,
        title: 'Build Task List',
        description: 'Implement table with sorting and filtering.',
        dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3),
        priority: 'Medium',
        status: 'Pending'
      },
      {
        id: 3,
        title: 'Create Task Form',
        description: 'Reactive form with validation. Reuse for edit.',
        dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2),
        priority: 'Low',
        status: 'Pending'
      }
    ];
  }

  private persist() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.tasksSubject.value));
    } catch (e) {
      console.warn('Failed saving tasks to localStorage', e);
    }
  }

  /** CRUD Operations */
  getTasks(): Observable<Task[]> {
    return this.tasks$;
  }

  getTaskById(id: number): Observable<Task | undefined> {
    return this.tasks$.pipe(map(tasks => tasks.find(t => t.id === id)));
  }

  addTask(task: Omit<Task, 'id'>) {
    const tasks = this.tasksSubject.value;
    const nextId = tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
    const newTask: Task = { id: nextId, ...task };
    this.tasksSubject.next([...tasks, newTask]);
    this.persist();
  }

  updateTask(updatedTask: Task) {
    const tasks = this.tasksSubject.value;
    const index = tasks.findIndex(t => t.id === updatedTask.id);
    if (index === -1) return;
    const newTasks = [...tasks];
    newTasks[index] = updatedTask;
    this.tasksSubject.next(newTasks);
    this.persist();
  }

  deleteTask(id: number) {
    const tasks = this.tasksSubject.value.filter(t => t.id !== id);
    this.tasksSubject.next(tasks);
    this.persist();
  }

  /** Helpers for UI options */
  getPriorityOptions(): TaskPriority[] {
    return ['High', 'Medium', 'Low'];
  }

  getStatusOptions(): TaskStatus[] {
    return ['Pending', 'In Progress', 'Completed'];
  }
}
