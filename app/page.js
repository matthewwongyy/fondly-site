import Link from "next/link";

export default function Home() {
  return (
    <>
      <header className="masthead">
        <div className="wrap"><div className="mark">Fondly<span>,</span></div></div>
      </header>

      <section className="hero wrap">
        <p className="eyebrow">Made to order · Delivered in Singapore</p>
        <h1>Made for one pet<br /><em>in particular.</em></h1>
        <p>Send us a photo. See it on a pillow, in a real room, before you buy.</p>
        <Link className="btn" href="/upload">Upload your furkid&#39;s photo</Link>
        <p className="btn-note">Takes about ten seconds — no account needed</p>
      </section>

      <div className="wrap">
        <div className="slot"><p>Hero image<br />Cushion on a sofa, daylight<br />4:5</p></div>
      </div>

      <div className="wrap">
        <dl className="trust" style={{ marginTop: 40 }}>
          <div><dt>See it</dt><dd>Before you buy</dd></div>
          <div><dt>Ships in</dt><dd>10 days</dd></div>
          <div><dt>Run of</dt><dd>One</dd></div>
        </dl>
      </div>

      <section className="band">
        <div className="wrap">
          <h2>How it <em>works</em></h2>
          <ol className="steps">
            <li>
              <div className="step-n">01</div>
              <div>
                <h3 className="step-t">Send a photo</h3>
                <p className="step-d">A normal phone photo is fine. Good light, and their face reasonably close.</p>
              </div>
            </li>
            <li>
              <div className="step-n">02</div>
              <div>
                <h3 className="step-t">See it before you buy</h3>
                <p className="step-d">We generate a preview on the actual pillow, in a room, so you know the size and look before paying anything.</p>
              </div>
            </li>
            <li>
              <div className="step-n">03</div>
              <div>
                <h3 className="step-t">It arrives with their name on a card</h3>
                <p className="step-d">Made and checked by hand. Roughly ten days from approval.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>The parts you&#39;d only<br />notice <em>later</em></h2>
          <dl className="spec">
            <div><dt>Shape</dt><dd>Die-cut to your pet&#39;s outline</dd></div>
            <div><dt>Sizes</dt><dd>40cm · 55cm · 70cm (longest side)</dd></div>
            <div><dt>Border</dt><dd>Solid fabric surround, stitched edge</dd></div>
          </dl>
          <p className="aside">Full spec — fill, fabric, GSM — goes here once confirmed with the supplier.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>If it&#39;s a <em>gift</em></h2>
          <div className="gift">
            <h3>Wrapped, with a note</h3>
            <p>Boxed, tied, and hand-written on a card in your words.</p>
            <div className="price">Add at checkout · S$8</div>
          </div>
        </div>
      </section>

      <section className="signoff">
        <div className="wrap">
          <p className="note">One pet. One of everything. Made to order, checked by us before it reaches you.</p>
          <div className="sig">Fondly,</div>
          <p className="foot">fondly.sg<br />Personalised gifts for pet people</p>
        </div>
      </section>
    </>
  );
}
