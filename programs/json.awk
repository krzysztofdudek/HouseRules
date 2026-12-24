# Reads one JSON file. Every value gets a path, such as "recognise.folders.1" for the first folder under recognise:
#   KIND[file, path]    object, list, text or word (a number, true, false, null)
#   VALUE[file, path]   what stands there, for a text or a word
#   COUNT[file, path]   how many things a list holds
#   PATHS[file]         how many paths there are, and PATH_AT[file, n] is each of them in its order
# `file` is a number of the caller's own.

# Gives 1 when the text is JSON and nothing else.
function read_json(text, file) {
  JSON = text
  AT = 1
  WRONG = 0
  read_value(file, "", 0)
  pass_space()
  return !WRONG && AT > length(JSON)
}

function next_sign() {
  return substr(JSON, AT, 1)
}

function pass_space() {
  while (next_sign() ~ /[ \t\r\n]/) AT++
}

function note(file, path, kind) {
  KIND[file, path] = kind
  PATHS[file]++
  PATH_AT[file, PATHS[file]] = path
}

function read_value(file, path, depth) {
  if (depth > 20) {
    WRONG = 1
    return
  }
  pass_space()
  if (next_sign() == "{") read_object(file, path, depth)
  else if (next_sign() == "[") read_list(file, path, depth)
  else if (next_sign() == "\"") {
    note(file, path, "text")
    VALUE[file, path] = read_text()
  }
  else {
    note(file, path, "word")
    VALUE[file, path] = read_word()
  }
}

function read_object(file, path, depth,   key) {
  note(file, path, "object")
  if (is_empty("}")) return
  while (!WRONG) {
    pass_space()
    if (next_sign() != "\"") {
      WRONG = 1
      return
    }
    key = read_text()
    pass_space()
    if (next_sign() != ":") {
      WRONG = 1
      return
    }
    AT++
    read_value(file, path == "" ? key : path "." key, depth + 1)
    if (is_last("}")) return
  }
}

function read_list(file, path, depth) {
  note(file, path, "list")
  COUNT[file, path] = 0
  if (is_empty("]")) return
  while (!WRONG) {
    COUNT[file, path]++
    read_value(file, path "." COUNT[file, path], depth + 1)
    if (is_last("]")) return
  }
}

# Passes the opening bracket. Gives 1 when the closing one follows at once.
function is_empty(closing) {
  AT++
  pass_space()
  if (next_sign() != closing) return 0
  AT++
  return 1
}

# Passes what stands behind a value: the closing bracket, or a comma before the next value.
function is_last(closing,   sign) {
  pass_space()
  sign = next_sign()
  AT++
  if (sign == closing) return 1
  if (sign != ",") WRONG = 1
  return 0
}

function read_word(   word) {
  word = ""
  while (next_sign() ~ /[-+.0-9a-zA-Z]/) {
    word = word next_sign()
    AT++
  }
  if (word !~ /^(true|false|null|-?[0-9][-+.0-9eE]*)$/) WRONG = 1
  return word
}

function read_text(   text, sign) {
  text = ""
  AT++
  while (AT <= length(JSON)) {
    sign = next_sign()
    AT++
    if (sign == "\"") return text
    text = text (sign == "\\" ? read_escape() : sign)
  }
  WRONG = 1
  return text
}

function read_escape(   sign, digits) {
  sign = next_sign()
  AT++
  if (sign == "n") return "\n"
  if (sign == "t") return "\t"
  if (sign == "u") {
    digits = substr(JSON, AT, 4)
    AT += 4
    if (digits ~ /^[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]$/) return letter_with_number(digits)
  }
  else if (sign != "" && index("\"\\/bfr", sign)) return sign
  WRONG = 1
  return ""
}

function letter_with_number(digits,   n, i) {
  n = 0
  for (i = 1; i <= 4; i++) n = n * 16 + index("0123456789abcdef", tolower(substr(digits, i, 1))) - 1
  # One awk writes a letter for a number, another a byte. Where é has the length 1 it is a letter.
  if (n < 128 || length("é") == 1) return sprintf("%c", n)
  if (n < 2048) return sprintf("%c%c", 192 + int(n / 64), 128 + n % 64)
  return sprintf("%c%c%c", 224 + int(n / 4096), 128 + int(n / 64) % 64, 128 + n % 64)
}
