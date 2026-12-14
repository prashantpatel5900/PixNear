import { useEffect } from "react";
import "./story.css";

const cameras = [
  [
    "Purane zamane",
    "🕳️",
    "Camera obscura",
    "Andhere kamre ke chhote chhed se bahar ka nazara ulta dikhta tha. Kalakaar ise trace karte the, photo save nahi hoti thi.",
  ],
  [
    "1826",
    "🖼️",
    "Pehli bachi hui photo",
    "Nicéphore Niépce ne ek plate par khidki ka nazara qaid kiya. Exposure mein ghanton lage.",
  ],
  [
    "1839",
    "🥈",
    "Daguerreotype",
    "Chandi chadhi plate par saaf tasveer. Portrait ke liye logon ko bina hile baithna padta tha.",
  ],
  [
    "1888",
    "🎞️",
    "Kodak No. 1",
    "George Eastman ka box camera, roll film ke saath. Photography aam logon tak pahunchne lagi.",
  ],
  [
    "1900",
    "📦",
    "Kodak Brownie",
    "Sasta aur simple camera, jisse ghar-ghar mein yaadein qaid hone lagin.",
  ],
  [
    "1925",
    "📷",
    "Leica I",
    "Chhota 35mm camera. Photographer ab sadak par chalte-firte pal pakad sakte the.",
  ],
  [
    "1948",
    "🖨️",
    "Polaroid",
    "Photo kheencho aur lagbhag ek minute mein haath mein print.",
  ],
  [
    "1975",
    "💾",
    "Pehla digital camera",
    "Kodak ke engineer Steven Sasson ne banaya. Tasveer cassette tape par save hoti thi.",
  ],
  [
    "2000",
    "📱",
    "Camera phone",
    "Japan ka Sharp J-SH04: phone se photo lo aur turant bhejo.",
  ],
  [
    "2008",
    "🪞",
    "Mirrorless",
    "Panasonic Lumix G1 ne mirror hata diya, camera halke ho gaye.",
  ],
  [
    "Aaj",
    "✨",
    "AI photography",
    "Phone kai frames jodkar raat mein bhi saaf photo banata hai. Phir bhi sahi pal chunna insaan ka hunar hai.",
  ],
];
const words =
  "Wedding ★ Pre-wedding ★ Birthday ★ Fashion ★ Product ★ Events ★ ";

export default function Story() {
  useEffect(() => {
    const seen = new IntersectionObserver(
      list =>
        list.forEach(e => e.target.classList.toggle("show", e.isIntersecting)),
      { threshold: 0.2 },
    );
    document.querySelectorAll(".reveal").forEach(el => seen.observe(el));
    return () => seen.disconnect();
  }, []);

  return (
    <div className="story">
      <div className="progress" />
      <div className="strip">
        <div>{words.repeat(4)}</div>
      </div>

      <h2 className="reveal">Har tasveer ek kahani hai</h2>
      <p className="reveal">
        Shaadi ki vidaai, bachche ka pehla birthday, naye business ka pehla
        product shoot: ye pal dobara nahi aate. PixNear aapko apne shehar ke
        photographer se jodta hai, taaki aap pal jiyein aur koi use sambhal kar
        rakhe.
      </p>

      <h2 className="reveal">Camera ka safar: kal se aaj tak</h2>
      <ol>
        {cameras.map(([year, icon, name, text]) => (
          <li className="reveal" key={name}>
            <span>{icon}</span>
            <div>
              <b>{year}</b>
              <h3>{name}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="reveal">Booking kaise hoti hai</h2>
      <ol className="steps">
        {[
          "City chunein aur photographers dekhein",
          "Rate aur shoot types compare karein",
          "Date aur time ke saath request bhejein",
          "Photographer accept karega, aur aapka slot tay",
        ].map((t, i) => (
          <li className="reveal" key={t}>
            <span>{i + 1}</span>
            <div>{t}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
