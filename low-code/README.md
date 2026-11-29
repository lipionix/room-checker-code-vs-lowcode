# Low-code solution (Appsmith)

Same contract as [`../docs/requirements.md`](../docs/requirements.md), built in Appsmith Cloud (free account).

- Public app (view-only, no login): https://app.appsmith.com/app/room-availability-checker/page1-6b0bf5556358679b6759d5d9
- `room-availability-checker.json`: full app export. Import it via Appsmith → Create new → Import.
- `Checker.js`: the app's only script (JS Object `Checker`), shown here for review. The overlap and
  validation rules need this script because Appsmith widgets have no built-in interval logic.

Widgets: bookings table (read-only), start time and duration inputs, room status select,
check button, three result texts bound to `appsmith.store.result`. No datasources or connectors.
