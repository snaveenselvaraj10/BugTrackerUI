import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const platformId = inject(PLATFORM_ID);
  const isLoginRequest = req.url.toLowerCase().includes('/auth/login');
  const token = isPlatformBrowser(platformId)
    ? localStorage.getItem('token') || localStorage.getItem('apikey')
    : null;

  if (token && !isLoginRequest) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};
