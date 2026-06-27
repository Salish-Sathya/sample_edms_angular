import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../core/auth/auth';
import { DepartmentView } from './department-view/department-view';
import {
  OFFICE_CONFIG,
  DepartmentConfig
} from '../../core/models/model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule,
    MatSnackBarModule,
    MatTooltipModule,
    DepartmentView
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {

  private auth = inject(AuthService);

  offices = OFFICE_CONFIG;
  selectedDept = signal<DepartmentConfig | null>(null);
  activeView = signal<'home' | 'department'>('home');

  selectDepartment(dept: DepartmentConfig) {
    this.selectedDept.set(dept);
    this.activeView.set('department');
  }

  goHome() {
    this.selectedDept.set(null);
    this.activeView.set('home');
  }

  logout() {
    this.auth.logout();
  }
}