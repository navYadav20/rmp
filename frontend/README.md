
## add .env.local

First, run the development server:

```
# URL of your Python backend
NEXT_PUBLIC_API_URL="http://127.0.0.1:8000"

# Secret for NextAuth.js
NEXTAUTH_SECRET="a_very_long_and_super_random_secret_string_for_nextauth"

# Tells NextAuth your base URL so it uses the APP router
NEXTAUTH_URL="http://localhost:3000"
```

