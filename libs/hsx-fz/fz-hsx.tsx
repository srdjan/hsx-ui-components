// libs/hsx-fz/fz-hsx.tsx
//
// Minimal HSX/JSX-style DSL for fz-ui semantic components.
// Adjust the `Node` type and import to match your SSR renderer.
//

// Replace `Node` with your actual HSX/JSX node type.
export type HNode = unknown;

export type Status =
  | "investigating"
  | "in-progress"
  | "on-hold"
  | "qa"
  | "confirm";

export type ColumnType =
  | "maybe"
  | "not-now"
  | "done";

export type CloseBucket =
  | "overdue"
  | "soon"
  | "later";

export type BoardProps = {
  id: string;
  ariaLabel?: string;
  children: HNode;
};

export const Board = (props: BoardProps): HNode => (
  <section
    data-board={props.id}
    aria-label={props.ariaLabel ?? "Kanban board"}
  >
    {props.children}
  </section>
);

export type BoardHeaderProps = {
  title: string;
  meta?: string;
};

export const BoardHeader = (props: BoardHeaderProps): HNode => (
  <header>
    <div>
      <h1>{props.title}</h1>
      {props.meta && (
        <p data-board-meta>{props.meta}</p>
      )}
    </div>
  </header>
);

export type BoardControlsProps = {
  children: HNode;
};

export const BoardControls = (props: BoardControlsProps): HNode => (
  <div data-board-controls>{props.children}</div>
);

// --- Toggles & Density -------------------------------------------------------

export type ToggleProps = {
  kind: "show-done" | "focus";
  label: string;
  checked?: boolean;
};

export const Toggle = (props: ToggleProps): HNode => (
  <label data-toggle={props.kind}>
    <input type="checkbox" checked={props.checked ?? false} />
    <span data-toggle-track>
      <span data-toggle-thumb></span>
    </span>
    <span>{props.label}</span>
  </label>
);

export type Density = "cozy" | "compact";

export type DensityProps = {
  value: Density;
};

export const DensityControl = (props: DensityProps): HNode => (
  <fieldset data-density>
    <legend className="fz-text-muted" style={{ position: "absolute", left: "-9999px" }}>
      Density
    </legend>
    <label data-density-option="cozy">
      <input
        type="radio"
        name="density"
        value="cozy"
        checked={props.value === "cozy"}
      />
      <span>Cozy</span>
    </label>
    <label data-density-option="compact">
      <input
        type="radio"
        name="density"
        value="compact"
        checked={props.value === "compact"}
      />
      <span>Compact</span>
    </label>
  </fieldset>
);

// --- Filters -----------------------------------------------------------------

export type FilterValue = "all" | "golden" | "unassigned";

export type FiltersProps = {
  value: FilterValue;
};

export const Filters = (props: FiltersProps): HNode => (
  <form data-board-filters aria-label="Filters">
    <fieldset>
      <legend className="fz-text-muted" style={{ position: "absolute", left: "-9999px" }}>
        Filter cards
      </legend>

      <Filter value="all" current={props.value} label="All" />
      <Filter value="golden" current={props.value} label="Golden" />
      <Filter value="unassigned" current={props.value} label="Unassigned" />
    </fieldset>
  </form>
);

type FilterProps = {
  value: FilterValue;
  current: FilterValue;
  label: string;
};

const Filter = (props: FilterProps): HNode => (
  <label data-filter data-filter-value={props.value}>
    <input
      type="radio"
      name="filter"
      value={props.value}
      checked={props.current === props.value}
    />
    <span>{props.label}</span>
  </label>
);

// --- Columns & lanes ---------------------------------------------------------

export type ColumnsProps = {
  children: HNode;
};

export const Columns = (props: ColumnsProps): HNode => (
  <div data-board-columns>{props.children}</div>
);

export type ColumnProps = {
  type: ColumnType;
  label: string;
  count: number;
  expanded?: boolean;
  collapsed?: boolean;
  autoCloseDays?: number;
  chip?: string;
  ariaLabel?: string;
  children: HNode;
};

export const Column = (props: ColumnProps): HNode => (
  <section
    data-column
    data-column-type={props.type}
    data-expanded={props.expanded ? true : undefined}
    data-collapsed={props.collapsed ? true : undefined}
    aria-label={props.ariaLabel ?? `${props.label} column`}
  >
    <header>
      <h2>
        {props.label}
        <span data-column-count>{props.count}</span>
      </h2>
      {props.chip && <span data-column-chip>{props.chip}</span>}
      {typeof props.autoCloseDays === "number" && (
        <p
          data-column-auto-close
          data-auto-close-days={String(props.autoCloseDays)}
        ></p>
      )}
    </header>
    <ol>{props.children}</ol>
  </section>
);

// Optional swimlane wrapper
export type LaneProps = {
  id: string;
  title: string;
  description?: string;
  children: HNode;
};

export const Lane = (props: LaneProps): HNode => (
  <section data-lane={props.id}>
    <header>
      <h2>{props.title}</h2>
      {props.description && <p>{props.description}</p>}
    </header>
    <div data-lane-columns>{props.children}</div>
  </section>
);

// --- Cards -------------------------------------------------------------------

export type Assignee = {
  initials: string;
  name: string;
};

export type CloseInfo = {
  label: string;          // e.g. "in 5 days"
  progress: number;       // 0..1
  bucket: CloseBucket;
};

export type CardSummary = {
  stage?: string;
  reporter?: string;
  close?: CloseInfo;
  assignee?: Assignee;
};

export type CardProps = {
  id: string;
  status: Status;
  golden?: boolean;
  selected?: boolean;
  groupName?: string;     // radio group, default "selected-card"
  title: string;
  tags?: string[];
  createdAt?: string;
  createdLabel?: string;
  summary?: CardSummary;
  /** Additional children rendered inside summary, below auto fields. */
  children?: HNode;
};

export const Card = (props: CardProps): HNode => {
  const group = props.groupName ?? "selected-card";
  const summary = props.summary;

  return (
    <li>
      <label>
        <input
          type="radio"
          name={group}
          value={props.id}
          checked={props.selected ?? false}
          hidden
        />

        <article
          data-card
          data-status={props.status}
          data-golden={props.golden ? true : undefined}
        >
          <header>
            <p>
              <span data-card-id>{props.id}</span>
            </p>
            <span data-card-status-dot aria-hidden="true"></span>
          </header>

          <h3>{props.title}</h3>

          <footer>
            {props.tags && props.tags.length > 0 && (
              <ul data-card-tags>
                {props.tags.map((tag) => (
                  <li>{tag}</li>
                ))}
              </ul>
            )}
            <div data-card-meta>
              {props.createdAt && (
                <time dateTime={props.createdAt}>
                  {props.createdLabel ?? props.createdAt}
                </time>
              )}
            </div>
          </footer>

          {(summary || props.children) && (
            <div data-card-summary>
              {summary?.stage && (
                <p>
                  <strong>Stage</strong>
                  <span>{summary.stage}</span>
                </p>
              )}

              {summary?.reporter && (
                <p>
                  <strong>Reporter</strong>
                  <span>{summary.reporter}</span>
                </p>
              )}

              {summary?.close && (
                <>
                  <p>
                    <strong>Auto-close</strong>
                    <span>{summary.close.label}</span>
                  </p>
                  <div
                    data-close-bar
                    data-close-bucket={summary.close.bucket}
                    style={{ "--fz-close-progress": summary.close.progress as unknown as string }}
                  >
                    <span data-close-bar-label>
                      {Math.round(summary.close.progress * 100)}%
                    </span>
                  </div>
                </>
              )}

              {summary?.assignee && (
                <p>
                  <strong>Assignee</strong>
                  <span data-card-assignee>
                    <span data-avatar-initials>{summary.assignee.initials}</span>
                    <span>{summary.assignee.name}</span>
                  </span>
                </p>
              )}

              {props.children}
            </div>
          )}
        </article>
      </label>
    </li>
  );
};

// --- Example composition -----------------------------------------------------
//
// This is how you'd compose a board using the DSL:
//
// import { Board, BoardHeader, BoardControls, Toggle, DensityControl,
//          Filters, Columns, Column, Card, Lane } from "./fz-hsx";
//
// const node = (
//   <Board id="kanban-fizzy" ariaLabel="Fizzy issues board">
//     <BoardHeader
//       title="Fizzy Issues"
//       meta="27 open cards · Auto close in 30 days"
//     />
//
//     <BoardControls>
//       <Toggle kind="show-done" label="Show Done" checked />
//       <Toggle kind="focus" label="Focus expanded" />
//       <DensityControl value="cozy" />
//     </BoardControls>
//
//     <Filters value="all" />
//
//     <Columns>
//       <Column
//         type="maybe"
//         label="Maybe?"
//         count={14}
//         expanded
//         chip="Default drop zone"
//       >
//         <Card
//           id="FZ-1024"
//           status="investigating"
//           golden
//           selected
//           title="Keyboard shortcut to move card between columns"
//           tags={["UX", "Shortcut"]}
//           createdAt="2025-12-04"
//           createdLabel="Today"
//           summary={{
//             stage: "Investigating",
//             reporter: "Basecamp",
//             close: { label: "in 5 days", progress: 0.7, bucket: "soon" },
//             assignee: { initials: "SS", name: "Srdjan" },
//           }}
//         />
//       </Column>
//
//       <Column
//         type="done"
//         label="Done"
//         count={73}
//         collapsed
//         autoCloseDays={3}
//       >
//         <Card
//           id="FZ-0512"
//           status="confirm"
//           title="Auto-close cards with no activity after 30 days"
//           tags={["Auto-close"]}
//           createdAt="2025-11-27"
//           createdLabel="Last week"
//           summary={{
//             stage: "Confirmed",
//           }}
//         />
//       </Column>
//     </Columns>
//   </Board>
// );
