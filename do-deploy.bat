o-deploy.bat</path>
<parameter name="content">@echo off
cd /d h:\late-comer-registor-backup
set CI=1
npx -y vercel deploy --prod --no-git --public
pause
