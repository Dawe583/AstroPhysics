#!/usr/bin/env bash
#
# push-both.sh -- publish the same content to GitHub and GitLab, under the
# right account on each.
#
# WHY THIS EXISTS
#
# The same human owns both platforms under different usernames:
#
#     GitHub   Dawe583
#     GitLab   Dejvyq
#
# and both should show that human as the author of every commit. A commit's
# author is baked into the commit object, so a single push cannot carry two
# identities: the object that GitHub stores and the object GitLab stores have
# to be DIFFERENT objects with different hashes.
#
#   GitHub  receives the local history verbatim, authored by Dawe583.
#   GitLab  receives a rewritten copy of the same range, authored by Dejvyq,
#           force-pushed onto the branch.
#
# THE CONSEQUENCE, STATED PLAINLY
#
# The two remotes have divergent commit hashes for identical content. You
# cannot compare SHAs across them, and a merge request on GitLab will show
# different hashes than the branch it came from on GitHub. The content is
# identical; only the author metadata and therefore the SHA differs.
#
# Force-push is used on the GitLab side. That is why this script refuses to
# touch anything that is not a feature branch: rewriting main is how you lose
# somebody's afternoon.
#
# Usage:
#   scripts/push-both.sh <repo-path> [<branch>]
#
# Examples:
#   scripts/push-both.sh .                      feature/astro-studio
#   scripts/push-both.sh exoplanets             main
#   scripts/push-both.sh astro-studio           feature/astro-studio

set -euo pipefail

die()  { printf '\033[31merror:\033[0m %s\n' "$*" >&2; exit 1; }
info() { printf '\033[2m·\033[0m %s\n' "$*"; }

readonly GITLAB_NAME="Dejvyq"
readonly GITLAB_EMAIL="dsak5@email.cz"
readonly MIRROR_ROOT="${HOME}/Developer/.gitlab-mirrors"

[[ $# -ge 1 && $# -le 2 ]] || die "usage: $0 <repo-path> [<branch>]"

REPO="$(cd -- "$1" && pwd)"
BRANCH="${2:-$(git -C "$REPO" branch --show-current)}"

git -C "$REPO" rev-parse --git-dir >/dev/null 2>&1 || die "not a git repository: $REPO"
[[ -n "$BRANCH" ]] || die "no branch given and HEAD is detached"

git -C "$REPO" remote get-url gitlab >/dev/null 2>&1 || die "no 'gitlab' remote in $REPO"

# The mirror is keyed by the GitLab remote URL, so two repos with the same
# basename never collide.
readonly KEY="$(printf '%s' "$(git -C "$REPO" remote get-url gitlab)" | shasum | cut -c1-12)"
readonly MIRROR="${MIRROR_ROOT}/${KEY}.git"

case "$BRANCH" in
  main|master|develop) die "refusing to force-rewrite '$BRANCH' on GitLab; pass a feature branch" ;;
esac

mkdir -p "$MIRROR_ROOT"

if [[ ! -d "$MIRROR" ]]; then
  info "creating GitLab mirror $MIRROR"
  git init --bare --quiet "$MIRROR"
fi

# --- 1. GitHub, verbatim -------------------------------------------------
info "GitHub  $BRANCH -> origin"
git -C "$REPO" push origin "$BRANCH"

# --- 2. GitLab, rewritten ------------------------------------------------
# Fetch the branch into the mirror under a private ref, rewrite its authors,
# then force-push. The rewrite runs over FETCH_HEAD only, so the mirror's
# other refs are untouched.
info "GitLab  $BRANCH -> gitlab (author rewritten to $GITLAB_NAME)"

git -C "$MIRROR" fetch --quiet --no-tags "$REPO" "+refs/heads/$BRANCH:refs/rewrites/incoming"
git -C "$MIRROR" config user.name "$GITLAB_NAME"
git -C "$MIRROR" config user.email "$GITLAB_EMAIL"

if [[ "$(git -C "$MIRROR" for-each-ref --format='%(refname)' refs/rewrites/done | wc -l | tr -d ' ')" == "0" ]]; then
  git -C "$MIRROR" update-ref refs/rewrites/done refs/rewrites/incoming
  git -C "$MIRROR" config --add remote.origin.fetch '+refs/rewrites/*:refs/rewrites/*'
fi

git -C "$MIRROR" filter-branch --force \
  --env-filter "
    export GIT_AUTHOR_NAME='$GITLAB_NAME'
    export GIT_AUTHOR_EMAIL='$GITLAB_EMAIL'
    export GIT_COMMITTER_NAME='$GITLAB_NAME'
    export GIT_COMMITTER_EMAIL='$GITLAB_EMAIL'
  " \
  -- refs/rewrites/incoming ^refs/rewrites/done \
  >/dev/null 2>&1 || die "filter-branch failed on refs/rewrites/incoming"

git -C "$MIRROR" push --force --quiet "$(git -C "$REPO" remote get-url gitlab)" \
  "refs/rewrites/incoming:refs/heads/$BRANCH"

printf '\033[32m\033[1mpushed %s to GitHub and GitLab\033[0m\n' "$BRANCH"
printf '  GitHub author  Dawe583\n'
printf '  GitLab author  %s   (rewritten; hashes differ from GitHub by design)\n' "$GITLAB_NAME"
