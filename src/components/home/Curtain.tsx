import "./curtain.css";

export default function Curtain({ progress = 0 }: { progress?: number }) {
  return (
    <div className="dropCurtain" role="status" aria-label="Loading StyleHub">
      <strong>STYLEHUB</strong>
      <div>
        <span style={{ transform: "scaleX(" + progress + ")" }} />
      </div>
      <small>{Math.round(progress * 100)}%</small>
    </div>
  );
}
