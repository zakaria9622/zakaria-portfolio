import DecryptedText from "@/components/motion/react-bits/DecryptedText";

type EditorialMarkerProps = {
  index: string;
  label: string;
  tone?: "ink" | "blue" | "amber" | "red";
};

export function EditorialMarker({
  index,
  label,
  tone = "ink",
}: EditorialMarkerProps) {
  return (
    <span className={`editorial-marker editorial-marker-${tone}`}>
      <span aria-hidden="true">{index}</span>
      <DecryptedText
        text={label}
        animateOn="view"
        sequential
        speed={32}
        characters="ABCDEFGHKLMNPRSTUVXYZ0123456789%/+"
      />
    </span>
  );
}
