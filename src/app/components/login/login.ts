import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly error = signal('');
  readonly submitting = signal(false);
  readonly loginForm = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  async submit(): Promise<void> {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) return;
    this.submitting.set(true);
    this.error.set('');
    try {
      const user = this.auth.login(
        this.loginForm.controls.username.value,
        this.loginForm.controls.password.value,
      );
      await this.router.navigateByUrl(user.role === 'Admin' ? '/admin' : '/');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to log in.');
    } finally {
      this.submitting.set(false);
    }
  }
}
