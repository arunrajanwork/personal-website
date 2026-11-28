import type { Metadata } from "next";
import Image from "next/image";
import SectionPage from "../../components/SectionPage";

export const metadata: Metadata = { title: "Personal", alternates: { canonical: "/personal" }, description: "A little about Arun Rajan, family, and interests beyond engineering." };

const readingGroups = [
  {
    "category": "Fiction & literature",
    "books": [
      {
        "title": "Norwegian Wood",
        "author": "Haruki Murakami"
      },
      {
        "title": "One Hundred Years of Solitude",
        "author": "Gabriel García Márquez"
      },
      {
        "title": "A Man Called Ove",
        "author": "Fredrik Backman"
      },
      {
        "title": "Eleanor Oliphant Is Completely Fine",
        "author": "Gail Honeyman"
      },
      {
        "title": "1Q84",
        "author": "Haruki Murakami"
      },
      {
        "title": "Kafka on the Shore",
        "author": "Haruki Murakami"
      }
    ]
  },
  {
    "category": "Philosophy, economics & behavior",
    "books": [
      {
        "title": "The Beginning of Infinity",
        "author": "David Deutsch"
      },
      {
        "title": "Zen and the Art of Motorcycle Maintenance",
        "author": "Robert M. Pirsig"
      },
      {
        "title": "Basic Economics",
        "author": "Thomas Sowell"
      },
      {
        "title": "Outliers",
        "author": "Malcolm Gladwell"
      },
      {
        "title": "Predictably Irrational",
        "author": "Dan Ariely"
      }
    ]
  },
  {
    "category": "Technology, memoir & health",
    "books": [
      {
        "title": "Hit Refresh",
        "author": "Satya Nadella"
      },
      {
        "title": "Designing Data-Intensive Applications",
        "author": "Martin Kleppmann"
      },
      {
        "title": "Hillbilly Elegy",
        "author": "J. D. Vance"
      },
      {
        "title": "Good Energy",
        "author": "Casey Means and Calley Means"
      }
    ]
  }
];

export default function Personal() {
  return (
    <SectionPage title="Beyond engineering" intro="A little about life outside of work.">
      <div className="personal-layout">
        <figure className="personal-portrait">
          <Image src="/images/arun-and-wife.png" alt="Arun Rajan and Purva outdoors" width={1312} height={1199} sizes="(max-width: 760px) 100vw, 400px" priority />
          <figcaption>Arun and Purva</figcaption>
        </figure>
        <div className="personal-story">
          <h2>Family, curiosity and community</h2>
          <p>Arun Rajan lives in San Jose, California, with his wife, Purva, and their two children. Outside of engineering, he enjoys spending time with his family, trekking, biking, reading books, and exploring poetry.</p>
          <p>He values lifelong learning, time outdoors, and community service. Whether exploring a trail or discovering a new idea in a book, he enjoys the opportunity to learn, reflect, and share experiences with others.</p>
          <h3>Interests</h3>
          <ul className="interest-list">
            {["Trekking and the outdoors", "Biking", "Poetry", "Reading", "Community service"].map((interest) => <li key={interest}>{interest}</li>)}
          </ul>
        </div>
      </div>
      <section className="section-block reading-section" aria-labelledby="reading-title">
        <h2 id="reading-title">My little library</h2>
        <p className="section-intro">A collection of books I’ve read or started reading, spanning literature, philosophy, technology, and the way we think and live.</p>
        <div className="reading-grid">
          {readingGroups.map((group) => (
            <section key={group.category} className="reading-group">
              <h3>{group.category}</h3>
              <ul className="reading-list">
                {group.books.map((book) => (
                  <li key={book.title}>
                    <cite>{book.title}</cite>
                    <span>{book.author}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </SectionPage>
  );
}
