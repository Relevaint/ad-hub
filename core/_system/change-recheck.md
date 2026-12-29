# When something changes after work has passed

Part of [staged work](staged-work.md). Read for the `change-recheck` work order, or when a
fact changes in the middle of another one.

A price, a claim, a proof row, an offer term, the landing page, the audience or the brief
changes after work has passed. The work order is `change-recheck`:

1. Record the change in the `ads/` file that owns the fact, with its status, source and
   date. Keep the old value with its date. A fact that lives in the business's own files
   outside `ads/` is the business's to change: list it, never edit it.
2. List what rested on the old version: search the business's `ads/` folder for the old
   value and its wording. Each hit has an owner and a work order, and that work order's
   "When something changes" table names the layers to check again.
3. Correct each dependent under its own work order. A changed ad keeps to
   [ledger-row.md](schemas/ledger-row.md) for its ID: a revision suffix or a new ID from
   `ad-strategy`, never an edited one.
4. In the updated record, a layer the change did not touch is `carried`, with the date
   of the record it passed in. Only the layers the change table names are run again.
   Work made before layer records existed carries from its dated checks section only
   where that section shows the layer's check, and the row says so. A layer the old
   checks never covered is run again, not carried.
5. Set each state to what its new record supports. An approval that covered the old
   version does not cover the new one. A live ad that still carries the old claim goes
   at the top of the reply with a prepared pause list. Pausing it needs the go-ahead of
   someone who can approve: the emergency stop covers only the conditions on its own
   list.

Work the change did not touch is left as it is: a new price does not regenerate an image
with no price in it.
