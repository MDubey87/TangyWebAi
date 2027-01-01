import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('seeds demo users and logs in with role-based sessions', () => {
    const service = new AuthService();
    expect(service.getUsers()).toHaveLength(2);

    const admin = service.login('admin', 'admin123');
    expect(admin.role).toBe('Admin');
    expect(service.isAdmin()).toBe(true);

    service.logout();
    const user = service.login('USER', 'user123');
    expect(user.role).toBe('User');
    expect(service.isAdmin()).toBe(false);
  });

  it('restores and clears the current user session', () => {
    const service = new AuthService();
    service.login('user', 'user123');

    const reloaded = new AuthService();
    expect(reloaded.currentUser()?.username).toBe('user');

    reloaded.logout();
    expect(new AuthService().currentUser()).toBeNull();
  });

  it('rejects invalid credentials', () => {
    const service = new AuthService();
    expect(() => service.login('admin', 'wrong')).toThrow('Invalid username or password.');
  });

  it('creates, updates, and deletes users', () => {
    const service = new AuthService();
    const created = service.createUser({
      username: '  editor  ',
      password: 'secret1',
      role: 'User',
    });
    expect(created.username).toBe('editor');

    service.updateUser(created.id, {
      username: 'editor2',
      password: 'secret2',
      role: 'Admin',
    });
    expect(service.getUsers().find((item) => item.id === created.id)?.username).toBe('editor2');

    service.deleteUser(created.id);
    expect(service.getUsers().some((item) => item.id === created.id)).toBe(false);
  });

  it('prevents duplicate users and removal of the final admin', () => {
    const service = new AuthService();
    expect(() => service.createUser({
      username: 'ADMIN',
      password: 'secret1',
      role: 'User',
    })).toThrow('Username already exists.');
    expect(() => service.deleteUser('admin')).toThrow('At least one administrator is required.');
  });
});
