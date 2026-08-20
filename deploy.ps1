# ============================================================
# 况一承的小书桌 · 一键部署到 GitHub Pages
# 用法（在本机 PowerShell 中）：
#   1. 先在 github.com 新建公开仓库 yicheng-desk（不要勾选 README）
#   2. 运行本脚本并传入仓库地址：
#      .\deploy.ps1 https://github.com/你的用户名/yicheng-desk.git
#   3. 按提示到仓库 Settings -> Pages 选 Deploy from a branch (main / root)
# ============================================================
param(
  [Parameter(Mandatory = $false)]
  [string]$Repo = ""
)

$ErrorActionPreference = 'Stop'

if (-not $Repo) {
  Write-Host "用法：.\deploy.ps1 https://github.com/<你的用户名>/yicheng-desk.git" -ForegroundColor Yellow
  exit 1
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Host "未安装 Git，请先到 https://git-scm.com/download/win 安装后重试。" -ForegroundColor Red
  exit 1
}

# 检查 git 身份（提交需要）
if (-not (git config user.name) -or -not (git config user.email)) {
  Write-Host "Git 还没配置身份，请输入：" -ForegroundColor Cyan
  $n = Read-Host "  user.name  （如：yicheng-baba）"
  $e = Read-Host "  user.email （GitHub 绑定邮箱）"
  git config user.name $n
  git config user.email $e
}

Set-Location (Split-Path -Parent $MyInvocation.MyCommand.Path)

Write-Host "`n==> 初始化仓库并提交..." -ForegroundColor Cyan
git init
git add -A
git commit -m "况一承的小书桌 v1.1：MVP + PWA + 拍照错题本" 2>$null
git branch -M main

Write-Host "`n==> 关联远程仓库并推送（首次会弹出 GitHub 登录）..." -ForegroundColor Cyan
git remote remove origin 2>$null
git remote add origin $Repo
git push -u origin main

if ($LASTEXITCODE -ne 0) {
  Write-Host "`n推送失败。常见原因：" -ForegroundColor Red
  Write-Host "  1. 仓库还没创建，或用户名/仓库名不对"
  Write-Host "  2. 登录授权失败（重试时检查弹出窗口）"
  exit 1
}

Write-Host "`n✅ 代码已推送成功！最后两步：" -ForegroundColor Green
Write-Host "  1. 打开仓库 Settings -> Pages"
Write-Host "     Source 选 'Deploy from a branch' -> main -> /(root) -> Save"
Write-Host "  2. 等 1~2 分钟，访问："
$user = ($Repo -replace '^https://github.com/', '' -replace '/.*$', '')
Write-Host "     https://$user.github.io/yicheng-desk/" -ForegroundColor Yellow
Write-Host "`n以后更新代码：改完再运行一次本脚本即可。"
