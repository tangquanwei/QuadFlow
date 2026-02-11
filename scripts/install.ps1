# 检查是否以管理员权限运行，不是则自动提权重启
if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "需要管理员权限，正在提权..." -ForegroundColor Yellow
    Start-Process powershell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -Command `"Set-Location 'D:\workspaceFolder\web_app'; & '$PSCommandPath'`""
    exit
}

Write-Host "✅ 管理员权限已获取" -ForegroundColor Green
Remove-Item -Recurse -Force dist, out -ErrorAction SilentlyContinue 
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
npm run dist:win 2>&1
Get-Process -Name "QuadFlow" -ErrorAction SilentlyContinue | Stop-Process -Force ; Write-Host "All QuadFlow processes killed"
Start-Process "D:\workspaceFolder\web_app\dist\QuadFlow Setup 1.0.0.exe"