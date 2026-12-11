import { LibraryError } from './errors';

export interface ParsedCommand {
  command: string;
  arg: string;
}

/**
 * Splits "borrow "The Great Gatsby"" into command + argument.
 * The argument is the rest of the line, so unquoted multi-word names work too;
 * one pair of surrounding double quotes is stripped.
 */
export function parseLine(line: string): ParsedCommand | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  const space = trimmed.search(/\s/);
  const command = (space < 0 ? trimmed : trimmed.slice(0, space)).toLowerCase();
  let arg = space < 0 ? '' : trimmed.slice(space).trim();
  const quotes = (arg.match(/"/g) ?? []).length;
  if (arg.startsWith('"') && arg.endsWith('"') && arg.length >= 2 && quotes === 2) {
    arg = arg.slice(1, -1).trim();
  } else if (quotes > 0) {
    throw new LibraryError('Unbalanced quotes. Wrap the whole name in one pair of double quotes.');
  }
  return { command, arg };
}
