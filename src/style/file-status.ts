/** Git status marks shared by the commit card and file tree. */
export const STATUS_LETTER = { added: "A", modified: "M", deleted: "D", renamed: "R" } as const;
export const STATUS_WORD = { added: "added", modified: "modified", deleted: "deleted", renamed: "renamed" } as const;
export const STATUS_TONE = { added: "success", modified: "warning", deleted: "error", renamed: "info" } as const;
