import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { describe, expect, it, beforeEach } from 'vitest';
import { adminGuard, authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('role guards', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'login', component: class {} }, { path: '', component: class {} }])],
    }).compileComponents();
  });

  it('redirects unauthenticated users to login', () => {
    const service = TestBed.inject(AuthService);
    expect(service.currentUser()).toBeNull();
    const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    expect(result).toBeInstanceOf(UrlTree);
  });

  it('allows a user to access the menu but not the admin route', () => {
    const service = TestBed.inject(AuthService);
    service.login('user', 'user123');

    expect(TestBed.runInInjectionContext(() => authGuard({} as never, {} as never))).toBe(true);
    const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    expect(result).toBeInstanceOf(UrlTree);
  });

  it('allows an admin to access the admin route', () => {
    const service = TestBed.inject(AuthService);
    service.login('admin', 'admin123');

    expect(TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never))).toBe(true);
  });
});
