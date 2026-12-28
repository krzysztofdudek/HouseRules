# The form of Topics/<topic>/Rules.md, and what a save refuses in it. The list of House Rules reads the same form with
# this file, so a change of the form is made here.
#
#   **Repositories:** git.example.org/jon-abara/price-list
#   ## Everybody | ## The lead | ## The workers
#   - One finished sentence.
#     Lifts: "The ban it ends."
#     Until: yyyy.mm.dd HH:MM
#     Yes: yyyy.mm.dd HH:MM, "The person's words."     the hour may be left out
#
# It leaves rule n in SECTION[n] ("?" under any other heading), SENTENCE[n], UNTIL[n], LIFTS[n] and YES[n], and each line
# that is no part of a rule in ODD[file], with commas between. NOW in the environment is "yyyy.mm.dd HH:MM".
#
# With CHECK=1 the files lie in the folders new/, old/ and merge/: what is about to be saved, and what was there before.
# Only what is in new/ and in neither of the others is judged.

BEGIN { NOW = ENVIRON["NOW"] }

FNR == 1 {
  FILES[++FILE_COUNT] = FILENAME
  HEADING = ""
  RULE = 0
  GOES_ON = 0
}

{ sub(/\r$/, "") }

/^(<<<<<<<|=======|>>>>>>>)/ {
  odd()
  next
}

/^## / {
  HEADING = substr($0, 4)
  sub(/[ \t]+$/, "", HEADING)
  if (HEADING != "Everybody" && HEADING != "The lead" && HEADING != "The workers") HEADING = "?"
  RULE = 0
  next
}

/^#/ {
  if (HEADING != "") odd()
  RULE = 0
  next
}

/^\*\*Repositories:\*\*/ && HEADING == "" {
  REPOSITORIES_OF[FILENAME] = trimmed(substr($0, length("**Repositories:**") + 1))
  GOES_ON = REPOSITORIES_OF[FILENAME] ~ /,$/
  next
}

# A bullet that is set in is no rule, and it is no part of the one above.
/^[ \t]+[-*][ \t]/ {
  odd()
  next
}

# After a comma the addresses go on in the next line.
GOES_ON && HEADING == "" && !/^([-*#]|[ \t]*$)/ {
  text = trimmed($0)
  REPOSITORIES_OF[FILENAME] = REPOSITORIES_OF[FILENAME] " " text
  GOES_ON = text ~ /,$/
  next
}

/^[-*][ \t]/ {
  RULE = ++RULES
  RULE_FILE[RULE] = FILENAME
  RULE_LINE[RULE] = FNR
  SECTION[RULE] = HEADING == "" ? "?" : HEADING
  SENTENCE[RULE] = trimmed(substr($0, 3))
  PART = "sentence"
  next
}

/^[ \t]*$/ { next }

RULE && /^[ \t]/ {
  text = trimmed($0)
  if (text ~ /^Until:/) {
    PART = "until"
    UNTILS[RULE]++
    UNTIL[RULE] = trimmed(substr(text, 7))
  }
  else if (text ~ /^Lifts:/) {
    PART = "lifts"
    text = trimmed(substr(text, 7))
    if (text == "") EMPTY_LIFTS[RULE] = 1
    LIFTS[RULE] = LIFTS[RULE] (LIFTS[RULE] == "" ? "" : "\n") text
  }
  else if (text ~ /^Yes:/) {
    PART = "yes"
    YES[RULE] = trimmed(substr(text, 5))
  }
  else if (PART == "sentence") SENTENCE[RULE] = SENTENCE[RULE] " " text
  else if (PART == "until") UNTIL[RULE] = UNTIL[RULE] " " text
  else if (PART == "lifts") LIFTS[RULE] = LIFTS[RULE] " " text
  else YES[RULE] = YES[RULE] " " text
  next
}

HEADING != "" { odd() }

function odd() {
  ODD[FILENAME] = ODD[FILENAME] (ODD[FILENAME] == "" ? "" : ", ") FNR
  ODD_LINE[++ODD_COUNT] = FNR
  ODD_FILE[ODD_COUNT] = FILENAME
  RULE = 0
}

function trimmed(text) {
  gsub(/^[ \t]+|[ \t]+$/, "", text)
  return text
}

# --- what a rule says -------------------------------------------------------------------------------------------------

function is_day(text,   year, month, day, most) {
  if (text !~ /^[0-9][0-9][0-9][0-9]\.[0-9][0-9]\.[0-9][0-9]$/) return 0
  year = substr(text, 1, 4) + 0
  month = substr(text, 6, 2) + 0
  day = substr(text, 9, 2) + 0
  if (month < 1 || month > 12 || day < 1) return 0
  most = substr("312831303130313130313031", 2 * month - 1, 2) + 0
  if (month == 2 && year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)) most = 29
  return day <= most
}

# A day, an hour if there is one, then words between quotation marks. A file that was cut off has no mark at the end.
# The hour keeps two answers of one day apart, when both are the same word.
function has_yes(n,   words) {
  if (!is_day(substr(YES[n], 1, 10))) return 0
  words = substr(YES[n], 11)
  sub(/^ ([01][0-9]|2[0-3]):[0-5][0-9]/, "", words)
  sub(/^,?[ \t]*/, "", words)
  if (!sub(/^("|„|“|«)/, "", words)) return 0
  if (!sub(/("|”|“|»)\.?$/, "", words)) return 0
  return words ~ /[^ \t]/
}

# The last minute of a rule, "" when it has no end, "?" when the end cannot be read.
function end_of(n,   time) {
  if (!UNTILS[n]) return ""
  if (UNTILS[n] > 1 || !is_day(substr(UNTIL[n], 1, 10))) return "?"
  if (length(UNTIL[n]) == 10) return UNTIL[n] " 23:59"
  time = substr(UNTIL[n], 11)
  if (time !~ /^ ([01][0-9]|2[0-3]):[0-5][0-9]$/) return "?"
  return UNTIL[n]
}

function has_ended(n,   end) {
  end = end_of(n)
  return end != "" && end != "?" && NOW > end
}

function can_be_read(n) {
  return SECTION[n] != "?" && SENTENCE[n] != "" && !EMPTY_LIFTS[n] && end_of(n) != "?" && has_yes(n)
}

# --- what a save refuses ----------------------------------------------------------------------------------------------

END { if (ENVIRON["CHECK"]) judge() }

function judge(   n, side, file, key, said, in_force, before, judged, i) {
  for (n = 1; n <= RULES; n++) {
    side = side_of(RULE_FILE[n])
    key = whole(n)
    if (side == "new") STANDS[key] = 1
    else {
      STOOD[key] = 1
      said = squeezed(YES[n])
      if (said != "") OLD_YES[said] = OLD_YES[said] SUBSEP key
    }
    if (!has_ended(n)) in_force[RULE_FILE[n]]++
  }
  for (i = 1; i <= FILE_COUNT; i++) {
    file = FILES[i]
    if (side_of(file) == "new") continue
    key = name_in(file)
    if (in_force[file] > before[key]) before[key] = in_force[file]
  }
  for (n = 1; n <= RULES; n++) {
    file = RULE_FILE[n]
    if (side_of(file) != "new" || (whole(n) in STOOD)) continue
    if (!has_yes(n)) refuse(n, "the rule has no `Yes` with a day and the person's words, as in: Yes: 2027.05.14 17:40, \"Yes, until six.\"")
    else if (changed_under(squeezed(YES[n]))) refuse(n, "the rule was changed under an old `Yes`. Show the person the new sentence, and after their yes write the day, the hour and their words of this time: a new yes needs its own hour")
    if (end_of(n) == "?") refuse(n, "`Until` cannot be read. Write a day, yyyy.mm.dd, or a day and an hour, yyyy.mm.dd HH:MM")
    if (!has_ended(n) && !(file in judged)) judged[file] = n
  }
  for (file in judged) {
    if (in_force[file] > 10 && in_force[file] > before[name_in(file)] + 0) refuse(judged[file], "with it " in_force[file] " rules are in force, and a project has ten at most. Ask the person which one goes")
  }
}

# Whether this `Yes` was said to a rule that does not stand any more as it was.
function changed_under(said,   keys, i, count) {
  count = split(OLD_YES[said], keys, SUBSEP)
  for (i = 1; i <= count; i++) if (keys[i] != "" && !(keys[i] in STANDS)) return 1
  return 0
}

function whole(n) {
  return SECTION[n] "|" squeezed(SENTENCE[n]) "|" squeezed(UNTIL[n]) "|" squeezed(LIFTS[n]) "|" squeezed(YES[n])
}

function squeezed(text) {
  gsub(/[ \t\n]+/, " ", text)
  return text
}

function side_of(file) {
  sub(/\/.*/, "", file)
  return file
}

function name_in(file) {
  sub(/^[^\/]*\//, "", file)
  return file
}

function refuse(n, why) {
  print "Not saved: \"" name_in(RULE_FILE[n]) "\", line " RULE_LINE[n] ": " why "."
  REFUSED = 1
}

END { if (REFUSED) exit 1 }
