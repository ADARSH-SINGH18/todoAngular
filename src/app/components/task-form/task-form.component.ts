
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent implements OnInit {
  taskForm!: FormGroup;
  isEdit = false;
  taskId?: number;

  priorityOptions: TaskPriority[] = [];
  statusOptions: TaskStatus[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.priorityOptions = this.taskService.getPriorityOptions();
    this.statusOptions = this.taskService.getStatusOptions();

    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(1000)]],
      dueDate: [null, [Validators.required]],
      priority: [null, [Validators.required]],
      status: ['Pending', [Validators.required]]
    });

    // Check route param for edit
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.taskId = +idParam;
      this.taskService.getTaskById(this.taskId).pipe(first()).subscribe(task => {
        if (task) {
          // Patch form values
          this.taskForm.patchValue({
            title: task.title,
            description: task.description,
            dueDate: new Date(task.dueDate),
            priority: task.priority,
            status: task.status
          });
        } else {
          this.snack.open('Task not found', 'Close', { duration: 2000 });
          this.router.navigate(['/tasks']);
        }
      });
    }
  }

  save() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }
    const formValue = this.taskForm.value as Omit<Task, 'id'>;

    if (this.isEdit && this.taskId != null) {
      const updated: Task = {
        id: this.taskId,
        ...formValue
      };
      this.taskService.updateTask(updated);
      this.snack.open(`Updated task #${updated.id}`, 'Close', { duration: 2000 });
    } else {
      this.taskService.addTask(formValue);
      this.snack.open('Task created', 'Close', { duration: 2000 });
    }

    this.router.navigate(['/tasks']);
  }

  cancel() {
    this.router.navigate(['/tasks']);
  }

  // Convenience getters for validation messages
  get f() { return this.taskForm.controls; }
}
