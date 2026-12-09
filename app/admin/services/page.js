import { sql } from "@/lib/db";
import ConfirmButton from "@/components/ConfirmButton";
import { saveService, deleteService } from "../actions";

export const metadata = { title: "Admin: Services" };

function Fields({ sv }) {
  return (
    <>
      {sv && <input type="hidden" name="id" value={sv.id} />}
      <div className="row2">
        <label>Name<input name="name" required defaultValue={sv?.name ?? ""} /></label>
        <label>Category label<input name="category" defaultValue={sv?.category ?? ""} /></label>
        <label>Price from (₦)<input name="price_from" type="number" min="0" defaultValue={sv?.price_from ?? ""} /></label>
        <label>Display order<input name="sort" type="number" defaultValue={sv?.sort ?? 0} /></label>
      </div>
      <label>Description<textarea name="description" defaultValue={sv?.description ?? ""} /></label>
    </>
  );
}

export default async function AdminServices() {
  const services = await sql`SELECT * FROM services ORDER BY sort, id`;
  return (
    <section className="block">
      <div className="wrap">
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Services &amp; prices</h1>
        <p className="muted">Changes show on the Services page and the homepage straight away.</p>

        <div className="card" style={{ margin: "20px 0 32px" }}>
          <h3>Add a service</h3>
          <form className="f" action={saveService} style={{ maxWidth: "none" }}>
            <Fields />
            <div><button className="btn" type="submit">Add service</button></div>
          </form>
        </div>

        <div className="grid">
          {services.map((sv) => (
            <div className="card" key={sv.id}>
              <form className="f" action={saveService} style={{ maxWidth: "none" }}>
                <Fields sv={sv} />
                <div><button className="btn small" type="submit">Save</button></div>
              </form>
              <form action={deleteService} style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={sv.id} />
                <ConfirmButton className="btn danger small" type="submit" message={`Delete "${sv.name}"?`}>Delete</ConfirmButton>
              </form>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
