---
"@nannier/canvas": minor
---

CodeBlock now supports tool and command output. `maxLines` caps the scrollable code area, `follows` keeps the end in view as text arrives, `ansi` renders terminal colours, `error` marks failed output, and `streaming` holds the copy control until the text is complete. Copy reports success or failure for two seconds and accepts a `copyValue` override. CodeBlock also accepts a string child, typed header `actions`, and a `footer`, with highlighting for Diff, YAML, Markdown, SQL, Go and Rust.

Minor justification. Adds public CodeBlock options and the `CodeBlockAction` type.
