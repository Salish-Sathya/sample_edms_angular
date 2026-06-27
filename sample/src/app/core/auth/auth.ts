import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap ,switchMap} from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);
  private tokenKey = 'edms_token';

  login(username: string, password: string) {
  // Step 1: hit the API root to get CSRF cookie
  return this.http.get(
    `${environment.apiUrl}/`,
    { withCredentials: true }
  ).pipe(
    switchMap(() => {
      // Step 2: read the csrftoken from cookies
      const csrfToken = this.getCsrfToken();

      // Step 3: POST with the CSRF token
      return this.http.post<{ token: string }>(
        `${environment.apiUrl}/auth/token/obtain/`,
        { username, password },
        {
          withCredentials: true,
          headers: {
            'X-CSRFToken': csrfToken
          }
        }
      );
    }),
    tap(response => {
      localStorage.setItem(this.tokenKey, response.token);
    })
  );
}

private getCsrfToken(): string {
  const name = 'csrftoken=';
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith(name)) {
      return cookie.substring(name.length);
    }
  }
  return '';
}

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

}
