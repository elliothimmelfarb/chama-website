#!/bin/sh
set -eu

LABEL=com.chamainteligente.stats
HERE=$(cd "$(dirname "$0")" && pwd)
STATE="$HOME/Library/Application Support/chama-stats"
BIN="$STATE/bin"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
NODE=$(command -v node)

mkdir -p "$BIN" "$HOME/Library/LaunchAgents"
cp "$HERE/collect.mjs" "$HERE/numbers.js" "$HERE/prompts.js" "$BIN/"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>$NODE</string><string>$BIN/collect.mjs</string></array>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string></dict>
  <key>StartInterval</key><integer>3600</integer>
  <key>RunAtLoad</key><true/>
  <key>Nice</key><integer>10</integer>
  <key>LowPriorityIO</key><true/>
  <key>StandardOutPath</key><string>$STATE/collect.log</string>
  <key>StandardErrorPath</key><string>$STATE/collect.log</string>
</dict>
</plist>
EOF

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
while launchctl print "gui/$(id -u)/$LABEL" >/dev/null 2>&1; do sleep 1; done
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Installed $LABEL: runs hourly, logs to $STATE/collect.log"
