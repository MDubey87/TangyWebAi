import { Routes } from '@angular/router';
import { Menu } from './components/menu/menu';
import { Admin } from './components/admin/admin';
import { Login } from './components/login/login';
import { adminGuard, authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, title: 'Sign in' },
  { path: '', component: Menu, title: 'Tangy AI Menu', canActivate: [authGuard] },
  { path: 'admin', component: Admin, title: 'Restaurant Admin', canActivate: [adminGuard] },
  { path: '**', redirectTo: '' },
];
