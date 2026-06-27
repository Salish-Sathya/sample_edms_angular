import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    }, // going to / redirects to /login

    {
        path: 'login',
        loadComponent: () => import('./features/login/login').then(m => m.Login)
    },  // going to /login loads the login component
    {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard')
        .then(m => m.Dashboard)
  }
];
