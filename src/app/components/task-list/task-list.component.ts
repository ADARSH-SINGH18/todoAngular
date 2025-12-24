
import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit, AfterViewInit, OnDestroy {
  displayedColumns: string[] = [
    'id',
    'title',
    'description',
    'dueDate',
    'priority',
    'status',
    'actions'
  ];
  dataSource = new MatTableDataSource<Task>([]);
  searchText = '';
  sub?: Subscription;

  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private taskService: TaskService,
    private router: Router,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Subscribe to tasks from service
    this.sub = this.taskService.getTasks().subscribe(tasks => {
      this.dataSource.data = tasks;
    });

    // Filtering across multiple fields
    this.dataSource.filterPredicate = (task: Task, filter: string) => {
      const term = filter.trim().toLowerCase();
      const asText = [
        task.id.toString(),
        task.title,
        task.description,
        task.priority,
        task.status,
        new Date(task.dueDate).toDateString()
      ].join(' ');
      return asText.toLowerCase().includes(term);
    };
  }

  ngAfterViewInit(): void {
    // Sorting accessor for custom fields
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item: any, property: string) => {
      switch (property) {
        case 'dueDate':
          return new Date(item.dueDate).getTime();
        case 'priority':
          // Custom priority order: High > Medium > Low
          const order: any = { High: 3, Medium: 2, Low: 1 };
          return order[item.priority] ?? 0;
        default:
          return (item as any)[property];
      }
    };
  }

  applyFilter(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchText = input.value;
    this.dataSource.filter = this.searchText;
  }

  addTask() {
    this.router.navigate(['/tasks/add']);
  }

  editTask(task: Task) {
    this.router.navigate(['/tasks', task.id, 'edit']);
  }

  deleteTask(task: Task) {
    this.taskService.deleteTask(task.id);
    this.snack.open(`Deleted task #${task.id}`, 'Close', { duration: 2000 });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
