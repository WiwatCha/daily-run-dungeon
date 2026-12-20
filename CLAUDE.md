# CLAUDE.md

## Save context
- Grep first, then read only the parts you need instead of the whole file. But before changing anything, search for every place that uses what you are about to change.
- When a task needs understanding across many files, send a subagent to explore and bring back only the summary. Don't do this for small tasks.
- Show the diff, not the whole file.
- Don't restate anything already decided in this session.
- Keep answers short by default. Exception: image/visual review results and every difference from the mockup must still be reported in full.

## Project rules
กฎหลักของโปรเจกต์และกฎทำงานร่วมกับ Codex อยู่ใน AGENTS.md:

@AGENTS.md
