import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import Story from "./Story.jsx";
import Footer from "./Details.jsx";
import Web from "./Web.jsx";
import "./Style1.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const res = await fetch(API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    localStorage.clear();
    location.reload();
  }
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
const values = e => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.target));
};
const run = fn => fn().catch(e => alert(e.message));

const web = (tag, n, w = 600, h = 400) =>
  `https://loremflickr.com/${w}/${h}/${tag}?lock=${n}`;
const pic = (file, tag, n, w, h) =>
  `url(/photos/${file}.jpg), url(${web(tag, n, w, h)})`;
const SLIDES = ["wedding", "photographer", "bride"];
const SHOTS = [
  "wedding",
  "portrait",
  "birthday",
  "camera",
  "bride",
  "fashion",
  "baby",
  "couple",
];

function App() {
  const [slide, setSlide] = useState(0);
  const [zoom, setZoom] = useState(null);
  useEffect(() => {
    const t = setInterval(() => setSlide(n => (n + 1) % SLIDES.length), 4000);
    return () => clearInterval(t);
  }, []);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [isNew, setNew] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [city, setCity] = useState("");
  const [cat, setCat] = useState("");
  const [list, setList] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [pending, setPending] = useState([]);

  const search = (q = {}) =>
    run(async () =>
      setList(
        await api(
          "/api/photographers?" +
            new URLSearchParams(Object.entries(q).filter(([, v]) => v)),
        ),
      ),
    );
  const refresh = () =>
    run(async () => {
      if (!user) return;
      if (user.role === "admin") setPending(await api("/api/admin/pending"));
      else setBookings(await api("/api/bookings"));
    });
  useEffect(() => {
    search();
    refresh();
  }, [user]);

  const auth = e => {
    const v = values(e);
    run(async () => {
      const u = await api(
        "/api/auth/" + (isNew ? "register" : "login"),
        "POST",
        v,
      );
      localStorage.setItem("token", u.token);
      localStorage.setItem("user", JSON.stringify(u));
      setUser(u);
      setShowLogin(false);
    });
  };
  const book = id => e => {
    const v = values(e);
    run(async () => {
      await api("/api/bookings", "POST", {
        ...v,
        hours: +v.hours,
        photographerId: id,
      });
      alert("Request sent");
      e.target.reset();
      refresh();
    });
  };

  const goList = () =>
    document.getElementById("list").scrollIntoView({ behavior: "smooth" });
  const find = (c = city, t = cat) => {
    setCat(t);
    search({ city: c, category: t });
    goList();
  };
  const focus = e => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", e.clientX - r.left + "px");
    e.currentTarget.style.setProperty("--y", e.clientY - r.top + "px");
  };

  return (
    <>
      <nav>
        <b>
          Photo<span>Grapher</span>
        </b>
        {user ? (
          <button
            onClick={() => {
              localStorage.clear();
              location.reload();
            }}>
            Log out {user.name}
          </button>
        ) : (
          <button onClick={() => setShowLogin(true)}>Log in</button>
        )}
      </nav>

      <section className="hero" onMouseMove={focus}>
        {SLIDES.map((t, i) => (
          <div
            key={t}
            className={"slide" + (i === slide ? " show" : "")}
            style={{ backgroundImage: pic("slide" + i, t, i + 1, 1600, 900) }}
          />
        ))}
        <Web />
        <h1>Your moment, shot by someone nearby</h1>
        <p>Compare prices, pick a date and book a local photographer.</p>
        <form
          className="filters"
          onSubmit={e => {
            e.preventDefault();
            find();
          }}>
          <input
            value={city}
            onChange={e => setCity(e.target.value)}
            placeholder="Your city, e.g. Delhi"
          />
          <button>Find photographers</button>
        </form>
      </section>

      {/* <div className="strip">
        <div>
          {[...SHOTS, ...SHOTS].map((t, i) => (
            <img
              key={i}
              src={web(t, (i % SHOTS.length) + 10, 320, 220)}
              alt={t}
            />
          ))}
        </div>
      </div> */}

      <main>
        <h2>What are we shooting?</h2>
        <div className="tiles">
          {[
            ["Wedding", "wedding"],
            ["Pre-wedding", "prewedding"],
            ["Birthday", "birthday"],
            ["Product", "product"],
          ].map(([t, f]) => (
            <button
              key={f}
              className={cat === t ? "on" : ""}
              style={{ "--img": pic(f, f === "prewedding" ? "couple" : f, 5) }}
              onClick={() => find(city, cat === t ? "" : t)}>
              {t}
            </button>
          ))}
        </div>
        {!user && showLogin && (
          <div
            className="overlay"
            onClick={e => e.target === e.currentTarget && setShowLogin(false)}>
            <form className="box" onSubmit={auth}>
              <h2>{isNew ? "Create account" : "Log in"}</h2>
              {isNew && (
                <>
                  <input name="name" placeholder="Name" required />
                  <select name="role">
                    <option value="customer">Customer</option>
                    <option value="photographer">Photographer</option>
                  </select>
                </>
              )}
              <input name="email" type="email" placeholder="Email" required />
              <input
                name="password"
                type="password"
                placeholder="Password (8+ characters)"
                required
              />
              <button>{isNew ? "Register" : "Log in"}</button>
              <button
                type="button"
                className="link"
                onClick={() => setNew(!isNew)}>
                {isNew ? "I have an account" : "New here? Register"}
              </button>
              <button
                type="button"
                className="link"
                onClick={() => setShowLogin(false)}>
                Close
              </button>
            </form>
          </div>
        )}

        {user?.role === "photographer" && (
          <form
            className="box"
            onSubmit={e => {
              const v = values(e);
              run(async () => {
                await api("/api/photographers/me", "PUT", {
                  ...v,
                  ratePerHour: +v.ratePerHour,
                });
                alert("Profile saved");
              });
            }}>
            <h2>Your profile</h2>
            <input name="city" placeholder="City" required />
            <input
              name="category"
              placeholder="Shoot types (Wedding, Birthday)"
            />
            <input
              name="ratePerHour"
              type="number"
              min="1"
              placeholder="Rate per hour (₹)"
              required
            />
            <textarea name="bio" placeholder="About you" maxLength="250" />
            <button>Save profile</button>
          </form>
        )}

        {user?.role === "admin" && (
          <section>
            <h2>Waiting for verification</h2>
            {pending.map(p => (
              <div className="box" key={p.id}>
                {p.name}, {p.city || "no city yet"}
                <button
                  onClick={() =>
                    run(async () => {
                      await api(
                        `/api/admin/photographers/${p.id}/verify`,
                        "PUT",
                      );
                      refresh();
                      search();
                    })
                  }>
                  Approve
                </button>
              </div>
            ))}
          </section>
        )}

        <section id="list">
          <h2>Photographers{cat && ` for ${cat.toLowerCase()}`}</h2>
          {!list.length && (
            <p>No verified photographers found. Try another city or filter.</p>
          )}
          <div className="grid">
            {list.map(p => (
              <article className="box" key={p.id}>
                <div className="avatar">{p.name?.[0]}</div>
                <h3>{p.name}</h3>
                <p>
                  {p.city}: {p.category}
                </p>
                <p>{p.bio}</p>
                <strong>₹{p.ratePerHour}/hour</strong>
                {!user && (
                  <button onClick={() => setShowLogin(true)}>
                    Log in to book
                  </button>
                )}
                {user?.role === "customer" && (
                  <details>
                    <summary>Book</summary>
                    <form onSubmit={book(p.id)}>
                      <input name="date" type="date" required />
                      <input name="start" type="time" required />
                      <input
                        name="hours"
                        type="number"
                        min="1"
                        max="12"
                        placeholder="Hours"
                        required
                      />
                      <input name="venue" placeholder="Venue" required />
                      <button>Send request</button>
                    </form>
                  </details>
                )}
              </article>
            ))}
          </div>
        </section>

        {user && user.role !== "admin" && (
          <section>
            <h2>Bookings</h2>
            <button onClick={refresh}>Refresh</button>
            {bookings.map(b => (
              <div className="box" key={b.id}>
                {user.role === "customer" ? b.photographerName : b.customerName}
                , {b.eventDate}, {b.startTime} to {b.endTime}, {b.venue}, ₹
                {b.total}: <b>{b.status}</b>
                {user.role === "photographer" &&
                  b.status === "PENDING" &&
                  [true, false].map(ok => (
                    <button
                      key={String(ok)}
                      onClick={() =>
                        run(async () => {
                          await api(
                            `/api/bookings/${b.id}?accept=${ok}`,
                            "PATCH",
                          );
                          refresh();
                        })
                      }>
                      {ok ? "Accept" : "Reject"}
                    </button>
                  ))}
              </div>
            ))}
          </section>
        )}
        <h2>Get inspired</h2>
        <div className="gallery">
          {SHOTS.map((t, i) => (
            <img
              key={t}
              loading="lazy"
              alt={t}
              src={web(t, i + 30, 500, i % 3 ? 360 : 650)}
              onClick={e => setZoom(e.target.src)}
            />
          ))}
        </div>
        <Story />
      </main>
      {zoom && (
        <div className="overlay" onClick={() => setZoom(null)}>
          <img className="big" src={zoom} alt="Enlarged" />
        </div>
      )}
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
