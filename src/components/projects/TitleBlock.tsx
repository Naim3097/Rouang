import { type Project, projectRole, projectStage } from "@/lib/content";

/**
 * Project facts set out like the title block of an architectural drawing sheet:
 * hairline cells, a small caps label over each value. Rows with no confirmed value are left out.
 */
export function TitleBlock({
  project,
  tone = "light",
  className = "",
}: {
  project: Pick<Project, "type" | "location" | "year" | "scope" | "role" | "stage" | "works" | "area" | "sector" | "visualisation">;
  tone?: "light" | "dark";
  className?: string;
}) {
  const stage = projectStage(project);
  const rows: [string, string | null][] = [
    ["Type", project.type],
    ["Location", project.location],
    ["Our role", projectRole(project)],
    ["Area", project.area],
    // A project still in design or being built has a stage, not a completion date.
    stage ? ["Stage", stage] : ["Completed", project.year],
    // "Scope of work" on a project being built, "Proposed scope" on a proposal (round 17).
    [project.works?.label ?? "Scope", project.works?.value ?? null],
  ];
  const visible = rows.filter(([, v]) => v);
  const line = tone === "dark" ? "border-kapur/15" : "border-ink/15";
  const label = tone === "dark" ? "text-mouse" : "text-ink-muted";

  return (
    <dl className={`grid grid-cols-2 border-l border-t ${line} ${className}`}>
      {visible.map(([k, v], i) => (
        <div
          key={k}
          className={`border-b border-r ${line} px-4 py-3.5 ${visible.length % 2 === 1 && i === visible.length - 1 ? "col-span-2" : ""}`}
        >
          <dt className={`t-label ${label}`}>{k}</dt>
          <dd className="t-meta mt-1.5">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
