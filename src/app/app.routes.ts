import { Routes } from '@angular/router';
import { Menu } from './components/menu/menu';
import { Admin } from './components/admin/admin';

export const routes: Routes = [
  { path: '', component: Menu, title: 'Tangy AI Menu' },
  { path: 'admin', component: Admin, title: 'Restaurant Admin' },
  { path: '**', redirectTo: '' },
];
