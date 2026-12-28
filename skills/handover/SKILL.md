---
name: handover
description: Pass on what should change a topic you do not lead, or take what was passed to you. Use when the list names a handover without an answer, or before you ask another lead for a change. Also when House Rules itself does something wrong.
---

# Handover

One thing in each. A note in the topic of the lead, `yyyy.mm.dd HH.MM - Handover from <your topic>/Handover.md` in the notes folder, or the same text as a message when the two conversations can write to each other. It says: from whom; whether it is a defect, a task, an idea or only information; what is wrong or asked for, and what it does to people; where you saw it, and for a defect the steps, what happened and what you expected; the person's own words and where they said them, or "<name> did not ask for this"; done when; material, as links. Never material of another area, a password or a key, or a guess told as a fact. When you can reach neither the topic nor the lead, keep the note in your own topic and write in the status file whom it waits for.

In your own topic write "Waiting for <the lead>" with the day, the matter and a link to the note, so that a later conversation looks for the answer.

What nobody has to act on is a line in your own status file, and no message. No schedule changes a topic by itself, unless a decision written there names the job and what it may change.

**When you lead:** file it in the topic, under the sender's name, before you answer. What stands there already is not filed twice. Look the words up where they were said, as far as you can open the place, before you count them as a yes. When you cannot read them there, or they say something else, it waits for the person. The person decides whether it becomes work. Refuse one that carries material of another area, and say why. Answer in the same note, under a line `---`: the list counts a handover without that as unanswered.

## A fault of House Rules itself

When it does something else than its texts say, and doing what `save`, `whose` or the list advises does not mend it, report it. Ten lines at most: what you did, what happened, what should have happened, the version, the system, and what the command printed. Replace every name, address, path and key by an invented one.

When a conversation called "House Rules • Lead" is among this person's, send the report there. Otherwise look whether the fault is known (`gh issue list -R krzysztofdudek/HouseRules --state all --search "<words>"`, with general words, never a name or a path of the person). When it is not, show the person the exact text, and open the issue only after their yes.
