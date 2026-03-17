# Test Login API
$body = @{
    username = "admin"
    password = "password123"
} | ConvertTo-Json

Write-Host "Testing login API..."
$response = Invoke-WebRequest -Uri "http://localhost:8080/api/auth" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing
Write-Host "Status Code:" $response.StatusCode
Write-Host "Response:" $response.Content
