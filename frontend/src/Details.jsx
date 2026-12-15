import './Details.css';

const me = {
  name: 'Prashant kumar',
  email: 'gulshanpatel328@gmail.com',
  phone: '+91 9988776655',
  place: 'Amritsar, Punjab, India',
  social: [['Instagram', 'https://www.instagram.com/prashantpatel5900/'], ['LinkedIn', '#'], ['GitHub', '#']],
};

export default function Footer() {
  return <footer className="site-foot">
    <div className="cols">
      <div>
        <b className="brand">Photo<span>Grapher</span></b>
        <p>Apne shehar ke photographer dhoondhein, compare karein aur book karein.</p>
      </div>
      <div>
        <h4>Quick links</h4>
        <a href="#top" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }}>Home</a>
        <a href="#list">Find photographers</a>
      </div>
      <div>
        <h4>Contact</h4>
        <a href={`mailto:${me.email}`}>{me.email}</a>
        <a href={`tel:${me.phone.replace(/\s/g, '')}`}>{me.phone}</a>
        <span>{me.place}</span>
      </div>
      <div>
        <h4>Follow</h4>
        {me.social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>)}
      </div>
    </div>
    <p className="copy">© {new Date().getFullYear()} PixNear, banaya {me.name} ne.</p>
  </footer>;
}