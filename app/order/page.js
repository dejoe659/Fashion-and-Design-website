import { requireUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { placeOrder } from "../actions";

export const metadata = { title: "Place an Order" };

const MEASURES = [
  ["chest", "Chest"], ["waist", "Waist"], ["hip", "Hip"], ["shoulder", "Shoulder"], ["sleeve", "Sleeve length"], ["neck", "Neck"],
  ["length", "Outfit length"], ["inseam", "Inseam"], ["thigh", "Thigh"], ["bust", "Bust"], ["underbust", "Underbust"], ["armhole", "Armhole"],
];

export default async function Order({ searchParams }) {
  const user = await requireUser();
  const s = await getSettings();
  const { error } = await searchParams;
  return (
    <section className="block">
      <div className="wrap">
        <div className="eyebrow">New order</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Sewn to Perfection, Made for You</h1>
        <p className="muted">Ordering as {user.name}. We will confirm the price with you before you pay your {s.depositPercent}% deposit.</p>
        {error && <p className="msg err">{error}</p>}
        <form className="f" action={placeOrder} style={{ maxWidth: 760 }}>
          <div className="row2">
            <label>Category
              <select name="category" required defaultValue="">
                <option value="" disabled>Choose...</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Quantity<input name="quantity" type="number" min="1" defaultValue="1" /></label>
          </div>
          <label>Outfit / style
            <input name="garment" required placeholder="e.g. Senator wear, 2-piece lace gown, school uniform" />
          </label>
          <label>Needed by (optional)<input name="needed_by" type="date" /></label>
          <label>Details (fabric, colour, style notes)
            <textarea name="details" placeholder="Describe what you want. You can also send reference photos on WhatsApp." />
          </label>
          <fieldset>
            <legend>Your measurements in inches (fill what applies, or book a visit)</legend>
            <div className="row2">
              {MEASURES.map(([k, label]) => (
                <label key={k}>{label}<input name={"m_" + k} inputMode="decimal" /></label>
              ))}
            </div>
          </fieldset>
          <button className="btn" type="submit">Submit order</button>
        </form>
      </div>
    </section>
  );
}
