# Drag & drop

A reusable drag-and-drop context: wrap a surface in a `DragDropProvider`, mark droppable regions with `DropZone`, and make items draggable with `Draggable` plus a `DragHandle` grip.

Items lift into a floating ghost and reorder within or across zones, position-aware.
<!-- only: web -->
It runs on iOS, Android, and the web from one PanResponder + Animated code path,
<!-- /only -->
<!-- only: ios android -->
It runs on every platform Canvas supports from one PanResponder + Animated code path,
<!-- /only -->
and the grip is keyboard- and screen-reader-operable: press Space to grab, the arrow keys to move, Space to drop, Escape to cancel. `ReorderControls` puts the same move on a pair of buttons, for anyone who would rather press than drag.

The reading direction is respected throughout. In a right-to-left locale a `horizontal` zone lays its items out right to left, so the first position is the rightmost one, the drop indicator meets the row's right edge, and the two horizontal arrows swap roles (Left Arrow moves forward, Right Arrow back, per the WAI-ARIA practices). Vertical lists and the up/down arrows read the same way in both directions.

## Usage

```tsx
<Stateful initial={[
  { id: "a", zone: "list", title: "Design review" },
  { id: "b", zone: "list", title: "Write the tests" },
  { id: "c", zone: "list", title: "Ship the release" },
]}>
  {(cards, setCards) => (
    <DragDropProvider>
      <DropZone bordered id="list" label="Tasks" onDrop={(e) => setCards(applyDrop(cards, e))}>
        <Column snug>
          {cards.map((c) => (
            <Draggable key={c.id} id={c.id} data={c} label={c.title}>
              <Card>
                <Row between alignCenter>
                  <Typography>{c.title}</Typography>
                  <DragHandle label={`Reorder ${c.title}`} />
                </Row>
              </Card>
            </Draggable>
          ))}
        </Column>
      </DropZone>
    </DragDropProvider>
  )}
</Stateful>
```

## Variants

### Bordered zone

Pass `bordered` to a `DropZone` to draw it as a visible drop well: a dashed, sunken surface
with the zone's `label` as an eyebrow over its items. While a drag is over it, its edge and
fill take the accent. Without `bordered` the zone is only a drop target around its children
(a Board lane or a StackedList draws its own surface), and a drag over it lays the same
accent edge and wash across it.

```tsx
<DragDropProvider>
  <DropZone bordered id="queue" label="Queue">
    <Draggable id="tokens" data={{ id: "tokens", zone: "queue" }} label="Tokens">
      <Card compact>
        <Row between alignCenter>
          <Typography small>Tokens</Typography>
          <DragHandle label="Reorder Tokens" />
        </Row>
      </Card>
    </Draggable>
  </DropZone>
</DragDropProvider>
```

### Move controls

`ReorderControls` is the non-drag way to move an item: a Move up / Move down pair that sits beside the grip inside the `Draggable`. A press runs the same grab, step and drop the arrow keys run, so the move arrives through the zone's `onDrop` with the same insertion index, announced once as a completed move. The list says which item is first and which is last (`atStart`, `atEnd`); the controls dim there and say so, because a zone's items are measured on demand rather than enumerated, so the kit has no order of its own to read between drags. The item's `Draggable` label names them, so "Move Design review up" needs no second label.

```tsx
<Stateful initial={["Design review", "Write the tests", "Ship the release"]}>
  {(tasks, setTasks) => (
    <DragDropProvider>
      <DropZone id="list" label="Tasks" onDrop={(e) => {
        const from = tasks.indexOf(String(e.data));
        const next = tasks.filter((t) => t !== tasks[from]);
        next.splice(e.index, 0, tasks[from]);
        setTasks(next);
      }}>
        <Column snug>
          {tasks.map((task, index) => (
            <Draggable key={task} id={task} data={task} label={task}>
              <Card compact>
                <Row between alignCenter>
                  <Typography small>{task}</Typography>
                  <Row snug alignCenter>
                    <DragHandle label={`Reorder ${task}`} />
                    <ReorderControls atStart={index === 0} atEnd={index === tasks.length - 1} />
                  </Row>
                </Row>
              </Card>
            </Draggable>
          ))}
        </Column>
      </DropZone>
    </DragDropProvider>
  )}
</Stateful>
```

### Locked item

Pass `disabled` to a `Draggable` to pin it in place: its grip dims and becomes inert while the
rest of the list stays draggable.

```tsx
<DragDropProvider>
  <DropZone bordered id="list" label="Tasks">
    <Column snug>
      <Draggable id="a" data={{ id: "a", zone: "list" }} label="Design review">
        <Card>
          <Row between alignCenter>
            <Typography>Design review</Typography>
            <DragHandle label="Reorder Design review" />
          </Row>
        </Card>
      </Draggable>
      <Draggable id="b" data={{ id: "b", zone: "list" }} disabled label="Locked task">
        <Card>
          <Row between alignCenter>
            <Typography>Locked task</Typography>
            <DragHandle label="Locked task" />
          </Row>
        </Card>
      </Draggable>
    </Column>
  </DropZone>
</DragDropProvider>
```

### Between columns

A `DropZone` per column; dragging a card moves it into another column at the drop position. The
shared list is a flat array with a `zone` field, and `applyDrop` re-homes the card.

```tsx
<Stateful initial={[
  { id: "t1", zone: "todo", title: "Rotate secrets" },
  { id: "t2", zone: "todo", title: "Draft the review" },
  { id: "t3", zone: "doing", title: "SSO rollout" },
  { id: "t4", zone: "doing", title: "Audit log export" },
]}>
  {(cards, setCards) => (
    <DragDropProvider>
      <Grid columns={2} relaxed>
        {["todo", "doing"].map((zone) => (
          <DropZone bordered key={zone} id={zone} label={zone === "todo" ? "To do" : "Doing"} onDrop={(e) => setCards(applyDrop(cards, e))}>
            <Column snug>
              {cards.filter((c) => c.zone === zone).map((c) => (
                <Draggable key={c.id} id={c.id} data={c} label={c.title}>
                  <Card>
                    <Row between alignCenter>
                      <Typography>{c.title}</Typography>
                      <DragHandle label={`Reorder ${c.title}`} />
                    </Row>
                  </Card>
                </Draggable>
              ))}
            </Column>
          </DropZone>
        ))}
      </Grid>
    </DragDropProvider>
  )}
</Stateful>
```

## Do & Don't

### Grip and fallback

**Do** — Give each item a labeled `DragHandle` and keep a non-drag way to move it. The grip is a keyboard tab stop that grabs on Space and moves with the arrows; `ReorderControls` beside it moves the item on a press, for a pointer that cannot hold a drag and for anyone who would rather not.

```tsx
<DragDropProvider>
  <DropZone id="list" label="Tasks" style={{ width: 280, maxWidth: "100%", minHeight: 96 }}>
    <Draggable id="a" data={{ id: "a", zone: "list" }} label="Design review">
      <Card compact>
        <Row between alignCenter>
          <Typography small>Design review</Typography>
          <Row snug alignCenter>
            <DragHandle label="Reorder Design review" />
            <ReorderControls atStart />
          </Row>
        </Row>
      </Card>
    </Draggable>
  </DropZone>
</DragDropProvider>
```

**Don't** — Don't make a bare card the only drag surface with no grip and no alternative: whole-card dragging fights taps and scrolling, and it leaves keyboard and screen-reader users with no way to move the item at all.

```tsx
<Card compact>
  <Pressable onPress={() => {}}>
    <Typography small>Design review (drag the whole card?)</Typography>
  </Pressable>
</Card>
```
