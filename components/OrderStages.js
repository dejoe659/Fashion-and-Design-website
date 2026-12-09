import { ORDER_STAGES } from "@/lib/site";

export default function OrderStages({ status }) {
  const idx = Math.max(0, ORDER_STAGES.indexOf(status));
  return (
    <div className="steps">
      {ORDER_STAGES.map((stage, i) => (
        <div key={stage} className={"step " + (i <= idx ? "done " : "") + (i === idx ? "current" : "")}>
          <div className="dot">{i <= idx ? "✓" : ""}</div>
          <div>{stage}</div>
        </div>
      ))}
    </div>
  );
}
