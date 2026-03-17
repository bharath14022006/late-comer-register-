eploy-ps1.ps1</path>
<parameter name="content">$env:CI = "1"
Set-Location "h:\late-comer-registor-backup"
npx -y vercel deploy --prod --no-git --public
