<#
.SYNOPSIS
  一键部署《あいしていたのに》纯代码 60fps MV 网页到 GitHub Pages
.USAGE
  右键“使用 PowerShell 运行”，或在终端执行：
  .\deploy.ps1 -RepoUrl "https://github.com/你的用户名/aishiteitanoni-mv.git"
#>
param(
  [string]$RepoUrl = ""
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "`n=== あいしていたのに · GitHub Pages 一键部署向导 ===`n" -ForegroundColor Cyan

# 1. 检查 Git
$git = Get-Command git -ErrorAction SilentlyContinue
if (-not $git) {
  Write-Host "[提示] 本机未检测到 git 命令。" -ForegroundColor Yellow
  Write-Host "你可以二选一完成零门槛部署：" -ForegroundColor White
  Write-Host "  方式 A（最简单，无需装任何软件）：" -ForegroundColor Green
  Write-Host "    1) 在 GitHub 新建一个空仓库（例如 aishiteitanoni-mv）"
  Write-Host "    2) 点击页面上的 'uploading an existing file'，把本目录内所有文件和文件夹拖进去提交"
  Write-Host "    3) 进入仓库 Settings -> Pages -> Source 选 'GitHub Actions'（或 Deploy from a branch: main / root）"
  Write-Host "  方式 B：安装 Git (https://git-scm.com/download/win) 后重新双击运行本脚本。`n"
  exit 0
}

# 2. 询问仓库地址（如果未传参）
if (-not $RepoUrl) {
  $gh = Get-Command gh -ErrorAction SilentlyContinue
  if ($gh) {
    $create = Read-Host "检测到 GitHub CLI (gh)，是否自动新建公开仓库 aishiteitanoni-mv 并一键推送？(Y/n)"
    if ($create -eq "" -or $create -match "^[Yy]") {
      if (-not (Test-Path ".git")) { git init -b main }
      git add -A
      git commit -m "feat: deploy Aishiteitanoni 60fps real-time code MV" 2>$null
      gh repo create aishiteitanoni-mv --public --source=. --remote=origin --push
      Write-Host "`n[完成] 已推送！请到 GitHub 仓库 Settings -> Pages -> Source 选择 'GitHub Actions'，约 30 秒后即可访问！" -ForegroundColor Green
      exit 0
    }
  }
  $RepoUrl = Read-Host "请粘贴你的 GitHub 仓库 HTTPS/SSH 地址（例如 https://github.com/用户名/aishiteitanoni-mv.git）"
}

if (-not $RepoUrl) {
  Write-Host "未填写仓库地址，已取消。" -ForegroundColor Yellow
  exit 1
}

# 3. 初始化并推送到 main 分支（自动触发 .github/workflows/deploy-pages.yml）
if (-not (Test-Path ".git")) {
  git init -b main
}
git add -A
$status = git status --porcelain
if ($status) {
  git commit -m "feat: deploy Aishiteitanoni 60fps real-time code MV"
}

$remotes = git remote
if ($remotes -contains "origin") {
  git remote set-url origin $RepoUrl
} else {
  git remote add origin $RepoUrl
}

git branch -M main
git push -u origin main

Write-Host "`n[推送成功！]" -ForegroundColor Green
Write-Host "最后一步（仅首次需要）："
Write-Host "  打开你的 GitHub 仓库 -> Settings -> Pages -> Build and deployment -> Source 选择 'GitHub Actions'"
Write-Host "  等待约 30 秒，网页就会自动上线（Actions 标签页可看实时网址）！`n"
