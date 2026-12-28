# Says which rules of a project hold in this folder. It comes after letters.awk, cards.awk, which compares the addresses
# and needs json.awk,
# and after rules.awk of the save, which reads the files. From the environment:
#   HERE        the home folder
#   FOLDERS     the repository this folder lies in, one folder a line
#   ADDRESSES   its addresses in the form of place(), one a line
#   PEOPLE      the names of the person here, one a line
#   OWNER, OPEN who can open the Workspace, by its pages and by its settings

BEGIN {
  HOME = ENVIRON["HERE"]
  letters()
  FOLDER_COUNT = split(ENVIRON["FOLDERS"], FOLDER_HERE, "\n")
  ADDRESS_COUNT = split(ENVIRON["ADDRESSES"], ADDRESS_HERE, "\n")
}

END {
  theirs = ENVIRON["OWNER"] != "" && !is_of_the_person(ENVIRON["OWNER"]) && !is_of_the_person(ENVIRON["OPEN"])
  for (f = 1; f <= FILE_COUNT; f++) {
    file = FILES[f]
    if (REPOSITORIES_OF[file] == "") {
      remark("`" short(file) "` names no repository, so no conversation gets its rules. Read it, and ask the person.")
      continue
    }
    if (!is_about_here(REPOSITORIES_OF[file])) continue
    if (theirs) {
      remark("Rules.md of " topic_of(file) " is " ENVIRON["OWNER"] "'s; ask before you go by it.")
      continue
    }
    say_rules(file)
    say_what_is_left_out(file)
  }
  if (NOTED != "") print NOTED
}

function say_rules(file,   s, n, said, names) {
  split("Everybody|The lead|The workers", names, "|")
  for (s = 1; s <= 3; s++) {
    for (n = 1; n <= RULES; n++) {
      if (RULE_FILE[n] != file || SECTION[n] != names[s] || !can_be_read(n) || has_ended(n)) continue
      if (!said++) say_head(file)
      print "- " names[s] ": " SENTENCE[n] condition(n)
    }
  }
  if (said) print ""
}

function say_head(file) {
  if (HEADS++) print "Rules of " topic_of(file) ", on the same terms. Where two of these rules contradict each other, ask."
  else print "Rules of " topic_of(file) ", agreed by the person. They win over general rules, but over a ban only where they say \"lifts\". The lead's are for whoever leads this topic, the workers' for whoever carries out a piece; doing both, keep both. Not sure: keep both, but use no permission from either."
  print ""
}

function condition(n,   text, lifts, count, i) {
  text = ""
  count = split(LIFTS[n], lifts, "\n")
  for (i = 1; i <= count; i++) text = text (text == "" ? "" : "; ") "lifts " lifts[i]
  if (UNTILS[n]) text = text (text == "" ? "" : "; ") "until " UNTIL[n] ", then it is void"
  return text == "" ? "" : " (" text ")"
}

# A rule that cannot be read is no rule to go by, and nobody may miss that it is there.
function say_what_is_left_out(file,   n, lines, i) {
  for (i = 1; i <= ODD_COUNT; i++) if (ODD_FILE[i] == file) lines = add_line(lines, ODD_LINE[i])
  for (n = 1; n <= RULES; n++) if (RULE_FILE[n] == file && !can_be_read(n)) lines = add_line(lines, RULE_LINE[n])
  if (lines != "") remark("`" short(file) "` cannot be read at line " lines ", so what stands there is not a rule here. Read the file, and ask the person.")
}

function add_line(lines, line) {
  return lines (lines == "" ? "" : ", ") line
}

function remark(text) {
  NOTED = NOTED text "\n"
}

function topic_of(file) {
  sub(/\/[^\/]*$/, "", file)
  sub(/.*\//, "", file)
  return file
}

# The line Repositories: addresses, or the folder of a repository that has none, with commas between.
function is_about_here(line,   entry, count, i) {
  count = split(line, entry, ",")
  entry[++count] = line   # a folder may have a comma in its name
  for (i = 1; i <= count; i++) if (names_this_repository(trimmed(entry[i]))) return 1
  return 0
}

function names_this_repository(entry,   i) {
  gsub(/^[`<]|[`>]$/, "", entry)
  if (entry == "") return 0
  if (entry ~ /^[~\/]/) return names_this_folder(entry)
  if (is_bent(entry)) return 0
  for (i = 1; i <= ADDRESS_COUNT; i++) if (ADDRESS_HERE[i] != "?" && fits_place(ADDRESS_HERE[i], place(entry))) return 1
  return 0
}

function names_this_folder(entry,   i, behind) {
  for (i = 1; i <= FOLDER_COUNT; i++) if (fits(fold(FOLDER_HERE[i]), folder(entry))) return 1
  behind = behind_the_links(entry)
  if (behind == "") return 0
  for (i = 1; i <= FOLDER_COUNT; i++) if (fold(FOLDER_HERE[i]) == fold(behind)) return 1
  return 0
}

# The folder a written path leads to, or nothing. The path goes to the shell between single quotes, and each single quote
# in it is closed, written and opened again.
function behind_the_links(entry,   path, part, count, i, quoted, command, real) {
  path = entry
  sub(/\/\*\*$/, "", path)
  if (index(path "/", "~/") == 1) path = HOME substr(path, 2)
  count = split(path, part, "'")
  quoted = part[1]
  for (i = 2; i <= count; i++) quoted = quoted "'\\''" part[i]
  command = "cd -- '" quoted "' 2>/dev/null && pwd -P"
  if ((command | getline real) <= 0) real = ""
  close(command)
  return real
}

# git may know a person by the first name only.
function is_of_the_person(written,   people, count, i, name, first) {
  if (written == "") return 0
  written = fold(written)
  count = split(ENVIRON["PEOPLE"], people, "\n")
  for (i = 1; i <= count; i++) {
    name = fold(people[i])
    if (name == "" || name ~ /•/) continue
    first = name
    sub(/ .*/, "", first)
    if (written == name || written == first) return 1
  }
  return !knows_the_person(people, count)
}

# Without any name of the person here nobody can say that the Workspace is somebody else's.
function knows_the_person(people, count,   i) {
  for (i = 1; i <= count; i++) if (people[i] != "" && people[i] !~ /•/) return 1
  return 0
}
