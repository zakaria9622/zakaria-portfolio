import { EditorialMarker } from "@/components/home/EditorialMarker";
import SpotlightCard from "@/components/motion/react-bits/SpotlightCard";
import { capabilityBand } from "@/data/skills";

export function CapabilityBand() {
  return (
    <section className="capability-band" aria-labelledby="capability-band-title">
      <div className="capability-band-intro">
        <EditorialMarker index="02" label="Capacités" tone="amber" />
        <h2 id="capability-band-title">
          Les capacités mobilisées sur chaque analyse.
        </h2>
        <p>
          De la définition des KPI à la fiabilisation des données, jusqu&apos;au
          reporting utilisé par les équipes métiers.
        </p>
      </div>

      <ol className="capability-band-grid">
        {capabilityBand.map((capability, index) => (
          <li key={capability}>
            <SpotlightCard spotlightColor="#5b82ff" intensity={0.55} spotlightSize={220} proximity={140}>
              <span className="capability-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <strong>{capability}</strong>
            </SpotlightCard>
          </li>
        ))}
      </ol>
    </section>
  );
}
