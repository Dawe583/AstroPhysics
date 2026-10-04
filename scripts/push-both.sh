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
# identities: the object GitHub stores and the object GitLab stores have to
# be DIFFERENT objects with different hashes.
#
#   GitHub  receives the local history verbatim, authored by Dawe583.
#   GitLab  receives a rewritten copy of the branch, authored by Dejvyq,
#           force-pushed.
#
# Vercel is linked to the GitHub side, so it inherits the Dawe583 authorship
# without a separate step.
#
# THE CONSEQUENCE, STATED PLAINLY
#
# The two remotes hold divergent commit hashes for identical content. SHAs
# cannot be compared across them, and a GitLab merge request shows different
# hashes than the GitHub branch it came from. The content is identical; only
# the author metadata, and therefore the SHA, differs.
#
# Force-push is used on the GitLab side. That is why this script refuses any
# branch named main, master or develop: rewriting those is how you lose an
# afternoon.
#
# Usage:
#   scripts/push-both.sh <repo-path> [<branch>]
#
# Examples:
#   scripts/push-both.sh .                     # current branch
#   scripts/push-both.sh exoplanets feature/astro-studio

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

case "$BRANCH" in
  main|master|develop) die "refusing to force-rewrite '$BRANCH' on GitLab; pass a feature branch" ;;
esac

# The mirror is keyed by the GitLab remote URL, so two repositories that share
# a basename never collide.
readonly GITLAB_URL="$(git -C "$REPO" remote get-url gitlab)"
readonly KEY="$(printf '%s' "$GITLAB_URL" | shasum | cut -c1-12)"
readonly MIRROR="${MIRROR_ROOT}/${KEY}.git"

mkdir -p "$MIRROR_ROOT"
if [[ ! -d "$MIRROR" ]]; then
  info "creating GitLab mirror $(basename "$MIRROR")"
  git init --bare --quiet "$MIRROR"
fi

# --- 1. GitHub, verbatim ---------------------------------------------------
info "GitHub  $BRANCH -> origin"
git -C "$REPO" push origin "$BRANCH"

# --- 2. GitLab, rewritten --------------------------------------------------
info "GitLab  $BRANCH -> gitlab (author rewritten to $GITLAB_NAME)"

git -C "$MIRROR" fetch --quiet --no-tags "$REPO" "+refs/heads/$BRANCH:refs/rewrites/incoming"
git -C "$MIRROR" config user.name "$GITLAB_NAME"
git -C "$MIRROR" config user.email "$GITLAB_EMAIL"

# Rewrite the WHOLE branch, every time, with no exclusion range.
#
# An earlier version tracked the last rewritten commit in refs/rewrites/done
# and excluded it. That is wrong here: the GitLab copy has different SHAs from
# the GitHub copy, so "already rewritten" cannot be located by comparing
# objects across the two remotes. Rewriting everything reachable from
# refs/rewrites/incoming is idempotent -- the same input always yields the
# same output hashes -- so a push that changed nothing is a no-op force-push
# rather than an accidental double rewrite.
drop_backups() {
  git -C "$MIRROR" for-each-ref --format='%(refname)' refs/original/ \
    | while read -r r; do git -C "$MIRROR" update-ref -d "$r"; done
}

drop_backups
FILTER_BRANCH_SQUELCH_WARNING=1 git -C "$MIRROR" filter-branch --force \
  --env-filter "
    export GIT_AUTHOR_NAME='$GITLAB_NAME'
    export GIT_AUTHOR_EMAIL='$GITLAB_EMAIL'
    export GIT_COMMITTER_NAME='$GITLAB_NAME'
    export GIT_COMMITTER_EMAIL='$GITLAB_EMAIL'
  " \
  -- refs/rewrites/incoming \
  >/dev/null 2>&1 || die "filter-branch failed on refs/rewrites/incoming"
drop_backups

git -C "$MIRROR" push --force --quiet "$GITLAB_URL" \
  "refs/rewrites/incoming:refs/heads/$BRANCH"

printf '\n\033[32m\033[1mpushed %s to GitHub and GitLab\033[0m\n' "$BRANCH"
printf '  GitHub  Dawe583   verbatim history\n'
printf '  GitLab  %s    rewritten; hashes differ from GitHub by design\n' "$GITLAB_NAME"
