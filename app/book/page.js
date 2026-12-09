import { getUser } from "@/lib/auth";
import { safe } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { createBooking } from "../actions";

export const metadata = { title: "Book a Measurement" };

export default async function Book({ searchParams }) {
  const { error, ok } = await searchParams;
  const user = await safe(() => getUser(), null);
  const s = await getSettings();
  return (
    <section className="block">
      <div className="wrap">
        <div className="eyebrow">Appointments</div>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Book a Measurement Visit</h1>
        <p className="muted">Come in so we can take your measurements properly. We are in {s.address}. We will call or WhatsApp to confirm your slot.</p>
        {ok && <p className="msg ok">Booking received. We will contact you to confirm.</p>}
        {error && <p className="msg err">{error}</p>}
        <form className="f" action={createBooking}>
          <label>Full name<input name="name" required defaultValue={user?.name ?? ""} /></label>
          <label>Phone / WhatsApp<input name="phone" type="tel" required defaultValue={user?.phone ?? ""} /></label>
          <div className="row2">
            <label>Preferred date<input name="preferred_date" type="date" required /></label>
            <label>Preferred time
              <select name="preferred_time" defaultValue="Morning">
                <option>Morning</option><option>Afternoon</option><option>Evening</option>
              </select>
            </label>
          </div>
          <label>What are you getting made?<textarea name="purpose" placeholder="e.g. Wedding outfits for 4 people" /></label>
          <button className="btn" type="submit">Request appointment</button>
        </form>
      </div>
    </section>
  );
}
