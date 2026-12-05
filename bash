# 1. Pumunta sa project folder mo
cd ~/path/to/handlevault-notion-profiler

# 2. I-initialize ang Git at i-set ang main branch
git init
git branch -M main

# 3. I-check ang status at mga files na ma-commit
git status

# 4. I-stage at i-commit ang initial files
git add .
git commit -m "chore: init handlevault-notion-profiler with index.html, readme, license, and gitignore"

# 5. Ikonekta sa bagong GitHub repository at i-push
git remote add origin https://github.com/handlevault-official/handlevault-notion-profiler.git
git push -u origin main
