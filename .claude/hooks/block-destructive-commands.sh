#!/usr/bin/env bash
# PreToolUse hook (matcher: Bash) — refuse two commands outright:
#
#   * recursive force deletes:  rm -rf, rm -fr, rm -r --force, /bin/rm -Rf, sudo rm -rf …
#   * force pushes:             git push --force, git push -f, git push --force-with-lease,
#                               git push origin +main
#
# Reads the hook payload on stdin and answers with a PreToolUse permission
# decision. Exits 0 either way: "deny" is carried in the JSON, not in the exit
# code, so a decision is never confused with the script itself failing.
set -uo pipefail

payload=$(cat)

# No jq, no payload we can read — fail open rather than blocking every command.
command -v jq >/dev/null 2>&1 || exit 0

cmd=$(printf '%s' "$payload" | jq -r '.tool_input.command // ""' 2>/dev/null) || exit 0
[ -n "$cmd" ] || exit 0

deny() {
  jq -n --arg reason "$1" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: $reason
    },
    systemMessage: $reason
  }'
  exit 0
}

# Every shell separator becomes a line break, so `ls && rm -rf /` is inspected
# segment by segment instead of only at the start of the command.
segments=$(printf '%s\n' "$cmd" | tr '&|;' '\n\n\n')

while IFS= read -r segment; do
  # shellcheck disable=SC2086 # word splitting is what we want here
  set -- $segment
  [ "$#" -gt 0 ] || continue

  # Step past the wrappers that would otherwise hide the real command.
  while [ "$#" -gt 0 ]; do
    case "$(basename -- "$1")" in
      sudo|command|time|nohup|env|doas) shift ;;
      *) break ;;
    esac
  done
  [ "$#" -gt 0 ] || continue

  program=$(basename -- "$1")
  shift

  case "$program" in
    rm)
      recursive=0
      force=0
      for arg in "$@"; do
        case "$arg" in
          --recursive) recursive=1 ;;
          --force) force=1 ;;
          --*) ;;
          -*)
            case "$arg" in *[rR]*) recursive=1 ;; esac
            case "$arg" in *f*) force=1 ;; esac
            ;;
        esac
      done
      if [ "$recursive" -eq 1 ] && [ "$force" -eq 1 ]; then
        deny "Blocked by the project's PreToolUse hook: a recursive force delete (rm -rf) deletes without confirmation and cannot be undone. Delete specific paths instead (rm -r, or rm -i), or run it yourself if you are certain."
      fi
      ;;
    git)
      push=0
      forced=0
      for arg in "$@"; do
        case "$arg" in
          push) push=1 ;;
          --force|--force=*|--force-with-lease|--force-with-lease=*|--force-if-includes) forced=1 ;;
          +*) [ "$push" -eq 1 ] && forced=1 ;;
          --*) ;;
          -*) case "$arg" in *f*) forced=1 ;; esac ;;
        esac
      done
      if [ "$push" -eq 1 ] && [ "$forced" -eq 1 ]; then
        deny "Blocked by the project's PreToolUse hook: a force push rewrites history on the remote and can destroy other people's commits. Push normally, or rebase and push a new branch. If a force push really is needed, run it yourself."
      fi
      ;;
  esac
done <<EOF
$segments
EOF

exit 0
