import type { Metadata } from "next";
import Link from "next/link";
import SectionPage from "../../components/SectionPage";
import CareerRole from "../../components/CareerRole";
import { education, experience, linkedin, patents, recognition, technicalSkills } from "../../lib/site";

export const metadata: Metadata = {
  title: "Resume",
  description: "Arun Rajan’s professional resume: distributed systems, cloud infrastructure, data engineering, AI infrastructure, technical expertise, education, and patents.",
  alternates: { canonical: "/resume" },
};

export default function Resume() {
  return (
    <SectionPage title="Arun Rajan" intro="Principal Member of Technical Staff · Oracle AI Data Platform">
      <div className="resume-contact">
        <a className="text-link" href={linkedin}>LinkedIn profile</a>
        <Link className="text-link" href="/experience">Detailed engineering experience</Link>
      </div>
      <div className="career-layout resume-layout">
        <div className="career-main">
          <section className="resume-section">
            <h2>Professional profile</h2>
            <p className="career-description">Principal engineer with a background in distributed systems, enterprise storage, cloud data platforms, and AI infrastructure. My experience includes architectural design, technical ownership, cross-team engineering leadership, and the operational evolution of production systems.</p>
          </section>
          <section className="resume-section" aria-labelledby="research-peer-review-interests">
            <h2 id="research-peer-review-interests">Research &amp; Peer Review Interests</h2>
            <p className="career-description">I am interested in bridging academic research and practical engineering, particularly in the design, implementation and evaluation of large-scale infrastructure systems.</p>
            <p className="career-description">My professional experience at Oracle and VMware spans distributed storage, cloud data platforms, infrastructure lifecycle management and AI data infrastructure.</p>
            <h3>Areas of Interest</h3>
            <ul className="career-bullets">
              <li>Distributed systems</li>
              <li>Distributed storage and file systems</li>
              <li>Cloud data infrastructure</li>
              <li>Distributed data sharing</li>
              <li>Data governance and authorization</li>
              <li>Infrastructure lifecycle management</li>
              <li>AI data infrastructure and retrieval-augmented generation</li>
              <li>Systems scalability, reliability and performance</li>
            </ul>
            <h3>Academic and Professional Collaboration</h3>
            <p className="career-description">I welcome opportunities to contribute to scholarly and professional technical peer review, applied systems research and technical workshops within my areas of expertise.</p>
            <p className="career-description">My particular interests include architectural soundness, systems correctness, scalability, reliability, experimental methodology and the practical applicability of research.</p>
            <ul className="career-bullets">
              <li><a className="text-link" href="mailto:arun.rajan.work@gmail.com">arun.rajan.work@gmail.com</a></li>
              <li><a className="text-link" href="/documents/arun-rajan-academic-technical-cv.pdf" download>Download Academic &amp; Technical CV (PDF)</a></li>
            </ul>
          </section>
          <section className="resume-section">
            <h2>Professional experience</h2>
            {experience.map((item) => <CareerRole key={item.company + item.role} item={item} />)}
          </section>
          <section className="resume-section">
            <h2>Education</h2>
            {education.map((item) => (
              <article key={item.school} className="list-item">
                <span className="date">{item.dates}</span><h3>{item.school}</h3><p><a className="text-link" href={item.href}>{item.program}</a></p>
              </article>
            ))}
          </section>
        </div>
        <aside className="career-aside">
          <section className="career-sidebar">
            <h2>Technical expertise</h2>
            {technicalSkills.map((group) => (
              <div className="skill-group" key={group.category}>
                <h3>{group.category}</h3>
                <p>{group.skills.join(" · ")}</p>
              </div>
            ))}
          </section>
          <section className="career-sidebar">
            <h2>Patents</h2>
            <ul className="career-bullets">{patents.map((patent) => <li key={patent.number}><a href={patent.href}>U.S. Patent {patent.number}</a></li>)}</ul>
            <Link className="text-link" href="/patents">View patents</Link>
          </section>
          <section className="career-sidebar">
            <h2>Recognition</h2>
            <ul className="career-bullets">{recognition.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        </aside>
      </div>
    </SectionPage>
  );
}
