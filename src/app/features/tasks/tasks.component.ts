import { Component, computed, inject } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { DbService } from '../../core/services/db.service';
import { Task } from '../../core/models';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [MatCardModule, MatListModule, MatCheckboxModule, MatChipsModule, DatePipe, TitleCasePipe],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss',
})
export class TasksComponent {
  private readonly db = inject(DbService);

  readonly tasks = computed(() =>
    [...this.db.userEntities(this.db.tasks())].sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    ),
  );

  toggleStatus(task: Task): void {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    this.db
      .update<Task>('tasks', task.id, {
        status: nextStatus,
        completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
      } as Partial<Task>)
      .subscribe();
  }
}
