import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Login } from './login';

describe('Login', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('shows an error for invalid credentials', async () => {
    const fixture = TestBed.createComponent(Login);
    fixture.componentInstance.loginForm.setValue({ username: 'admin', password: 'wrong' });
    await fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Invalid username or password.');
  });

  it('accepts valid demo credentials', async () => {
    const fixture = TestBed.createComponent(Login);
    fixture.componentInstance.loginForm.setValue({ username: 'admin', password: 'admin123' });
    await fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Invalid username or password.');
  });
});
