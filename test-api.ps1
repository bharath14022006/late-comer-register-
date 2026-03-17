# Test Login API
$body = @{
    username = "admin"
    password = "password123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/auth" -Method POST -Body $body -ContentType "application/json"
    Write-Host "Login Response:" -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

# Test Get Entries
Write-Host "`nTesting GET /api/entries..." -ForegroundColor Yellow
try {
    $entries = Invoke-RestMethod -Uri "http://localhost:8080/api/entries" -Method GET
    Write-Host "Entries Response:" -ForegroundColor Green
    $entries | ConvertTo-Json
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}
