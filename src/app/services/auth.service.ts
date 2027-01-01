import { Injectable, signal } from '@angular/core';
import { User, UserInput, UserRole } from '../models/restaurant.models';

const USERS_KEY = 'tangy-users';
const SESSION_KEY = 'tangy-session';

const seedUsers: User[] = [
  { id: 'admin', username: 'admin', password: 'admin123', role: 'Admin' },
  { id: 'user', username: 'user', password: 'user123', role: 'User' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(this.restoreSession());

  login(username: string, password: string): User {
    const normalized = username.trim().toLowerCase();
    const user = this.readUsers().find(
      (item) => item.username.toLowerCase() === normalized && item.password === password,
    );
    if (!user) throw new Error('Invalid username or password.');
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }));
    this.currentUser.set(user);
    return user;
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.currentUser.set(null);
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'Admin';
  }

  getUsers(): User[] {
    return this.readUsers().sort((a, b) => a.username.localeCompare(b.username));
  }

  createUser(input: UserInput): User {
    const user = this.validateUser(input);
    const users = this.readUsers();
    if (users.some((item) => item.username.toLowerCase() === user.username.toLowerCase())) {
      throw new Error('Username already exists.');
    }
    const created = { id: crypto.randomUUID(), ...user };
    this.writeUsers([...users, created]);
    return created;
  }

  updateUser(id: string, input: UserInput): void {
    const users = this.readUsers();
    const index = users.findIndex((item) => item.id === id);
    if (index < 0) throw new Error('User not found.');
    const user = this.validateUser(input);
    if (users.some((item) => item.id !== id && item.username.toLowerCase() === user.username.toLowerCase())) {
      throw new Error('Username already exists.');
    }
    if (users[index].role === 'Admin' && user.role !== 'Admin' &&
        users.filter((item) => item.role === 'Admin').length === 1) {
      throw new Error('At least one administrator is required.');
    }
    users[index] = { id, ...user };
    this.writeUsers(users);
    if (this.currentUser()?.id === id) this.currentUser.set(users[index]);
  }

  deleteUser(id: string): void {
    const users = this.readUsers();
    const user = users.find((item) => item.id === id);
    if (!user) throw new Error('User not found.');
    if (user.role === 'Admin' && users.filter((item) => item.role === 'Admin').length === 1) {
      throw new Error('At least one administrator is required.');
    }
    this.writeUsers(users.filter((item) => item.id !== id));
  }

  private readUsers(): User[] {
    const stored = localStorage.getItem(USERS_KEY);
    if (stored === null) {
      localStorage.setItem(USERS_KEY, JSON.stringify(seedUsers));
      return structuredClone(seedUsers);
    }
    const users: unknown = JSON.parse(stored);
    if (!this.isUserList(users)) throw new Error('Stored user data is invalid.');
    return users;
  }

  private writeUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  private restoreSession(): User | null {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    try {
      const session = JSON.parse(stored) as { userId?: string };
      return this.readUsers().find((item) => item.id === session.userId) ?? null;
    } catch {
      return null;
    }
  }

  private validateUser(input: UserInput): UserInput {
    const username = input.username.trim();
    const password = input.password;
    if (!username || username.length < 3) throw new Error('Username must contain at least 3 characters.');
    if (!password || password.length < 6) throw new Error('Password must contain at least 6 characters.');
    if (input.role !== 'Admin' && input.role !== 'User') throw new Error('Invalid role.');
    return { username, password, role: input.role as UserRole };
  }

  private isUserList(value: unknown): value is User[] {
    return Array.isArray(value) && value.every((item: unknown) =>
      typeof item === 'object' && item !== null &&
      'id' in item && typeof item.id === 'string' &&
      'username' in item && typeof item.username === 'string' &&
      'password' in item && typeof item.password === 'string' &&
      'role' in item && (item.role === 'Admin' || item.role === 'User'));
  }
}
