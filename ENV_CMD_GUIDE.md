# env-cmd Setup Guide

## Overview

This project uses `env-cmd` v11.0.0 to manage environment variables across different environments. This follows the official env-cmd documentation pattern using `.env-cmdrc.json` (rc file).

## How It Works

According to the env-cmd documentation:

1. **env-cmd** reads environment configurations from `.env-cmdrc.json`
2. Sets those variables in `process.env` before running your command
3. **Vite** automatically reads `VITE_*` prefixed variables from `process.env` and exposes them via `import.meta.env`

## Configuration File: `.env-cmdrc.json`

The `.env-cmdrc.json` file contains three environments:

### Development
- Local development settings
- API: `http://localhost:3001`
- Auth0: Development credentials
- Callback URL: `http://localhost:5173`

### Production
- Production settings
- API: `https://firststep-backend-czn5.onrender.com`
- Auth0: Production credentials
- **Note**: Update `VITE_AUTH0_CALLBACK_URL` with your production frontend URL

### Test
- Testing environment settings
- Uses same Auth0 as development for testing

## Available Scripts

### Development
```bash
npm run dev          # Uses env-cmd with 'development' environment
npm run dev:h        # Uses hardcoded values (legacy fallback)
```

### Building
```bash
npm run build        # Production build (uses 'production' environment)
npm run build:dev    # Development build (uses 'development' environment)
npm run build:test   # Test build (uses 'test' environment)
```

### Preview
```bash
npm run preview      # Preview production build
```

## How env-cmd Works (Per Documentation)

### Basic Usage Pattern
```bash
env-cmd -e <environment> -- <command>
```

### Our Implementation
```json
{
  "scripts": {
    "dev": "env-cmd -e development -- vite",
    "build": "env-cmd -e production -- vite build"
  }
}
```

### How It Works
1. `env-cmd -e development` reads the `development` object from `.env-cmdrc.json`
2. Sets all those variables in `process.env`
3. Vite reads `VITE_*` variables from `process.env` during build/dev
4. Your code accesses them via `import.meta.env.VITE_*`

## Environment Variables

All variables must be prefixed with `VITE_` to be exposed to client-side code (Vite requirement):

- `VITE_API_BASE_URL` - Backend API base URL
- `VITE_AUTH0_DOMAIN` - Auth0 domain
- `VITE_AUTH0_CLIENT_ID` - Auth0 client ID
- `VITE_AUTH0_AUDIENCE` - Auth0 audience
- `VITE_AUTH0_CALLBACK_URL` - Auth0 callback URL

## Advanced Features (From Documentation)

### Multiple Environments
You can merge multiple environments (later ones override earlier ones):
```bash
env-cmd -e test,production -- vite build
```

### Custom .rc File Path
```bash
env-cmd -f ./custom/.env-cmdrc.json -e development -- vite
```

### Silent Mode (Ignore Missing Files)
```bash
env-cmd --silent -e development -- vite
```

### No Override (Don't Override Existing Env Vars)
```bash
env-cmd --no-override -e development -- vite
```

### Verbose Mode (Debug)
```bash
env-cmd --verbose -e development -- vite
```

## Installation

If `env-cmd` is not installed:
```bash
npm install --save-dev env-cmd
```

**Note**: Always install locally (not globally) for project consistency.

## Important Notes

1. **Never commit sensitive data** - The `.env-cmdrc.json` file should NOT contain production secrets in a public repo. Use environment-specific files or secure variable management.

2. **Vite Prefix Required** - Only variables prefixed with `VITE_` are exposed to client-side code. This is a Vite security feature.

3. **Update Production Values** - Make sure to update the production environment values in `.env-cmdrc.json` with your actual production credentials and URLs.

4. **Fallback Behavior** - The `dev:h` script still uses hardcoded values in `vite.config.ts` as a fallback option.

## Troubleshooting

### Variables not loading?
- Make sure you're using the correct environment flag (`-e development`)
- Check that variable names start with `VITE_`
- Verify `.env-cmdrc.json` has correct JSON structure
- Run with `--verbose` flag to see what env-cmd is doing

### Want to use .env file instead?
Create a `.env` file in the root:
```
VITE_API_BASE_URL=http://localhost:3001
VITE_AUTH0_DOMAIN=your-domain.auth0.com
```

Then use:
```bash
env-cmd -f .env -- vite
```

## References

- [env-cmd npm package](https://www.npmjs.com/package/env-cmd)
- [env-cmd documentation](https://github.com/toddbluhm/env-cmd)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)

