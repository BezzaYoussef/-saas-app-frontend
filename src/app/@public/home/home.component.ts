import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  isAuthenticated = false;
  userName = '';
  userEmail = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.checkAuthStatus();
  }

  checkAuthStatus(): void {
    this.isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    this.userName = localStorage.getItem('userName') || '';
    this.userEmail = localStorage.getItem('userEmail') || '';
  }

  navigateToWidgetBuilder(): void {
    this.router.navigate(['/widget-builder']);
  }

  navigateToSignin(): void {
    this.router.navigate(['/signin']);
  }

  navigateToSignup(): void {
    this.router.navigate(['/signup']);
  }

  signOut(): void {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    this.isAuthenticated = false;
    this.userName = '';
    this.userEmail = '';
    this.router.navigate(['/']);
  }

  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
