import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(false);

  readonly loginForm = this.fb.group({
    email: ['demo@trademaster.pro', [Validators.required, Validators.email]],
    password: ['demo123', Validators.required],
  });

  onSubmit(): void {
    if (!this.loginForm.valid) return;

    this.loading.set(true);
    const { email, password } = this.loginForm.value;
    const success = this.auth.login({ email: email!, password: password! });

    if (success) {
      void this.router.navigate(['/dashboard']);
    } else {
      this.snackBar.open('Invalid email or password', 'Close', { duration: 4000 });
    }
    this.loading.set(false);
  }
}
