# GitHub 저장소 URL
$repoUrl = "https://github.com/junseo120906-design/game-website.git"

# 현재 디렉토리로 이동
Set-Location -Path $PSScriptRoot

# Git 초기화
Write-Host "Git 저장소 초기화 중..."
git init

# 모든 파일 추가
Write-Host "파일 추가 중..."
git add .

# 커밋 생성
Write-Host "커밋 생성 중..."
git commit -m "Initial commit"

# 원격 저장소 추가
Write-Host "원격 저장소 연결 중..."
git remote add origin $repoUrl

# 기본 브랜치를 main으로 설정
git branch -M main

# GitHub에 푸시
Write-Host "GitHub에 푸시 중..."
git push -u origin main

Write-Host "성공적으로 GitHub에 업로드되었습니다!"
Write-Host "주소: $repoUrl"
