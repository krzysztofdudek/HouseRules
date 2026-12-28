# Reads the status files and the handovers of one Workspace. It needs letters.awk, because a person writes a name in
# more than one way. From the environment:
#   PEOPLE   the names of the person here, one a line
#
# Prints lines with tabs between: a number to put them in order by, the day, and the text for the agent.
#   1 waits for the person   2 a topic in work   3 a topic that cannot be read, with its name alone

BEGIN {
  letters()
  NAMES = split(ENVIRON["PEOPLE"], NAME, "\n")
  for (i = 1; i <= NAMES; i++) NAME[i] = fold(NAME[i])
}

FNR == 1 {
  tell_file()
  begin_file()
}

IS_HANDOVER {
  if (/^---[ \t]*$/) BELOW_THE_LINE = 1
  else if (BELOW_THE_LINE && /[^ \t]/) IS_ANSWERED = 1
  next
}

/^\*\*State:\*\*/ {
  STATE = $2
  if (match($0, /\*\*Updated:\*\* *[0-9.]+/)) {
    UPDATED = substr($0, RSTART, RLENGTH)
    sub(/.* /, "", UPDATED)
  }
}

/^\*\*Next:\*\*/ {
  NEXT_STEP = behind_the_colon($0)
}

/^\*\*Lead:\*\*/ {
  LEAD = behind_the_colon($0)
}

/^## / {
  WAITS_BELOW = /^## Waiting for / && is_the_person(substr($0, length("## Waiting for ") + 1))
  IS_FIRST = 1
  next
}

WAITS_BELOW && IS_FIRST && /[^ \t\r]/ {
  IS_FIRST = 0
  if (fold($0) ~ /^[ \t]*([-*] +)?nothing\.?[ \t\r]*$/) {
    WAITS_BELOW = 0
    next
  }
}

WAITS_BELOW && /^[ \t]*[-*] / {
  sub(/^[ \t]*[-*] +/, "")
  WAITING++
  if (WAITING == 1) FIRST_WAITING = $0
  next
}

# Somebody wrote it without a list, or went on in the next line.
WAITS_BELOW && /[^ \t]/ && fold($0) !~ /^nothing\.?$/ {
  if (WAITING == 0) {
    WAITING = 1
    FIRST_WAITING = $0
  }
  else if (WAITING == 1) FIRST_WAITING = FIRST_WAITING " " $0
}

END {
  tell_file()
}

function begin_file() {
  FILE = FILENAME
  sub(/^\.\//, "", FILE)
  TOPIC = FILE
  sub(/^Topics\//, "", TOPIC)
  sub(/\/.*/, "", TOPIC)
  IS_HANDOVER = FILE ~ /\/Handover\.md$/
  BELOW_THE_LINE = 0
  IS_ANSWERED = 0
  WAITS_BELOW = 0
  WAITING = 0
  FIRST_WAITING = ""
  STATE = ""
  UPDATED = ""
  NEXT_STEP = ""
  LEAD = ""
}

# The status files come first, so what they say of a topic is known when its handovers follow.
function tell_file() {
  if (FILE == "") return
  if (IS_HANDOVER) tell_handover()
  else tell_topic()
}

function tell_topic() {
  LEAD_OF[TOPIC] = LEAD
  DAY_OF[TOPIC] = UPDATED
  if (WAITING) {
    IS_TOLD[TOPIC] = 1
    tell(1, UPDATED, shortened(FIRST_WAITING) (WAITING > 1 ? " (and " (WAITING - 1) " more)" : ""))
    return
  }
  if (STATE != "" && STATE != "active") return
  if (!leads(LEAD)) return
  if (STATE == "" || UPDATED == "" || NEXT_STEP == "") print "3\t\t" TOPIC
  else tell(2, UPDATED, "updated " UPDATED " · next: " shortened(NEXT_STEP))
}

function tell_handover(   folder) {
  if (IS_ANSWERED || IS_TOLD[TOPIC] || !leads(LEAD_OF[TOPIC])) return
  folder = FILE
  sub(/\/[^\/]*$/, "", folder)
  sub(/^Topics\/[^\/]*\//, "", folder)
  tell(1, DAY_OF[TOPIC], "the handover `" folder "` has no answer yet (skill `handover`)")
}

function tell(order, day, text) {
  print order "\t" day "\t- " TOPIC " · " text
}

# Whether the person here leads it: nobody else is named, or a conversation leads it, such as "Price list • Lead".
function leads(lead) {
  return lead == "" || lead ~ /•/ || is_the_person(lead)
}

# git may know a person by the first name only.
function is_the_person(written,   i, first) {
  written = fold(written)
  for (i = 1; i <= NAMES; i++) {
    if (NAME[i] == "") continue
    first = NAME[i]
    sub(/ .*/, "", first)
    if (written == NAME[i] || written == first) return 1
  }
  return 0
}

function behind_the_colon(line) {
  sub(/^[^:]*:\*\* */, "", line)
  return line
}

# An agent program cuts a long list at its end, so no line of it may be long.
function shortened(text) {
  gsub(/[ \t]+/, " ", text)
  if (length(text) <= 170) return text
  text = substr(text, 1, 170)
  sub(/[\300-\377][\200-\277]*$/, "", text)   # half of a letter such as é
  sub(/ [^ ]*$/, "", text)
  return text " …"
}
