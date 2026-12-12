---
"@nannier/canvas": minor
---

Move an item without dragging it

Drag and drop gains `ReorderControls`: a Move up / Move down pair that sits beside the grip
inside a `Draggable`. It is not a second way of moving an item, it is the same one on a button.
A press runs the grab, the step and the drop the arrow keys run, in one go, so the move arrives
through the zone's own `onDrop` with the same insertion index and is announced once, as a
completed move rather than a pickup. A list that already handles drops handles these with
nothing further wired.

The list says which item is first and which is last (`atStart`, `atEnd`); there the control dims
and names the state, because a zone's items are measured on demand rather than enumerated, so
the kit has no order of its own to read between drags. The item's `Draggable` label names the
controls, and a pinned item's pair is inert, like its grip. The controls are the Button atom, so
each platform's build takes its own.

Why: a grip is a drag or a keyboard grab, and both leave out a pointer that cannot hold a
gesture steady and anyone who would rather press a button than hold one. The kit's own guidance
already asked for a non-drag path beside every grip; now it ships one.
