import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Fast check: token presence (works across refresh before user$ emits)
  const isLogged = auth.hasToken();
  if (isLogged) return true;

  // Not logged in → redirect to login with a message and where we came from
  return router.createUrlTree(['/login'], {
    queryParams: {
      msg: 'Please log in to access this page',
      redirect: state.url
    }
  });
};
