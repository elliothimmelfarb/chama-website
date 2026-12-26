---
name: ship-video
description: Post an approved ship video, a short clip of what just shipped, to this product's private Slack channel. Read when the PM approves a clip, or asks for one to be posted.
---

# Posting a ship video

Ship videos let Elliot and the team see what just shipped, in Chama Table on Slack.

```bash
.claude/skills/ship-video/ship-video.sh <video> "<the approved line>"
```

- **What goes up:** the exact file and line the PM approved on the issue, 30 seconds or less, as mp4, mov or webm. One video per outcome.
- **Where it goes:** this repo's own channel, which the relay picks from the repo's name.
- **There is no key to find.** The cloud environment adds it to the request after it leaves the machine, so this works in the product's cloud routine and nowhere else.
- **Posted** means it printed `"ok":true`. Put the permalink on the issue.
- **Any error** means it can't be counted as posted. Say on the issue which clip is waiting and the exact error. `not_allowed` means the environment's key is missing or wrong, which is Elliot's to fix, so tell him.
