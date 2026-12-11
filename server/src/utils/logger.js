const C = { INFO: "\x1b[36m", WARN: "\x1b[33m", ERROR: "\x1b[31m", RESET: "\x1b[0m" };

const print = (level, scope, msg, data) => {
  const head = `${C[level]}[${level}] [${scope}]${C.RESET} ${msg}`;
  if (data === undefined) console.log(head);
  else console.log(head, data);
};

export const logger = {
  info: (scope, msg, data) => print("INFO", scope, msg, data),
  warn: (scope, msg, data) => print("WARN", scope, msg, data),
  error: (scope, msg, data) => print("ERROR", scope, msg, data),
};