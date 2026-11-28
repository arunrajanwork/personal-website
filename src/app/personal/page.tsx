import type { Metadata } from "next";
import Image from "next/image";
import SectionPage from "../../components/SectionPage";

export const metadata: Metadata = { title: "Personal", alternates: { canonical: "/personal" }, description: "A little about Arun Rajan, family, and interests beyond engineering." };

export default function Personal() {
  return (
    <SectionPage title="Beyond engineering" intro="A little about life outside of work.">
      <div className="personal-layout">
        <figure className="personal-portrait">
          <Image src="/images/arun-and-wife.png" alt="Arun Rajan and his wife outdoors" width={1312} height={1199} sizes="(max-width: 760px) 100vw, 400px" priority />
          <figcaption>Arun and his wife</figcaption>
        </figure>
        <div className="personal-story">
          <h2>Family, curiosity and community</h2>
          <p>Arun Rajan lives in San Jose, California, with his wife and their two children. Outside of engineering, he enjoys spending time with his family, trekking, biking, reading books, and exploring poetry.</p>
          <p>He values lifelong learning, time outdoors, and community service. Whether exploring a trail or discovering a new idea in a book, he enjoys the opportunity to learn, reflect, and share experiences with others.</p>
          <h3>Interests</h3>
          <ul className="interest-list">
            {["Trekking and the outdoors", "Biking", "Poetry", "Reading", "Community service"].map((interest) => <li key={interest}>{interest}</li>)}
          </ul>
        </div>
      </div>
    </SectionPage>
  );
}
