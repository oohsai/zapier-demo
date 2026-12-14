# Changelog

## 1.0.0

### Breaking
- The API requires `JWT_PASSWORD`. Tokens expire after 7 days.
- Signin and signup return 400, 401 or 409 in place of earlier status codes.
- Webhooks for an unknown zap or a wrong user return 404.
- Migrations are in `pm-backend` only.

### Added
- Hookline name and landing page.
- Rate limits on the API and webhooks.
- Email and devnet SOL actions.
- Zap detail page, health endpoints, Docker Compose, CI and tests.

### Security
- Passwords are hashed with scrypt.
- Vulnerable dependencies are updated. `@solana/web3.js` 1.x still has moderate advisories in its own dependencies.

## 0.1.0

First version.
