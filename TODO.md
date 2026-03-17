# Late Comer Register - Fix & Test Plan

## 1. Clean Maven Build [DONE]
- Delete backend/target/
- `mvn clean compile`

## 2. Fix Entry Model Schema [DONE]
- Fixed Entry.java date fields to LocalDate + @Temporal

## 3. Rebuild Backend [IN PROGRESS]
- Backend startup pending...
- `cd backend && mvn spring-boot:run`

## 4. Test API [PENDING]
- test-login.ps1
- curl POST /api/auth

## 5. Test Frontend [PENDING]
- Open frontend/index.html
- Login admin/password123

## 6. Deploy [PENDING]
- Frontend: vercel --prod

