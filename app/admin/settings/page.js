import { getSettings, SETTING_FIELDS } from "@/lib/settings";
import ImageInput from "@/components/ImageInput";
import { saveSettings, saveLogo, resetLogo } from "../actions";

export const metadata = { title: "Admin: Site settings" };

export default async function AdminSettings() {
  const s = await getSettings();
  const groups = [...new Set(SETTING_FIELDS.map((f) => f.group))];
  return (
    <section className="block">
      <div className="wrap" style={{ maxWidth: 820 }}>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Site settings</h1>
        <p className="muted">Everything here updates the whole website: contact details, bank account, social links and homepage text.</p>

        <div className="card" style={{ margin: "20px 0 32px" }}>
          <h3>Logo</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.logo_url} alt="Current logo" style={{ maxWidth: 260, height: "auto", borderRadius: 8, marginBottom: 12 }} />
          <form className="f" action={saveLogo}>
            <ImageInput name="logo" label="Upload a new logo" />
            <div><button className="btn small" type="submit">Use this logo</button></div>
          </form>
          <form action={resetLogo} style={{ marginTop: 8 }}>
            <button className="btn ghost small" type="submit">Go back to the original logo</button>
          </form>
        </div>

        <form className="f" action={saveSettings} style={{ maxWidth: "none" }}>
          {groups.map((g) => (
            <fieldset key={g}>
              <legend>{g}</legend>
              <div className="grid" style={{ gap: 14 }}>
                {SETTING_FIELDS.filter((f) => f.group === g).map((f) => (
                  <label key={f.key}>
                    {f.label}
                    {f.type === "textarea" ? (
                      <textarea name={f.key} defaultValue={s[f.key]} rows={f.key === "about_text" ? 8 : 6} />
                    ) : (
                      <input name={f.key} type={f.type === "number" ? "number" : "text"} defaultValue={s[f.key]} />
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div><button className="btn" type="submit">Save all settings</button></div>
        </form>
      </div>
    </section>
  );
}
