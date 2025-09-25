#!/bin/bash

# Add all changes
git add .

# Prompt for commit message
echo "Put your commit message:"
read commit_message

# Commit with the user-provided message
git commit -m "$commit_message"

# Push to the remote repository (assuming 'origin' and 'main' branch; adjust if needed)
git push origin RD
