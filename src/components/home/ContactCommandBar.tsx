import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { GitHubIcon } from "@/components/ui/SocialIcons";
import { EditorialMarker } from "@/components/home/EditorialMarker";
import Magnet from "@/components/motion/react-bits/Magnet";
import { profile } from "@/data/profile";

export function ContactCommandBar() {
  return (
    <section
      id="contact"
      className="editorial-contact-close"
      aria-labelledby="editorial-contact-title"
    >
      <div className="editorial-contact-register">
        <EditorialMarker index="08" label="Contact" tone="blue" />
        <p>{profile.title}</p>
      </div>

      <div className="editorial-contact-body">
        <div className="editorial-contact-copy">
          <h2 id="editorial-contact-title">
            {profile.availability.label}
          </h2>
          <span>
            <MapPin aria-hidden="true" />
            {profile.availability.location}
          </span>
        </div>

        <div className="editorial-contact-actions">
          <Magnet
            padding={70}
            magnetStrength={14}
            maxOffset={14}
            tilt={2}
            style={{ display: "block" }}
          >
            <a
              href={`mailto:${profile.email}`}
              className="editorial-contact-email"
            >
              <span>
                <Mail aria-hidden="true" />
                Écrire par e-mail
              </span>
              <strong>{profile.email}</strong>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Magnet>

          <div className="editorial-contact-socials">
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
