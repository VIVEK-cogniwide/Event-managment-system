# EMS backend authentication

The backend uses 15-minute JWT access tokens and rotating, seven-day refresh tokens. The browser keeps the access token in `sessionStorage`; the refresh token is an HttpOnly, SameSite=Lax cookie. Refresh-token hashes are stored in the database so refresh and logout can revoke sessions. Existing SHA-256 password hashes are upgraded to BCrypt after a successful login.

## Configure the JWT signing key

Create a stable key before installing or upgrading the backend chart:

1. Generate a base64-encoded key with `openssl rand -base64 32`.
2. Create the Kubernetes Secret in the backend namespace, using the generated value:

   ```sh
   kubectl create secret generic ems-auth \
     --namespace ems \
     --from-literal=jwt-secret='<generated-base64-key>'
   ```

The chart reads this Secret as `EMS_JWT_SECRET`. Keep the same key across replicas and upgrades. Do not put it in `values.yaml` or source control. For HTTPS deployments, set `auth.refreshCookieSecure=true`; keep it `false` only for local HTTP development.

## Authentication endpoints

- `POST /auth/register` creates an account.
- `POST /auth/login` returns an access token and sets the refresh cookie.
- `POST /auth/refresh` rotates the refresh cookie and returns a new access token.
- `POST /auth/logout` revokes the refresh token and clears the cookie.
- `GET /auth/me` returns the authenticated user's public profile.

Event browsing and event CRUD endpoints remain public. `POST /register` (enrolling in an event) and account event data require a valid Bearer access token.
