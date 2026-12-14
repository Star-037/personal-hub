param(
  [string]$RepoUrl = ""
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

Write-Host "=== Personal Hub GitHub 推送助手 ===" -ForegroundColor Cyan

$gitCmd = Get-Command git -ErrorAction SilentlyContinue
if (-not $gitCmd) {
  Write-Host "未检测到 git CLI。" -ForegroundColor Yellow
  $wingetCmd = Get-Command winget -ErrorAction SilentlyContinue
  if ($wingetCmd) {
    $answer = Read-Host "检测到本机已安装 winget，是否立即安装 Git for Windows? (y/N)"
    if ($answer -match "^[yY]$") {
      winget install --id Git.Git -e --source winget
      Write-Host "Git 安装完成后，请重新打开 PowerShell 窗口再运行本脚本。" -ForegroundColor Green
      exit 0
    }
  }
  Write-Host "请先安装 Git (https://git-scm.com/download/win) 或使用 GitHub Desktop 上传本项目。" -ForegroundColor Red
  exit 1
}

if (-not $RepoUrl) {
  $RepoUrl = Read-Host "请输入你在 GitHub 新建的空仓库地址（例如 https://github.com/你的用户名/personal-hub.git）"
}

$RepoUrl = $RepoUrl.Trim()
if (-not $RepoUrl) {
  Write-Host "未提供仓库地址，已取消。" -ForegroundColor Red
  exit 1
}

if (-not (Test-Path (Join-Path $projectRoot ".git"))) {
  git init -b main
} else {
  git branch -M main
}

$userName = git config user.name
$userEmail = git config user.email
if (-not $userName) {
  $inputName = Read-Host "请设置 Git 提交用户名 (user.name)"
  if ($inputName) { git config user.name $inputName }
}
if (-not $userEmail) {
  $inputEmail = Read-Host "请设置 Git 提交邮箱 (user.email)"
  if ($inputEmail) { git config user.email $inputEmail }
}

git add .

$status = git status --porcelain
if ($status) {
  $msg = Read-Host "请输入提交说明（默认: chore: update personal hub）"
  if (-not $msg) { $msg = "chore: update personal hub" }
  git commit -m $msg
} else {
  Write-Host "工作区没有新的变更需要提交。" -ForegroundColor DarkGray
}

$existingOrigin = git remote 2>$null | Where-Object { $_ -eq "origin" }
if ($existingOrigin) {
  git remote set-url origin $RepoUrl
} else {
  git remote add origin $RepoUrl
}

Write-Host "正在推送到 origin main ..." -ForegroundColor Cyan
git push -u origin main
Write-Host "推送完成！接下来可在 Cloudflare Pages 中关联该仓库。" -ForegroundColor Green
